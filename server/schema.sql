PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    mobile_no TEXT DEFAULT '',
    address TEXT DEFAULT '',
    senior_pwd_id TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pharmacists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    prc_license_no TEXT NOT NULL UNIQUE,
    mobile_no TEXT DEFAULT '',
    assigned_branch TEXT DEFAULT 'BotikaFind Partner Pharmacy · Taytay, Rizal',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    generic_name TEXT NOT NULL,
    tags TEXT DEFAULT '',
    price REAL NOT NULL,
    brand_price REAL NULL,
    is_generic INTEGER NOT NULL DEFAULT 1,
    fda_reg_no TEXT DEFAULT 'FDA certified',
    stock_status TEXT NOT NULL DEFAULT 'In' CHECK (
        stock_status IN ('In', 'Low', 'Out')
    ),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prescription_scans (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    verified_by_rph_id INTEGER NULL,
    image_base64 TEXT NULL,
    status TEXT NOT NULL DEFAULT 'Pending review',
    needs_pharmacist INTEGER NOT NULL DEFAULT 0,
    pharmacist_note TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by_rph_id) REFERENCES pharmacists (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS prescription_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scan_id TEXT NOT NULL,
    medicine_name TEXT NOT NULL DEFAULT '',
    dosage TEXT DEFAULT '',
    quantity TEXT DEFAULT '1',
    is_readable INTEGER NOT NULL DEFAULT 1,
    ai_note TEXT DEFAULT '',
    FOREIGN KEY (scan_id) REFERENCES prescription_scans (id) ON DELETE CASCADE
);

INSERT INTO
    medicines (
        name,
        generic_name,
        tags,
        price,
        brand_price,
        is_generic,
        stock_status
    )
SELECT *
FROM (
        SELECT 'TGP Paracetamol 500mg', 'Paracetamol 500mg', 'fever, lagnat, headache, sakit ng ulo, body ache, pain', 2.00, 5.50, 1, 'In'
        UNION ALL
        SELECT 'RiteMed Paracetamol 500mg', 'Paracetamol 500mg', 'fever, lagnat, headache, sakit ng ulo, pain', 2.75, 5.50, 1, 'In'
        UNION ALL
        SELECT 'Biogesic', 'Paracetamol 500mg', 'fever, lagnat, headache, sakit ng ulo, pain', 5.50, 5.50, 0, 'In'
        UNION ALL
        SELECT 'TGP Amoxicillin 500mg', 'Amoxicillin 500mg', 'bacterial infection, sore throat, uti, toothache', 6.50, 28.00, 1, 'In'
        UNION ALL
        SELECT 'RiteMed Amoxicillin 500mg', 'Amoxicillin 500mg', 'bacterial infection, sore throat, uti, toothache', 11.00, 28.00, 1, 'Low'
        UNION ALL
        SELECT 'Amoxil', 'Amoxicillin 500mg', 'bacterial infection, sore throat, uti', 28.00, 28.00, 0, 'In'
        UNION ALL
        SELECT 'TGP Amlodipine 5mg', 'Amlodipine 5mg', 'high blood, hypertension, blood pressure, altapresyon', 4.50, 24.50, 1, 'In'
        UNION ALL
        SELECT 'RiteMed Amlodipine 5mg', 'Amlodipine 5mg', 'high blood, hypertension, blood pressure, altapresyon', 8.00, 24.50, 1, 'In'
        UNION ALL
        SELECT 'Norvasc', 'Amlodipine 5mg', 'high blood, hypertension, blood pressure', 24.50, 24.50, 0, 'Out'
    )
WHERE
    NOT EXISTS (
        SELECT 1
        FROM medicines
    );