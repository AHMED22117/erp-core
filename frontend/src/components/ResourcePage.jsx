import { useCallback, useEffect, useState } from "react";
import api from "../api";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (!data) return "The request failed. Check your connection and try again.";
  if (typeof data === "string") return data;
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`)
    .join(" ");
}

export default function ResourcePage({ title, endpoint, columns, fields }) {
  const singular = title === "Inventory" ? "Product" : title.slice(0, -1);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [next, setNext] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [fieldOptions, setFieldOptions] = useState({});
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const role = localStorage.getItem("role");
  const canWrite = role === "admin" || role === "manager";
  const canDelete = role === "admin";

  const load = useCallback(async (url = null) => {
    setLoading(true);
    setError("");
    try {
      const response = url
        ? await api.get(url)
        : await api.get(`/${endpoint}/`, { params: search ? { search } : {} });
      setRows(response.data.results || []);
      setNext(response.data.next);
      setPrevious(response.data.previous);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [endpoint, search]);

  useEffect(() => {
    const timeout = window.setTimeout(() => load(), search ? 250 : 0);
    return () => window.clearTimeout(timeout);
  }, [load, search]);

  useEffect(() => {
    let active = true;
    const optionFields = fields.filter((field) => field.optionsEndpoint);
    Promise.all(optionFields.map(async (field) => {
      const { data } = await api.get(`/${field.optionsEndpoint}/`);
      return [field.name, data.results || []];
    }))
      .then((entries) => {
        if (active) setFieldOptions(Object.fromEntries(entries));
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      });
    return () => { active = false; };
  }, [fields]);

  function resetForm() {
    setEditingId(null);
    setForm({});
  }

  function startEdit(row) {
    const values = {};
    for (const field of fields) values[field.name] = row[field.name] ?? field.defaultValue ?? "";
    setForm(values);
    setEditingId(row.id);
    document.getElementById("resource-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field.name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {};
    for (const field of fields) {
      const value = form[field.name] ?? field.defaultValue ?? "";
      payload[field.name] = value === "" && field.nullable ? null : value;
    }

    try {
      if (editingId) {
        await api.patch(`/${endpoint}/${editingId}/`, payload);
      } else {
        await api.post(`/${endpoint}/`, payload);
      }
      resetForm();
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete "${row.name || row.email || `record ${row.id}`}"?`)) return;
    setError("");
    try {
      await api.delete(`/${endpoint}/${row.id}/`);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE</p><h1>{title}</h1><p className="muted">Manage and keep your {title.toLowerCase()} records up to date.</p></div>
        {canWrite && <button className="primary-button" onClick={() => { resetForm(); document.getElementById("resource-form")?.scrollIntoView({ behavior: "smooth" }); }}>＋ Add {singular}</button>}
      </div>
      {error && <div className="notice error-notice" role="alert">{error}</div>}
      {canWrite && (
        <section className="panel form-panel" id="resource-form">
          <div className="panel-heading"><div><h2>{editingId ? `Edit ${singular.toLowerCase()}` : `Add ${singular.toLowerCase()}`}</h2><p>Fields marked required must be filled in.</p></div>{editingId && <button className="quiet-button" onClick={resetForm}>Cancel edit</button>}</div>
          <form className="resource-form" onSubmit={submit}>
            {fields.map((field) => (
              <label className={`field ${field.type === "checkbox" ? "checkbox-field" : ""}`} key={field.name}>
                {field.type === "checkbox" ? (
                  <>
                    <input type="checkbox" checked={Boolean(form[field.name] ?? field.defaultValue ?? false)} onChange={(event) => updateField(field, event.target.checked)} />
                    <span>{field.label}</span>
                  </>
                ) : (
                  <>
                    <span>{field.label}{field.required && <em> *</em>}</span>
                    {field.type === "select" ? (
                      <select value={form[field.name] ?? ""} required={field.required} onChange={(event) => updateField(field, event.target.value)}>
                        <option value="">Select a department</option>
                        {(fieldOptions[field.name] || []).map((option) => <option value={option.id} key={option.id}>{option[field.optionLabel || "name"]}</option>)}
                      </select>
                    ) : (
                      <input
                        type={field.type || "text"}
                        value={form[field.name] ?? field.defaultValue ?? ""}
                        required={field.required}
                        min={field.min}
                        step={field.step}
                        onChange={(event) => updateField(field, event.target.value)}
                      />
                    )}
                  </>
                )}
              </label>
            ))}
            <div className="form-actions"><button className="primary-button" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Add record"}</button></div>
          </form>
        </section>
      )}
      <section className="panel list-panel">
        <div className="list-toolbar">
          <div><h2>All {title.toLowerCase()}</h2><p>{loading ? "Loading records…" : `${rows.length} record${rows.length === 1 ? "" : "s"} on this page`}</p></div>
          <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label={`Search ${title}`} placeholder={`Search ${title.toLowerCase()}…`} value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        </div>
        {loading ? <div className="loading-state"><span className="spinner" /> Loading records…</div> : rows.length === 0 ? (
          <div className="empty-state"><span className="empty-icon">⌕</span><strong>No records found</strong><span>{search ? "Try changing your search." : "Add your first record using the form above."}</span></div>
        ) : (
          <div className="table-scroll"><table><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}{(canWrite || canDelete) && <th className="actions-heading">Actions</th>}</tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? "—"}</td>)}
                {(canWrite || canDelete) && <td className="row-actions">{canWrite && <button className="table-action" onClick={() => startEdit(row)}>Edit</button>}{canDelete && <button className="table-action danger-action" onClick={() => remove(row)}>Delete</button>}</td>}
              </tr>
            ))}</tbody>
          </table></div>
        )}
        <div className="pagination">
          <button className="quiet-button" disabled={!previous || loading} onClick={() => load(previous)}>← Previous</button>
          <button className="quiet-button" disabled={!next || loading} onClick={() => load(next)}>Next →</button>
        </div>
      </section>
    </>
  );
}
