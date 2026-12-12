"use client";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/minister`;
const emptyFact = () => ({ label: "", value: "" });
const emptyForm = () => ({ name: "", role: "", order: 1, is_active: true, image: null, facts: [emptyFact()] });

const imageUrl = (src = "") =>
  /^https?:\/\//i.test(src) ? src : `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${src.replace(/^public\//, "")}`;

export default function MinisterPage() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    try {
      const res = await axios.get(`${API}/list`, { withCredentials: true });
      setList(res.data?.data || []);
    } catch (error) {
      console.error("Minister list failed:", error);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setForm(emptyForm());
    setEditId(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const setFact = (index, key, value) =>
    setForm((p) => ({
      ...p,
      facts: p.facts.map((f, i) => (i === index ? { ...f, [key]: value } : f)),
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!editId && !form.image) return swal("Error!", "Photo is required.", "error");
    if (form.image && form.image.size > 2 * 1024 * 1024)
      return swal("Error!", "Photo must be under 2 MB.", "error");

    const body = new FormData();
    body.append("name", form.name.trim());
    body.append("role", form.role.trim());
    body.append("order", form.order);
    body.append("is_active", form.is_active);
    body.append("facts", JSON.stringify(form.facts));
    if (form.image) body.append("image", form.image);

    try {
      setSaving(true);
      if (editId) await axios.put(`${API}/update/${editId}`, body, { withCredentials: true });
      else await axios.post(`${API}/insert`, body, { withCredentials: true });
      swal("Success!", editId ? "Minister updated!" : "Minister added!", "success");
      reset();
      load();
    } catch (error) {
      swal("Error!", error.response?.data?.message || "Save failed!", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (m) => {
    reset();
    setEditId(m._id);
    setForm({
      name: m.name,
      role: m.role || "",
      order: m.order,
      is_active: m.is_active,
      image: null,
      facts: m.facts?.length ? m.facts : [emptyFact()],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const ok = await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true });
    if (!ok) return;
    try {
      await axios.delete(`${API}/delete/${id}`, { withCredentials: true });
      if (id === editId) reset();
      load();
    } catch {
      swal("Error!", "Delete failed!", "error");
    }
  };

  return (
    <div className="container pt-3">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Minister</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name *</label>
          <input className="form-control" value={form.name} maxLength={100} required onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="form-group">
          <label>Designation</label>
          <input className="form-control" value={form.role} maxLength={120} onChange={(e) => set("role", e.target.value)} />
        </div>
        <div className="form-group">
          <label>Rank (1 = first) *</label>
          <input type="number" min="1" className="form-control" value={form.order} required onChange={(e) => set("order", e.target.value)} />
        </div>
        <div className="form-group">
          <label>Photo {editId ? "(change korte chaile)" : "*"} (JPG/PNG/WEBP, max 2 MB)</label>
          <input ref={fileRef} type="file" className="form-control" accept="image/jpeg,image/png,image/webp" onChange={(e) => set("image", e.target.files[0] || null)} />
        </div>

        <label>Details (Born, Constituency, Journey etc.)</label>
        {form.facts.map((f, i) => (
          <div key={i} className="d-flex mb-2">
            <input className="form-control mr-2" style={{ maxWidth: 200 }} placeholder="Label" maxLength={40} value={f.label} onChange={(e) => setFact(i, "label", e.target.value)} />
            <input className="form-control mr-2" placeholder="Value" maxLength={250} value={f.value} onChange={(e) => setFact(i, "value", e.target.value)} />
            <button type="button" className="btn btn-outline-danger" onClick={() => set("facts", form.facts.filter((_, x) => x !== i))}>
              ×
            </button>
          </div>
        ))}
        {form.facts.length < 6 && (
          <button type="button" className="btn btn-sm btn-outline-primary mb-3" onClick={() => set("facts", [...form.facts, emptyFact()])}>
            + Add detail
          </button>
        )}

        <div className="form-check mb-3">
          <input id="active" type="checkbox" className="form-check-input" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} />
          <label htmlFor="active" className="form-check-label">Show on website</label>
        </div>

        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>
          {saving ? "Saving..." : editId ? "Update" : "Submit"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
      </form>
      <hr />

      <table className="table table-responsive">
        <thead>
          <tr>
            <th>Rank</th><th>Photo</th><th>Name</th><th>Designation</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => (
            <tr key={m._id}>
              <td>{m.order}</td>
              <td><img src={imageUrl(m.image)} alt={m.name} width={50} height={60} style={{ objectFit: "cover" }} /></td>
              <td>{m.name}</td>
              <td>{m.role}</td>
              <td>{m.is_active ? "Active" : "Hidden"}</td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => handleEdit(m)}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(m._id)}>Delete</button>
              </td>
            </tr>
          ))}
          {!list.length && (
            <tr><td colSpan={6} className="text-center">No minister added.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}