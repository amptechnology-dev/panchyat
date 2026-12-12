"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/people`;
const config = { withCredentials: true };
const empty = { name: "", phone: "", about: "", designation: "", link: "", image: null };
const fields = [["name", "Name", "text"], ["phone", "Phone number", "tel"], ["designation", "Designation", "text"], ["link", "Link", "url"]];
const src = (v = "") => (/^https?:/i.test(v) ? v : `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${v.replace(/^public\//, "")}`);

export default function Page() {
  const [people, setPeople] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const load = async () => {
    try {
      setPeople((await axios.get(`${API}/list`, config)).data.data);
    } catch {
      swal("Error", "Members load hoyni", "error");
    }
  };
  useEffect(() => { load(); }, []);

  const reset = () => { setForm(empty); setEditId(null); setFileKey((k) => k + 1); };
  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({ ...f, [name]: files ? files[0] : value.trimStart() }));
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
      load();
      swal("Success", "Member saved!", "success");
    } catch (error) {
      swal("Error", error.response?.data?.message || "Something went wrong", "error");
    } finally {
      setSaving(false);
    }
  };

  const edit = (p) => {
    setForm({ name: p.name, phone: p.phone || "", about: p.about || "", designation: p.designation || "", link: p.link || "", image: null });
    setEditId(p._id);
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
    <div className="container pt-3">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Member</h2>
      <form onSubmit={submit}>
        {fields.map(([name, label, type]) => (
          <div className="form-group" key={name}>
            <label>{label}</label>
            <input className="form-control" type={type} name={name} value={form[name]} onChange={change}
              list={name === "designation" ? "roles" : undefined} required={name === "name" || name === "designation"} />
          </div>
        ))}
        <datalist id="roles">
          {["Pradhan", "Upa-Pradhan", "Secretary", "Member"].map((r) => <option key={r} value={r} />)}
        </datalist>
        <div className="form-group">
          <label>Description</label>
          <textarea className="form-control" name="about" value={form.about} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Image (max 512KB)</label>
          <input key={fileKey} type="file" className="form-control" name="image" accept="image/jpeg,image/png" onChange={change} required={!editId} />
        </div>
        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>{saving ? "Saving..." : editId ? "Update" : "Submit"}</button>
        <button type="button" className="btn btn-secondary" onClick={reset}>Cancel</button>
      </form>
      <hr />
      <table className="table table-responsive">
        <thead><tr><th>Name</th><th>Phone</th><th>Designation</th><th>Photo</th><th>Actions</th></tr></thead>
        <tbody>
          {people.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.phone}</td>
              <td>{p.designation}</td>
              <td><img src={src(p.image)} alt={p.name} width={120} height={150} style={{ objectFit: "cover" }} /></td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => edit(p)}>Edit</button>
                <button className="btn btn-danger" onClick={() => remove(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}