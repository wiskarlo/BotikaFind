import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./lib/supabase";
import { medicines, mockPharmacies } from "./data";

const HISTORY_KEY = "@botikafind_scan_history";
const LOCAL_SYNC_URL = (process.env.EXPO_PUBLIC_LOCAL_SYNC_URL || "").trim();

export async function authUser({ isRegister, name, email, password }) {
  if (!LOCAL_SYNC_URL) {
    throw new Error("Missing EXPO_PUBLIC_LOCAL_SYNC_URL in mobile/.env");
  }
  const res = await fetch(`${LOCAL_SYNC_URL}/api/users/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isRegister, name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Authentication failed.");
  return data;
}

export async function updateUserProfile(id, updates) {
  if (!LOCAL_SYNC_URL || !id) return null;
  const res = await fetch(`${LOCAL_SYNC_URL}/api/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error || "Could not update profile in database.");
  return data;
}

export async function searchMedicines(q) {
  const s = (q || "").trim().toLowerCase();

  if (LOCAL_SYNC_URL) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/api/medicines`);
      if (res.ok) {
        const dbMeds = await res.json();
        return dbMeds
          .filter((m) => {
            if (!s) return true;
            const tags = Array.isArray(m.tags)
              ? m.tags.join(" ")
              : m.tags || "";
            return `${m.name} ${m.generic} ${tags}`.toLowerCase().includes(s);
          })
          .map((m) => ({
            id: m.id,
            name: m.name,
            generic: m.generic,
            price: Number(m.price),
            brandPrice: m.brandPrice ? Number(m.brandPrice) : null,
            isGeneric: Boolean(m.isGeneric),
            fda: m.fda || "FDA Certified",
            pndf: true,
          }));
      }
    } catch (e) {
      console.log("Failed to fetch medicines from sync server:", e.message);
    }
  }

  const rows = [];
  (medicines || []).forEach((m) => {
    const searchable = [
      m.brand,
      m.generic,
      ...(m.options || []).map((o) => o[0]),
      ...(m.tags || []),
    ]
      .join(" ")
      .toLowerCase();

    if (s && !searchable.includes(s)) return;

    (m.options || []).forEach(([n, p], i) =>
      rows.push({
        id: m.brand + i,
        name: n,
        generic: m.generic,
        price: p,
        brandPrice: m.brandPrice,
        isGeneric: true,
        fda: "FDA certified",
        pndf: true,
      }),
    );
    rows.push({
      id: m.brand,
      name: m.brand,
      generic: m.generic,
      price: m.brandPrice,
      brandPrice: m.brandPrice,
      isGeneric: false,
      pndf: true,
    });
  });

  return rows;
}

// Gemini 3.5 API
export async function scanPrescriptionWithGemini(
  base64Image,
  mimeType = "image/jpeg",
) {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error("Missing EXPO_PUBLIC_GEMINI_API_KEY in mobile/.env");
  }
  if (!base64Image) {
    throw new Error("No image data captured. Try taking the photo again.");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey.trim()}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text:
                  "Read this prescription or medicine label image carefully. " +
                  "Extract every medicine shown. For each medicine: " +
                  "n = medicine name (e.g., Losartan, Amoxicillin), " +
                  "d = dosage if visible (e.g., 50mg, or '' if not shown), " +
                  "q = quantity if visible (default '1'), " +
                  "readable = true if the medicine name is legible, false if smudged/unreadable, " +
                  "note = brief note if unclear (or '').",
              },
              { inline_data: { mime_type: mimeType, data: base64Image } },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                n: { type: "STRING" },
                d: { type: "STRING" },
                q: { type: "STRING" },
                readable: { type: "BOOLEAN" },
                note: { type: "STRING" },
              },
              required: ["n", "d", "q", "readable", "note"],
            },
          },
        },
      }),
    },
  );

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error?.message || `Gemini HTTP ${res.status}`);
  }

  const text = json.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
  const parsed = JSON.parse(text);
  return Array.isArray(parsed) && parsed.length
    ? parsed
    : [
        {
          n: "",
          d: "",
          q: "1",
          readable: false,
          note: "No medicine detected in photo",
        },
      ];
}

export async function saveScanHistory(
  items,
  imageBase64 = null,
  userEmail = "guest",
) {
  const needsPharmacist = items.some((item) => !item.readable);
  const cleanEmail = (userEmail || "guest").trim().toLowerCase();

  const entry = {
    id: "BF-" + Math.floor(1000 + Math.random() * 9000),
    userEmail: cleanEmail,
    items,
    imageBase64,
    status: needsPharmacist ? "Pending review" : "Readable · Ready",
    needsPharmacist,
    pharmacistNote: "",
    verifiedBy: "",
    createdAt: new Date().toISOString(),
  };

  const userKey = `${HISTORY_KEY}_${cleanEmail}`;
  const raw = await AsyncStorage.getItem(userKey);
  const list = raw ? JSON.parse(raw) : [];
  const updated = [entry, ...list].slice(0, 20);
  await AsyncStorage.setItem(userKey, JSON.stringify(updated));

  let synced = false;
  if (LOCAL_SYNC_URL) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/api/scans`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      synced = res.ok;
    } catch (err) {
      console.log("Sync server unreachable:", err.message);
    }
  }

  return { ...entry, synced };
}

export async function getScanHistory(userEmail = "guest") {
  const cleanEmail = (userEmail || "guest").trim().toLowerCase();
  const userKey = `${HISTORY_KEY}_${cleanEmail}`;
  const raw = await AsyncStorage.getItem(userKey);
  const localList = raw ? JSON.parse(raw) : [];

  if (LOCAL_SYNC_URL) {
    try {
      const res = await fetch(
        `${LOCAL_SYNC_URL}/api/scans?userEmail=${encodeURIComponent(cleanEmail)}`,
      );
      if (res.ok) {
        const remoteList = await res.json();
        const remoteMap = new Map(remoteList.map((r) => [r.id, r]));
        const merged = localList.map((item) => remoteMap.get(item.id) || item);
        remoteList.forEach((r) => {
          if (!merged.some((m) => m.id === r.id)) merged.push(r);
        });
        await AsyncStorage.setItem(userKey, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {}
  }

  return localList;
}

export async function deleteScanHistory(scanId, userEmail = "guest") {
  const cleanEmail = (userEmail || "guest").trim().toLowerCase();
  const userKey = `${HISTORY_KEY}_${cleanEmail}`;
  const raw = await AsyncStorage.getItem(userKey);
  const localList = raw ? JSON.parse(raw) : [];
  const filtered = localList.filter((item) => item.id !== scanId);
  await AsyncStorage.setItem(userKey, JSON.stringify(filtered));

  if (LOCAL_SYNC_URL) {
    try {
      await fetch(`${LOCAL_SYNC_URL}/api/scans/${scanId}`, {
        method: "DELETE",
      });
    } catch (e) {}
  }

  return filtered;
}