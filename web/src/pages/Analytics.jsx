import { demand as baseDemand } from "../data";

export default function Analytics({ inv, queue = [] }) {
  const uniquePatients = new Set(
    queue.map((r) => (r.patient || "").trim().toLowerCase()).filter(Boolean),
  );
  const totalScans = queue.length;
  const approvedCount = queue.filter((r) => r.status === "Accepted").length;
  const reviewedCount = queue.filter((r) => r.status !== "Pending").length;
  const approvalRate =
    reviewedCount > 0 ? Math.round((approvedCount / reviewedCount) * 100) : 100;

  const scanCounts = new Map();
  queue.forEach((rx) => {
    (rx.items || []).forEach((item) => {
      if (!item.n) return;
      const key = `${item.n} ${item.d || ""}`.trim();
      scanCounts.set(key, (scanCounts.get(key) || 0) + 1);
    });
  });
  const mostScanned = Array.from(scanCounts.entries()).sort(
    (a, b) => b[1] - a[1],
  );
  const maxScan = mostScanned[0]?.[1] || 1;

  const requestCounts = new Map(baseDemand);
  scanCounts.forEach((count, key) => {
    const matched = Array.from(requestCounts.keys()).find(
      (k) => k.toLowerCase() === key.toLowerCase(),
    );
    const targetKey = matched || key;
    requestCounts.set(targetKey, (requestCounts.get(targetKey) || 0) + count);
  });
  const mostRequested = Array.from(requestCounts.entries()).sort(
    (a, b) => b[1] - a[1],
  );
  const maxReq = mostRequested[0]?.[1] || 1;

  const totalInteractions =
    mostRequested.reduce((sum, [, v]) => sum + v, 0) + totalScans;

  const isOut = (name) =>
    inv.some(
      (m) =>
        m.stock === "Out" &&
        (m.name.toLowerCase().includes(name.toLowerCase()) ||
          name.toLowerCase().includes(m.name.toLowerCase())),
    );

  const restockNeeded = mostRequested.filter(([name]) => isOut(name));

  return (
    <>
      <div className="top">
        <div>
          <h1>Platform Analytics</h1>
          <div className="mut">
            Real-time medicine demand, OCR scan frequency, user activity, and
            stock alerts.
          </div>
        </div>
      </div>

      {/* Top KPI Summary Cards */}
      <div className="stats">
        <div className="stat">
          <span className="mut">Total Interactions</span>
          <b>{totalInteractions}</b>
        </div>
        <div className="stat">
          <span className="mut">Active Users / Patients</span>
          <b>{uniquePatients.size}</b>
        </div>
        <div className="stat">
          <span className="mut">Prescriptions Scanned</span>
          <b>{totalScans}</b>
        </div>
        <div className="stat">
          <span className="mut">RPh Approval Rate</span>
          <b>{approvalRate}%</b>
        </div>
        <div className="stat">
          <span className="mut">Restock Alerts</span>
          <b style={{ color: restockNeeded.length ? "var(--err)" : "inherit" }}>
            {restockNeeded.length}
          </b>
        </div>
      </div>

      <div className="split" style={{ alignItems: "start" }}>
        <div className="card bars">
          <h3 style={{ marginBottom: 14 }}>
            Most Requested Medicines (Search + Rx)
          </h3>
          {mostRequested.map(([n, v]) => (
            <div className="r" key={n}>
              <span>{n}</span>
              <div>
                <div
                  className={"bar " + (isOut(n) ? "hot" : "")}
                  style={{ width: `${(v / maxReq) * 100}%` }}
                />
              </div>
              <b>{v}</b>
              {isOut(n) ? <span className="chip Out">Restock</span> : <span />}
            </div>
          ))}
        </div>

        <div className="card bars">
          <h3 style={{ marginBottom: 14 }}>Most Scanned Prescription Items</h3>
          {mostScanned.length === 0 ? (
            <p className="mut">No prescription items scanned yet.</p>
          ) : (
            mostScanned.map(([n, v]) => (
              <div className="r" key={n}>
                <span>{n}</span>
                <div>
                  <div
                    className="bar"
                    style={{ width: `${(v / maxScan) * 100}%` }}
                  />
                </div>
                <b>{v}×</b>
                <span className="mut" style={{ fontSize: 12 }}>
                  Scanned
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
