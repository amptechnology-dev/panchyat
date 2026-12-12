"use client";
import axios from "axios";
import React, { useState, useEffect, useRef } from "react";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/notice`;

const TYPES = [
  { value: "notice", label: "Notice" },
  { value: "notification", label: "Notification" },
  { value: "announcement", label: "Announcement" },
  { value: "tender", label: "Tender" },
];

const EMPTY_FORM = {
  start_date: "",
  expiry_date: "",
  title: "",
  link: null,
  type: "notice",
};

// Date -> datetime-local input format (browser er local time)
const toLocalInput = (value = new Date()) => {
  const d = new Date(value);
  if (isNaN(d)) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const newForm = () => ({ ...EMPTY_FORM, start_date: toLocalInput() });

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "-";

const fileUrl = (link) => {
  const path = link.replace(/\\/g, "/");
  if (/^https?:\/\//i.test(path)) return path;
  return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${path.replace(/^public\//, "")}`;
};

function Page() {
  const [notices, setNotices] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(true);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [filterType, setFilterType] = useState("all");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    setFormData(newForm());
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const response = await axios.get(`${API}/list`, { withCredentials: true });
      setNotices(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching notices:", error);
    }
  };

  const resetForm = () => {
    setFormData(newForm());
    setEditId(null);
    setErrors({});
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === "title" ? value.replace(/^\s+/, "") : value;
    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    setErrors({});
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setFormData((prev) => ({ ...prev, link: file }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const start = new Date(formData.start_date);
    const expiry = new Date(formData.expiry_date);

    if (isNaN(start) || isNaN(expiry)) {
      nextErrors.date = "Invalid Date Format";
    } else if (expiry <= start) {
      nextErrors.date = "Expiry Date must be after Start Date";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || !validateForm()) return;

    const body = new FormData();
    // ISO te pathale server er timezone ja i hok, time thik thakbe
    body.append("start_date", new Date(formData.start_date).toISOString());
    body.append("expiry_date", new Date(formData.expiry_date).toISOString());
    body.append("title", formData.title.trim());
    body.append("type", formData.type);
    if (formData.link) body.append("link", formData.link);

    try {
      setSaving(true);
      if (editId) {
        await axios.put(`${API}/update/${editId}`, body, { withCredentials: true });
        swal("Success!", "Updated successfully!", "success");
      } else {
        await axios.post(`${API}/insert`, body, { withCredentials: true });
        swal("Success!", "Added successfully!", "success");
      }
      resetForm();
      fetchNotices();
    } catch (error) {
      swal("Error!", error.response?.data?.message || "Not added/updated!", "error");
      console.error("Error adding/updating notice:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const shouldDelete = await swal({
        title: "Are you sure?",
        text: "Once deleted, you will not be able to recover this item!",
        icon: "warning",
        buttons: true,
        dangerMode: true,
      });
      if (!shouldDelete) return;

      await axios.delete(`${API}/delete/${id}`, { withCredentials: true });
      swal("Success!", "Deleted successfully!", "success");
      if (id === editId) resetForm();
      fetchNotices();
    } catch (error) {
      swal("Error!", "Delete failed!", "error");
      console.error("Error deleting notice:", error);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      title: item.title || "",
      type: item.type || "notice",
      link: item.link || null,
      start_date: toLocalInput(item.start_date),
      expiry_date: toLocalInput(item.expiry_date),
    });
    setEditId(item._id);
    setErrors({});
    setShowForm(true);
    if (fileRef.current) fileRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleForm = () => {
    resetForm();
    setShowForm((prev) => !prev);
  };

  const visibleNotices =
    filterType === "all" ? notices : notices.filter((n) => n.type === filterType);

  return (
    <div className="container pt-3">
      {showForm && (
        <div>
          <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Notices</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>
                Type <span style={{ color: "red" }}>*</span>
              </label>
              <select className="form-select" name="type" value={formData.type} onChange={handleChange}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>
                Title <span className="font-italic text-sm font-weight-light">(max length: 150 characters)</span>
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                className="form-control"
                name="title"
                maxLength={150}
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                Start Date <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="datetime-local"
                className="form-control"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                Expiry Date <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="datetime-local"
                className="form-control"
                name="expiry_date"
                value={formData.expiry_date}
                onChange={handleChange}
                required
              />
              {errors.date && <p className="text-danger">{errors.date}</p>}
            </div>

            <div className="form-group">
              <label>PDF</label>
              <input
                ref={fileRef}
                type="file"
                className="form-control"
                onChange={handleFileChange}
                accept="application/pdf"
              />
            </div>

            <button type="submit" className="btn btn-primary mr-2" disabled={saving}>
              {saving ? "Saving..." : editId ? "Update" : "Submit"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={toggleForm}>
              Cancel
            </button>
          </form>
          <hr />
        </div>
      )}

      <div className="card-body">
        <h2 style={{ color: "#007bff" }}>Notices</h2>

        <div className="d-flex flex-wrap mb-3">
          {[{ value: "all", label: "All" }, ...TYPES].map((t) => (
            <button
              key={t.value}
              type="button"
              className={`btn btn-sm mr-2 mb-2 ${filterType === t.value ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setFilterType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <table className="table table-responsive">
          <thead>
            <tr>
              <th>Start Date</th>
              <th>Expiry Date</th>
              <th>Title</th>
              <th>Type</th>
              <th>Pdf</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleNotices.map((item) => (
              <tr key={item._id}>
                <td>{formatDate(item.start_date)}</td>
                <td>{formatDate(item.expiry_date)}</td>
                <td>{item.title}</td>
                <td>{TYPES.find((t) => t.value === item.type)?.label || item.type}</td>
                <td>
                  {item.link ? (
                    <a href={fileUrl(item.link)} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">
                      View Pdf
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>
                  <div className="d-flex align-self-center">
                    <button className="btn btn-primary mr-2" onClick={() => handleEdit(item)}>
                      Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(item._id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!visibleNotices.length && (
              <tr>
                <td colSpan={6} className="text-center">No data found.</td>
              </tr>
            )}
          </tbody>
        </table>

        {!showForm && (
          <button type="button" className="btn btn-primary" onClick={toggleForm}>
            Add Notice
          </button>
        )}
      </div>
    </div>
  );
}

export default Page;