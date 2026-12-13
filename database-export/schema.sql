-- HUTECH IT Intern backend schema (SQLite)
-- Exported from server/server.js createDatabase().
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student','employer','lecturer','admin')),
  student_number TEXT UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  disabled INTEGER NOT NULL DEFAULT 0 CHECK (disabled IN (0,1)),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS internships (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES users(id),
  employer_id INTEGER NOT NULL REFERENCES users(id),
  lecturer_id INTEGER NOT NULL REFERENCES users(id),
  company_name TEXT NOT NULL,
  starts_on TEXT NOT NULL,
  ends_on TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('DANG_THUC_TAP','HOAN_THANH')),
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  CHECK (ends_on >= starts_on)
);

CREATE TABLE IF NOT EXISTS internship_evaluations (
  id INTEGER PRIMARY KEY,
  internship_id INTEGER NOT NULL REFERENCES internships(id),
  evaluator_id INTEGER NOT NULL REFERENCES users(id),
  evaluator_role TEXT NOT NULL CHECK (evaluator_role IN ('employer','lecturer')),
  score REAL NOT NULL CHECK (score >= 0 AND score <= 10),
  comments TEXT NOT NULL DEFAULT '',
  submitted_at TEXT NOT NULL,
  UNIQUE (internship_id, evaluator_role)
);

CREATE TABLE IF NOT EXISTS certificate_sequences (
  year INTEGER PRIMARY KEY,
  last_value INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS internship_certificates (
  id INTEGER PRIMARY KEY,
  serial_number TEXT NOT NULL UNIQUE,
  internship_id INTEGER NOT NULL REFERENCES internships(id),
  verification_hash TEXT NOT NULL UNIQUE,
  content_hash TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  issued_by INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL CHECK (status IN ('HIEU_LUC','DA_THU_HOI')),
  revoked_at TEXT,
  revoke_reason TEXT,
  pdf_filename TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  replaces_id INTEGER REFERENCES internship_certificates(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS one_active_certificate_per_internship
  ON internship_certificates(internship_id) WHERE status = 'HIEU_LUC';

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY,
  actor_id INTEGER REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  details_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  scope TEXT NOT NULL,
  window_seconds INTEGER NOT NULL,
  bucket INTEGER NOT NULL,
  key_hash TEXT NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY (scope, window_seconds, bucket, key_hash)
);
