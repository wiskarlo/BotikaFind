import { useEffect, useState } from "react";

const SYNC_URL = import.meta.env.VITE_LOCAL_SYNC_URL || "http://localhost:3001";

const getInitials = (name = "") => {
  const clean = name.includes("@") ? name.split("@")[0] : name;
  const parts = clean
    .replace(/[^a-zA-Z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "U.";
  return parts.map((p) => p[0].toUpperCase() + ".").join("");
};

export default function RxQueue({ queue, setQueue, user }) {
  const [subTab, setSubTab] = useState("validating"); 
  const [sel, setSel] = useState(null);
  const [z, setZ] = useState(1);
  const [rot, setRot] = useState(0);
  const [rphNote, setRphNote] = useState("");
  const [editedItems, setEditedItems] = useState([]);
  const [changingVerdict, setChangingVerdict] = useState(false);

  useEffect(() => {
    let live = true;
    const fetchMobileScans = async () => {
      try {
        const res = await fetch(`${SYNC_URL}/api/scans`);
        if (!res.ok || !live) return;
        const remoteScans = await res.json();

        const mapped = remoteScans.map((s) => ({
          id: s.id,
          patient: getInitials(s.patientName || s.userEmail || "Patient"),
          at: new Date(s.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status:
            s.status === "Pending review"
              ? "Pending"
              : s.status === "Approved"
                ? "Accepted"
                : s.status,
          by: s.verifiedBy || "",
          pharmacistNote: s.pharmacistNote || "",
          imageBase64: s.imageBase64 || null,
          isRemote: true,
          items: (s.items || []).map((i) => ({
            n: i.n || "",
            d: i.d || "",
            q: i.q || "1",
            f:
              i.readable === false
                ? `Unclear: ${i.note || "Needs RPh check"}`
                : "✓ AI Readable",
            readable: i.readable !== false,
          })),
        }));

        setQueue(mapped);
      } catch (e) {}
    };

    fetchMobileScans();
    const timer = setInterval(fetchMobileScans, 3000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [setQueue]);

  const validatingList = queue.filter((r) => r.status === "Pending");
  const historyList = queue.filter((r) => r.status !== "Pending");
  const visibleList = subTab === "validating" ? validatingList : historyList;

  const cur = visibleList.find((r) => r.id === sel) || visibleList[0] || null;
  const countByStatus = (s) => queue.filter((r) => r.status === s).length;

  useEffect(() => {
    if (cur) {
      setEditedItems(cur.items.map((item) => ({ ...item })));
      setRphNote(cur.pharmacistNote || "");
      setZ(1);
      setRot(0);
      setChangingVerdict(false);
    }
  }, [cur?.id, subTab]);

  const updateItemField = (idx, field, val) => {
    setEditedItems((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, [field]: val, readable: true } : item,
      ),
    );
  };

  const decide = async (newStatus) => {
    if (!cur) return;

    const updatedQueue = queue.map((r) =>
      r.id === cur.id
        ? {
            ...r,
            items: editedItems,
            status: newStatus,
            by: user.prc,
            pharmacistNote: rphNote,
          }
        : r,
    );
    setQueue(updatedQueue);
    setChangingVerdict(false);

    if (cur.isRemote) {
      const mobileStatus = newStatus === "Accepted" ? "Approved" : newStatus;
      try {
        await fetch(`${SYNC_URL}/api/scans/${cur.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: mobileStatus,
            items: editedItems.map((i) => ({
              n: i.n,
              d: i.d,
              q: i.q,
              readable: true,
              note: "",
            })),
            pharmacistNote: rphNote,
            rphId: user.id || null,
          }),
        });
      } catch (e) {}
    }
  };

  const handleDeleteScan = async (id) => {
    if (!window.confirm(`Delete prescription ${id} permanently?`)) return;
    try {
      await fetch(`${SYNC_URL}/api/scans/${id}`, { method: "DELETE" });
    } catch (e) {}
    setQueue((prev) => prev.filter((item) => item.id !== id));
    if (sel === id) setSel(null);
  };

  const canEditFields = cur?.status === "Pending" || changingVerdict;

  return (
    <>
      <div className="top">
        <div>
          <h1>Rx Queue</h1>
          <div className="mut">
            Validate incoming prescriptions or review and update past verdicts
            (RA 10918).
          </div>
        </div>

        <div
          style={{
            display: "inline-flex",
            background: "#EAE5D9",
            padding: 4,
            borderRadius: 999,
            gap: 4,
          }}
        >
          {[
            ["validating", `Validating (${validatingList.length})`],
            ["history", `History (${historyList.length})`],
          ].map(([key, label]) => {
            const active = subTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSubTab(key)}
                style={{
                  border: "none",
                  borderRadius: 999,
                  padding: "8px 18px",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  background: active ? "#1E3B2F" : "transparent",
                  color: active ? "#FFFFFF" : "#1E3B2F",
                  transition: "all 0.15s ease",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="stats">
        {["Pending", "Accepted", "Rejected"].map((s) => (
          <div key={s} className="stat">
            <span className="mut">{s}</span>
            <b>{countByStatus(s)}</b>
          </div>
        ))}
      </div>

      {!cur ? (
        <div className="card">
          <p className="mut">
            {subTab === "validating"
              ? "All caught up! No pending prescriptions awaiting validation."
              : "No verified or rejected prescriptions in history yet."}
          </p>
        </div>
      ) : (
        <div className="split">
          <div>
            {visibleList.map((r) => {
              const hasUnclear = r.items.some((i) => i.readable === false);
              return (
                <div
                  key={r.id}
                  className={"card item " + (r.id === cur.id ? "sel" : "")}
                  onClick={() => setSel(r.id)}
                >
                  <div className="row">
                    <b>{r.patient}</b>
                    <span className={"chip " + r.status}>{r.status}</span>
                  </div>
                  <div className="mut">
                    {r.at} · {r.items.length} item
                    {r.items.length > 1 ? "s" : ""}
                    {hasUnclear && r.status === "Pending"
                      ? " · Unclear handwriting"
                      : ""}
                    {r.by ? ` · ${r.by}` : ""}
                  </div>
                  <div>
                    {r.items.map((i) => i.n || "Unreadable Rx").join(", ")}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card">
            <div
              className="rxbox"
              style={{
                overflow: z > 1 ? "auto" : "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 360,
                maxHeight: 560,
                height: "auto",
                padding: 12,
                background: "#f4f1ea",
              }}
            >
              {cur.imageBase64 ? (
                <img
                  src={`data:image/jpeg;base64,${cur.imageBase64}`}
                  alt="Uploaded prescription"
                  style={{
                    width: "100%",
                    height: "auto",
                    maxHeight: z === 1 ? 520 : "none",
                    objectFit: "contain",
                    borderRadius: 8,
                    transform: `scale(${z}) rotate(${rot}deg)`,
                    transformOrigin: "center center",
                    transition: "transform 0.2s ease",
                  }}
                />
              ) : (
                <div
                  className="paper"
                  style={{ transform: `scale(${z}) rotate(${rot}deg)` }}
                >
                  Rx
                  <br />
                  {cur.items.map((i, idx) => (
                    <div key={idx}>
                      {i.n} {i.d} #{i.q}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="tools">
              <button
                type="button"
                onClick={() => setZ(Math.min(2.2, +(z + 0.2).toFixed(1)))}
              >
                Zoom in
              </button>
              <button
                type="button"
                onClick={() => setZ(Math.max(0.6, +(z - 0.2).toFixed(1)))}
              >
                Zoom out
              </button>
              <button type="button" onClick={() => setRot((rot + 90) % 360)}>
                Rotate
              </button>
            </div>

            <h3>Prescribed Medicines</h3>
            {editedItems.map((i, idx) => (
              <div
                key={idx}
                className="drug"
                style={{
                  flexDirection: "column",
                  alignItems: "stretch",
                  gap: 6,
                  padding: 10,
                  borderRadius: 10,
                  background:
                    i.readable === false && canEditFields
                      ? "#FEF3C7"
                      : "transparent",
                  border:
                    i.readable === false && canEditFields
                      ? "1px solid #F59E0B"
                      : "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input type="checkbox" defaultChecked />
                  <span className="mut" style={{ fontWeight: 700 }}>
                    {i.f}
                  </span>
                </div>

                {canEditFields ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input
                      style={{ flex: 2, padding: 6 }}
                      placeholder="Verified drug name"
                      value={i.n}
                      onChange={(e) =>
                        updateItemField(idx, "n", e.target.value)
                      }
                    />
                    <input
                      style={{ flex: 1, padding: 6 }}
                      placeholder="Dosage"
                      value={i.d}
                      onChange={(e) =>
                        updateItemField(idx, "d", e.target.value)
                      }
                    />
                    <input
                      style={{ width: 60, padding: 6 }}
                      placeholder="Qty"
                      value={i.q}
                      onChange={(e) =>
                        updateItemField(idx, "q", e.target.value)
                      }
                    />
                  </div>
                ) : (
                  <span>
                    <b>
                      {i.n} {i.d}
                    </b>{" "}
                    · Qty {i.q}
                  </span>
                )}
              </div>
            ))}

            {canEditFields ? (
              <>
                <div style={{ marginTop: 12 }}>
                  <label
                    className="mut"
                    style={{ display: "block", marginBottom: 4 }}
                  >
                    Pharmacist Note (synced to patient mobile app)
                  </label>
                  <input
                    style={{ width: "100%", padding: 8 }}
                    placeholder="e.g., Verified dosage; Patient advised to take after meals"
                    value={rphNote}
                    onChange={(e) => setRphNote(e.target.value)}
                  />
                </div>

                <div className="dec">
                  <button
                    type="button"
                    style={{ background: "var(--ok)" }}
                    onClick={() => decide("Accepted")}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    style={{ background: "var(--err)" }}
                    onClick={() => decide("Rejected")}
                  >
                    Reject
                  </button>
                  {changingVerdict && (
                    <button
                      type="button"
                      style={{ background: "#6B7280" }}
                      onClick={() => setChangingVerdict(false)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div style={{ marginTop: 14 }}>
                <p className="mut">
                  Verdict: <b>{cur.status}</b> by {cur.by || `RPh #${user.prc}`}
                  .{cur.pharmacistNote ? ` Note: "${cur.pharmacistNote}"` : ""}
                </p>
                <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn pill"
                    onClick={() => setChangingVerdict(true)}
                  >
                    Change Verdict / Edit Details
                  </button>
                  <button
                    type="button"
                    className="btn pill"
                    style={{ background: "var(--err)", color: "#fff" }}
                    onClick={() => handleDeleteScan(cur.id)}
                  >
                    Delete Prescription
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
