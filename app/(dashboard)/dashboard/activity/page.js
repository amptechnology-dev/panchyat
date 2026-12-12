"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/activity`;
const config = { withCredentials: true };
const empty = { title: "", description: "", date: "", image: null };

export default function Page() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const load = async () => {
    try {
      setItems((await axios.get(`${API}/list`, config)).data.data);
    } catch {
      swal("Error", "Activity load hoyni", "error");
    }
  };
  useEffect(() => { load(); }, []);

  const reset = () => { setForm(empty); setEditId(null); setFileKey((k) => k + 1); };
  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({ ...f, [name]: files ? files[0] : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.image?.size > 512 * 1024) return swal("Image 512KB must be less than");
    const body = new FormData();
    ["title", "description", "date"].forEach((k) => body.append(k, form[k].trim()));
    if (form.image) body.append("image", form.image);

    setSaving(true);
    try {
      if (editId) await axios.put(`${API}/update/${editId}`, body, config);
      else await axios.post(`${API}/insert`, body, config);
      reset();
      load();
      swal("Success", "Activity saved!", "success");
    } catch (error) {
      swal("Error", error.response?.data?.message || "Something went wrong", "error");
    } finally {
      setSaving(false);
    }
  };

  const edit = (a) => {
    setForm({ title: a.title, description: a.description || "", date: a.date?.slice(0, 10) || "", image: null });
    setEditId(a._id);
    setFileKey((k) => k + 1);
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    if (!(await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true }))) return;
    try {
      await axios.delete(`${API}/delete/${id}`, config);
      if (id === editId) reset();
      load();
    } catch {
      swal("Error", "Delete hoyni", "error");
    }
  };

  return (
    <div className="container mt-5">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Activity</h2>
      <form onSubmit={submit}>
        <div className="form-group">
          <label>Title *</label>
          <input className="form-control" name="title" maxLength={250} value={form.title} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea className="form-control" name="description" maxLength={500} value={form.description} onChange={change} />
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" className="form-control" name="date" value={form.date} onChange={change} />
        </div>
        <div className="form-group">
          <label>Image (max 512KB) {editId ? "(optional)" : "*"}</label>
          <input key={fileKey} type="file" className="form-control" name="image" accept="image/jpeg,image/png" onChange={change} required={!editId} />
        </div>
        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>{saving ? "Saving..." : editId ? "Update" : "Submit"}</button>
        <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
      </form>
      <hr />
      <table className="table table-responsive">
        <thead><tr><th>Date</th><th>Title</th><th>Description</th><th>Image</th><th>Actions</th></tr></thead>
        <tbody>
          {items.map((a) => (
            <tr key={a._id}>
              <td>{new Date(a.date || a.createdAt).toLocaleDateString("en-GB")}</td>
              <td>{a.title}</td>
              <td>{a.description}</td>
              <td><img src={a.image} alt={a.title} style={{ width: 200, height: 130, objectFit: "cover" }} /></td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => edit(a)}>Edit</button>
                <button className="btn btn-danger" onClick={() => remove(a._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}