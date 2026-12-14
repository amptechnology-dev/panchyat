"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/scheme`;
const config = { withCredentials: true };
const empty = { name: "", desc: "", who: "", icon: "fas fa-hand-holding-usd", status: "Open", image: null };
const icons = {
  Money: "fas fa-hand-holding-usd", Work: "fas fa-hard-hat", Housing: "fas fa-home",
  Health: "fas fa-heartbeat", Education: "fas fa-graduation-cap", Farming: "fas fa-seedling",
};
const showError = (e) => swal("Error", e.response?.data?.message || "Something went wrong", "error");

export default function Page() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const load = async () => setItems((await axios.get(`${API}/list`, config)).data.data);
  useEffect(() => { load().catch(showError); }, []);

  const reset = () => { setForm(empty); setEditId(null); setFileKey((k) => k + 1); };
  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({ ...f, [name]: files ? files[0] : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.image?.size > 512 * 1024) return swal("Image 512KB er kom hote hobe");
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => v !== null && body.append(k, v));
    setSaving(true);
    try {
      if (editId) await axios.put(`${API}/update/${editId}`, body, config);
      else await axios.post(`${API}/insert`, body, config);
      reset();
      await load();
      swal("Success", "Scheme saved!", "success");
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  };

  const edit = (item) => {
    setForm(Object.fromEntries(Object.keys(empty).map((k) => [k, k === "image" ? null : item[k] || ""])));
    setEditId(item._id);
    setFileKey((k) => k + 1);
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    if (!(await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true }))) return;
    try {
      await axios.delete(`${API}/delete/${id}`, config);
      if (id === editId) reset();
      await load();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <div className="container mt-5">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Scheme</h2>
      <form onSubmit={submit}>
        <div className="form-group">
          <label>Scheme name *</label>
          <input className="form-control" name="name" maxLength={100} value={form.name} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Description *</label>
          <textarea className="form-control" name="desc" maxLength={300} value={form.desc} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Who can apply *</label>
          <input className="form-control" name="who" maxLength={100} value={form.who} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Icon</label>
          <select className="form-control" name="icon" value={form.icon} onChange={change}>
            {Object.entries(icons).map(([label, value]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select className="form-control" name="status" value={form.status} onChange={change}>
            <option>Open</option>
            <option>Closed</option>
          </select>
        </div>
        <div className="form-group">
          <label>Image (max 512KB) {editId ? "(optional)" : "*"}</label>
          <input key={fileKey} type="file" className="form-control" name="image"
            accept="image/jpeg,image/png,image/webp,image/avif" onChange={change} required={!editId} />
        </div>
        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>{saving ? "Saving..." : editId ? "Update" : "Submit"}</button>
        <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
      </form>
      <hr />
      <table className="table table-responsive">
        <thead><tr><th>Name</th><th>Image</th><th>Who</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td>{item.name}</td>
              <td><img src={item.image} alt={item.name} style={{ width: 180, height: 110, objectFit: "cover" }} /></td>
              <td>{item.who}</td>
              <td>{item.status}</td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => edit(item)}>Edit</button>
                <button className="btn btn-danger" onClick={() => remove(item._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}