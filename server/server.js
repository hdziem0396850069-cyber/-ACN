'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const express = require('express');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { OAuth2Client } = require('google-auth-library');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const DEFAULT_DATA_DIR = path.join(os.homedir(), '.hutech-intern-data');
const COOKIE_NAME = 'hutech_session';
const SESSION_HOURS = 8;
const REMEMBER_SESSION_DAYS = 30;
const ROLES = new Set(['student', 'employer', 'lecturer', 'admin']);
const DEMO_ACCOUNTS = [
  { role: 'employer', email: 'nhatuyendung@gmail.com', name: 'CÃ´ng ty ABC', previousName: 'NhÃ  tuyá»ƒn dá»¥ng' },
  { role: 'lecturer', email: 'giangvien@gmail.com', name: 'Nguyá»…n VÄƒn An', previousName: 'Giáº£ng viÃªn' },
  { role: 'admin', email: 'admin@gmail.com', name: 'Admin' }
];

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function isUniqueConstraintError(error) {
  return error?.errcode === 2067;
}

function getUserConflictError(db, email, studentNumber) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedStudentNumber = String(studentNumber || '').trim();
  if (normalizedEmail && db.prepare('SELECT 1 FROM users WHERE email = ?').get(normalizedEmail)) {
    return new HttpError(409, 'Email nÃ y Ä‘Ã£ Ä‘Æ°á»£c Ä‘Äƒng kÃ½.');
  }
  if (normalizedStudentNumber && db.prepare('SELECT 1 FROM users WHERE student_number = ?').get(normalizedStudentNumber)) {
    return new HttpError(409, 'MSSV nÃ y Ä‘Ã£ Ä‘Æ°á»£c Ä‘Äƒng kÃ½ cho tÃ i khoáº£n khÃ¡c.');
  }
  return new HttpError(409, 'Email hoáº·c MSSV Ä‘Ã£ Ä‘Æ°á»£c Ä‘Äƒng kÃ½.');
}

function hash(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const digest = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, digest };
}

function verifyPassword(password, salt, expected) {
  const actual = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expected, 'hex');
  return actual.length === expectedBuffer.length && crypto.timingSafeEqual(actual, expectedBuffer);
}

function createDatabase(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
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
  `);
  return db;
}

function createUser(db, { email, name, role, password, studentNumber = null, allowWeakPassword = false }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedName = String(name || '').trim();
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new HttpError(400, 'Email khÃ´ng há»£p lá»‡.');
  if (!normalizedName || normalizedName.length > 120) throw new HttpError(400, 'Há» tÃªn khÃ´ng há»£p lá»‡.');
  if (!ROLES.has(role)) throw new HttpError(400, 'Vai trÃ² khÃ´ng há»£p lá»‡.');
  const minimumPasswordLength = allowWeakPassword ? 3 : 8;
  if (typeof password !== 'string' || password.length < minimumPasswordLength || password.length > 200) {
    throw new HttpError(400, `Máº­t kháº©u pháº£i cÃ³ tá»« ${minimumPasswordLength} Ä‘áº¿n 200 kÃ½ tá»±.`);
  }
  const normalizedStudentNumber = studentNumber == null ? null : String(studentNumber).trim();
  if (role === 'student' && (!normalizedStudentNumber || normalizedStudentNumber.length < 7 || normalizedStudentNumber.length > 32)) {
    throw new HttpError(400, 'MSSV pháº£i cÃ³ tá»« 7 Ä‘áº¿n 32 kÃ½ tá»±.');
  }
  if (role !== 'student' && normalizedStudentNumber) throw new HttpError(400, 'Chá»‰ sinh viÃªn má»›i cÃ³ MSSV.');
  const credential = hashPassword(password);
  const result = db.prepare(`
    INSERT INTO users (email, name, role, student_number, password_salt, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(normalizedEmail, normalizedName, role, normalizedStudentNumber, credential.salt, credential.digest, new Date().toISOString());
  return getUser(db, Number(result.lastInsertRowid));
}

function getUser(db, id) {
  return db.prepare('SELECT id, email, name, role, student_number, disabled FROM users WHERE id = ?').get(id);
}

function safeUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    studentNumber: row.student_number || null
  };
}

