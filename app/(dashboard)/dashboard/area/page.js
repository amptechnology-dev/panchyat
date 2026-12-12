"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/area`;
const config = { withCredentials: true };
const blank = {
  section: "school",
  group: "",
  name: "",
  location: "",
  hours: "",
  phone: "",
  map: "",
  students: 0,
  teachers: 0,
  image: null,
};
const types = ["Primary", "Junior High", "High School", "Higher Secondary"];
const icons = [
  "hospital",
  "clinic-medical",
  "ambulance",
  "baby-carriage",
  "leaf",
  "pills",
  "paw",
  "syringe",
  "child",
  "book",
  "book-reader",
  "chalkboard-teacher",
  "landmark",
  "futbol",
];
const showError = (e) =>
  swal("Error", e.response?.data?.message || "Something went wrong", "error");

function Rows({ title, rows, columns, onChange, empty }) {
  const set = (i, k, v) =>
    onChange(rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)));
  return (
    <div className="mb-4">
      <h5>{title}</h5>
      {rows.map((r, i) => (
        <div className="d-flex mb-2" key={r._id || i}>
          {columns.map(([k, label, options]) =>
            options ? (
              <select
                key={k}
                className="form-control mr-2"
                value={r[k]}
                disabled={k === "section" && !!r._id}
                onChange={(e) => set(i, k, e.target.value)}
              >
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                key={k}
                className="form-control mr-2"
                placeholder={label}
                value={r[k] ?? ""}
                onChange={(e) => set(i, k, e.target.value)}
              />
            ),
          )}
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onChange(rows.filter((_, n) => n !== i))}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => onChange([...rows, { ...empty }])}
      >
        + Add
      </button>
    </div>
  );
}

export default function Page() {
  const [summary, setSummary] = useState({
    population: {},
    healthStats: [],
    groups: [],
  });
  const [places, setPlaces] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = async (withSummary) => {
    const {
      places: list,
      population = {},
      healthStats = [],
      groups = [],
    } = (await axios.get(API, config)).data.data;
    setPlaces(list);
    if (withSummary) setSummary({ population, healthStats, groups });
  };
  useEffect(() => {
    load(true).catch(showError);
  }, []);

  const run = async (action) => {
    setBusy(true);
    try {
      await action();
      swal("Success", "Done!", "success");
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };
  const reset = () => {
    setForm(blank);
    setEditId(null);
    setFileKey((k) => k + 1);
  };
  const change = (e) => {
    const { name, value, files } = e.target;
    setForm((f) => ({
      ...f,
      [name]: files ? files[0] : value,
      ...(name === "section" && { group: "" }),
    }));
  };

  const saveSummary = () => {
    const data = {
      population: summary.population,
      healthStats: summary.healthStats.filter((s) => s.label?.trim()),
      groups: summary.groups.filter((g) => g.label?.trim()),
    };
    const { male, female } = data.population;
    if (!Number(male) && !Number(female)) {
      return swal("please put male and female population");
    }
    run(async () => {
      await axios.put(API, data, config);
      await load(true);
    });
  };

  const submit = (e) => {
    e.preventDefault();
    if (form.image?.size > 512 * 1024)
      return swal("Image 512KB must be less than");
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => v !== null && body.append(k, v));
    run(async () => {
      if (editId)
        await axios.put(`${API}/place/update/${editId}`, body, config);
      else await axios.post(`${API}/place/insert`, body, config);
      reset();
      await load();
    });
  };

  const remove = async (id) => {
    if (
      !(await swal({ title: "Are you sure?", buttons: true, dangerMode: true }))
    )
      return;
    run(async () => {
      await axios.delete(`${API}/place/delete/${id}`, config);
      if (id === editId) reset();
      await load();
    });
  };

  const options =
    form.section === "school"
      ? types.map((t) => [t, t])
      : summary.groups
          .filter((g) => g._id && g.section === form.section)
          .map((g) => [g._id, g.label]);
  const groupName = (p) =>
    summary.groups.find((g) => g._id === p.group)?.label || p.group;

  return (
    <div className="container mt-5 mb-5">
      <h3>Population</h3>
      <div className="row mb-3">
        {["male", "female", "sc", "st", "households", "literacy"].map((k) => (
          <div className="col-md-4 mb-2" key={k}>
            <label className="text-capitalize">{k}</label>
            <input
              className="form-control"
              type={k === "literacy" ? "text" : "number"}
              min={0}
              value={summary.population[k] ?? ""}
              onChange={(e) =>
                setSummary({
                  ...summary,
                  population: { ...summary.population, [k]: e.target.value },
                })
              }
            />
          </div>
        ))}
      </div>
      <Rows
        title="Health numbers"
        rows={summary.healthStats}
        empty={{ label: "", value: "" }}
        columns={[
          ["label", "Label (Doctors)"],
          ["value", "Value (6)"],
        ]}
        onChange={(healthStats) => setSummary({ ...summary, healthStats })}
      />
      <Rows
        title="Categories (section, name, icon, count)"
        rows={summary.groups}
        empty={{
          section: "health",
          label: "",
          icon: "fas fa-hospital",
          count: 0,
        }}
        columns={[
          ["section", "", ["health", "institution"]],
          ["label", "Name"],
          ["icon", "", icons.map((i) => `fas fa-${i}`)],
          ["count", "Count"],
        ]}
        onChange={(groups) => setSummary({ ...summary, groups })}
      />
      <button
        type="button"
        className="btn btn-primary"
        onClick={saveSummary}
        disabled={busy}
      >
        Save details
      </button>

      <hr />
      <h3>{editId ? "Edit" : "Add"} School / Place</h3>
      <form onSubmit={submit}>
        <select
          className="form-control mb-2"
          name="section"
          value={form.section}
          onChange={change}
        >
          <option value="school">School</option>
          <option value="health">Health</option>
          <option value="institution">Other institution</option>
        </select>
        <select
          className="form-control mb-2"
          name="group"
          value={form.group}
          onChange={change}
          required
        >
          <option value="">Select type / category</option>
          {options.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {[
          "name",
          "location",
          "map",
          ...(form.section === "school"
            ? ["students", "teachers"]
            : ["hours", "phone"]),
        ].map((k) => (
          <input
            key={k}
            className="form-control mb-2"
            name={k}
            placeholder={k === "map" ? "Google Maps link" : k}
            type={["students", "teachers"].includes(k) ? "number" : "text"}
            min={0}
            value={form[k]}
            onChange={change}
            required={k === "name"}
          />
        ))}
        <input
          key={fileKey}
          type="file"
          className="form-control mb-2"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          onChange={change}
        />
        <button type="submit" className="btn btn-primary mr-2" disabled={busy}>
          {editId ? "Update" : "Submit"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={reset}>
          Cancel
        </button>
      </form>

      <table className="table table-responsive mt-4">
        <thead>
          <tr>
            <th>Name</th>
            <th>Section</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {places.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.section}</td>
              <td>{groupName(p)}</td>
              <td>
                <button
                  type="button"
                  className="btn btn-primary mr-2"
                  onClick={() => {
                    setForm(
                      Object.fromEntries(
                        Object.keys(blank).map((k) => [
                          k,
                          k === "image" ? null : (p[k] ?? blank[k]),
                        ]),
                      ),
                    );
                    setEditId(p._id);
                    setFileKey((k) => k + 1);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => remove(p._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
