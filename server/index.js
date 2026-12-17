const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
app.use(cors());
app.use(express.json({ limit: "15mb" }));

const db = new Database(path.join(__dirname, "botikafind.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
db.exec(schemaSql);

// Mobile User Auth & Profile Sync
app.post("/api/users/auth", (req, res) => {
  try {
    const { isRegister, name, email, password } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();
    const existing = db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(cleanEmail);

    if (isRegister) {
      if (existing)
        return res.status(400).json({ error: "Email already registered." });
      const fullName = (name || "").trim() || cleanEmail.split("@")[0];
      const info = db
        .prepare(
          "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
        )
        .run(fullName, cleanEmail, password);
      return res.json({
        id: info.lastInsertRowid,
        name: fullName,
        email: cleanEmail,
        mobile: "",
        address: "",
        seniorPwdId: "",
      });
    }

    if (!existing) {
      const fallbackName = (name || "").trim() || cleanEmail.split("@")[0];
      const info = db
        .prepare(
          "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
        )
        .run(fallbackName, cleanEmail, password);
      return res.json({
        id: info.lastInsertRowid,
        name: fallbackName,
        email: cleanEmail,
        mobile: "",
        address: "",
        seniorPwdId: "",
      });
    }

    if (existing.password_hash !== password) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    res.json({
      id: existing.id,
      name: existing.full_name,
      email: existing.email,
      mobile: existing.mobile_no || "",
      address: existing.address || "",
      seniorPwdId: existing.senior_pwd_id || "",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/users/:id", (req, res) => {
  try {
    const { name, mobile, address, seniorPwdId } = req.body;
    const existing = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(req.params.id);

    if (!existing) {
      return res.status(404).json({ error: "User not found." });
    }

    const updatedName = (name || "").trim() || existing.full_name;
    const updatedMobile =
      mobile !== undefined ? mobile : existing.mobile_no || "";
    const updatedAddress =
      address !== undefined ? address : existing.address || "";
    const updatedSeniorPwdId =
      seniorPwdId !== undefined ? seniorPwdId : existing.senior_pwd_id || "";

    db.prepare(
      "UPDATE users SET full_name = ?, mobile_no = ?, address = ?, senior_pwd_id = ? WHERE id = ?",
    ).run(
      updatedName,
      updatedMobile,
      updatedAddress,
      updatedSeniorPwdId,
      req.params.id,
    );

    res.json({
      id: existing.id,
      name: updatedName,
      email: existing.email,
      mobile: updatedMobile,
      address: updatedAddress,
      seniorPwdId: updatedSeniorPwdId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Web Pharmacist Auth & Profile Sync
app.post("/api/pharmacists/auth", (req, res) => {
  try {
    const { email, password, prc, name } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPrc = (prc || "").trim().padStart(7, "0");
    const existing = db
      .prepare(
        "SELECT * FROM pharmacists WHERE email = ? OR prc_license_no = ?",
      )
      .get(cleanEmail, cleanPrc);

    if (!existing) {
      const fullName = (name || "").trim() || `RPh ${cleanEmail.split("@")[0]}`;
      const info = db
        .prepare(
          "INSERT INTO pharmacists (full_name, email, password_hash, prc_license_no) VALUES (?, ?, ?, ?)",
        )
        .run(fullName, cleanEmail, password, cleanPrc);
      return res.json({
        id: info.lastInsertRowid,
        name: fullName,
        email: cleanEmail,
        prc: cleanPrc,
        contact: "",
        branch: "BotikaFind Partner Pharmacy · Taytay, Rizal",
      });
    }

    if (existing.password_hash !== password) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    res.json({
      id: existing.id,
      name: existing.full_name,
      email: existing.email,
      prc: existing.prc_license_no,
      contact: existing.mobile_no || "",
      branch:
        existing.assigned_branch ||
        "BotikaFind Partner Pharmacy · Taytay, Rizal",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/pharmacists/:id", (req, res) => {
  try {
    const { name, email, prc, contact, branch } = req.body;
    db.prepare(
      "UPDATE pharmacists SET full_name = ?, email = ?, prc_license_no = ?, mobile_no = ?, assigned_branch = ? WHERE id = ?",
    ).run(name, email, prc, contact || "", branch || "", req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Prescription Scans & Items
app.get("/api/scans", (req, res) => {
  try {
    const { userEmail } = req.query;
    const scans = userEmail
      ? db
          .prepare(
            `SELECT s.*, u.full_name AS patientName, u.email AS userEmail, p.full_name AS rphName, p.prc_license_no AS rphPrc
             FROM prescription_scans s
             JOIN users u ON s.user_id = u.id
             LEFT JOIN pharmacists p ON s.verified_by_rph_id = p.id
             WHERE u.email = ?
             ORDER BY s.created_at DESC`,
          )
          .all(userEmail.toLowerCase())
      : db
          .prepare(
            `SELECT s.*, u.full_name AS patientName, u.email AS userEmail, p.full_name AS rphName, p.prc_license_no AS rphPrc
             FROM prescription_scans s
             JOIN users u ON s.user_id = u.id
             LEFT JOIN pharmacists p ON s.verified_by_rph_id = p.id
             ORDER BY s.created_at DESC`,
          )
          .all();

    const getItems = db.prepare(
      "SELECT * FROM prescription_items WHERE scan_id = ?",
    );

    const formatted = scans.map((s) => ({
      id: s.id,
      userEmail: s.userEmail,
      patientName: s.patientName,
      imageBase64: s.image_base64,
      status: s.status,
      needsPharmacist: Boolean(s.needs_pharmacist),
      pharmacistNote: s.pharmacist_note || "",
      verifiedBy: s.rphPrc ? `${s.rphName} (RPh #${s.rphPrc})` : "",
      createdAt: s.created_at,
      items: getItems.all(s.id).map((it) => ({
        n: it.medicine_name,
        d: it.dosage,
        q: it.quantity,
        readable: Boolean(it.is_readable),
        note: it.ai_note,
      })),
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/scans", (req, res) => {
  try {
    const { id, userEmail, items, imageBase64, status, needsPharmacist } =
      req.body;
    const cleanEmail = (userEmail || "guest@botikafind.ph")
      .trim()
      .toLowerCase();

    const saveTx = db.transaction(() => {
      let user = db
        .prepare("SELECT id FROM users WHERE email = ?")
        .get(cleanEmail);
      let userId = user?.id;
      if (!userId) {
        const ins = db
          .prepare(
            "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
          )
          .run(cleanEmail.split("@")[0], cleanEmail, "guest");
        userId = ins.lastInsertRowid;
      }

      db.prepare(
        `INSERT INTO prescription_scans (id, user_id, image_base64, status, needs_pharmacist)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(id, userId, imageBase64 || null, status, needsPharmacist ? 1 : 0);

      const insertItem = db.prepare(
        `INSERT INTO prescription_items (scan_id, medicine_name, dosage, quantity, is_readable, ai_note)
         VALUES (?, ?, ?, ?, ?, ?)`,
      );

      for (const item of items || []) {
        insertItem.run(
          id,
          item.n || "",
          item.d || "",
          item.q || "1",
          item.readable === false ? 0 : 1,
          item.note || "",
        );
      }
    });

    saveTx();
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/scans/:id", (req, res) => {
  try {
    const { status, items, pharmacistNote, rphId } = req.body;

    const updateTx = db.transaction(() => {
      db.prepare(
        `UPDATE prescription_scans
         SET status = ?, pharmacist_note = ?, verified_by_rph_id = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      ).run(status, pharmacistNote || "", rphId || null, req.params.id);

      if (Array.isArray(items)) {
        db.prepare("DELETE FROM prescription_items WHERE scan_id = ?").run(
          req.params.id,
        );
        const insertItem = db.prepare(
          `INSERT INTO prescription_items (scan_id, medicine_name, dosage, quantity, is_readable, ai_note)
           VALUES (?, ?, ?, ?, 1, '')`,
        );
        for (const item of items) {
          insertItem.run(
            req.params.id,
            item.n || "",
            item.d || "",
            item.q || "1",
          );
        }
      }
    });

    updateTx();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/scans/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM prescription_scans WHERE id = ?").run(
      req.params.id,
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Medicines Catalog CRUD
app.get("/api/medicines", (req, res) => {
  try {
    const rows = db
      .prepare("SELECT * FROM medicines ORDER BY is_generic DESC, name ASC")
      .all();
    res.json(
      rows.map((m) => ({
        id: m.id,
        name: m.name,
        generic: m.generic_name,
        tags: m.tags
          ? m.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        price: Number(m.price),
        brandPrice: m.brand_price ? Number(m.brand_price) : null,
        isGeneric: Boolean(m.is_generic),
        fda: m.fda_reg_no,
        stock: m.stock_status,
      })),
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/medicines", (req, res) => {
  try {
    const { name, generic, tags, price, brandPrice, isGeneric, stock } =
      req.body;
    const tagStr = Array.isArray(tags) ? tags.join(", ") : tags || "";
    const info = db
      .prepare(
        `INSERT INTO medicines (name, generic_name, tags, price, brand_price, is_generic, stock_status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        name,
        generic || name,
        tagStr,
        price || 0,
        brandPrice || null,
        isGeneric ? 1 : 0,
        stock || "In",
      );
    res.json({ ok: true, id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/medicines/:id", (req, res) => {
  try {
    const { name, generic, tags, price, isGeneric, stock } = req.body;
    const tagStr = Array.isArray(tags) ? tags.join(", ") : tags || "";
    db.prepare(
      `UPDATE medicines
       SET name = COALESCE(?, name),
           generic_name = COALESCE(?, generic_name),
           tags = COALESCE(?, tags),
           price = COALESCE(?, price),
           is_generic = COALESCE(?, is_generic),
           stock_status = COALESCE(?, stock_status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    ).run(
      name ?? null,
      generic ?? null,
      tags !== undefined ? tagStr : null,
      price ?? null,
      isGeneric !== undefined ? (isGeneric ? 1 : 0) : null,
      stock ?? null,
      req.params.id,
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/medicines/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM medicines WHERE id = ?").run(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, "0.0.0.0", () => {
  console.log("BotikaFind SQLite API running on http://localhost:3001");
});