function createApp(options = {}) {
  const env = options.env || process.env;
  const googleClientId = String(env.GOOGLE_CLIENT_ID || '').trim();
  const googleAuthClient = googleClientId ? new OAuth2Client(googleClientId) : null;
  const dataDir = options.dataDir || env.HUTECH_DATA_DIR || DEFAULT_DATA_DIR;
  const storageDir = path.join(dataDir, 'certificates');
  fs.mkdirSync(storageDir, { recursive: true });
  const db = options.db || createDatabase(options.dbPath || path.join(dataDir, 'hutech.sqlite'));
  const demoSeedingEnabled = options.seedDemo == null
    ? (env.HUTECH_DEMO_ACCOUNTS === 'true' || (env.NODE_ENV !== 'production' && env.HUTECH_DEMO_ACCOUNTS !== 'false'))
    : Boolean(options.seedDemo);
  const weakPasswordsAllowed = env.NODE_ENV !== 'production';
  const registrationLimit = env.NODE_ENV === 'production' ? 6 : 20;
  const demoAccountsEnabled = demoSeedingEnabled && !env.HUTECH_DEMO_PASSWORD;
  const demoPassword = env.HUTECH_DEMO_PASSWORD || '123';
  if (demoAccountsEnabled) {
    for (const account of DEMO_ACCOUNTS) {
      const existing = db.prepare('SELECT id, name FROM users WHERE email = ?').get(account.email);
      if (!existing) {
        createUser(db, { ...account, password: demoPassword, allowWeakPassword: true });
      } else if (account.previousName && existing.name === account.previousName) {
        db.prepare('UPDATE users SET name = ? WHERE id = ?').run(account.name, existing.id);
      }
    }
  }

  const app = express();
  let requestCount = 0;
    app.use((req, res, next) => {
    const origin = req.get('origin');
    const allowedOrigins = new Set([String(env.ALLOWED_ORIGIN || '').trim(), 'https://andiemintern.vercel.app'].filter(Boolean));
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', env.TRUST_PROXY === 'true' ? 1 : env.TRUST_PROXY);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });
  app.use((req, res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
    const origin = req.get('origin');
    const allowedOrigin = String(env.ALLOWED_ORIGIN || '').trim();
    if (origin) {
      try {
        if (origin !== allowedOrigin && new URL(origin).host.toLowerCase() !== req.get('host').toLowerCase()) {
          return next(new HttpError(403, 'YÃªu cáº§u khÃ¡c nguá»“n bá»‹ tá»« chá»‘i.'));
        }
      } catch {
        return next(new HttpError(403, 'YÃªu cáº§u khÃ¡c nguá»“n bá»‹ tá»« chá»‘i.'));
      }
    }
    if (req.get('sec-fetch-site') === 'cross-site' && origin !== allowedOrigin) return next(new HttpError(403, 'YÃªu cáº§u khÃ¡c nguá»“n bá»‹ tá»« chá»‘i.'));
    next();
  });

  function recordRequest(scope, key, windowSeconds, limit) {
    const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
    const keyHash = hash(String(key));
    const result = db.prepare(`
      INSERT INTO rate_limits (scope, window_seconds, bucket, key_hash, hits) VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(scope, window_seconds, bucket, key_hash) DO UPDATE SET hits = hits + 1
      RETURNING hits
    `).get(scope, windowSeconds, bucket, keyHash);
    requestCount++;
    if (requestCount % 100 === 0) {
      for (const window of [60, 900, 3600]) {
        const currentBucket = Math.floor(Date.now() / (window * 1000));
        db.prepare('DELETE FROM rate_limits WHERE window_seconds = ? AND bucket < ?')
          .run(window, currentBucket - 120);
      }
    }
    if (result.hits > limit) throw new HttpError(429, 'ÄÃ£ vÆ°á»£t quÃ¡ sá»‘ láº§n yÃªu cáº§u. Vui lÃ²ng thá»­ láº¡i sau.');
  }

  function rateLimit(scope, keySelector, windowSeconds, limit) {
    return (req, res, next) => {
      try {
        recordRequest(scope, keySelector(req), windowSeconds, limit);
        next();
      } catch (error) {
        next(error);
      }
    };
  }

  app.use('/api', express.json({ limit: '32kb', type: 'application/json' }));
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  function setSessionCookie(res, token, remember = false) {
    const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
    const maxAge = remember ? `; Max-Age=${REMEMBER_SESSION_DAYS * 24 * 3600}` : '';
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/${maxAge}${secure}`);
  }

  function clearSessionCookie(res) {
    const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`);
  }

  function auth(req, res, next) {
    const cookieHeader = req.headers.cookie || '';
    const token = cookieHeader.split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return next(new HttpError(401, 'Vui lÃ²ng Ä‘Äƒng nháº­p láº¡i.'));
    const session = db.prepare(`
      SELECT users.id, users.email, users.name, users.role, users.student_number, users.disabled
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hash(token), new Date().toISOString());
    if (!session || session.disabled) {
      clearSessionCookie(res);
      return next(new HttpError(401, 'PhiÃªn Ä‘Äƒng nháº­p khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ háº¿t háº¡n.'));
    }
    req.user = session;
    next();
  }

  function requireRole(...roles) {
    return (req, res, next) => {
      if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, 'Báº¡n khÃ´ng cÃ³ quyá»n thá»±c hiá»‡n thao tÃ¡c nÃ y.'));
      next();
    };
  }

  function audit(actorId, action, entityType, entityId, details) {
    db.prepare(`
      INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(actorId, action, entityType, entityId, JSON.stringify(details), new Date().toISOString());
  }

  function validateDate(value, label) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
      throw new HttpError(400, `${label} khÃ´ng há»£p lá»‡.`);
    }
    return value;
  }

  function readInternship(id) {
    const internship = db.prepare(`
      SELECT i.*, s.name AS student_name, s.email AS student_email, s.student_number,
        e.name AS employer_name, e.email AS employer_email,
        l.name AS lecturer_name, l.email AS lecturer_email
      FROM internships i
      JOIN users s ON s.id = i.student_id
      JOIN users e ON e.id = i.employer_id
      JOIN users l ON l.id = i.lecturer_id
      WHERE i.id = ?
    `).get(id);
    if (!internship) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y ká»³ thá»±c táº­p.');
    const evaluations = db.prepare(`
      SELECT evaluator_role, score, comments, submitted_at
      FROM internship_evaluations WHERE internship_id = ?
    `).all(id);
    const currentCertificate = db.prepare(`
      SELECT id, serial_number, status, issued_at, revoked_at, revoke_reason
      FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC
    `).all(id);
    return {
      id: internship.id,
      studentId: internship.student_id,
      studentName: internship.student_name,
      studentEmail: internship.student_email,
      studentNumber: internship.student_number,
      companyName: internship.company_name,
      startsOn: internship.starts_on,
      endsOn: internship.ends_on,
      status: internship.status,
      employerId: internship.employer_id,
      employerName: internship.employer_name,
      employerEmail: internship.employer_email,
      lecturerId: internship.lecturer_id,
      lecturerName: internship.lecturer_name,
      lecturerEmail: internship.lecturer_email,
      evaluations: Object.fromEntries(evaluations.map(item => [item.evaluator_role, item])),
      certificates: currentCertificate
    };
  }

  function getEvaluations(internshipId) {
    return Object.fromEntries(db.prepare(`
      SELECT evaluator_role, score, comments, submitted_at
      FROM internship_evaluations WHERE internship_id = ?
    `).all(internshipId).map(item => [item.evaluator_role, item]));
  }

  function gradeLabel(average) {
    if (average >= 9) return 'Xuáº¥t sáº¯c';
    if (average >= 8) return 'Giá»i';
    if (average >= 6.5) return 'KhÃ¡';
    if (average >= 5) return 'Trung bÃ¬nh';
    return 'ChÆ°a Ä‘áº¡t';
  }

  function maskStudentNumber(value) {
    const number = String(value || '');
    return `${number.slice(0, 2)}${'*'.repeat(Math.max(1, number.length - 5))}${number.slice(-3)}`;
  }

  function getEligibleSnapshot(internshipId) {
    const internship = readInternship(internshipId);
    if (internship.status !== 'HOAN_THANH') throw new HttpError(409, 'Ká»³ thá»±c táº­p chÆ°a á»Ÿ tráº¡ng thÃ¡i hoÃ n thÃ nh.');
    const evaluations = getEvaluations(internshipId);
    if (!evaluations.employer || !evaluations.lecturer) {
      throw new HttpError(409, 'Cáº§n cÃ³ Ä‘Ã¡nh giÃ¡ Ä‘Ã£ ná»™p tá»« cáº£ doanh nghiá»‡p vÃ  giáº£ng viÃªn.');
    }
    const average = Math.round(((evaluations.employer.score + evaluations.lecturer.score) / 2) * 100) / 100;
    return {
      studentName: internship.studentName,
      studentNumber: internship.studentNumber,
      companyName: internship.companyName,
      startsOn: internship.startsOn,
      endsOn: internship.endsOn,
      classification: gradeLabel(average),
      averageScore: average,
      employerScore: evaluations.employer.score,
      lecturerScore: evaluations.lecturer.score
    };
  }

  function allocateSerial(year) {
    db.prepare(`
      INSERT INTO certificate_sequences (year, last_value) VALUES (?, 1)
      ON CONFLICT(year) DO UPDATE SET last_value = last_value + 1
    `).run(year);
    const sequence = db.prepare('SELECT last_value FROM certificate_sequences WHERE year = ?').get(year).last_value;
    return `HUTECH-XN-${year}-${String(sequence).padStart(6, '0')}`;
  }

  function createPdf(snapshot, serial, issuedAt, verificationUrl) {
    const fontPath = require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans.ttf');
    return QRCode.toBuffer(verificationUrl, { type: 'png', width: 260, margin: 1 })
      .then(qr => new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margins: { top: 54, bottom: 54, left: 58, right: 58 } });
        const chunks = [];
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
        doc.font(fontPath).fillColor('#124b37').fontSize(17).text('ANDIEM INTERN', { align: 'center' });
        doc.moveDown(0.7);
        doc.fontSize(22).text('GIáº¤Y XÃC NHáº¬N HOÃ€N THÃ€NH THá»°C Táº¬P', { align: 'center' });
        doc.moveDown(0.25);
        doc.fillColor('#334155').fontSize(12).text(`Sá»‘ giáº¥y: ${serial}`, { align: 'center' });
        doc.moveDown(1.7);
        doc.fillColor('#111827').fontSize(13).text('Há»‡ thá»‘ng xÃ¡c nháº­n sinh viÃªn:', { align: 'center' });
        doc.moveDown(0.5);
        doc.fillColor('#124b37').fontSize(18).text(snapshot.studentName, { align: 'center' });
        doc.moveDown(0.25);
        doc.fillColor('#334155').fontSize(12).text(`MSSV: ${snapshot.studentNumber}`, { align: 'center' });
        doc.moveDown(1.1);
        doc.fillColor('#111827').fontSize(12).text(`ÄÃ£ hoÃ n thÃ nh thá»±c táº­p táº¡i ${snapshot.companyName}.`, { align: 'center' });
        doc.moveDown(0.45);
        doc.text(`Thá»i gian: ${snapshot.startsOn} Ä‘áº¿n ${snapshot.endsOn}`, { align: 'center' });
        doc.moveDown(0.45);
        doc.text(`Xáº¿p loáº¡i: ${snapshot.classification} Â· Äiá»ƒm trung bÃ¬nh: ${snapshot.averageScore}/10`, { align: 'center' });
        doc.moveDown(1.2);
        doc.image(qr, (doc.page.width - 126) / 2, doc.y, { fit: [126, 126] });
        doc.y += 140;
        doc.fillColor('#475569').fontSize(10).text('QuÃ©t mÃ£ QR Ä‘á»ƒ xÃ¡c minh tráº¡ng thÃ¡i giáº¥y trÃªn há»‡ thá»‘ng.', { align: 'center' });
        doc.moveDown(0.4);
        doc.text(`NgÃ y cáº¥p: ${new Date(issuedAt).toLocaleDateString('vi-VN')}`, { align: 'center' });
        doc.moveDown(1.3);
        doc.fillColor('#64748b').fontSize(9).text(
          'VÄƒn báº£n Ä‘Æ°á»£c táº¡o bá»Ÿi há»‡ thá»‘ng Ä‘iá»‡n tá»­. XÃ¡c nháº­n nÃ y khÃ´ng pháº£i chá»¯ kÃ½ sá»‘ cá»§a tá»• chá»©c chá»©ng thá»±c vÃ  khÃ´ng thay tháº¿ chá»¯ kÃ½ phÃ¡p lÃ½ cá»§a Ä‘Æ¡n vá»‹.',
          { align: 'center', width: 470 }
        );
        doc.end();
      }));
  }

  async function issueCertificate(internshipId, actor, replacesId = null, reason = null, requestOrigin = null) {
    const snapshot = getEligibleSnapshot(internshipId);
    const existing = db.prepare(`
      SELECT id FROM internship_certificates WHERE internship_id = ? AND status = 'HIEU_LUC'
    `).get(internshipId);
    const replaced = replacesId
      ? db.prepare('SELECT id, internship_id, status FROM internship_certificates WHERE id = ?').get(replacesId)
      : null;
    if (replacesId && (!replaced || replaced.internship_id !== internshipId)) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y giáº¥y cáº§n cáº¥p láº¡i.');
    if (existing && (!replacesId || existing.id !== replacesId)) throw new HttpError(409, 'Ká»³ thá»±c táº­p Ä‘Ã£ cÃ³ giáº¥y cÃ²n hiá»‡u lá»±c.');
    if (replaced?.status === 'HIEU_LUC' && (!existing || existing.id !== replacesId)) {
      throw new HttpError(409, 'Giáº¥y cáº§n cáº¥p láº¡i khÃ´ng cÃ²n hiá»‡u lá»±c.');
    }
    const publicBase = env.PUBLIC_BASE_URL || (env.NODE_ENV === 'production' ? '' : requestOrigin);
    if (!publicBase) throw new HttpError(503, 'MÃ¡y chá»§ chÆ°a cáº¥u hÃ¬nh PUBLIC_BASE_URL.');
    let publicBaseUrl;
    try {
      publicBaseUrl = new URL(publicBase);
    } catch {
      throw new HttpError(503, 'PUBLIC_BASE_URL pháº£i lÃ  má»™t Ä‘á»‹a chá»‰ HTTP(S) há»£p lá»‡.');
    }
    if (!['http:', 'https:'].includes(publicBaseUrl.protocol)
      || (env.NODE_ENV === 'production' && publicBaseUrl.protocol !== 'https:')
      || publicBaseUrl.username || publicBaseUrl.password || publicBaseUrl.search || publicBaseUrl.hash) {
      throw new HttpError(503, 'PUBLIC_BASE_URL pháº£i lÃ  Ä‘á»‹a chá»‰ gá»‘c HTTP(S) há»£p lá»‡; production báº¯t buá»™c dÃ¹ng HTTPS.');
    }

    const year = new Date().getFullYear();
    const issuedAt = new Date().toISOString();
    const serial = allocateSerial(year);
    const token = crypto.randomBytes(32).toString('hex');
    const verificationUrl = `${publicBaseUrl.href.replace(/\/$/, '')}/pages/xac-minh-giay.html?code=${token}`;
    const pdf = await createPdf(snapshot, serial, issuedAt, verificationUrl);
    const contentHash = hash(pdf);
    const pdfFilename = `${crypto.randomUUID()}.pdf`;
    const targetPath = path.join(storageDir, pdfFilename);
    const tempPath = `${targetPath}.${crypto.randomUUID()}.tmp`;

    try {
      fs.writeFileSync(tempPath, pdf, { flag: 'wx' });
      fs.renameSync(tempPath, targetPath);
      db.exec('BEGIN IMMEDIATE');
      if (replacesId) {
        db.prepare(`
          UPDATE internship_certificates
          SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ?
          WHERE id = ? AND status = 'HIEU_LUC'
        `).run(issuedAt, reason, replacesId);
      }
      const result = db.prepare(`
        INSERT INTO internship_certificates
          (serial_number, internship_id, verification_hash, content_hash, issued_at, issued_by, status, pdf_filename, snapshot_json, replaces_id)
        VALUES (?, ?, ?, ?, ?, ?, 'HIEU_LUC', ?, ?, ?)
      `).run(serial, internshipId, hash(token), contentHash, issuedAt, actor.id, pdfFilename, JSON.stringify(snapshot), replacesId);
      const certificateId = Number(result.lastInsertRowid);
      audit(actor.id, replacesId ? 'CERTIFICATE_REISSUED' : 'CERTIFICATE_ISSUED', 'certificate', certificateId, {
        internshipId, serialNumber: serial, replacedCertificateId: replacesId, reason
      });
      db.exec('COMMIT');
      return { id: certificateId, serialNumber: serial, issuedAt, status: 'HIEU_LUC', verificationUrl };
    } catch (error) {
      try { db.exec('ROLLBACK'); } catch {}
      try { fs.rmSync(targetPath, { force: true }); } catch {}
      try { fs.rmSync(tempPath, { force: true }); } catch {}
      throw error;
    }
  }

  function sendCertificatePdf(certificate, res) {
    const filePath = path.join(storageDir, certificate.pdf_filename);
    if (!fs.existsSync(filePath) || hash(fs.readFileSync(filePath)) !== certificate.content_hash) {
      throw new HttpError(409, 'KhÃ´ng thá»ƒ xÃ¡c minh tÃ­nh toÃ n váº¹n cá»§a tá»‡p PDF.');
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${certificate.serial_number}.pdf"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.sendFile(filePath);
  }

  app.get('/api/config', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ demoAccountsEnabled, weakPasswordsAllowed, googleClientId });
  });

  app.post('/api/auth/register', rateLimit('register', req => req.ip, 3600, registrationLimit), (req, res, next) => {
    const body = req.body || {};
    try {
      const { name, email, password, studentNumber } = body;
      const user = createUser(db, {
        name, email, password, studentNumber, role: 'student', allowWeakPassword: weakPasswordsAllowed
      });
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000).toISOString();
      db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
        .run(hash(token), user.id, expiresAt, new Date().toISOString());
      setSessionCookie(res, token);
      res.status(201).json({ user: safeUser(user) });
    } catch (error) {
      if (isUniqueConstraintError(error)) return next(getUserConflictError(db, body.email, body.studentNumber));
      next(error);
    }
  });

  app.post('/api/auth/login', rateLimit('login', req => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`, 900, 12), (req, res, next) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password;
    const role = req.body?.role;
    if (!email || typeof password !== 'string' || !ROLES.has(role)) return next(new HttpError(400, 'ThÃ´ng tin Ä‘Äƒng nháº­p khÃ´ng há»£p lá»‡.'));
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND role = ?').get(email, role);
    const dummy = hashPassword('invalid-login-password', '0123456789abcdef');
    const passwordValid = user
      ? verifyPassword(password, user.password_salt, user.password_hash)
      : verifyPassword(password, dummy.salt, dummy.digest);
    if (!user || !passwordValid || user.disabled) return next(new HttpError(401, 'Email, máº­t kháº©u hoáº·c vai trÃ² khÃ´ng chÃ­nh xÃ¡c.'));
    const token = crypto.randomBytes(32).toString('hex');
    const remember = req.body?.remember === true;
    const expiresAt = new Date(Date.now() + (remember ? REMEMBER_SESSION_DAYS * 24 : SESSION_HOURS) * 3600 * 1000).toISOString();
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
      .run(hash(token), user.id, expiresAt, new Date().toISOString());
    setSessionCookie(res, token, remember);
    res.json({ user: safeUser(user) });
  });

  app.post('/api/auth/google', rateLimit('google-login', req => req.ip, 900, 20), async (req, res, next) => {
    try {
      if (!googleAuthClient) throw new HttpError(503, 'ÄÄƒng nháº­p Google chÆ°a Ä‘Æ°á»£c cáº¥u hÃ¬nh trÃªn mÃ¡y chá»§.');
      const credential = req.body?.credential;
      if (typeof credential !== 'string' || credential.length > 8192) {
        throw new HttpError(400, 'ThÃ´ng tin Ä‘Äƒng nháº­p Google khÃ´ng há»£p lá»‡.');
      }
      const ticket = await googleAuthClient.verifyIdToken({ idToken: credential, audience: googleClientId });
      const identity = ticket.getPayload();
      if (!identity?.email || identity.email_verified !== true) {
        throw new HttpError(401, 'Google chÆ°a xÃ¡c minh Ä‘á»‹a chá»‰ email nÃ y.');
      }
      const email = identity.email.trim().toLowerCase();
      let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user) {
        const generatedStudentNumber = `GOOGLE-${crypto.createHash('sha256').update(String(identity.sub)).digest('hex').slice(0, 24).toUpperCase()}`;
        try {
          createUser(db, {
            email,
            name: identity.name || email.split('@')[0],
            password: crypto.randomBytes(32).toString('hex'),
            studentNumber: generatedStudentNumber,
            role: 'student'
          });
        } catch (error) {
          if (!isUniqueConstraintError(error)) throw error;
        }
        user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      }
      if (!user || user.role !== 'student') {
        throw new HttpError(401, 'Email Google cáº§n thuá»™c tÃ i khoáº£n sinh viÃªn Ä‘Ã£ Ä‘Äƒng kÃ½.');
      }
      if (user.disabled) throw new HttpError(403, 'TÃ i khoáº£n nÃ y Ä‘Ã£ bá»‹ khÃ³a. Vui lÃ²ng liÃªn há»‡ quáº£n trá»‹ viÃªn.');

      const token = crypto.randomBytes(32).toString('hex');
      const remember = req.body?.remember === true;
      const expiresAt = new Date(Date.now() + (remember ? REMEMBER_SESSION_DAYS * 24 : SESSION_HOURS) * 3600 * 1000).toISOString();
      db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
        .run(hash(token), user.id, expiresAt, new Date().toISOString());
      setSessionCookie(res, token, remember);
      res.json({ user: safeUser(user) });
    } catch (error) {
      if (error instanceof HttpError) return next(error);
      next(new HttpError(401, 'KhÃ´ng thá»ƒ xÃ¡c minh tÃ i khoáº£n Google. HÃ£y thá»­ láº¡i.'));
    }
  });

  app.get('/api/auth/me', auth, (req, res) => res.setHeader('Cache-Control', 'no-store').json({ user: safeUser(req.user) }));
  app.post('/api/auth/logout', auth, (req, res) => {
    const token = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token));
    clearSessionCookie(res);
    res.status(204).end();
  });

  app.get('/api/admin/users', auth, requireRole('admin'), (req, res) => {
    const role = String(req.query.role || '');
    if (!['student', 'employer', 'lecturer'].includes(role)) throw new HttpError(400, 'Vai trÃ² lá»c khÃ´ng há»£p lá»‡.');
    const users = db.prepare(`
      SELECT id, email, name, role, student_number FROM users WHERE role = ? AND disabled = 0 ORDER BY name
    `).all(role);
    res.json({ users: users.map(safeUser) });
  });

  app.post('/api/admin/users', auth, requireRole('admin'), (req, res, next) => {
    const body = req.body || {};
    try {
      const { email, name, role, password, studentNumber } = body;
      if (!['student', 'employer', 'lecturer'].includes(role)) throw new HttpError(400, 'Vai trÃ² khÃ´ng há»£p lá»‡.');
      const user = createUser(db, { email, name, role, password, studentNumber });
      audit(req.user.id, 'USER_CREATED', 'user', user.id, { email: user.email, role: user.role });
      res.status(201).json({ user: safeUser(user) });
    } catch (error) {
      if (isUniqueConstraintError(error)) return next(getUserConflictError(db, body.email, body.studentNumber));
      next(error);
    }
  });

  app.get('/api/admin/internships', auth, requireRole('admin'), (req, res) => {
    const ids = db.prepare('SELECT id FROM internships ORDER BY id DESC').all();
    res.json({ internships: ids.map(row => readInternship(row.id)) });
  });

  app.post('/api/admin/internships', auth, requireRole('admin'), (req, res, next) => {
    try {
      const body = req.body || {};
      const studentId = Number(body.studentId);
      const employerId = Number(body.employerId);
      const lecturerId = Number(body.lecturerId);
      const companyName = String(body.companyName || '').trim();
      const startsOn = validateDate(body.startsOn, 'NgÃ y báº¯t Ä‘áº§u');
      const endsOn = validateDate(body.endsOn, 'NgÃ y káº¿t thÃºc');
      const status = body.status;
      if (!Number.isSafeInteger(studentId) || !Number.isSafeInteger(employerId) || !Number.isSafeInteger(lecturerId)) {
        throw new HttpError(400, 'Cáº§n chá»n sinh viÃªn, doanh nghiá»‡p vÃ  giáº£ng viÃªn há»£p lá»‡.');
      }
      if (!companyName || companyName.length > 160) throw new HttpError(400, 'TÃªn doanh nghiá»‡p khÃ´ng há»£p lá»‡.');
      if (endsOn < startsOn) throw new HttpError(400, 'NgÃ y káº¿t thÃºc pháº£i sau ngÃ y báº¯t Ä‘áº§u.');
      if (!['DANG_THUC_TAP', 'HOAN_THANH'].includes(status)) throw new HttpError(400, 'Tráº¡ng thÃ¡i thá»±c táº­p khÃ´ng há»£p lá»‡.');
      const student = db.prepare('SELECT id FROM users WHERE id = ? AND role = ? AND disabled = 0').get(studentId, 'student');
      const employer = db.prepare('SELECT id FROM users WHERE id = ? AND role = ? AND disabled = 0').get(employerId, 'employer');
      const lecturer = db.prepare('SELECT id FROM users WHERE id = ? AND role = ? AND disabled = 0').get(lecturerId, 'lecturer');
      if (!student || !employer || !lecturer) throw new HttpError(400, 'TÃ i khoáº£n Ä‘Æ°á»£c chá»n khÃ´ng tá»“n táº¡i hoáº·c khÃ´ng Ä‘Ãºng vai trÃ².');
      const result = db.prepare(`
        INSERT INTO internships (student_id, employer_id, lecturer_id, company_name, starts_on, ends_on, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(studentId, employerId, lecturerId, companyName, startsOn, endsOn, status, req.user.id, new Date().toISOString());
      const id = Number(result.lastInsertRowid);
      audit(req.user.id, 'INTERNSHIP_CREATED', 'internship', id, { status });
      res.status(201).json({ internship: readInternship(id) });
    } catch (error) {
      next(error);
    }
  });

  app.put('/api/internships/:id/evaluation', auth, requireRole('employer', 'lecturer'), (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
      if (!internship) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y ká»³ thá»±c táº­p.');
      const assignedUserId = req.user.role === 'employer' ? internship.employer_id : internship.lecturer_id;
      if (assignedUserId !== req.user.id) throw new HttpError(403, 'Báº¡n khÃ´ng Ä‘Æ°á»£c phÃ¢n cÃ´ng Ä‘Ã¡nh giÃ¡ ká»³ thá»±c táº­p nÃ y.');
      const score = Number(req.body?.score);
      const comments = String(req.body?.comments || '').trim();
      if (!Number.isFinite(score) || score < 0 || score > 10) throw new HttpError(400, 'Äiá»ƒm pháº£i náº±m trong khoáº£ng 0 Ä‘áº¿n 10.');
      if (comments.length > 1500) throw new HttpError(400, 'Nháº­n xÃ©t khÃ´ng Ä‘Æ°á»£c vÆ°á»£t quÃ¡ 1500 kÃ½ tá»±.');
      const previous = db.prepare(`
        SELECT score FROM internship_evaluations WHERE internship_id = ? AND evaluator_role = ?
      `).get(id, req.user.role);
      const changedScore = previous && previous.score !== score;
      const submittedAt = new Date().toISOString();
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`
        INSERT INTO internship_evaluations (internship_id, evaluator_id, evaluator_role, score, comments, submitted_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(internship_id, evaluator_role)
        DO UPDATE SET evaluator_id = excluded.evaluator_id, score = excluded.score, comments = excluded.comments, submitted_at = excluded.submitted_at
      `).run(id, req.user.id, req.user.role, score, comments, submittedAt);
      if (changedScore) {
        const active = db.prepare(`
          SELECT id FROM internship_certificates WHERE internship_id = ? AND status = 'HIEU_LUC'
        `).get(id);
        if (active) {
          db.prepare(`
            UPDATE internship_certificates
            SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ?
            WHERE id = ?
          `).run(submittedAt, 'Äiá»ƒm Ä‘Ã¡nh giÃ¡ Ä‘Æ°á»£c thay Ä‘á»•i sau khi cáº¥p giáº¥y.', active.id);
          audit(req.user.id, 'CERTIFICATE_REVOKED_SCORE_CHANGED', 'certificate', active.id, { internshipId: id });
        }
      }
      audit(req.user.id, changedScore ? 'EVALUATION_SCORE_CHANGED' : 'EVALUATION_SUBMITTED', 'internship', id, {
        evaluatorRole: req.user.role, score
      });
      db.exec('COMMIT');
      res.json({ evaluation: { role: req.user.role, score, comments, submittedAt }, certificateRevoked: Boolean(changedScore) });
    } catch (error) {
      try { db.exec('ROLLBACK'); } catch {}
      next(error);
    }
  });

  app.get('/api/evaluations/my-internships', auth, requireRole('employer', 'lecturer'), (req, res) => {
    const ownerField = req.user.role === 'employer' ? 'employer_id' : 'lecturer_id';
    const ids = db.prepare(`SELECT id FROM internships WHERE ${ownerField} = ? ORDER BY id DESC`).all(req.user.id);
    res.json({ internships: ids.map(row => readInternship(row.id)) });
  });

  app.post('/api/admin/internships/:id/issue', auth, requireRole('admin'), async (req, res) => {
    const latest = db.prepare('SELECT id FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC LIMIT 1')
      .get(Number(req.params.id));
    if (latest) throw new HttpError(409, 'HÃ£y dÃ¹ng thao tÃ¡c cáº¥p láº¡i Ä‘á»ƒ liÃªn káº¿t vá»›i giáº¥y trÆ°á»›c Ä‘Ã³.');
    const result = await issueCertificate(Number(req.params.id), req.user, null, null, `${req.protocol}://${req.get('host')}`);
    res.status(201).json({ certificate: result });
  });

  app.patch('/api/admin/internships/:id', auth, requireRole('admin'), (req, res) => {
    const id = Number(req.params.id);
    const internship = db.prepare('SELECT id, status FROM internships WHERE id = ?').get(id);
    if (!internship) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y ká»³ thá»±c táº­p.');
    const status = req.body?.status;
    if (!['DANG_THUC_TAP', 'HOAN_THANH'].includes(status)) throw new HttpError(400, 'Tráº¡ng thÃ¡i thá»±c táº­p khÃ´ng há»£p lá»‡.');
    db.exec('BEGIN IMMEDIATE');
    db.prepare('UPDATE internships SET status = ? WHERE id = ?').run(status, id);
    if (status !== 'HOAN_THANH' && internship.status === 'HOAN_THANH') {
      const active = db.prepare(`
        SELECT id FROM internship_certificates WHERE internship_id = ? AND status = 'HIEU_LUC'
      `).get(id);
      if (active) {
        const now = new Date().toISOString();
        const reason = 'Tráº¡ng thÃ¡i thá»±c táº­p Ä‘Ã£ thay Ä‘á»•i sau khi cáº¥p giáº¥y.';
        db.prepare(`
          UPDATE internship_certificates SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ? WHERE id = ?
        `).run(now, reason, active.id);
        audit(req.user.id, 'CERTIFICATE_REVOKED_STATUS_CHANGED', 'certificate', active.id, { internshipId: id });
      }
    }
    audit(req.user.id, 'INTERNSHIP_STATUS_CHANGED', 'internship', id, { from: internship.status, to: status });
    db.exec('COMMIT');
    res.json({ internship: readInternship(id) });
  });

  app.post('/api/admin/certificates/:id/revoke', auth, requireRole('admin'), (req, res) => {
    const certificateId = Number(req.params.id);
    const reason = String(req.body?.reason || '').trim();
    if (!reason || reason.length > 500) throw new HttpError(400, 'LÃ½ do thu há»“i lÃ  báº¯t buá»™c (tá»‘i Ä‘a 500 kÃ½ tá»±).');
    const certificate = db.prepare('SELECT * FROM internship_certificates WHERE id = ?').get(certificateId);
    if (!certificate) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.');
    if (certificate.status !== 'HIEU_LUC') throw new HttpError(409, 'Giáº¥y xÃ¡c nháº­n Ä‘Ã£ Ä‘Æ°á»£c thu há»“i.');
    const revokedAt = new Date().toISOString();
    db.prepare(`
      UPDATE internship_certificates SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ? WHERE id = ?
    `).run(revokedAt, reason, certificateId);
    audit(req.user.id, 'CERTIFICATE_REVOKED', 'certificate', certificateId, { reason });
    res.json({ id: certificateId, status: 'DA_THU_HOI', revokedAt, reason });
  });

  app.post('/api/admin/certificates/:id/reissue', auth, requireRole('admin'), async (req, res) => {
    const certificateId = Number(req.params.id);
    const previous = db.prepare('SELECT * FROM internship_certificates WHERE id = ?').get(certificateId);
    if (!previous) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.');
    const latest = db.prepare('SELECT id FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC LIMIT 1')
      .get(previous.internship_id);
    if (latest?.id !== previous.id) throw new HttpError(409, 'Chá»‰ cÃ³ thá»ƒ cáº¥p láº¡i giáº¥y má»›i nháº¥t.');
    const reason = String(req.body?.reason || '').trim();
    if (!reason || reason.length > 500) throw new HttpError(400, 'LÃ½ do cáº¥p láº¡i lÃ  báº¯t buá»™c.');
    const result = await issueCertificate(previous.internship_id, req.user, certificateId, reason, `${req.protocol}://${req.get('host')}`);
    res.status(201).json({ certificate: result });
  });

  app.get('/api/student/certificates', auth, requireRole('student'), (req, res) => {
    const certificates = db.prepare(`
      SELECT c.id, c.serial_number, c.status, c.issued_at, c.revoked_at, c.revoke_reason,
        i.company_name, i.starts_on, i.ends_on
      FROM internship_certificates c
      JOIN internships i ON i.id = c.internship_id
      WHERE i.student_id = ? ORDER BY c.id DESC
    `).all(req.user.id);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ certificates });
  });

  app.get('/api/student/internships', auth, requireRole('student'), (req, res) => {
    const ids = db.prepare('SELECT id FROM internships WHERE student_id = ? ORDER BY id DESC').all(req.user.id);
    const internships = ids.map(({ id }) => {
      const internship = readInternship(id);
      const evaluations = {
        employer: internship.evaluations.employer
          ? { score: internship.evaluations.employer.score, submittedAt: internship.evaluations.employer.submitted_at }
          : null,
        lecturer: internship.evaluations.lecturer
          ? { score: internship.evaluations.lecturer.score, submittedAt: internship.evaluations.lecturer.submitted_at }
          : null
      };
      const latest = internship.certificates[0];
      const certificate = latest
        ? { serialNumber: latest.serial_number, status: latest.status, issuedAt: latest.issued_at, revokedAt: latest.revoked_at }
        : null;
      const hasBothEvaluations = Boolean(evaluations.employer && evaluations.lecturer);
      const eligibleForCertificate = internship.status === 'HOAN_THANH' && hasBothEvaluations;
      const progressStatus = certificate?.status === 'HIEU_LUC'
        ? 'ISSUED'
        : internship.status !== 'HOAN_THANH'
          ? 'INTERNSHIP_IN_PROGRESS'
          : !evaluations.employer
            ? 'WAITING_EMPLOYER_EVALUATION'
            : !evaluations.lecturer
              ? 'WAITING_LECTURER_EVALUATION'
              : certificate
                ? 'REISSUE_REQUIRED'
                : 'WAITING_ADMIN_ISSUE';

      return {
        id: internship.id,
        companyName: internship.companyName,
        startsOn: internship.startsOn,
        endsOn: internship.endsOn,
        status: internship.status,
        evaluations,
        certificate,
        eligibleForCertificate,
        progressStatus
      };
    });
    res.setHeader('Cache-Control', 'no-store');
    res.json({ internships });
  });

  app.get('/api/student/certificates/:id/pdf', auth, requireRole('student'), (req, res) => {
    const certificate = db.prepare(`
      SELECT c.*, i.student_id FROM internship_certificates c
      JOIN internships i ON i.id = c.internship_id WHERE c.id = ?
    `).get(Number(req.params.id));
    if (!certificate || certificate.student_id !== req.user.id) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.');
    sendCertificatePdf(certificate, res);
  });

  app.get('/api/admin/certificates/:id/pdf', auth, requireRole('admin'), (req, res) => {
    const certificate = db.prepare('SELECT * FROM internship_certificates WHERE id = ?').get(Number(req.params.id));
    if (!certificate) throw new HttpError(404, 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.');
    sendCertificatePdf(certificate, res);
  });

  app.use('/api/public/verify/:token/check-file', express.raw({ type: 'application/pdf', limit: '5mb' }));
  const publicRateLimit = rateLimit('public-verify', req => req.ip, 60, 30);
  app.get('/api/public/verify/:token', publicRateLimit, (req, res) => {
    const token = String(req.params.token || '');
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).json({ status: 'NOT_FOUND', message: 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.' });
    const certificate = db.prepare('SELECT * FROM internship_certificates WHERE verification_hash = ?').get(hash(token));
    if (!certificate) return res.status(404).json({ status: 'NOT_FOUND', message: 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.' });
    if (certificate.status === 'HIEU_LUC') {
      const filePath = path.join(storageDir, certificate.pdf_filename);
      if (!fs.existsSync(filePath) || hash(fs.readFileSync(filePath)) !== certificate.content_hash) {
        return res.status(409).json({ status: 'INTEGRITY_ERROR', message: 'KhÃ´ng xÃ¡c minh Ä‘Æ°á»£c tÃ­nh toÃ n váº¹n cá»§a giáº¥y.' });
      }
    }
    const snapshot = JSON.parse(certificate.snapshot_json);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      status: certificate.status,
      serialNumber: certificate.serial_number,
      studentName: snapshot.studentName,
      maskedStudentNumber: maskStudentNumber(snapshot.studentNumber),
      companyName: snapshot.companyName,
      startsOn: snapshot.startsOn,
      endsOn: snapshot.endsOn,
      classification: snapshot.classification,
      issuedAt: certificate.issued_at,
      revokedAt: certificate.revoked_at
    });
  });

  app.post('/api/public/verify/:token/check-file', publicRateLimit, (req, res) => {
    const token = String(req.params.token || '');
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).json({ valid: false, message: 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.' });
    const certificate = db.prepare('SELECT content_hash, status FROM internship_certificates WHERE verification_hash = ?').get(hash(token));
    if (!certificate) return res.status(404).json({ valid: false, message: 'KhÃ´ng tÃ¬m tháº¥y giáº¥y xÃ¡c nháº­n.' });
    if (certificate.status !== 'HIEU_LUC') return res.status(409).json({ valid: false, message: 'Giáº¥y xÃ¡c nháº­n Ä‘Ã£ bá»‹ thu há»“i.' });
    if (!Buffer.isBuffer(req.body) || req.body.length < 5 || req.body.subarray(0, 5).toString() !== '%PDF-') {
      throw new HttpError(400, 'Tá»‡p gá»­i lÃªn khÃ´ng pháº£i PDF há»£p lá»‡.');
    }
    const valid = hash(req.body) === certificate.content_hash;
    res.json({
      valid,
      message: valid ? 'Tá»‡p PDF khá»›p vá»›i giáº¥y xÃ¡c nháº­n Ä‘Ã£ cáº¥p.' : 'Tá»‡p PDF Ä‘Ã£ bá»‹ thay Ä‘á»•i hoáº·c khÃ´ng pháº£i báº£n gá»‘c.'
    });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'KhÃ´ng tÃ¬m tháº¥y API.' }));
  app.use((req, res, next) => {
    if (['/server', '/node_modules', '/.git', '/.github'].some(prefix =>
      req.path === prefix || req.path.startsWith(`${prefix}/`)
    )) return res.status(404).end();
    next();
  });
  app.use(express.static(ROOT, { dotfiles: 'deny', maxAge: 0, index: 'index.html' }));
  app.use((req, res) => res.status(404).send('KhÃ´ng tÃ¬m tháº¥y trang.'));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = Number(error.status) || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? 'MÃ¡y chá»§ khÃ´ng thá»ƒ xá»­ lÃ½ yÃªu cáº§u.' : error.message });
  });

  return { app, db, storageDir, close: () => db.close() };
}

if (require.main === module) {
  if (process.env.NODE_ENV === 'production' && !process.env.PUBLIC_BASE_URL) {
    throw new Error('PUBLIC_BASE_URL pháº£i Ä‘Æ°á»£c cáº¥u hÃ¬nh khi cháº¡y production.');
  }
  const { app, db } = createApp();
  const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
  const server = app.listen(PORT, host, () => {
    console.log(`ANDIEM Intern Ä‘ang cháº¡y táº¡i http://localhost:${PORT}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log('TÃ i khoáº£n demo cá»¥c bá»™: admin@gmail.com / 123, giangvien@gmail.com / 123, nhatuyendung@gmail.com / 123');
    }
  });
  const shutdown = () => server.close(() => {
    db.close();
    process.exit(0);
  });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = { createApp, createUser, createDatabase, hashPassword, verifyPassword };

