# BotikaFind: A Pharmacist-Verified Prescription OCR & Generic Medicine Finder Web and Mobile Application

> *Gamot na abot-kaya, sigurado sa botika.*

**BotikaFind** is a hybrid mobile and web pharmacy platform that combines Vision AI prescription scanning (**Gemini AI**), FDA-certified generic medicine price comparison (**RA 6675**), and human-in-the-loop licensed pharmacist verification (**RA 10918**).

---

## Features

### Mobile App (Patient — React Native / Expo)
- **Smart Rx Scanner & Human-in-the-Loop Editor:** Capture or upload prescription photos, extract medicine names, dosages, quantities, and legibility flags using **Gemini 3.5 Flash-Lite**, manually edit misread lines, or flag unclear handwriting for pharmacist review.
- **Generics & Price Finder:** Search by brand name, generic name, or symptom/feeling tags (e.g., *fever*, *headache*, *high blood*) with side-by-side price savings and pull-to-refresh live catalog sync. Includes an advisory note reminding patients to follow their doctor's prescribed dosage.
- **Prescription History & Per-Medicine Lookup:** User-scoped prescription history (isolated per account email) showing verification status and pharmacist notes. Tapping a scan opens a pop-up modal where each medicine has its own arrow button to search generic alternatives individually, plus a delete option synced with SQLite.
- **Profile Management:** View and edit patient details (mobile number, address, optional Senior Citizen / PWD ID) persisted directly to SQLite.
- **Opening Transition:** 3-second warm beige (`#F7F4EB`) post-login splash animation featuring the BotikaFind emblem and *"Mabuhay"* greeting.

### Web Dashboard (Pharmacist / Admin — React + Vite)
- **PRC-Verified Pharmacist Auth:** Restricts access to licensed pharmacists with PRC license number tracking for **RA 10918** compliance.
- **Rx Queue (`Validating` & `History`):**
  - Displays live SQLite prescriptions only (no placeholder entries).
  - Privacy-first patient display using **initials only** (e.g., `L.C.D.`).
  - Full-fit prescription image viewer with zoom, rotate, and click-to-enlarge preview.
  - Inline medicine editing, pharmacist notes, verdict updates (`Accepted`, `Rejected`, `Unsure`), and permanent deletion from History.
- **Medicine Management:** Full CRUD catalog to search by name/generic/tag, add new medicines, edit prices/details inline, toggle stock status (`In`, `Low`, `Out`), and delete entries.
- **Demand Analytics:** Real-time KPI cards (Total Interactions, Active Users, Prescriptions Scanned, RPh Approval Rate, Restock Alerts) and ranked bar charts.
- **Dedicated Pharmacist Profile & Fixed Navigation:** Stationary fixed top header and dropdown menu while scrolling, plus a dedicated Profile tab.

### Backend & Database (Express + SQLite)
- **Zero-XAMPP Local Database:** Uses `better-sqlite3` (`botikafind.db`) with WAL mode and foreign key cascades—viewable directly in VS Code using the SQLite Viewer extension.
- **Relational Schema (`schema.sql`):** 5 tables (`users`, `pharmacists`, `medicines`, `prescription_scans`, `prescription_items`).

---

## Project Structure

```text
botikafind/
├── server/                     # Node.js + Express + SQLite API bridge (port 3001)
│   ├── botikafind.db           # Auto-generated SQLite database
│   ├── schema.sql              # Relational schema definition
│   ├── index.js                # REST API endpoints
│   └── package.json
│
├── web/                        # React + Vite Pharmacist Admin Dashboard (port 5173)
│   ├── .env                    # VITE_LOCAL_SYNC_URL
│   ├── src/
│   │   ├── App.jsx
│   │   ├── styles.css
│   │   └── pages/
│   │       ├── SignIn.jsx
│   │       ├── RxQueue.jsx
│   │       ├── MedicineManager.jsx
│   │       ├── Analytics.jsx
│   │       └── Profile.jsx
│   └── package.json
│
└── mobile/                     # Expo (React Native) Patient App
    ├── .env                    # EXPO_PUBLIC_GEMINI_API_KEY & EXPO_PUBLIC_LOCAL_SYNC_URL
    ├── App.js
    ├── assets/
    │   └── logo-full.png
    └── src/
        ├── api.js
        ├── data.js
        ├── theme.js
        ├── ui.js
        ├── components/
        │   └── OpeningSplash.js
        └── screens/
            ├── LoginScreen.js
            ├── HomeScreen.js
            ├── SearchScreen.js
            ├── ScanScreen.js
            ├── HistoryScreen.js
            ├── MapScreen.js
            └── ProfileScreen.js

```

