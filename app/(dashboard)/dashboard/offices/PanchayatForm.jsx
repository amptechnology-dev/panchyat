"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/office`;

const DETAILS = [
  ["address", "Office Address"],
  ["block", "Panchayat Samiti (Block)"],
  ["district", "Zilla Parishad (District)"],
  ["state", "State"],
  ["pin_code", "PIN Code"],
  ["gp_code", "GP Code (LGD)"],
  ["total_area", "Total Area (e.g. 25 sq km)"],
  ["established", "Established Year"],
  ["main_occupation", "Main Occupation"],
  ["office_hours", "Office Hours"],
];

const BEARERS = [
  ["pradhan", "Pradhan"],
  ["upa_pradhan", "Upa-Pradhan"],
  ["secretary", "Secretary"],
];

const imageUrl = (src) =>
  /^https?:\/\//i.test(src) ? src : `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${src.replace(/^public\//, "")}`;

export default function PanchayatForm() {
  const [form, setForm] = useState({});
  const [files, setFiles] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await axios.get(`${API}/list`, { withCredentials: true });
      setForm(res.data?.data || {});
    } catch (error) {
      console.error("Panchayat details load failed:", error);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleFile = (e) => {
    const { name, files: list } = e.target;
    const file = list[0];
    if (file && file.size > 1024 * 1024) {
      e.target.value = "";
      return swal("Error", "Image must be under 1 MB.", "error");
    }
    setFiles((p) => ({ ...p, [name]: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.target;
    const body = new FormData();

    DETAILS.forEach(([key]) => body.append(key, form[key] || ""));
    BEARERS.forEach(([key]) => {
      body.append(`${key}_name`, form[`${key}_name`] || "");
      body.append(`${key}_mobile`, form[`${key}_mobile`] || "");
      if (files[`${key}_image`]) body.append(`${key}_image`, files[`${key}_image`]);
    });

    try {
      setSaving(true);
      await axios.put(`${API}/panchayat`, body, { withCredentials: true });
      swal("Success", "Details saved!", "success");
      setFiles({});
      formEl.reset();
      load();
    } catch (error) {
      swal("Error", error.response?.data?.message || "Not saved!", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pb-4">
      <h2 style={{ color: "#007bff" }}>Panchayat Details</h2>
      <div className="row">
        {DETAILS.map(([name, label]) => (
          <div key={name} className="form-group col-md-6">
            <label>{label}</label>
            <input className="form-control" name={name} value={form[name] || ""} onChange={handleChange} />
          </div>
        ))}
      </div>

      <h4 style={{ color: "#007bff" }}>Office Bearers</h4>
      <div className="row">
        {BEARERS.map(([key, label]) => (
          <div key={key} className="col-md-4">
            <div className="form-group">
              <label>{label} Name</label>
              <input className="form-control" name={`${key}_name`} value={form[`${key}_name`] || ""} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>{label} Mobile</label>
              <input type="tel" maxLength={10} className="form-control" name={`${key}_mobile`} value={form[`${key}_mobile`] || ""} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>{label} Photo (max 1 MB)</label>
              <input type="file" className="form-control" name={`${key}_image`} accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
              {form[`${key}_image`] && (
                <img src={imageUrl(form[`${key}_image`])} alt={label} width={70} height={70} className="mt-2" style={{ objectFit: "cover", borderRadius: "50%" }} />
              )}
            </div>
          </div>
        ))}
      </div>

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? "Saving..." : "Save Details"}
      </button>
    </form>
  );
}