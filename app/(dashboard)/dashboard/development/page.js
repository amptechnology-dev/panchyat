"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const BASE = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard`;
const config = { withCredentials: true };
const empty = { name: "", place: "", icon: "fas fa-road", cost: "", progress: 0, image: null };
const emptyPlan = { year: "", note: "", sectors: [{ label: "", amount: "" }] };
const fields = [["name", "Work name", "text"], ["place", "Place", "text"], ["cost", "Budget (₹)", "number"], ["progress", "Progress (%)", "number"]];
const icons = { Road: "fas fa-road", Water: "fas fa-tint", Building: "fas fa-landmark", Light: "fas fa-solar-panel", School: "fas fa-school" };
const showError = (e) => swal("Error", e.response?.data?.message || "Something went wrong", "error");

export default function Page() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [plan, setPlan] = useState(emptyPlan);
  const [saving, setSaving] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const load = async () => setItems((await axios.get(`${BASE}/development/list`, config)).data.data);

  useEffect(() => {
    load().catch(showError);
    axios.get(`${BASE}/plan`, config)
      .then((res) => res.data.data && setPlan(res.data.data))
      .catch(showError);
  }, []);

  const reset = () => { setForm(empty); setEditId(null); setFileKey((k) => k + 1); };
  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({ ...f, [name]: files ? files[0] : value }));
  };

  const run = async (action) => {
    setSaving(true);
    try {
      await action();
      swal("Success", "Saved!", "success");
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (form.image?.size > 512 * 1024) return swal("Image 512KB must be less than");
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => v !== null && body.append(k, v));
    run(async () => {
      if (editId) await axios.put(`${BASE}/development/update/${editId}`, body, config);
      else await axios.post(`${BASE}/development/insert`, body, config);
      reset();
      await load();
    });
  };

  const edit = ({ _id, name, place, icon, cost, progress }) => {
    setForm({ name, place: place || "", icon, cost, progress, image: null });
    setEditId(_id);
    setFileKey((k) => k + 1);
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    if (!(await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true }))) return;
    try {
      await axios.delete(`${BASE}/development/delete/${id}`, config);
      if (id === editId) reset();
      await load();
    } catch (e) {
      showError(e);
    }
  };

  const setSector = (i, key, value) =>
    setPlan((p) => ({ ...p, sectors: p.sectors.map((s, n) => (n === i ? { ...s, [key]: value } : s)) }));

  const savePlan = (e) => {
    e.preventDefault();
    run(() => axios.put(`${BASE}/plan`, plan, config));
  };

  return (
    <div className="container mt-5">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Development</h2>
      <form onSubmit={submit}>
        {fields.map(([name, label, type]) => (
          <div className="form-group" key={name}>
            <label>{label}</label>
            <input className="form-control" name={name} type={type} min={0} max={name === "progress" ? 100 : undefined}
              value={form[name]} onChange={change} required={name !== "place"} />
          </div>
        ))}
        <div className="form-group">
          <label>Icon</label>
          <select className="form-control" name="icon" value={form.icon} onChange={change}>
            {Object.entries(icons).map(([label, value]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Image (max 512KB) {editId ? "(optional)" : "*"}</label>
          <input key={fileKey} type="file" className="form-control" name="image" accept="image/jpeg,image/png,image/webp" onChange={change} required={!editId} />
        </div>
        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>{editId ? "Update" : "Submit"}</button>
        <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
      </form>

      <table className="table table-responsive mt-4">
        <thead><tr><th>Name</th><th>Image</th><th>Budget</th><th>Progress</th><th>Actions</th></tr></thead>
        <tbody>
          {items.map((d) => (
            <tr key={d._id}>
              <td>{d.name}</td>
              <td><img src={d.image} alt={d.name} style={{ width: 160, height: 100, objectFit: "cover" }} /></td>
              <td>₹{d.cost.toLocaleString("en-IN")}</td>
              <td>{d.progress}%</td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => edit(d)}>Edit</button>
                <button className="btn btn-danger" onClick={() => remove(d._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr />
      <h2 style={{ color: "#007bff" }}>Development Plan</h2>
      <form onSubmit={savePlan} className="mb-5">
        <input className="form-control mb-2" placeholder="Year (2026 - 27)" value={plan.year}
          onChange={(e) => setPlan({ ...plan, year: e.target.value })} required />
        <input className="form-control mb-3" placeholder="Note" maxLength={300} value={plan.note || ""}
          onChange={(e) => setPlan({ ...plan, note: e.target.value })} />
        {plan.sectors.map((s, i) => (
          <div className="d-flex mb-2" key={i}>
            <input className="form-control mr-2" placeholder="Sector" value={s.label}
              onChange={(e) => setSector(i, "label", e.target.value)} required />
            <input className="form-control mr-2" type="number" min={0} placeholder="Amount" value={s.amount}
              onChange={(e) => setSector(i, "amount", e.target.value)} required />
            <button type="button" className="btn btn-danger"
              onClick={() => setPlan({ ...plan, sectors: plan.sectors.filter((_, n) => n !== i) })}>×</button>
          </div>
        ))}
        <button type="button" className="btn btn-secondary mr-2"
          onClick={() => setPlan({ ...plan, sectors: [...plan.sectors, { label: "", amount: "" }] })}>+ Add sector</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>Save Plan</button>
      </form>
    </div>
  );
}