---

## Environment Variables

### `mobile/.env`

```env
EXPO_PUBLIC_GEMINI_API_KEY=your_google_ai_studio_api_key
EXPO_PUBLIC_LOCAL_SYNC_URL=http://<YOUR_LAPTOP_WIFI_IPV4>:3001

```

### `web/.env`

```env
VITE_LOCAL_SYNC_URL=http://localhost:3001

```

---

## Running Locally (3 Terminals in VS Code)

1. **Terminal 1 — SQLite API Server**
```bash
cd server
npm install
node index.js

```


*Runs on `http://localhost:3001` (binds to `0.0.0.0` so mobile devices on the same Wi-Fi can connect).*
2. **Terminal 2 — Web Pharmacist Dashboard**
```bash
cd web
npm install
npm run dev

```


*Opens at `http://localhost:5173`.*
3. **Terminal 3 — Mobile Patient App (Expo Go)**
```bash
cd mobile
npm install
npx expo start -c

```


*Scan the QR code using the **Expo Go** app on your phone (same Wi-Fi network as your laptop).*

---

## API Endpoints (`server/index.js`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/users/auth` | Patient sign in / registration |
| `PUT` | `/api/users/:id` | Update patient profile (`name`, `mobile`, `address`, `seniorPwdId`) |
| `POST` | `/api/pharmacists/auth` | Pharmacist sign in / registration (PRC license verified) |
| `PUT` | `/api/pharmacists/:id` | Update pharmacist profile & branch |
| `GET` | `/api/scans` | Fetch all scans (supports `?userEmail=` filter for mobile isolation) |
| `POST` | `/api/scans` | Create a new prescription scan and its medicine items |
| `PATCH` | `/api/scans/:id` | Update scan verdict, edited items, and pharmacist note |
| `DELETE` | `/api/scans/:id` | Permanently delete a prescription scan (cascades items) |
| `GET` | `/api/medicines` | List medicines ordered by generic status and name |
| `POST` | `/api/medicines` | Add a new medicine to the catalog |
| `PUT` | `/api/medicines/:id` | Update medicine details, tags, price, or stock status |
| `DELETE` | `/api/medicines/:id` | Delete a medicine from the catalog |

---

## Mobile Wi-Fi Troubleshooting (Windows)

If the mobile app shows **`Could not connect to server`** or times out:

1. Ensure your laptop's Wi-Fi profile is set to **Private** (`Settings → Network & internet → Wi-Fi`).
2. Allow port `3001` through Windows Defender Firewall (PowerShell **as Administrator**):
```powershell
New-NetFirewallRule -DisplayName "BotikaFind Port 3001" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow -Profile Any

```


3. Verify your IPv4 address via `ipconfig` (under **Wireless LAN adapter Wi-Fi**, not VirtualBox), update `mobile/.env`, and restart Expo with `npx expo start -c`.
4. Test `http://<YOUR_WIFI_IPV4>:3001/api/medicines` in your phone's browser first—if it returns JSON, Expo Go will connect immediately.

---

## Regulatory Context

* **RA 6675 (Generics Act of 1988):** Promotes generic naming and price transparency for affordable medicines.
* **RA 10918 (Philippine Pharmacy Act):** Requires licensed pharmacist verification for prescription medicine handling and dispensing.

```
