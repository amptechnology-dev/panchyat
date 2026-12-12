"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import swal from "sweetalert";
import {
  FaUsers, FaHome, FaMapMarkedAlt, FaTree, FaSchool, FaHospital, FaRoad, FaTint,
  FaLightbulb, FaSeedling, FaStore, FaUniversity, FaBuilding, FaUserGraduate,
  FaChild, FaFemale, FaMale, FaVoteYea, FaToilet, FaTractor,
} from "react-icons/fa";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/counter`;

const ICONS = {
  "fas fa-users": FaUsers,
  "fas fa-home": FaHome,
  "fas fa-map-marked-alt": FaMapMarkedAlt,
  "fas fa-tree": FaTree,
  "fas fa-school": FaSchool,
  "fas fa-hospital": FaHospital,
  "fas fa-road": FaRoad,
  "fas fa-tint": FaTint,
  "fas fa-lightbulb": FaLightbulb,
  "fas fa-seedling": FaSeedling,
  "fas fa-store": FaStore,
  "fas fa-university": FaUniversity,
  "fas fa-building": FaBuilding,
  "fas fa-user-graduate": FaUserGraduate,
  "fas fa-child": FaChild,
  "fas fa-female": FaFemale,
  "fas fa-male": FaMale,
  "fas fa-vote-yea": FaVoteYea,
  "fas fa-toilet": FaToilet,
  "fas fa-tractor": FaTractor,
};

const EMPTY = { icon: "fas fa-users", text: "", value: "" };

function Page() {
  const [counters, setCounters] = useState([]);
  const [formData, setFormData] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchCounters();
  }, []);

  const fetchCounters = async () => {
    try {
      const res = await axios.get(`${API}/list`, { withCredentials: true });
      setCounters(res.data?.data?.counter || []);
    } catch (error) {
      console.error("Error fetching counters:", error);
    }
  };

  const resetForm = () => {
    setFormData(EMPTY);
    setEditId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API}/update/${editId}`, formData, { withCredentials: true });
      } else {
        await axios.post(`${API}/insert`, formData, { withCredentials: true });
      }
      swal("Success", editId ? "Counter updated!" : "Counter added!", "success");
      resetForm();
      fetchCounters();
    } catch (error) {
      swal("Error", error.response?.data?.message || "Counter not saved!", "error");
    }
  };

  const handleEdit = (item) => {
    setFormData({ icon: item.icon || EMPTY.icon, text: item.text, value: item.value });
    setEditId(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const ok = await swal({ title: "Are you sure?", icon: "warning", buttons: true, dangerMode: true });
    if (!ok) return;
    try {
      await axios.delete(`${API}/delete/${id}`, { withCredentials: true });
      if (id === editId) resetForm();
      fetchCounters();
    } catch {
      swal("Error", "Delete failed!", "error");
    }
  };

  return (
    <div className="container pt-3">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit" : "Add"} Counter</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Icon</label>
          <div className="d-flex flex-wrap">
            {Object.entries(ICONS).map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                title={key.replace("fas fa-", "")}
                aria-pressed={formData.icon === key}
                className={`btn mr-2 mb-2 ${formData.icon === key ? "btn-primary" : "btn-outline-secondary"}`}
                onClick={() => setFormData((prev) => ({ ...prev, icon: key }))}
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Text</label>
          <input className="form-control" name="text" maxLength={40} value={formData.text} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Value</label>
          <input type="number" min="0" className="form-control" name="value" value={formData.value} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn btn-primary mr-2">{editId ? "Update" : "Submit"}</button>
        <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
      </form>
      <hr />

      <h2 style={{ color: "#007bff" }}>Counters</h2>
      <table className="table table-responsive">
        <thead>
          <tr><th>Icon</th><th>Text</th><th>Value</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {counters.map((item) => {
            const Icon = ICONS[item.icon] || FaUsers;
            return (
              <tr key={item._id}>
                <td><Icon size={20} /></td>
                <td>{item.text}</td>
                <td>{item.value}</td>
                <td>
                  <button className="btn btn-primary mr-2" onClick={() => handleEdit(item)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(item._id)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default Page;