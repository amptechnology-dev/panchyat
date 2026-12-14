"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/panchayat_service`;
const config = { withCredentials: true };
const empty = { title: "", desc: "", icon: "fas fa-landmark", timing: "", phone: "", tag: "", image: null };
const icons = {
  Ambulance: "fas fa-ambulance", Water: "fas fa-tint", "Street Light": "fas fa-lightbulb",
  Garbage: "fas fa-trash-alt", Drainage: "fas fa-water", "Community Hall": "fas fa-landmark",
  Cremation: "fas fa-dove", Health: "fas fa-clinic-medical",
};
const fields = [["title", "Service name", 100], ["timing", "Timing", 100], ["phone", "Phone number", 30], ["tag", "Tag (e.g. Emergency)", 20]];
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
      swal("Success", "Service saved!", "success");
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
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Panchayat Service</h2>
      <form onSubmit={submit}>
        {fields.map(([name, label, max]) => (
          <div className="form-group" key={name}>
            <label>{label} {name === "title" && "*"}</label>
            <input className="form-control" name={name} maxLength={max} value={form[name]} onChange={change} required={name === "title"} />
          </div>
        ))}
        <div className="form-group">
          <label>Description *</label>
          <textarea className="form-control" name="desc" maxLength={300} value={form.desc} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Icon</label>
          <select className="form-control" name="icon" value={form.icon} onChange={change}>
            {Object.entries(icons).map(([label, value]) => <option key={value} value={value}>{label}</option>)}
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
        <thead><tr><th>Name</th><th>Image</th><th>Timing</th><th>Phone</th><th>Actions</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td>{item.title}</td>
              <td><img src={item.image} alt={item.title} style={{ width: 180, height: 110, objectFit: "cover" }} /></td>
              <td>{item.timing}</td>
              <td>{item.phone}</td>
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