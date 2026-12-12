"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/gallery`;
const config = { withCredentials: true };
const empty = { category: "", description: "", files: [] };

const resolveSrc = (value) => {
  if (!value) return "";
  const v = value.trim().replace(/\\/g, "/");
  if (/^https?:\/\//i.test(v)) return v;
  const base = (process.env.NEXT_PUBLIC_BACKPUBLIC || "").replace(/\/+$/, "");
  return `${base}/${v.replace(/^\/+/, "").replace(/^public\//, "")}`;
};

export default function Page() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fileKey, setFileKey] = useState(0);
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];

  const load = async () => {
    try {
      const res = await axios.get(`${API}/list`, config);
      setItems(res.data.data);
    } catch {
      swal("Error", "Gallery load hoyni", "error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setForm(empty);
    setEditId(null);
    setFileKey((k) => k + 1);
  };

  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({ ...f, [name]: files ? Array.from(files) : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!editId && !form.files.length) return swal("Image select koro");
    if (form.files.some((f) => f.size > 512 * 1024))
      return swal("Protita image 512KB must be less than");

    setSaving(true);
    try {
      const list = form.files.length ? form.files : [null];
      for (const file of list) {
        const body = new FormData();
        body.append("category", form.category.trim());
        body.append("description", form.description.trim());
        if (file) body.append("galleryImage", file);
        if (editId) await axios.put(`${API}/update/${editId}`, body, config);
        else await axios.post(`${API}/insert`, body, config);
      }
      reset();
      swal("Success", "Saved!", "success");
    } catch (error) {
      // duplicate upload atkate file selection clear
      setForm((f) => ({ ...f, files: [] }));
      setFileKey((k) => k + 1);
      swal("Error", error.response?.data?.message || "Kichu photo save hoyni, table check koro", "error");
    } finally {
      setSaving(false);
      load();
    }
  };

  const edit = (item) => {
    setForm({ category: item.category || "", description: item.description, files: [] });
    setEditId(item._id);
    setFileKey((k) => k + 1);
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    const ok = await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true });
    if (!ok) return;
    try {
      await axios.delete(`${API}/delete/${id}`, config);
      load();
    } catch {
      swal("Error", "Delete hoyni", "error");
    }
  };

  return (
    <div className="container mt-5">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Gallery</h2>
      <form onSubmit={submit}>
        <div className="form-group">
          <label>Category *</label>
          <input className="form-control" name="category" list="cats" maxLength={60}
            value={form.category} onChange={change} placeholder="Sports, Festivals..." required />
          <datalist id="cats">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div className="form-group">
          <label>Description *</label>
          <textarea className="form-control" name="description" maxLength={500}
            value={form.description} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Image (max 512KB) {editId ? "(optional)" : "*"}</label>
          <input key={fileKey} type="file" className="form-control-file" name="files"
            multiple={!editId} accept="image/jpeg,image/png" onChange={change} />
        </div>
        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>
          {saving ? "Saving..." : editId ? "Update" : "Submit"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
      </form>
      <hr />
      <table className="table table-responsive">
        <thead>
          <tr><th>Category</th><th>Description</th><th>Image</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td>{item.category || "Others"}</td>
              <td>{item.description}</td>
              <td>
                <img src={resolveSrc(item.image)} alt={item.description}
                  style={{ width: 300, height: 200, objectFit: "cover" }} />
              </td>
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