import { useEffect, useState } from "react";
import { STOCK_LABEL } from "../data";

const SYNC_URL = import.meta.env.VITE_LOCAL_SYNC_URL || "http://localhost:3001";

export default function MedicineManager({ inv, setInv }) {
  const [q, setQ] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});

  const [showAdd, setShowAdd] = useState(false);
  const [newMed, setNewMed] = useState({
    name: "",
    generic: "",
    tags: "",
    price: "",
    isGeneric: true,
    stock: "In",
  });

  const flashMsg = (msg) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 2500);
  };

  useEffect(() => {
    fetch(`${SYNC_URL}/api/medicines`)
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) setInv(rows);
      })
      .catch(() => {});
  }, [setInv]);

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    if (!newMed.name.trim()) return;

    const parsedTags = newMed.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const payload = {
      name: newMed.name.trim(),
      generic: newMed.generic.trim() || newMed.name.trim(),
      tags: parsedTags,
      price: parseFloat(newMed.price) || 0,
      isGeneric: newMed.isGeneric,
      stock: newMed.stock,
    };

    try {
      const res = await fetch(`${SYNC_URL}/api/medicines`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setInv([{ id: data.id || Date.now(), ...payload }, ...inv]);
      flashMsg("Medicine successfully added to database");
    } catch (err) {}

    setNewMed({
      name: "",
      generic: "",
      tags: "",
      price: "",
      isGeneric: true,
      stock: "In",
    });
    setShowAdd(false);
  };

  const startEdit = (m) => {
    setEditingId(m.id);
    setEditDraft({
      name: m.name,
      generic: m.generic || "",
      tags: Array.isArray(m.tags) ? m.tags.join(", ") : "",
      price: String(m.price),
      isGeneric: m.isGeneric ?? true,
    });
  };

  const saveEdit = async (id) => {
    const parsedTags = editDraft.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const updatedFields = {
      name: editDraft.name.trim(),
      generic: editDraft.generic.trim(),
      tags: parsedTags,
      price: parseFloat(editDraft.price) || 0,
      isGeneric: editDraft.isGeneric,
    };

    await fetch(`${SYNC_URL}/api/medicines/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedFields),
    }).catch(() => {});

    setInv(
      inv.map((m) =>
        m.id === id
          ? {
              ...m,
              ...updatedFields,
              name: updatedFields.name || m.name,
              generic: updatedFields.generic || m.generic,
            }
          : m,
      ),
    );
    setEditingId(null);
    flashMsg("Medicine updated");
  };

  const deleteMedicine = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the medicine database?`)) return;
    await fetch(`${SYNC_URL}/api/medicines/${id}`, {
      method: "DELETE",
    }).catch(() => {});
    setInv(inv.filter((m) => m.id !== id));
    flashMsg("Medicine deleted");
  };

  const setStock = async (id, stock) => {
    await fetch(`${SYNC_URL}/api/medicines/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock }),
    }).catch(() => {});
    setInv(inv.map((m) => (m.id === id ? { ...m, stock } : m)));
    flashMsg("Stock updated");
  };

  const filtered = inv.filter((m) => {
    const query = q.toLowerCase();
    const tagStr = Array.isArray(m.tags) ? m.tags.join(" ") : "";
    return (
      m.name.toLowerCase().includes(query) ||
      (m.generic || "").toLowerCase().includes(query) ||
      tagStr.toLowerCase().includes(query)
    );
  });

  const n = (s) => inv.filter((m) => m.stock === s).length;

  return (
    <>
      <div className="top">
        <div>
          <h1>Medicine Management</h1>
          <div className="mut">
            Manage catalog names, symptom tags, prices, and stock synced to the
            mobile app.
            {savedMsg && (
              <b style={{ color: "var(--ok)", marginLeft: 8 }}>
                · ✓ {savedMsg}
              </b>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            className="search"
            placeholder="Search name, generic, or tag..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button
            type="button"
            className="btn pill"
            onClick={() => setShowAdd(!showAdd)}
          >
            {showAdd ? "Close Form" : "+ Add Medicine"}
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          className="card"
          onSubmit={handleAddMedicine}
          style={{ marginBottom: 16, display: "grid", gap: 10 }}
        >
          <h3>Add New Medicine to Database</h3>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              style={{ flex: 2, padding: 8 }}
              placeholder="Product / Brand Name (e.g. RiteMed Paracetamol 500mg)"
              required
              value={newMed.name}
              onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
            />
            <input
              style={{ flex: 2, padding: 8 }}
              placeholder="Generic Ingredient (e.g. Paracetamol 500mg)"
              value={newMed.generic}
              onChange={(e) =>
                setNewMed({ ...newMed, generic: e.target.value })
              }
            />
            <input
              style={{ width: 120, padding: 8 }}
              type="number"
              step="0.01"
              placeholder="Price (₱)"
              required
              value={newMed.price}
              onChange={(e) => setNewMed({ ...newMed, price: e.target.value })}
            />
          </div>
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <input
              style={{ flex: 1, padding: 8 }}
              placeholder="Symptom / Feeling Tags (comma-separated: fever, headache, lagnat)"
              value={newMed.tags}
              onChange={(e) => setNewMed({ ...newMed, tags: e.target.value })}
            />
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
              }}
            >
              <input
                type="checkbox"
                checked={newMed.isGeneric}
                onChange={(e) =>
                  setNewMed({ ...newMed, isGeneric: e.target.checked })
                }
              />
              FDA-Certified Generic
            </label>
            <button type="submit" className="btn pill">
              Save to Database
            </button>
          </div>
        </form>
      )}

      <div className="stats">
        <div className="stat">
          <span className="mut">Total Medicines</span>
          <b>{inv.length}</b>
        </div>
        {["In", "Low", "Out"].map((s) => (
          <div key={s} className="stat">
            <span className="mut">{STOCK_LABEL[s]}</span>
            <b>{n(s)}</b>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Medicine & Generic</th>
              <th>Symptom Tags</th>
              <th>Price</th>
              <th>Stock Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => {
              const isEditing = editingId === m.id;
              return (
                <tr key={m.id}>
                  <td>
                    {isEditing ? (
                      <div style={{ display: "grid", gap: 4 }}>
                        <input
                          style={{ padding: 5 }}
                          value={editDraft.name}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, name: e.target.value })
                          }
                        />
                        <input
                          style={{ padding: 5, fontSize: 12 }}
                          placeholder="Generic name"
                          value={editDraft.generic}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              generic: e.target.value,
                            })
                          }
                        />
                      </div>
                    ) : (
                      <>
                        <b>{m.name}</b>
                        {m.generic && m.generic !== m.name && (
                          <div className="mut" style={{ fontSize: 12 }}>
                            {m.generic}
                          </div>
                        )}
                      </>
                    )}
                  </td>

                  <td>
                    {isEditing ? (
                      <input
                        style={{ padding: 5, width: "100%" }}
                        placeholder="fever, pain, headache"
                        value={editDraft.tags}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, tags: e.target.value })
                        }
                      />
                    ) : Array.isArray(m.tags) && m.tags.length > 0 ? (
                      <div
                        style={{ display: "flex", flexWrap: "wrap", gap: 4 }}
                      >
                        {m.tags.map((t, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: 11,
                              padding: "2px 8px",
                              borderRadius: 99,
                              background: "#F3EFE6",
                              fontWeight: 600,
                            }}
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="mut" style={{ fontSize: 12 }}>
                        No tags
                      </span>
                    )}
                  </td>

                  <td>
                    {isEditing ? (
                      <input
                        style={{ padding: 5, width: 80 }}
                        type="number"
                        step="0.01"
                        value={editDraft.price}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, price: e.target.value })
                        }
                      />
                    ) : (
                      <b>₱{Number(m.price).toFixed(2)}</b>
                    )}
                  </td>

                  <td>
                    <div className="seg">
                      {["In", "Low", "Out"].map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={m.stock === s ? "on" : ""}
                          onClick={() => setStock(m.id, s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </td>

                  <td>
                    {isEditing ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn pill"
                          style={{ padding: "5px 12px", fontSize: 12 }}
                          onClick={() => saveEdit(m.id)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn pill"
                          style={{
                            padding: "5px 10px",
                            fontSize: 12,
                            background: "#6B7280",
                          }}
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn pill"
                          style={{ padding: "5px 12px", fontSize: 12 }}
                          onClick={() => startEdit(m)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn pill"
                          style={{
                            padding: "5px 12px",
                            fontSize: 12,
                            background: "var(--err)",
                          }}
                          onClick={() => deleteMedicine(m.id, m.name)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
