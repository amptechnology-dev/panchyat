"use client";
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/notice`;
const config = { withCredentials: true };

const TYPES = [
  { value: "notice", label: "Notice" },
  { value: "notification", label: "Notification" },
  { value: "announcement", label: "Announcement" },
  { value: "tender", label: "Tender" },
  { value: "news", label: "News and Event" },
];

const toLocalInput = (value = new Date()) => {
  const d = new Date(value);
  if (isNaN(d)) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const newForm = (type = "notice") => ({
  type,
  title: "",
  start_date: toLocalInput(),
  expiry_date: "",
  link: null,
});

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "-";

const fileUrl = (link) => {
  const path = link.replace(/\\/g, "/");
  if (/^https?:\/\//i.test(path)) return path;
  return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${path.replace(/^public\//, "")}`;
};

export default function Page() {
  const [notices, setNotices] = useState([]);
  const [formData, setFormData] = useState({ ...newForm(), start_date: "" });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const isNews = formData.type === "news";

  const fetchNotices = async () => {
    try {
      const response = await axios.get(`${API}/list`, config);
      setNotices(response.data?.data || []);
    } catch {
      swal("Error!", "Notices load hoyni", "error");
    }
  };

  useEffect(() => {
    setFormData(newForm());
    fetchNotices();
  }, []);

  const resetForm = () => {
    setFormData((prev) => newForm(prev.type));
    setEditId(null);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({ ...prev, [name]: files ? files[0] : value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const start = new Date(formData.start_date);
    let expiry = new Date(formData.expiry_date);
    if (isNews && !formData.expiry_date) {
      expiry = new Date(start);
      expiry.setFullYear(expiry.getFullYear() + 1);
    }
    if (isNaN(start) || isNaN(expiry)) return setError("Invalid Date Format");
    if (expiry <= start) return setError("Expiry Date must be after Start Date");

    const body = new FormData();
    body.append("type", formData.type);
    body.append("title", formData.title.trim());
    body.append("start_date", start.toISOString());
    body.append("expiry_date", expiry.toISOString());
    if (formData.link instanceof File) body.append("link", formData.link);

    try {
      setSaving(true);
      if (editId) await axios.put(`${API}/update/${editId}`, body, config);
      else await axios.post(`${API}/insert`, body, config);
      swal("Success!", "Saved successfully!", "success");
      resetForm();
      fetchNotices();
    } catch (err) {
      swal("Error!", err.response?.data?.message || "Not added/updated!", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      type: item.type || "notice",
      title: item.title || "",
      start_date: toLocalInput(item.start_date),
      expiry_date: toLocalInput(item.expiry_date),
      link: null,
    });
    setEditId(item._id);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const ok = await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true });
    if (!ok) return;
    try {
      await axios.delete(`${API}/delete/${id}`, config);
      if (id === editId) resetForm();
      fetchNotices();
    } catch {
      swal("Error!", "Delete failed!", "error");
    }
  };

  const visible = filterType === "all" ? notices : notices.filter((n) => n.type === filterType);

  return (
    <div className="container pt-3">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Notice / News</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Type *</label>
          <select className="form-select form-control" name="type" value={formData.type} onChange={handleChange}>
            {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Title * (max 150 characters)</label>
          <input className="form-control" name="title" maxLength={150} value={formData.title} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>{isNews ? "News / Event Date *" : "Start Date *"}</label>
          <input type="datetime-local" className="form-control" name="start_date" value={formData.start_date} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Expiry Date {isNews ? "(optional)" : "*"}</label>
          <input type="datetime-local" className="form-control" name="expiry_date" value={formData.expiry_date} onChange={handleChange} required={!isNews} />
          {error && <p className="text-danger">{error}</p>}
        </div>
        <div className="form-group">
          <label>PDF</label>
          <input ref={fileRef} type="file" className="form-control" name="link" accept="application/pdf" onChange={handleChange} />
        </div>
        <button type="submit" className="btn btn-primary mr-2" disabled={saving}>
          {saving ? "Saving..." : editId ? "Update" : "Submit"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
      </form>
      <hr />

      <div className="d-flex flex-wrap mb-3">
        {[{ value: "all", label: "All" }, ...TYPES].map((t) => (
          <button key={t.value} type="button" onClick={() => setFilterType(t.value)}
            className={`btn btn-sm mr-2 mb-2 ${filterType === t.value ? "btn-primary" : "btn-outline-primary"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <table className="table table-responsive">
        <thead>
          <tr><th>Start Date</th><th>Expiry Date</th><th>Title</th><th>Type</th><th>Pdf</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {visible.map((item) => (
            <tr key={item._id}>
              <td>{formatDate(item.start_date)}</td>
              <td>{formatDate(item.expiry_date)}</td>
              <td>{item.title}</td>
              <td>{TYPES.find((t) => t.value === item.type)?.label || item.type}</td>
              <td>
                {item.link ? (
                  <a href={fileUrl(item.link)} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">View Pdf</a>
                ) : "-"}
              </td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => handleEdit(item)}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(item._id)}>Delete</button>
              </td>
            </tr>
          ))}
          {!visible.length && <tr><td colSpan={6} className="text-center">No data found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}