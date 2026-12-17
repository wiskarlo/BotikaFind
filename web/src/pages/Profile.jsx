import { useState } from "react";

const SYNC_URL = import.meta.env.VITE_LOCAL_SYNC_URL || "http://localhost:3001";

export default function Profile({ user, setUser, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    prc: user.prc || "",
    branch: user.branch || "",
    contact: user.contact || "",
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const updated = {
      name: form.name.trim() || user.name,
      email: form.email.trim() || user.email,
      prc: form.prc.trim() || user.prc,
      branch: form.branch.trim(),
      contact: form.contact.trim(),
    };

    try {
      if (user.id) {
        await fetch(`${SYNC_URL}/api/pharmacists/${user.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        });
      }
      setUser({ ...user, ...updated });
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { key: "prc", label: "PRC License No.", prefix: "RPh #" },
    { key: "contact", label: "Mobile No" },
    { key: "branch", label: "Assigned Branch" },
    { key: "email", label: "Email Address" },
  ];

  return (
    <div style={{ maxWidth: 520, margin: "12px auto 40px", padding: "0 12px" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          marginBottom: 22,
        }}
      >
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: "50%",
            background: "#1E3B2F",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 20px rgba(30, 59, 47, 0.18)",
            marginBottom: 12,
          }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        </div>

        {editing ? (
          <input
            aria-label="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={{
              fontSize: 20,
              fontWeight: 800,
              textAlign: "center",
              padding: "6px 12px",
              borderRadius: 12,
              border: "1px solid #1E3B2F",
              marginBottom: 4,
            }}
          />
        ) : (
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>
            {user.name}
          </h2>
        )}

        <div className="mut" style={{ marginTop: 2 }}>
          {user.email}
        </div>

        {saved && (
          <div
            style={{
              marginTop: 8,
              fontSize: 12,
              fontWeight: 700,
              color: "var(--ok)",
            }}
          >
            ✓ Profile details saved successfully!
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: 1.2,
          color: "#5C6B63",
          marginBottom: 10,
          textTransform: "uppercase",
        }}
      >
        Pharmacist Credentials & Details
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {fields.map(({ key, label, prefix }) => (
          <div
            key={key}
            className="card"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 18px",
              margin: 0,
              gap: 12,
            }}
          >
            <span style={{ fontWeight: 800, fontSize: 13 }}>{label}:</span>
            {editing ? (
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                style={{
                  flex: 1,
                  textAlign: "right",
                  fontSize: 13,
                  padding: "6px 10px",
                  borderRadius: 10,
                  border: "1px solid #D1D5DB",
                }}
              />
            ) : (
              <span
                style={{ fontSize: 13, fontWeight: 600, textAlign: "right" }}
              >
                {prefix ? `${prefix}${form[key]}` : form[key]}
              </span>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
        <button
          type="button"
          className="btn pill"
          disabled={saving}
          style={{
            flex: 1,
            padding: "13px 16px",
            fontWeight: 800,
            letterSpacing: 0.5,
            background: "#1E3B2F",
            color: "#FFFFFF",
            border: "none",
          }}
          onClick={() => (editing ? handleSave() : setEditing(true))}
        >
          {saving ? "SAVING..." : editing ? "SAVE" : "EDIT INFO"}
        </button>

        {editing ? (
          <button
            type="button"
            className="btn pill"
            style={{
              flex: 1,
              padding: "13px 16px",
              fontWeight: 800,
              letterSpacing: 0.5,
              background: "#6B7280",
              color: "#FFFFFF",
              border: "none",
            }}
            onClick={() => {
              setForm({
                name: user.name || "",
                email: user.email || "",
                prc: user.prc || "",
                branch:
                  user.branch || "",
                contact: user.contact || "",
              });
              setEditing(false);
            }}
          >
            CANCEL
          </button>
        ) : (
          <button
            type="button"
            className="btn pill"
            style={{
              flex: 1,
              padding: "13px 16px",
              fontWeight: 800,
              letterSpacing: 0.5,
              background: "#991B1B",
              color: "#FFFFFF",
              border: "none",
            }}
            onClick={onLogout}
          >
            LOG OUT
          </button>
        )}
      </div>
    </div>
  );
}
