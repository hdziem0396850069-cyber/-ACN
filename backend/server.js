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
const nodemailer = require('nodemailer');

// Auto-load .env if present (without overriding existing process.env)
(function loadDotEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] == null) process.env[key] = val;
  }
})();

const ROOT = path.resolve(__dirname, '..');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const PORT = Number(process.env.PORT || 3000);
const DEFAULT_DATA_DIR = path.join(os.homedir(), '.hutech-intern-data');
const COOKIE_NAME = 'hutech_session';
const SESSION_HOURS = 8;
const REMEMBER_SESSION_DAYS = 30;
const ROLES = new Set(['student', 'employer', 'lecturer', 'admin']);
const STUDENT_NUMBER_PATTERN = /^\d{10,32}$/;
const DEMO_ACCOUNTS = [
  { role: 'employer', email: 'nhatuyendung@gmail.com', name: 'Doanh nghiệp', previousNames: ['Nhà tuyển dụng', 'Công ty ABC'] },
  { role: 'lecturer', email: 'giangvien@gmail.com', name: 'Nguyễn Văn An', previousName: 'Giảng viên' },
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
    return new HttpError(409, 'Email này đã được đăng ký.');
  }
  if (normalizedStudentNumber && db.prepare('SELECT 1 FROM users WHERE student_number = ?').get(normalizedStudentNumber)) {
    return new HttpError(409, 'MSSV này đã được đăng ký cho tài khoản khác.');
  }
  return new HttpError(409, 'Email hoặc MSSV đã được đăng ký.');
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
    CREATE TABLE IF NOT EXISTS internship_weekly_logs (
      id INTEGER PRIMARY KEY,
      internship_id INTEGER NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
      week_number INTEGER NOT NULL CHECK (week_number >= 1 AND week_number <= 52),
      progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
      lecturer_comment TEXT NOT NULL DEFAULT '',
      logged_by INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (internship_id, week_number)
    );
    CREATE INDEX IF NOT EXISTS idx_weekly_logs_internship_id ON internship_weekly_logs(internship_id);
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link TEXT NOT NULL DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0,1)),
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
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
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY,
      job_id INTEGER NOT NULL,
      job_title TEXT NOT NULL,
      company_name TEXT NOT NULL,
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      student_name TEXT NOT NULL,
      student_email TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('DA_NOP','DA_XEM','PHONG_VAN','DAT','KHONG_DAT','DA_RUT')),
      submitted_at TEXT NOT NULL,
      cv_filename TEXT NOT NULL,
      cv_file_type TEXT,
      cv_mime_type TEXT,
      cv_data BLOB,
      cover_letter TEXT NOT NULL DEFAULT '',
      skills_json TEXT NOT NULL DEFAULT '[]',
      gpa REAL,
      experience TEXT NOT NULL DEFAULT '',
      certificates_json TEXT NOT NULL DEFAULT '[]',
      interview_at TEXT NOT NULL DEFAULT '',
      employer_note TEXT NOT NULL DEFAULT '',
      ai_score INTEGER,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_applications_student_id ON applications(student_id);
    CREATE INDEX IF NOT EXISTS idx_applications_job_id ON applications(job_id);
    CREATE TABLE IF NOT EXISTS password_reset_otps (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      used_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_password_reset_otps_email ON password_reset_otps(email);
  `);
  return db;
}

function createUser(db, { email, name, role, password, studentNumber = null, allowWeakPassword = false, allowGeneratedStudentNumber = false }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedName = String(name || '').trim();
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new HttpError(400, 'Email không hợp lệ.');
  if (!normalizedName || normalizedName.length > 120) throw new HttpError(400, 'Họ tên không hợp lệ.');
  if (!ROLES.has(role)) throw new HttpError(400, 'Vai trò không hợp lệ.');
  const minimumPasswordLength = allowWeakPassword ? 3 : 8;
  if (typeof password !== 'string' || password.length < minimumPasswordLength || password.length > 200) {
    throw new HttpError(400, `Mật khẩu phải có từ ${minimumPasswordLength} đến 200 ký tự.`);
  }
  const normalizedStudentNumber = studentNumber == null ? null : String(studentNumber).trim();
  if (role === 'student') {
    if (allowGeneratedStudentNumber) {
      if (!normalizedStudentNumber || normalizedStudentNumber.length < 7 || normalizedStudentNumber.length > 32) {
        throw new HttpError(400, 'MSSV không hợp lệ.');
      }
    } else if (!normalizedStudentNumber || !STUDENT_NUMBER_PATTERN.test(normalizedStudentNumber)) {
      throw new HttpError(400, 'MSSV chỉ được nhập chữ số và phải có ít nhất 10 chữ số.');
    }
  }
  if (role !== 'student' && normalizedStudentNumber) throw new HttpError(400, 'Chỉ sinh viên mới có MSSV.');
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
  const registrationLimit = Number(env.REGISTER_RATE_LIMIT) || (env.NODE_ENV === 'production' ? 50 : 200);
  const demoAccountsEnabled = demoSeedingEnabled && !env.HUTECH_DEMO_PASSWORD;
  const demoPassword = env.HUTECH_DEMO_PASSWORD || '123';
  if (demoAccountsEnabled) {
    for (const account of DEMO_ACCOUNTS) {
      const existing = db.prepare('SELECT id, name FROM users WHERE email = ?').get(account.email);
      if (!existing) {
        createUser(db, { ...account, password: demoPassword, allowWeakPassword: true });
      } else if (
        (account.previousName && existing.name === account.previousName) ||
        (Array.isArray(account.previousNames) && account.previousNames.includes(existing.name))
      ) {
        db.prepare('UPDATE users SET name = ? WHERE id = ?').run(account.name, existing.id);
      }
    }
  }

  const app = express();
  let requestCount = 0;
  app.disable('x-powered-by');
  if (env.TRUST_PROXY !== 'false' && (env.TRUST_PROXY || env.NODE_ENV === 'production')) {
    app.set('trust proxy', env.TRUST_PROXY && env.TRUST_PROXY !== 'true' ? env.TRUST_PROXY : 1);
  }
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer-when-downgrade');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });
  app.use((req, res, next) => {
    const origin = req.get('origin');
    const allowedOrigins = new Set([
      String(env.ALLOWED_ORIGIN || '').trim(),
      String(env.PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '')
    ].filter(Boolean));
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  app.use((req, res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
    const origin = req.get('origin');
    const allowedOrigins = new Set([
      String(env.ALLOWED_ORIGIN || '').trim(),
      String(env.PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '')
    ].filter(Boolean));
    if (origin) {
      try {
        if (!allowedOrigins.has(origin) && new URL(origin).host.toLowerCase() !== req.get('host').toLowerCase()) {
          return next(new HttpError(403, 'Yêu cầu khác nguồn bị từ chối.'));
        }
      } catch {
        return next(new HttpError(403, 'Yêu cầu khác nguồn bị từ chối.'));
      }
    }
    if (req.get('sec-fetch-site') === 'cross-site' && !allowedOrigins.has(origin)) return next(new HttpError(403, 'Yêu cầu khác nguồn bị từ chối.'));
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
    if (result.hits > limit) throw new HttpError(429, 'Đã vượt quá số lần yêu cầu. Vui lòng thử lại sau.');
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

  app.use('/api/student/applications', express.json({ limit: '50mb', type: 'application/json' }));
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
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return next(new HttpError(401, 'Vui lòng đăng nhập lại.'));
    const session = db.prepare(`
      SELECT users.id, users.email, users.name, users.role, users.student_number, users.disabled
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hash(token), new Date().toISOString());
    if (!session || session.disabled) {
      clearSessionCookie(res);
      return next(new HttpError(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'));
    }
    req.user = session;
    next();
  }

  function requireRole(...roles) {
    return (req, res, next) => {
      if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, 'Bạn không có quyền thực hiện thao tác này.'));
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
      throw new HttpError(400, `${label} không hợp lệ.`);
    }
    return value;
  }

  function createNotification(userId, { type, title, message, link = '' }) {
    if (!userId) return;
    db.prepare(`
      INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(userId, String(type || 'INFO'), String(title || '').slice(0, 200), String(message || '').slice(0, 1000), String(link || '').slice(0, 300), new Date().toISOString());
  }

  function getWeeklyLogs(internshipId) {
    return db.prepare(`
      SELECT w.id, w.week_number, w.progress_percent, w.lecturer_comment, w.created_at, w.updated_at,
        u.name AS lecturer_name
      FROM internship_weekly_logs w
      JOIN users u ON u.id = w.logged_by
      WHERE w.internship_id = ?
      ORDER BY w.week_number ASC
    `).all(internshipId).map(row => ({
      id: row.id,
      weekNumber: row.week_number,
      progressPercent: row.progress_percent,
      lecturerComment: row.lecturer_comment || '',
      lecturerName: row.lecturer_name || '',
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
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
    if (!internship) throw new HttpError(404, 'Không tìm thấy kỳ thực tập.');
    const evaluations = db.prepare(`
      SELECT evaluator_role, score, comments, submitted_at
      FROM internship_evaluations WHERE internship_id = ?
    `).all(id);
    const currentCertificate = db.prepare(`
      SELECT id, serial_number, status, issued_at, revoked_at, revoke_reason
      FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC
    `).all(id);
    const weeklyLogs = getWeeklyLogs(id);
    const latestProgress = internship.status === 'HOAN_THANH'
      ? 100
      : (weeklyLogs.length ? weeklyLogs[weeklyLogs.length - 1].progressPercent : 0);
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
      latestProgress,
      weeklyLogs,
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
    if (average >= 9) return 'Xuất sắc';
    if (average >= 8) return 'Giỏi';
    if (average >= 6.5) return 'Khá';
    if (average >= 5) return 'Trung bình';
    return 'Chưa đạt';
  }

  function maskStudentNumber(value) {
    const number = String(value || '');
    return `${number.slice(0, 2)}${'*'.repeat(Math.max(1, number.length - 5))}${number.slice(-3)}`;
  }

  function getEligibleSnapshot(internshipId) {
    const internship = readInternship(internshipId);
    if (internship.status !== 'HOAN_THANH') throw new HttpError(409, 'Kỳ thực tập chưa ở trạng thái hoàn thành.');
    const evaluations = getEvaluations(internshipId);
    if (!evaluations.employer || !evaluations.lecturer) {
      throw new HttpError(409, 'Cần có đánh giá đã nộp từ cả doanh nghiệp và giảng viên.');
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
      employerComment: evaluations.employer.comments || '',
      employerName: internship.employerName || '',
      lecturerScore: evaluations.lecturer.score,
      lecturerComment: evaluations.lecturer.comments || '',
      lecturerName: internship.lecturerName || ''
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
        doc.fontSize(22).text('GIẤY XÁC NHẬN HOÀN THÀNH THỰC TẬP', { align: 'center' });
        doc.moveDown(0.25);
        doc.fillColor('#334155').fontSize(12).text(`Số giấy: ${serial}`, { align: 'center' });
        doc.moveDown(1.7);
        doc.fillColor('#111827').fontSize(13).text('Hệ thống xác nhận sinh viên:', { align: 'center' });
        doc.moveDown(0.5);
        doc.fillColor('#124b37').fontSize(18).text(snapshot.studentName, { align: 'center' });
        doc.moveDown(0.25);
        doc.fillColor('#334155').fontSize(12).text(`MSSV: ${snapshot.studentNumber}`, { align: 'center' });
        doc.moveDown(1.1);
        doc.fillColor('#111827').fontSize(12).text(`Đã hoàn thành thực tập tại ${snapshot.companyName}.`, { align: 'center' });
        doc.moveDown(0.45);
        doc.text(`Thời gian: ${snapshot.startsOn} đến ${snapshot.endsOn}`, { align: 'center' });
        doc.moveDown(0.45);
        doc.text(`Xếp loại: ${snapshot.classification} · Điểm trung bình: ${snapshot.averageScore}/10`, { align: 'center' });
        doc.moveDown(1.2);
        doc.image(qr, (doc.page.width - 126) / 2, doc.y, { fit: [126, 126] });
        doc.y += 140;
        doc.fillColor('#475569').fontSize(10).text('Quét mã QR để xác minh trạng thái giấy trên hệ thống.', { align: 'center' });
        doc.moveDown(0.4);
        doc.text(`Ngày cấp: ${new Date(issuedAt).toLocaleDateString('vi-VN')}`, { align: 'center' });
        doc.moveDown(1.3);
        doc.fillColor('#64748b').fontSize(9).text(
          'Văn bản được tạo bởi hệ thống điện tử. Xác nhận này không phải chữ ký số của tổ chức chứng thực và không thay thế chữ ký pháp lý của đơn vị.',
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
    if (replacesId && (!replaced || replaced.internship_id !== internshipId)) throw new HttpError(404, 'Không tìm thấy giấy cần cấp lại.');
    if (existing && (!replacesId || existing.id !== replacesId)) throw new HttpError(409, 'Kỳ thực tập đã có giấy còn hiệu lực.');
    if (replaced?.status === 'HIEU_LUC' && (!existing || existing.id !== replacesId)) {
      throw new HttpError(409, 'Giấy cần cấp lại không còn hiệu lực.');
    }
    const publicBase = env.PUBLIC_BASE_URL || (env.NODE_ENV === 'production' ? '' : requestOrigin);
    if (!publicBase) throw new HttpError(503, 'Máy chủ chưa cấu hình PUBLIC_BASE_URL.');
    let publicBaseUrl;
    try {
      publicBaseUrl = new URL(publicBase);
    } catch {
      throw new HttpError(503, 'PUBLIC_BASE_URL phải là một địa chỉ HTTP(S) hợp lệ.');
    }
    if (!['http:', 'https:'].includes(publicBaseUrl.protocol)
      || (env.NODE_ENV === 'production' && publicBaseUrl.protocol !== 'https:')
      || publicBaseUrl.username || publicBaseUrl.password || publicBaseUrl.search || publicBaseUrl.hash) {
      throw new HttpError(503, 'PUBLIC_BASE_URL phải là địa chỉ gốc HTTP(S) hợp lệ; production bắt buộc dùng HTTPS.');
    }

    const year = new Date().getFullYear();
    const issuedAt = new Date().toISOString();
    const serial = allocateSerial(year);
    const token = crypto.randomBytes(32).toString('hex');
    const verificationUrl = `${publicBaseUrl.href.replace(/\/$/, '')}/pages/xac-minh-giay.html?code=${token}`;
    snapshot.verificationUrl = verificationUrl;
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
      throw new HttpError(409, 'Không thể xác minh tính toàn vẹn của tệp PDF.');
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

  const UNLIMITED_REGISTER_EMAILS = new Set(['hongdiemng12@gmail.com', 'hongdiemng12#@gmail.com']);
  const registerRateLimiter = rateLimit('register', req => req.ip, 900, registrationLimit);
  app.post('/api/auth/register', (req, res, next) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (UNLIMITED_REGISTER_EMAILS.has(email)) return next();
    return registerRateLimiter(req, res, next);
  }, (req, res, next) => {
    const body = req.body || {};
    try {
      const { name, email, password, studentNumber } = body;
      const normalizedEmail = String(email || '').trim().toLowerCase();
      let user;
      if (UNLIMITED_REGISTER_EMAILS.has(normalizedEmail)) {
        const existing = db.prepare('SELECT id, email, name, role, student_number, disabled FROM users WHERE email = ?').get(normalizedEmail);
        if (existing) {
          const normalizedName = String(name || '').trim();
          const minimumPasswordLength = weakPasswordsAllowed ? 3 : 8;
          if (!normalizedName || normalizedName.length > 120) throw new HttpError(400, 'Họ tên không hợp lệ.');
          if (typeof password !== 'string' || password.length < minimumPasswordLength || password.length > 200) {
            throw new HttpError(400, `Mật khẩu phải có từ ${minimumPasswordLength} đến 200 ký tự.`);
          }
          const normalizedStudentNumber = studentNumber == null || !String(studentNumber).trim()
            ? existing.student_number
            : String(studentNumber).trim();
          if (!normalizedStudentNumber || !STUDENT_NUMBER_PATTERN.test(normalizedStudentNumber)) {
            throw new HttpError(400, 'MSSV chỉ được nhập chữ số và phải có ít nhất 10 chữ số.');
          }
          const credential = hashPassword(password);
          db.prepare(`
            UPDATE users
            SET name = ?, role = 'student', student_number = ?, password_salt = ?, password_hash = ?, disabled = 0
            WHERE id = ?
          `).run(normalizedName, normalizedStudentNumber, credential.salt, credential.digest, existing.id);
          user = db.prepare('SELECT id, email, name, role, student_number, disabled FROM users WHERE id = ?').get(existing.id);
        }
      }
      if (!user) {
        user = createUser(db, {
          name, email, password, studentNumber, role: 'student', allowWeakPassword: weakPasswordsAllowed
        });
      }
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

  app.post('/api/auth/login', rateLimit('login', req => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`, 900, 60), (req, res, next) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password;
    const role = req.body?.role;
    if (!email || typeof password !== 'string' || !ROLES.has(role)) return next(new HttpError(400, 'Thông tin đăng nhập không hợp lệ.'));
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND role = ?').get(email, role);
    const dummy = hashPassword('invalid-login-password', '0123456789abcdef');
    const passwordValid = user
      ? verifyPassword(password, user.password_salt, user.password_hash)
      : verifyPassword(password, dummy.salt, dummy.digest);
    if (!user || !passwordValid || user.disabled) return next(new HttpError(401, 'Email, mật khẩu hoặc vai trò không chính xác.'));
    const token = crypto.randomBytes(32).toString('hex');
    const remember = req.body?.remember === true;
    const expiresAt = new Date(Date.now() + (remember ? REMEMBER_SESSION_DAYS * 24 : SESSION_HOURS) * 3600 * 1000).toISOString();
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
      .run(hash(token), user.id, expiresAt, new Date().toISOString());
    setSessionCookie(res, token, remember);
    res.json({ user: safeUser(user) });
  });

  async function sendSystemEmail({ to, subject, text, html, attachments = [] }) {
    const recipient = String(to || '').trim().toLowerCase();
    if (!recipient || recipient.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      throw new HttpError(400, 'Địa chỉ email người nhận không hợp lệ.');
    }

    const smtpUser = String(env.SMTP_USER || '').trim();
    const smtpPass = String(env.SMTP_PASS || '').replace(/\s+/g, '').trim();
    if (smtpUser && smtpPass) {
      const smtpHost = String(env.SMTP_HOST || 'smtp.gmail.com').trim();
      const smtpPort = Number(env.SMTP_PORT || 465);
      const smtpSecure = env.SMTP_SECURE == null ? smtpPort === 465 : String(env.SMTP_SECURE) !== 'false';
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass }
      });
      await transporter.sendMail({
        from: String(env.SMTP_FROM || `ANDIEM Intern <${smtpUser}>`).trim(),
        to: recipient,
        subject,
        text,
        html,
        ...(attachments.length ? { attachments } : {})
      });
      return { delivery: 'email', to: recipient };
    }

    const resendKey = String(env.RESEND_API_KEY || '').trim();
    if (resendKey) {
      const from = String(env.RESEND_FROM_EMAIL || 'ANDIEM Intern <onboarding@resend.dev>').trim();
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          subject,
          html
        })
      });
      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new HttpError(502, `Không thể gửi email qua dịch vụ thư (${response.status}). ${errBody}`.trim());
      }
      return { delivery: 'email', to: recipient };
    }

    console.info(`[MAIL-DEMO] To: ${recipient} | Subject: ${subject}\n${text}`);
    return {
      delivery: 'unconfigured',
      to: recipient,
      message: 'Đã lưu trên hệ thống (máy chủ chưa bật gửi email SMTP).'
    };
  }

  async function sendCertificateQrEmail({ to, studentName, companyName, serialNumber, verificationUrl, snapshot, qrBuffer, pdfBuffer }) {
    const subject = `[ANDIEM Intern] Mã QR & Giấy xác nhận hoàn thành thực tập (${serialNumber})`;
    const text = [
      `Xin chào ${studentName},`,
      '',
      `Giảng viên hướng dẫn đã hoàn tất đánh giá và cấp Giấy xác nhận hoàn thành thực tập kèm mã QR cho bạn.`,
      `Số giấy: ${serialNumber}`,
      `Doanh nghiệp: ${companyName} (${snapshot.startsOn} đến ${snapshot.endsOn})`,
      `Điểm Doanh nghiệp: ${snapshot.employerScore}/10${snapshot.employerComment ? ` - ${snapshot.employerComment}` : ''}`,
      `Điểm Giảng viên: ${snapshot.lecturerScore}/10${snapshot.lecturerComment ? ` - ${snapshot.lecturerComment}` : ''}`,
      `Điểm trung bình: ${snapshot.averageScore}/10 · Xếp loại: ${snapshot.classification}`,
      '',
      `Đường dẫn xác minh QR: ${verificationUrl}`,
      'Mã QR và tệp PDF cũng đã được gửi trực tiếp về tài khoản sinh viên của bạn trong mục "Giấy xác nhận thực tập".',
      '',
      'Trân trọng,',
      'ANDIEM Intern'
    ].join('\n');

    const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;color:#0f172a;">
      <span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#059669;color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.05em;">MÃ QR XÁC NHẬN THỰC TẬP</span>
      <h2 style="margin:12px 0 8px;color:#0f172a;">Chúc mừng bạn đã hoàn thành kỳ thực tập!</h2>
      <p>Xin chào <strong>${escapeEmailHtml(studentName)}</strong>,</p>
      <p>Giảng viên hướng dẫn đã chấm điểm, nhận xét và tạo mã QR xác nhận kết quả thực tập của bạn tại <strong>${escapeEmailHtml(companyName)}</strong>.</p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin:14px 0;font-size:14px;">
        <div><strong>Số giấy:</strong> ${escapeEmailHtml(serialNumber)}</div>
        <div><strong>Thời gian:</strong> ${escapeEmailHtml(snapshot.startsOn)} → ${escapeEmailHtml(snapshot.endsOn)}</div>
        <div><strong>Điểm trung bình:</strong> <strong style="color:#047857;">${escapeEmailHtml(snapshot.averageScore)}/10 (${escapeEmailHtml(snapshot.classification)})</strong></div>
      </div>
      <div style="display:grid;gap:10px;margin:14px 0;">
        <div style="background:#f0fdf4;border-left:4px solid #10b981;padding:10px 14px;border-radius:8px;font-size:13.5px;">
          <strong>Đánh giá Doanh nghiệp: ${escapeEmailHtml(snapshot.employerScore)}/10</strong>
          <div style="color:#334155;margin-top:4px;">${escapeEmailHtml(snapshot.employerComment || 'Hoàn thành tốt kỳ thực tập.')}</div>
        </div>
        <div style="background:#eff6ff;border-left:4px solid #2563eb;padding:10px 14px;border-radius:8px;font-size:13.5px;">
          <strong>Đánh giá Giảng viên: ${escapeEmailHtml(snapshot.lecturerScore)}/10</strong>
          <div style="color:#334155;margin-top:4px;">${escapeEmailHtml(snapshot.lecturerComment || 'Đạt yêu cầu kỳ thực tập.')}</div>
        </div>
      </div>
      <div style="text-align:center;margin:18px 0;">
        <img src="cid:qr-certificate@andiem.intern" alt="Mã QR xác nhận thực tập" style="width:200px;height:200px;border:1px solid #e2e8f0;border-radius:12px;padding:8px;background:#fff;">
        <div style="margin-top:12px;">
          <a href="${escapeEmailHtml(verificationUrl)}" style="display:inline-block;padding:10px 18px;border-radius:10px;background:#059669;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;">Mở trang xác minh QR</a>
        </div>
      </div>
      <p style="font-size:13px;color:#475569;">Giấy xác nhận (PDF) và mã QR cũng đã được lưu trực tiếp trong tài khoản sinh viên của bạn tại mục <strong>Giấy xác nhận thực tập</strong>.</p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0;">
      <p style="font-size:12px;color:#64748b;margin:0;">Email được gửi tự động từ hệ thống ANDIEM Intern sau khi Giảng viên hướng dẫn cấp mã QR.</p>
    </div>`;

    const attachments = [];
    if (qrBuffer) {
      attachments.push({
        filename: `QR-${serialNumber}.png`,
        content: qrBuffer,
        cid: 'qr-certificate@andiem.intern',
        contentType: 'image/png'
      });
    }
    if (pdfBuffer) {
      attachments.push({
        filename: `${serialNumber}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      });
    }
    try {
      return await sendSystemEmail({ to, subject, text, html, attachments });
    } catch (err) {
      return { delivery: 'error', to, message: err.message || 'Không thể gửi email.' };
    }
  }

  function escapeEmailHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  app.post('/api/employer/notify-student-email', async (req, res, next) => {
    try {
      const body = req.body || {};
      const to = String(body.to || '').trim().toLowerCase();
      if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
        throw new HttpError(400, 'Vui lòng cung cấp địa chỉ Gmail sinh viên hợp lệ.');
      }
      const studentName = String(body.studentName || 'Sinh viên').trim();
      const company = String(body.company || 'Doanh nghiệp').trim();
      const position = String(body.position || 'Thực tập sinh CNTT').trim();
      const type = String(body.type || 'PROGRESS').toUpperCase();
      const progress = body.progress != null && body.progress !== '' ? Number(body.progress) : null;
      const score = body.score != null && body.score !== '' ? Number(body.score) : null;
      const rating = String(body.rating || '').trim();
      const note = String(body.note || '').trim();
      const startDate = String(body.startDate || '').trim();
      const endDate = String(body.endDate || '').trim();

      let subject = `[ANDIEM Intern] Thông báo thực tập từ ${company}`;
      let headline = 'Cập nhật thông tin thực tập';
      let badgeColor = '#059669';
      let badgeText = 'THÔNG BÁO';
      let detailsHtml = '';
      let detailsText = '';

      if (type === 'ACCEPTED') {
        subject = `[ANDIEM Intern] Chúc mừng! ${company} đã tiếp nhận bạn thực tập`;
        headline = 'Chúc mừng bạn đã được tiếp nhận thực tập';
        badgeColor = '#059669';
        badgeText = 'ĐÃ TIẾP NHẬN';
        detailsText = `Doanh nghiệp ${company} đã chính thức tiếp nhận bạn vào vị trí ${position}.`;
        detailsHtml = `<p>Doanh nghiệp <strong>${escapeEmailHtml(company)}</strong> đã chính thức tiếp nhận bạn vào vị trí <strong>${escapeEmailHtml(position)}</strong>.</p>`;
      } else if (type === 'INTERVIEW') {
        subject = `[ANDIEM Intern] Thư mời phỏng vấn từ ${company} - ${position}`;
        headline = 'Bạn nhận được lời mời phỏng vấn';
        badgeColor = '#2563eb';
        badgeText = 'MỜI PHỎNG VẤN';
        detailsText = `Hồ sơ của bạn cho vị trí ${position} tại ${company} đã được xét duyệt vào vòng phỏng vấn.`;
        detailsHtml = `<p>Hồ sơ của bạn cho vị trí <strong>${escapeEmailHtml(position)}</strong> tại <strong>${escapeEmailHtml(company)}</strong> đã được xét duyệt vào vòng phỏng vấn.</p>`;
      } else if (type === 'REJECTED') {
        subject = `[ANDIEM Intern] Kết quả xét duyệt hồ sơ tại ${company}`;
        headline = 'Thông báo kết quả xét duyệt hồ sơ';
        badgeColor = '#dc2626';
        badgeText = 'CHƯA PHÙ HỢP';
        detailsText = `Cảm ơn bạn đã ứng tuyển vị trí ${position} tại ${company}. Rất tiếc hồ sơ chưa phù hợp ở đợt tuyển này.`;
        detailsHtml = `<p>Cảm ơn bạn đã quan tâm và ứng tuyển vị trí <strong>${escapeEmailHtml(position)}</strong> tại <strong>${escapeEmailHtml(company)}</strong>. Rất tiếc hồ sơ của bạn chưa phù hợp ở đợt tuyển dụng này.</p>`;
      } else if (type === 'EVALUATION') {
        subject = `[ANDIEM Intern] Kết quả đánh giá thực tập từ ${company}`;
        headline = 'Doanh nghiệp đã chấm điểm đánh giá thực tập';
        badgeColor = '#7c3aed';
        badgeText = 'ĐÁNH GIÁ THỰC TẬP';
        detailsText = `Điểm đánh giá: ${score ?? 'N/A'}/10${rating ? ` (${rating})` : ''}.`;
        detailsHtml = `<p><strong>${escapeEmailHtml(company)}</strong> vừa cập nhật kết quả đánh giá thực tập cho vị trí <strong>${escapeEmailHtml(position)}</strong>:</p>
          <div style="background:#f5f3ff;border-left:4px solid #7c3aed;padding:12px 16px;border-radius:8px;margin:12px 0;">
            <div><strong>Điểm đánh giá:</strong> ${escapeEmailHtml(score ?? 'N/A')}/10 ${rating ? `(${escapeEmailHtml(rating)})` : ''}</div>
          </div>`;
      } else {
        subject = `[ANDIEM Intern] Cập nhật tiến độ thực tập (${progress ?? 0}%) - ${company}`;
        headline = 'Cập nhật tiến độ thực tập';
        badgeColor = '#0284c7';
        badgeText = `TIẾN ĐỘ ${progress ?? 0}%`;
        detailsText = `Tiến độ thực tập tại ${company} (${position}) đã được cập nhật lên ${progress ?? 0}%.`;
        detailsHtml = `<p><strong>${escapeEmailHtml(company)}</strong> vừa cập nhật tiến độ thực tập của bạn ở vị trí <strong>${escapeEmailHtml(position)}</strong>:</p>
          <div style="background:#f0f9ff;border-left:4px solid #0284c7;padding:12px 16px;border-radius:8px;margin:12px 0;">
            <div><strong>Tiến độ hiện tại:</strong> ${escapeEmailHtml(progress ?? 0)}%</div>
            ${startDate || endDate ? `<div><strong>Thời gian:</strong> ${escapeEmailHtml(startDate)} → ${escapeEmailHtml(endDate)}</div>` : ''}
          </div>`;
      }

      const noteHtml = note ? `<p style="margin-top:12px;"><strong>Nhận xét / Ghi chú:</strong> ${escapeEmailHtml(note)}</p>` : '';
      const text = `Xin chào ${studentName},\n\n${detailsText}${note ? `\nNhận xét / Ghi chú: ${note}` : ''}\n\nTrân trọng,\n${company} · ANDIEM Intern`;
      const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;color:#0f172a;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeColor};color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.04em;">${badgeText}</span>
        <h2 style="margin:12px 0 10px;color:#0f172a;">${headline}</h2>
        <p>Xin chào <strong>${escapeEmailHtml(studentName)}</strong>,</p>
        ${detailsHtml}
        ${noteHtml}
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;">
        <p style="font-size:12px;color:#64748b;margin:0;">Email được gửi tự động từ hệ thống quản lý thực tập ANDIEM Intern thay mặt <strong>${escapeEmailHtml(company)}</strong>.</p>
      </div>`;

      const result = await sendSystemEmail({ to, subject, text, html });
      res.json({ ok: true, subject, ...result });
    } catch (error) {
      next(error);
    }
  });

  async function sendResetOtpEmail({ email, name, otp }) {
    const subject = 'Mã OTP đặt lại mật khẩu - ANDIEM Intern';
    const text = `Xin chào ${name}, mã OTP đặt lại mật khẩu ANDIEM Intern của bạn là: ${otp} (hiệu lực 3 phút).`;
    const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
      <h2 style="color:#047857;margin:0 0 12px;">Đặt lại mật khẩu ANDIEM Intern</h2>
      <p>Xin chào <strong>${name}</strong>,</p>
      <p>Mã OTP xác nhận đặt lại mật khẩu của bạn là:</p>
      <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#0f172a;background:#f0fdf4;padding:14px 20px;border-radius:10px;text-align:center;margin:16px 0;">${otp}</div>
      <p style="color:#64748b;font-size:13px;">Mã có hiệu lực trong 3 phút. Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
    </div>`;

    const smtpUser = String(env.SMTP_USER || '').trim();
    const smtpPass = String(env.SMTP_PASS || '').replace(/\s+/g, '').trim();
    if (smtpUser && smtpPass) {
      const smtpHost = String(env.SMTP_HOST || 'smtp.gmail.com').trim();
      const smtpPort = Number(env.SMTP_PORT || 465);
      const smtpSecure = env.SMTP_SECURE == null ? smtpPort === 465 : String(env.SMTP_SECURE) !== 'false';
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass }
      });
      await transporter.sendMail({
        from: String(env.SMTP_FROM || `ANDIEM Intern <${smtpUser}>`).trim(),
        to: email,
        subject,
        text,
        html
      });
      return { delivery: 'email' };
    }

    const resendKey = String(env.RESEND_API_KEY || '').trim();
    if (resendKey) {
      const from = String(env.RESEND_FROM_EMAIL || 'ANDIEM Intern <onboarding@resend.dev>').trim();
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject,
          html
        })
      });
      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new HttpError(502, `Không thể gửi email OTP qua dịch vụ thư (${response.status}). ${errBody}`.trim());
      }
      return { delivery: 'email' };
    }
    console.info(`[OTP] Password reset code for ${email}: ${otp}`);
    return { delivery: 'demo', demoOtp: otp };
  }

  app.post('/api/auth/forgot-password', rateLimit('forgot-password', req => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`, 900, 30), async (req, res, next) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new HttpError(400, 'Vui lòng nhập email sinh viên hợp lệ.');
      }
      const user = db.prepare('SELECT id, email, name, role, disabled FROM users WHERE email = ?').get(email);
      if (!user) {
        throw new HttpError(404, 'Không tìm thấy tài khoản với email này. Nếu máy chủ vừa cập nhật, hãy đăng ký hoặc đăng nhập Google lại một lần.');
      }
      if (user.disabled) throw new HttpError(403, 'Tài khoản này đã bị khóa. Vui lòng liên hệ quản trị viên.');

      const now = new Date();
      const nowIso = now.toISOString();
      const otpTtlSeconds = 180;
      const expiresAt = new Date(now.getTime() + otpTtlSeconds * 1000).toISOString();
      const otp = String(crypto.randomInt(100000, 1000000));
      const otpHash = hash(`${email}:${otp}`);

      db.prepare('UPDATE password_reset_otps SET used_at = ? WHERE user_id = ? AND used_at IS NULL').run(nowIso, user.id);
      const inserted = db.prepare(`
        INSERT INTO password_reset_otps (user_id, email, otp_hash, expires_at, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(user.id, email, otpHash, expiresAt, nowIso);

      const deliveryInfo = await sendResetOtpEmail({ email, name: user.name, otp });
      audit(user.id, 'PASSWORD_RESET_OTP_REQUESTED', 'user', user.id, { otpId: Number(inserted.lastInsertRowid), delivery: deliveryInfo.delivery });
      res.json({
        ok: true,
        delivery: deliveryInfo.delivery,
        expiresInMinutes: 3,
        expiresInSeconds: otpTtlSeconds,
        ...(deliveryInfo.demoOtp ? { demoOtp: deliveryInfo.demoOtp } : {})
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/auth/reset-password', rateLimit('reset-password', req => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`, 900, 30), (req, res, next) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const otp = String(req.body?.otp || '').trim();
      const newPassword = req.body?.newPassword;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Email không hợp lệ.');
      if (!/^\d{6}$/.test(otp)) throw new HttpError(400, 'Mã OTP phải gồm đúng 6 chữ số.');
      const minimumPasswordLength = weakPasswordsAllowed ? 3 : 8;
      if (typeof newPassword !== 'string' || newPassword.length < minimumPasswordLength || newPassword.length > 200) {
        throw new HttpError(400, `Mật khẩu mới phải có từ ${minimumPasswordLength} đến 200 ký tự.`);
      }

      const user = db.prepare('SELECT id, email, disabled FROM users WHERE email = ?').get(email);
      if (!user) throw new HttpError(404, 'Không tìm thấy tài khoản với email này.');
      if (user.disabled) throw new HttpError(403, 'Tài khoản này đã bị khóa.');

      const record = db.prepare(`
        SELECT id, otp_hash, expires_at, attempts
        FROM password_reset_otps
        WHERE user_id = ? AND used_at IS NULL
        ORDER BY id DESC
        LIMIT 1
      `).get(user.id);

      const nowIso = new Date().toISOString();
      if (!record) throw new HttpError(400, 'Chưa có mã OTP hợp lệ. Vui lòng yêu cầu gửi lại mã OTP.');
      if (record.expires_at <= nowIso) throw new HttpError(400, 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.');
      if (record.attempts >= 5) throw new HttpError(429, 'Bạn đã nhập sai OTP quá 5 lần. Vui lòng yêu cầu mã mới.');

      if (hash(`${email}:${otp}`) !== record.otp_hash) {
        db.prepare('UPDATE password_reset_otps SET attempts = attempts + 1 WHERE id = ?').run(record.id);
        throw new HttpError(400, 'Mã OTP không chính xác.');
      }

      const credential = hashPassword(newPassword);
      db.prepare('UPDATE users SET password_salt = ?, password_hash = ? WHERE id = ?')
        .run(credential.salt, credential.digest, user.id);
      db.prepare('UPDATE password_reset_otps SET used_at = ? WHERE id = ?').run(nowIso, record.id);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
      audit(user.id, 'PASSWORD_RESET_COMPLETED', 'user', user.id, { otpId: record.id });
      res.json({ ok: true, message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.' });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/auth/google', rateLimit('google-login', req => req.ip, 900, 60), async (req, res, next) => {
    try {
      if (!googleAuthClient) throw new HttpError(503, 'Đăng nhập Google chưa được cấu hình trên máy chủ.');
      const credential = req.body?.credential;
      if (typeof credential !== 'string' || credential.length > 8192) {
        throw new HttpError(400, 'Thông tin đăng nhập Google không hợp lệ.');
      }
      const ticket = await googleAuthClient.verifyIdToken({ idToken: credential, audience: googleClientId });
      const identity = ticket.getPayload();
      if (!identity?.email || identity.email_verified !== true) {
        throw new HttpError(401, 'Google chưa xác minh địa chỉ email này.');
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
            role: 'student',
            allowGeneratedStudentNumber: true
          });
        } catch (error) {
          if (!isUniqueConstraintError(error)) throw error;
        }
        user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      }
      if (!user || user.role !== 'student') {
        throw new HttpError(401, 'Email Google cần thuộc tài khoản sinh viên đã đăng ký.');
      }
      if (user.disabled) throw new HttpError(403, 'Tài khoản này đã bị khóa. Vui lòng liên hệ quản trị viên.');

      const token = crypto.randomBytes(32).toString('hex');
      const remember = req.body?.remember === true;
      const expiresAt = new Date(Date.now() + (remember ? REMEMBER_SESSION_DAYS * 24 : SESSION_HOURS) * 3600 * 1000).toISOString();
      db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
        .run(hash(token), user.id, expiresAt, new Date().toISOString());
      setSessionCookie(res, token, remember);
      res.json({ user: safeUser(user) });
    } catch (error) {
      if (error instanceof HttpError) return next(error);
      next(new HttpError(401, 'Không thể xác minh tài khoản Google. Hãy thử lại.'));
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
    if (!['student', 'employer', 'lecturer'].includes(role)) throw new HttpError(400, 'Vai trò lọc không hợp lệ.');
    const users = db.prepare(`
      SELECT id, email, name, role, student_number FROM users WHERE role = ? AND disabled = 0 ORDER BY name
    `).all(role);
    res.json({ users: users.map(safeUser) });
  });

  app.post('/api/admin/users', auth, requireRole('admin'), (req, res, next) => {
    const body = req.body || {};
    try {
      const { email, name, role, password, studentNumber } = body;
      if (!['student', 'employer', 'lecturer'].includes(role)) throw new HttpError(400, 'Vai trò không hợp lệ.');
      const user = createUser(db, { email, name, role, password, studentNumber });
      audit(req.user.id, 'USER_CREATED', 'user', user.id, { email: user.email, role: user.role });
      res.status(201).json({ user: safeUser(user) });
    } catch (error) {
      if (isUniqueConstraintError(error)) return next(getUserConflictError(db, body.email, body.studentNumber));
      next(error);
    }
  });

  app.put('/api/internships/:id/evaluation', auth, requireRole('employer', 'lecturer'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
      if (!internship) throw new HttpError(404, 'Không tìm thấy kỳ thực tập.');
      const assignedUserId = req.user.role === 'employer' ? internship.employer_id : internship.lecturer_id;
      if (assignedUserId !== req.user.id) throw new HttpError(403, 'Bạn không được phân công đánh giá kỳ thực tập này.');
      const score = Number(req.body?.score);
      const comments = String(req.body?.comments || '').trim();
      const markCompleted = req.body?.markCompleted === true;
      if (!Number.isFinite(score) || score < 0 || score > 10) throw new HttpError(400, 'Điểm phải nằm trong khoảng 0 đến 10.');
      if (comments.length > 1500) throw new HttpError(400, 'Nhận xét không được vượt quá 1500 ký tự.');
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
      if (markCompleted && internship.status !== 'HOAN_THANH') {
        db.prepare('UPDATE internships SET status = ? WHERE id = ?').run('HOAN_THANH', id);
      }
      if (changedScore) {
        const active = db.prepare(`
          SELECT id FROM internship_certificates WHERE internship_id = ? AND status = 'HIEU_LUC'
        `).get(id);
        if (active) {
          db.prepare(`
            UPDATE internship_certificates
            SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ?
            WHERE id = ?
          `).run(submittedAt, 'Điểm đánh giá được thay đổi sau khi cấp giấy.', active.id);
          audit(req.user.id, 'CERTIFICATE_REVOKED_SCORE_CHANGED', 'certificate', active.id, { internshipId: id });
        }
      }
      audit(req.user.id, changedScore ? 'EVALUATION_SCORE_CHANGED' : 'EVALUATION_SUBMITTED', 'internship', id, {
        evaluatorRole: req.user.role, score
      });
      db.exec('COMMIT');

      const full = readInternship(id);
      if (req.user.role === 'employer') {
        createNotification(full.lecturerId, {
          type: 'EMPLOYER_EVALUATION_RECEIVED',
          title: `Doanh nghiệp đã gửi đánh giá thực tập: ${full.studentName}`,
          message: `${full.companyName} đã chấm ${score}/10${comments ? ` · Nhận xét: "${comments}"` : ''}. Vui lòng chấm điểm giảng viên và tạo mã QR gửi sinh viên.`,
          link: 'hutech-it-pro.html#lecturerInternships'
        });
        if (full.lecturerEmail) {
          sendSystemEmail({
            to: full.lecturerEmail,
            subject: `[ANDIEM Intern] Doanh nghiệp đã gửi đánh giá thực tập của ${full.studentName}`,
            text: `Xin chào ${full.lecturerName},\n\nDoanh nghiệp ${full.companyName} đã chấm điểm và gửi đánh giá thực tập của sinh viên ${full.studentName} (MSSV: ${full.studentNumber}):\n- Điểm doanh nghiệp: ${score}/10\n- Nhận xét: ${comments || 'Không có'}\n\nVui lòng đăng nhập Cổng Giảng viên để chấm điểm giảng viên, tạo mã QR và gửi về tài khoản & email của sinh viên.`,
            html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;color:#0f172a;">
              <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#0284c7;color:#fff;font-size:11px;font-weight:700;">ĐÁNH GIÁ TỪ DOANH NGHIỆP</span>
              <h2 style="margin:12px 0 8px;">Doanh nghiệp đã gửi đánh giá thực tập</h2>
              <p>Xin chào Giảng viên <strong>${escapeEmailHtml(full.lecturerName)}</strong>,</p>
              <p>Doanh nghiệp <strong>${escapeEmailHtml(full.companyName)}</strong> vừa gửi kết quả đánh giá thực tập của sinh viên <strong>${escapeEmailHtml(full.studentName)}</strong> (MSSV: ${escapeEmailHtml(full.studentNumber)}):</p>
              <div style="background:#f0f9ff;border-left:4px solid #0284c7;padding:12px 16px;border-radius:8px;margin:12px 0;">
                <div><strong>Điểm Doanh nghiệp:</strong> ${escapeEmailHtml(score)}/10</div>
                <div style="margin-top:6px;"><strong>Nhận xét:</strong> ${escapeEmailHtml(comments || 'Không có nhận xét thêm.')}</div>
              </div>
              <p>Vui lòng truy cập Cổng Giảng viên để chấm điểm với vai trò Giảng viên, sau đó tạo mã QR và gửi về tài khoản & email sinh viên.</p>
            </div>`
          }).catch(() => {});
        }
      } else if (req.user.role === 'lecturer') {
        createNotification(full.studentId, {
          type: 'LECTURER_EVALUATION_SAVED',
          title: `Giảng viên đã chấm điểm thực tập (${score}/10)`,
          message: `Giảng viên ${full.lecturerName} đã đánh giá kỳ thực tập tại ${full.companyName}${comments ? `: "${comments}"` : ''}.`,
          link: 'giay-xac-nhan.html'
        });
      }

      res.json({
        evaluation: { role: req.user.role, score, comments, submittedAt },
        certificateRevoked: Boolean(changedScore),
        internship: full
      });
    } catch (error) {
      try { db.exec('ROLLBACK'); } catch {}
      next(error);
    }
  });

  app.get('/api/internships/:id/weekly-logs', auth, (req, res) => {
    const id = Number(req.params.id);
    const internship = db.prepare('SELECT id, student_id, employer_id, lecturer_id FROM internships WHERE id = ?').get(id);
    if (!internship) throw new HttpError(404, 'Không tìm thấy kỳ thực tập.');
    const allowed = req.user.role === 'admin'
      || internship.student_id === req.user.id
      || internship.employer_id === req.user.id
      || internship.lecturer_id === req.user.id;
    if (!allowed) throw new HttpError(403, 'Bạn không có quyền xem tiến độ tuần của kỳ thực tập này.');
    res.json({ weeklyLogs: getWeeklyLogs(id) });
  });

  app.post('/api/internships/:id/weekly-logs', auth, requireRole('lecturer'), (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
      if (!internship) throw new HttpError(404, 'Không tìm thấy kỳ thực tập.');
      if (internship.lecturer_id !== req.user.id) {
        throw new HttpError(403, 'Chỉ giảng viên hướng dẫn được phân công mới có thể nhận xét tiến độ hàng tuần.');
      }
      const weekNumber = Number(req.body?.weekNumber);
      const progressPercent = Number(req.body?.progressPercent);
      const comment = String(req.body?.comment || '').trim();
      const markCompleted = req.body?.markCompleted === true;
      if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 52) {
        throw new HttpError(400, 'Số tuần phải là số nguyên từ 1 đến 52.');
      }
      if (!Number.isFinite(progressPercent) || progressPercent < 0 || progressPercent > 100) {
        throw new HttpError(400, 'Tiến độ phần trăm phải nằm trong khoảng 0 đến 100.');
      }
      if (comment.length > 1500) {
        throw new HttpError(400, 'Nhận xét tuần không được vượt quá 1500 ký tự.');
      }
      const roundedProgress = Math.round(progressPercent);
      const now = new Date().toISOString();
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`
        INSERT INTO internship_weekly_logs (internship_id, week_number, progress_percent, lecturer_comment, logged_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(internship_id, week_number) DO UPDATE SET
          progress_percent = excluded.progress_percent,
          lecturer_comment = excluded.lecturer_comment,
          logged_by = excluded.logged_by,
          updated_at = excluded.updated_at
      `).run(id, weekNumber, roundedProgress, comment, req.user.id, now, now);
      if (markCompleted && internship.status !== 'HOAN_THANH') {
        db.prepare('UPDATE internships SET status = ? WHERE id = ?').run('HOAN_THANH', id);
      }
      audit(req.user.id, 'WEEKLY_PROGRESS_LOGGED', 'internship', id, { weekNumber, progressPercent: roundedProgress, markCompleted });
      db.exec('COMMIT');

      const full = readInternship(id);
      createNotification(full.studentId, {
        type: 'WEEKLY_PROGRESS_COMMENT',
        title: `Giảng viên nhận xét tiến độ Tuần ${weekNumber} (${roundedProgress}%)`,
        message: `${comment || 'Giảng viên đã cập nhật tiến độ tuần.'}${markCompleted ? ' · Kỳ thực tập đã kết thúc, chờ doanh nghiệp đánh giá.' : ''}`,
        link: 'giay-xac-nhan.html'
      });
      if (markCompleted) {
        createNotification(full.employerId, {
          type: 'INTERNSHIP_ENDED_FOR_EMPLOYER',
          title: `Sinh viên ${full.studentName} đã kết thúc kỳ thực tập`,
          message: `Giảng viên hướng dẫn đã xác nhận kết thúc kỳ thực tập của ${full.studentName}. Vui lòng chấm điểm, đánh giá và gửi kết quả về cho giảng viên.`,
          link: 'danh-gia-thuc-tap.html'
        });
      }
      res.status(201).json({
        weeklyLog: { weekNumber, progressPercent: roundedProgress, lecturerComment: comment, updatedAt: now },
        internship: full
      });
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

  app.get('/api/lecturer/users', auth, requireRole('lecturer'), (req, res) => {
    const role = String(req.query.role || '');
    if (!['student', 'employer'].includes(role)) throw new HttpError(400, 'Vai trò lọc không hợp lệ.');
    const users = db.prepare(`
      SELECT id, email, name, role, student_number FROM users WHERE role = ? AND disabled = 0 ORDER BY name
    `).all(role);
    res.json({ users: users.map(safeUser) });
  });

  app.post('/api/lecturer/internships', auth, requireRole('lecturer'), (req, res, next) => {
    try {
      const body = req.body || {};
      const studentId = Number(body.studentId);
      const employerId = Number(body.employerId);
      const companyName = String(body.companyName || '').trim();
      const startsOn = validateDate(body.startsOn, 'Ngày bắt đầu');
      const endsOn = validateDate(body.endsOn, 'Ngày kết thúc');
      const status = body.status || 'DANG_THUC_TAP';
      if (!Number.isSafeInteger(studentId) || !Number.isSafeInteger(employerId)) {
        throw new HttpError(400, 'Cần chọn sinh viên và doanh nghiệp hợp lệ.');
      }
      if (!companyName || companyName.length > 160) throw new HttpError(400, 'Tên doanh nghiệp không hợp lệ.');
      if (endsOn < startsOn) throw new HttpError(400, 'Ngày kết thúc phải sau ngày bắt đầu.');
      if (!['DANG_THUC_TAP', 'HOAN_THANH'].includes(status)) throw new HttpError(400, 'Trạng thái thực tập không hợp lệ.');
      const student = db.prepare('SELECT id FROM users WHERE id = ? AND role = ? AND disabled = 0').get(studentId, 'student');
      const employer = db.prepare('SELECT id FROM users WHERE id = ? AND role = ? AND disabled = 0').get(employerId, 'employer');
      if (!student || !employer) throw new HttpError(400, 'Tài khoản được chọn không tồn tại hoặc không đúng vai trò.');
      const result = db.prepare(`
        INSERT INTO internships (student_id, employer_id, lecturer_id, company_name, starts_on, ends_on, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(studentId, employerId, req.user.id, companyName, startsOn, endsOn, status, req.user.id, new Date().toISOString());
      const id = Number(result.lastInsertRowid);
      audit(req.user.id, 'INTERNSHIP_CREATED', 'internship', id, { status });
      res.status(201).json({ internship: readInternship(id) });
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/lecturer/internships/:id/status', auth, requireRole('lecturer'), (req, res) => {
    const id = Number(req.params.id);
    const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
    if (!internship) throw new HttpError(404, 'Không tìm thấy kỳ thực tập.');
    if (internship.lecturer_id !== req.user.id) throw new HttpError(403, 'Bạn không được phân công hướng dẫn kỳ thực tập này.');
    const status = req.body?.status;
    if (!['DANG_THUC_TAP', 'HOAN_THANH'].includes(status)) throw new HttpError(400, 'Trạng thái thực tập không hợp lệ.');
    db.exec('BEGIN IMMEDIATE');
    db.prepare('UPDATE internships SET status = ? WHERE id = ?').run(status, id);
    if (status !== 'HOAN_THANH' && internship.status === 'HOAN_THANH') {
      const active = db.prepare(`
        SELECT id FROM internship_certificates WHERE internship_id = ? AND status = 'HIEU_LUC'
      `).get(id);
      if (active) {
        const now = new Date().toISOString();
        const reason = 'Trạng thái thực tập đã thay đổi sau khi cấp giấy.';
        db.prepare(`
          UPDATE internship_certificates SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ? WHERE id = ?
        `).run(now, reason, active.id);
        audit(req.user.id, 'CERTIFICATE_REVOKED_STATUS_CHANGED', 'certificate', active.id, { internshipId: id });
      }
    }
    audit(req.user.id, 'INTERNSHIP_STATUS_CHANGED', 'internship', id, { from: internship.status, to: status });
    db.exec('COMMIT');
    const full = readInternship(id);
    if (status === 'HOAN_THANH' && internship.status !== 'HOAN_THANH') {
      createNotification(full.employerId, {
        type: 'INTERNSHIP_ENDED_FOR_EMPLOYER',
        title: `Sinh viên ${full.studentName} đã kết thúc kỳ thực tập`,
        message: `Giảng viên hướng dẫn đã xác nhận kết thúc kỳ thực tập của ${full.studentName}. Vui lòng chấm điểm và gửi đánh giá về cho giảng viên.`,
        link: 'danh-gia-thuc-tap.html'
      });
      createNotification(full.studentId, {
        type: 'INTERNSHIP_COMPLETED',
        title: `Kỳ thực tập tại ${full.companyName} đã kết thúc`,
        message: `Giảng viên hướng dẫn đã xác nhận kết thúc kỳ thực tập. Đang chờ doanh nghiệp và giảng viên hoàn tất đánh giá để cấp mã QR.`,
        link: 'giay-xac-nhan.html'
      });
    }
    res.json({ internship: full });
  });

  async function finalizeAndDeliverCertificate({ internshipId, actor, replacesId = null, reason = null, requestOrigin, overrideEmail = '' }) {
    const result = await issueCertificate(internshipId, actor, replacesId, reason, requestOrigin);
    const full = readInternship(internshipId);
    const certRow = db.prepare('SELECT * FROM internship_certificates WHERE id = ?').get(result.id);
    const snapshot = JSON.parse(certRow.snapshot_json || '{}');
    const qrDataUrl = await QRCode.toDataURL(result.verificationUrl, { width: 300, margin: 2 });
    const qrBuffer = await QRCode.toBuffer(result.verificationUrl, { type: 'png', width: 300, margin: 2 });
    const pdfPath = path.join(storageDir, certRow.pdf_filename);
    const pdfBuffer = fs.existsSync(pdfPath) ? fs.readFileSync(pdfPath) : null;

    createNotification(full.studentId, {
      type: 'CERTIFICATE_QR_ISSUED',
      title: `Giảng viên đã cấp mã QR & Giấy xác nhận (${result.serialNumber})`,
      message: `Xếp loại: ${snapshot.classification} (${snapshot.averageScore}/10) · Điểm DN: ${snapshot.employerScore}/10 · Điểm GV: ${snapshot.lecturerScore}/10. Bấm để xem mã QR và tải PDF.`,
      link: 'giay-xac-nhan.html'
    });

    const recipientEmail = String(overrideEmail || full.studentEmail || '').trim().toLowerCase();
    let emailDelivery = { delivery: 'skipped', message: 'Sinh viên chưa có email.' };
    if (recipientEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
      emailDelivery = await sendCertificateQrEmail({
        to: recipientEmail,
        studentName: full.studentName,
        companyName: full.companyName,
        serialNumber: result.serialNumber,
        verificationUrl: result.verificationUrl,
        snapshot,
        qrBuffer,
        pdfBuffer
      });
    }
    return { certificate: result, qrDataUrl, emailDelivery, internship: full };
  }

  app.post('/api/lecturer/issue-qr', auth, requireRole('lecturer'), async (req, res, next) => {
    try {
      const body = req.body || {};
      let internshipId = Number(body.internshipId);
      let internship = Number.isSafeInteger(internshipId) && internshipId > 0
        ? db.prepare('SELECT * FROM internships WHERE id = ?').get(internshipId)
        : null;

      if (internship) {
        if (internship.lecturer_id !== req.user.id) {
          throw new HttpError(403, 'Chỉ giảng viên hướng dẫn của kỳ thực tập này mới có quyền tạo mã QR.');
        }
      } else {
        const studentIdNum = Number(body.studentId);
        const studentEmail = String(body.studentEmail || '').trim().toLowerCase();
        const rawCode = String(body.studentNumber || '').trim();
        const studentNumber = /^\d{4,20}$/.test(rawCode) ? rawCode : '';
        const studentName = String(body.studentName || 'Sinh viên').trim();
        const companyName = String(body.companyName || 'Doanh nghiệp').trim();
        const startsOn = /^\d{4}-\d{2}-\d{2}$/.test(String(body.startsOn || '')) ? body.startsOn : new Date().toISOString().slice(0, 10);
        let endsOn = /^\d{4}-\d{2}-\d{2}$/.test(String(body.endsOn || '')) ? body.endsOn : new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
        if (endsOn < startsOn) endsOn = startsOn;

        let student = null;
        if (Number.isSafeInteger(studentIdNum) && studentIdNum > 0) {
          student = db.prepare("SELECT * FROM users WHERE role = 'student' AND id = ?").get(studentIdNum);
        }
        if (!student && studentEmail) {
          student = db.prepare("SELECT * FROM users WHERE role = 'student' AND lower(email) = ?").get(studentEmail);
        }
        if (!student && studentNumber) {
          student = db.prepare("SELECT * FROM users WHERE role = 'student' AND student_number = ?").get(studentNumber);
        }
        if (!student && studentName) {
          student = db.prepare("SELECT * FROM users WHERE role = 'student' AND lower(name) = ? ORDER BY id DESC").get(studentName.toLowerCase());
        }
        if (!student) {
          const fallbackEmail = studentEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)
            ? studentEmail
            : `sv.${Date.now()}.${Math.floor(Math.random() * 1000)}@hutech.edu.vn`;
          const fallbackCode = STUDENT_NUMBER_PATTERN.test(studentNumber) ? studentNumber : String(Date.now()).slice(-10);
          student = createUser(db, {
            email: fallbackEmail,
            name: studentName,
            role: 'student',
            password: '123',
            studentNumber: fallbackCode,
            allowWeakPassword: true
          });
        }
        const employer = db.prepare("SELECT * FROM users WHERE role = 'employer' AND disabled = 0 ORDER BY id ASC").get();
        if (!employer) throw new HttpError(409, 'Cần có tài khoản doanh nghiệp trên hệ thống.');

        internship = db.prepare(`
          SELECT * FROM internships WHERE student_id = ? AND lower(company_name) = ? ORDER BY id DESC
        `).get(student.id, companyName.toLowerCase());
        const now = new Date().toISOString();
        if (!internship) {
          const info = db.prepare(`
            INSERT INTO internships (student_id, employer_id, lecturer_id, company_name, starts_on, ends_on, status, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 'HOAN_THANH', ?, ?)
          `).run(student.id, employer.id, req.user.id, companyName, startsOn, endsOn, req.user.id, now);
          internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(info.lastInsertRowid);
        }
        internshipId = internship.id;
      }

      const now = new Date().toISOString();
      if (internship.status !== 'HOAN_THANH') {
        db.prepare('UPDATE internships SET status = ? WHERE id = ?').run('HOAN_THANH', internshipId);
      }
      if (body.employerScore != null && body.employerScore !== '') {
        const empScore = Number(body.employerScore);
        if (!Number.isFinite(empScore) || empScore < 0 || empScore > 10) throw new HttpError(400, 'Điểm doanh nghiệp phải từ 0 đến 10.');
        db.prepare(`
          INSERT INTO internship_evaluations (internship_id, evaluator_id, evaluator_role, score, comments, submitted_at)
          VALUES (?, ?, 'employer', ?, ?, ?)
          ON CONFLICT(internship_id, evaluator_role) DO UPDATE SET
            score = excluded.score, comments = excluded.comments, submitted_at = excluded.submitted_at
        `).run(internshipId, internship.employer_id, empScore, String(body.employerComment || '').trim(), now);
      }
      if (body.lecturerScore != null && body.lecturerScore !== '') {
        const lecScore = Number(body.lecturerScore);
        if (!Number.isFinite(lecScore) || lecScore < 0 || lecScore > 10) throw new HttpError(400, 'Điểm giảng viên phải từ 0 đến 10.');
        db.prepare(`
          INSERT INTO internship_evaluations (internship_id, evaluator_id, evaluator_role, score, comments, submitted_at)
          VALUES (?, ?, 'lecturer', ?, ?, ?)
          ON CONFLICT(internship_id, evaluator_role) DO UPDATE SET
            evaluator_id = excluded.evaluator_id, score = excluded.score, comments = excluded.comments, submitted_at = excluded.submitted_at
        `).run(internshipId, req.user.id, lecScore, String(body.lecturerComment || '').trim(), now);
      }

      const latest = db.prepare('SELECT id, status FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC LIMIT 1').get(internshipId);
      const replacesId = latest ? latest.id : null;
      const reason = latest ? String(body.reason || 'Giảng viên cập nhật và cấp lại mã QR.').trim() : null;
      const payload = await finalizeAndDeliverCertificate({
        internshipId,
        actor: req.user,
        replacesId,
        reason,
        requestOrigin: `${req.protocol}://${req.get('host')}`,
        overrideEmail: body.studentEmail
      });
      res.status(201).json(payload);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/lecturer/internships/:id/issue', auth, requireRole('lecturer'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(id);
      if (!internship) throw new HttpError(404, 'Không tìm thấy kỳ thực tập.');
      if (internship.lecturer_id !== req.user.id) {
        throw new HttpError(403, 'Chỉ giảng viên hướng dẫn của kỳ thực tập này mới có quyền tạo mã QR.');
      }
      const latest = db.prepare('SELECT id FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC LIMIT 1').get(id);
      if (latest) throw new HttpError(409, 'Hãy dùng thao tác cấp lại để liên kết với giấy trước đó.');
      const payload = await finalizeAndDeliverCertificate({
        internshipId: id,
        actor: req.user,
        replacesId: null,
        reason: null,
        requestOrigin: `${req.protocol}://${req.get('host')}`,
        overrideEmail: req.body?.studentEmail
      });
      res.status(201).json(payload);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/lecturer/certificates/:id/revoke', auth, requireRole('lecturer'), (req, res) => {
    const certificateId = Number(req.params.id);
    const reason = String(req.body?.reason || '').trim();
    if (!reason || reason.length > 500) throw new HttpError(400, 'Lý do thu hồi là bắt buộc (tối đa 500 ký tự).');
    const certificate = db.prepare(`
      SELECT c.*, i.lecturer_id FROM internship_certificates c
      JOIN internships i ON i.id = c.internship_id WHERE c.id = ?
    `).get(certificateId);
    if (!certificate) throw new HttpError(404, 'Không tìm thấy giấy xác nhận.');
    if (certificate.lecturer_id !== req.user.id) throw new HttpError(403, 'Bạn không có quyền thu hồi giấy xác nhận này.');
    if (certificate.status !== 'HIEU_LUC') throw new HttpError(409, 'Giấy xác nhận đã được thu hồi.');
    const revokedAt = new Date().toISOString();
    db.prepare(`
      UPDATE internship_certificates SET status = 'DA_THU_HOI', revoked_at = ?, revoke_reason = ? WHERE id = ?
    `).run(revokedAt, reason, certificateId);
    audit(req.user.id, 'CERTIFICATE_REVOKED', 'certificate', certificateId, { reason });
    res.json({ id: certificateId, status: 'DA_THU_HOI', revokedAt, reason });
  });

  app.post('/api/lecturer/certificates/:id/reissue', auth, requireRole('lecturer'), async (req, res, next) => {
    try {
      const certificateId = Number(req.params.id);
      const previous = db.prepare(`
        SELECT c.*, i.lecturer_id FROM internship_certificates c
        JOIN internships i ON i.id = c.internship_id WHERE c.id = ?
      `).get(certificateId);
      if (!previous) throw new HttpError(404, 'Không tìm thấy giấy xác nhận.');
      if (previous.lecturer_id !== req.user.id) throw new HttpError(403, 'Bạn không có quyền cấp lại giấy xác nhận này.');
      const latest = db.prepare('SELECT id FROM internship_certificates WHERE internship_id = ? ORDER BY id DESC LIMIT 1')
        .get(previous.internship_id);
      if (latest?.id !== previous.id) throw new HttpError(409, 'Chỉ có thể cấp lại giấy mới nhất.');
      const reason = String(req.body?.reason || '').trim();
      if (!reason || reason.length > 500) throw new HttpError(400, 'Lý do cấp lại là bắt buộc.');
      const payload = await finalizeAndDeliverCertificate({
        internshipId: previous.internship_id,
        actor: req.user,
        replacesId: certificateId,
        reason,
        requestOrigin: `${req.protocol}://${req.get('host')}`,
        overrideEmail: req.body?.studentEmail
      });
      res.status(201).json(payload);
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/lecturer/certificates/:id/pdf', auth, requireRole('lecturer'), (req, res) => {
    const certificate = db.prepare(`
      SELECT c.*, i.lecturer_id FROM internship_certificates c
      JOIN internships i ON i.id = c.internship_id WHERE c.id = ?
    `).get(Number(req.params.id));
    if (!certificate || certificate.lecturer_id !== req.user.id) throw new HttpError(404, 'Không tìm thấy giấy xác nhận.');
    sendCertificatePdf(certificate, res);
  });

  app.post('/api/lecturer/certificates/:id/send-email', auth, requireRole('lecturer'), async (req, res, next) => {
    try {
      const certificateId = Number(req.params.id);
      const certRow = db.prepare(`
        SELECT c.*, i.lecturer_id FROM internship_certificates c
        JOIN internships i ON i.id = c.internship_id WHERE c.id = ?
      `).get(certificateId);
      if (!certRow) throw new HttpError(404, 'Không tìm thấy giấy xác nhận.');
      if (certRow.lecturer_id !== req.user.id) throw new HttpError(403, 'Bạn không có quyền gửi email giấy xác nhận này.');
      const full = readInternship(certRow.internship_id);
      const snapshot = JSON.parse(certRow.snapshot_json || '{}');
      const verificationUrl = snapshot.verificationUrl || '';
      if (!verificationUrl) throw new HttpError(409, 'Giấy chưa có đường dẫn QR, vui lòng cấp lại.');
      const recipientEmail = String(req.body?.email || full.studentEmail || '').trim().toLowerCase();
      if (!recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
        throw new HttpError(400, 'Địa chỉ email sinh viên không hợp lệ.');
      }
      const qrBuffer = await QRCode.toBuffer(verificationUrl, { type: 'png', width: 300, margin: 2 });
      const pdfPath = path.join(storageDir, certRow.pdf_filename);
      const pdfBuffer = fs.existsSync(pdfPath) ? fs.readFileSync(pdfPath) : null;
      const emailDelivery = await sendCertificateQrEmail({
        to: recipientEmail,
        studentName: full.studentName,
        companyName: full.companyName,
        serialNumber: certRow.serial_number,
        verificationUrl,
        snapshot,
        qrBuffer,
        pdfBuffer
      });
      res.json({ ok: true, emailDelivery });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/notifications', auth, (req, res) => {
    const notifications = db.prepare(`
      SELECT id, type, title, message, link, is_read, created_at
      FROM notifications
      WHERE user_id = ?
      ORDER BY id DESC
      LIMIT 50
    `).all(req.user.id).map(row => ({
      id: row.id,
      type: row.type,
      title: row.title,
      message: row.message,
      link: row.link,
      isRead: Boolean(row.is_read),
      createdAt: row.created_at
    }));
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ notifications });
  });

  app.post('/api/notifications/read-all', auth, (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0').run(req.user.id);
    res.json({ ok: true });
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
          ? {
            score: internship.evaluations.employer.score,
            comments: internship.evaluations.employer.comments || '',
            submittedAt: internship.evaluations.employer.submitted_at
          }
          : null,
        lecturer: internship.evaluations.lecturer
          ? {
            score: internship.evaluations.lecturer.score,
            comments: internship.evaluations.lecturer.comments || '',
            submittedAt: internship.evaluations.lecturer.submitted_at
          }
          : null
      };
      const latest = internship.certificates[0];
      const certificate = latest
        ? { id: latest.id, serialNumber: latest.serial_number, status: latest.status, issuedAt: latest.issued_at, revokedAt: latest.revoked_at }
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
                : 'WAITING_LECTURER_ISSUE';

      return {
        id: internship.id,
        companyName: internship.companyName,
        lecturerName: internship.lecturerName,
        startsOn: internship.startsOn,
        endsOn: internship.endsOn,
        status: internship.status,
        latestProgress: internship.latestProgress,
        weeklyLogs: internship.weeklyLogs,
        evaluations,
        certificate,
        eligibleForCertificate,
        progressStatus
      };
    });
    res.setHeader('Cache-Control', 'no-store');
    res.json({ internships });
  });

  const APPLICATION_STATUSES = new Set(['DA_NOP', 'DA_XEM', 'PHONG_VAN', 'DAT', 'KHONG_DAT', 'DA_RUT']);
  const ALLOWED_CV_MIMES = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]);
  const MAX_CV_BYTES = 30 * 1024 * 1024;

  function parseCvDataUrl(dataUrl) {
    if (!dataUrl) return { mimeType: null, buffer: null };
    const match = /^data:(application\/(?:pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document));base64,([A-Za-z0-9+/=]+)$/i.exec(String(dataUrl).trim());
    if (!match || !ALLOWED_CV_MIMES.has(match[1].toLowerCase())) {
      throw new HttpError(400, 'Định dạng CV không hợp lệ. Chỉ chấp nhận PDF, DOC hoặc DOCX.');
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (!buffer.length || buffer.length > MAX_CV_BYTES) {
      throw new HttpError(400, 'Dung lượng tệp CV không hợp lệ (tối đa 30MB).');
    }
    return { mimeType: match[1].toLowerCase(), buffer };
  }

  function parseJsonArray(raw) {
    try {
      const parsed = JSON.parse(raw || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function serializeApplication(row) {
    const hasCvFile = Boolean(row.has_cv_file);
    return {
      MaDon: row.id,
      MaTin: row.job_id,
      TieuDe: row.job_title,
      TenDoanhNghiep: row.company_name,
      TrangThai: row.status,
      NgayNop: String(row.submitted_at || '').slice(0, 10),
      Diem: row.ai_score ?? null,
      TenUngVien: row.student_name,
      EmailUngVien: row.student_email,
      CV: row.cv_filename,
      CVFileType: row.cv_file_type || null,
      hasCvFile,
      cvDownloadUrl: hasCvFile ? `/api/applications/${row.id}/cv` : '',
      LoiNhan: row.cover_letter || '',
      KyNang: parseJsonArray(row.skills_json),
      GPA: row.gpa ?? null,
      KinhNghiem: row.experience || '',
      ChungChi: parseJsonArray(row.certificates_json),
      LichPhongVan: row.interview_at || '',
      GhiChuNhaTuyenDung: row.employer_note || ''
    };
  }

  function readApplicationSummary(id) {
    return db.prepare(`
      SELECT id, job_id, job_title, company_name, student_id, student_name, student_email,
             status, submitted_at, cv_filename, cv_file_type, cv_mime_type,
             CASE WHEN cv_data IS NOT NULL AND length(cv_data) > 0 THEN 1 ELSE 0 END AS has_cv_file,
             cover_letter, skills_json, gpa, experience, certificates_json,
             interview_at, employer_note, ai_score, updated_at
      FROM applications
      WHERE id = ?
    `).get(id);
  }

  app.get('/api/student/applications', auth, requireRole('student'), (req, res) => {
    const rows = db.prepare(`
      SELECT id, job_id, job_title, company_name, student_id, student_name, student_email,
             status, submitted_at, cv_filename, cv_file_type, cv_mime_type,
             CASE WHEN cv_data IS NOT NULL AND length(cv_data) > 0 THEN 1 ELSE 0 END AS has_cv_file,
             cover_letter, skills_json, gpa, experience, certificates_json,
             interview_at, employer_note, ai_score, updated_at
      FROM applications
      WHERE student_id = ?
      ORDER BY id DESC
    `).all(req.user.id);
    res.json({ applications: rows.map(serializeApplication) });
  });

  app.post('/api/student/applications', auth, requireRole('student'), (req, res) => {
    const jobId = Number(req.body?.jobId);
    const jobTitle = String(req.body?.jobTitle || '').trim();
    const companyName = String(req.body?.companyName || '').trim();
    const cvFileName = String(req.body?.cvFileName || '').trim();
    const cvFileType = req.body?.cvFileType ? String(req.body.cvFileType).trim().toUpperCase().slice(0, 16) : null;
    const coverLetter = String(req.body?.letter || '').trim();
    const skills = Array.isArray(req.body?.skills)
      ? req.body.skills.map(item => String(item).trim()).filter(Boolean).slice(0, 20)
      : [];
    const gpa = req.body?.gpa == null || req.body?.gpa === '' ? null : Number(req.body.gpa);
    const experience = String(req.body?.experience || '').trim().slice(0, 500);
    const certificates = Array.isArray(req.body?.certificates)
      ? req.body.certificates.map(item => String(item).trim()).filter(Boolean).slice(0, 20)
      : [];

    if (!Number.isInteger(jobId) || jobId <= 0) throw new HttpError(400, 'Mã tin tuyển dụng không hợp lệ.');
    if (!jobTitle || jobTitle.length > 200) throw new HttpError(400, 'Tiêu đề công việc không hợp lệ.');
    if (!companyName || companyName.length > 200) throw new HttpError(400, 'Tên doanh nghiệp không hợp lệ.');
    if (!cvFileName || cvFileName.length > 255) throw new HttpError(400, 'Vui lòng đính kèm tệp CV hợp lệ.');
    if (coverLetter.length > 2000) throw new HttpError(400, 'Lời nhắn tối đa 2000 ký tự.');
    if (gpa !== null && (!Number.isFinite(gpa) || gpa < 0 || gpa > 4)) throw new HttpError(400, 'GPA không hợp lệ.');

    const { mimeType, buffer } = parseCvDataUrl(req.body?.cvFileData);
    const now = new Date().toISOString();
    const result = db.prepare(`
      INSERT INTO applications (
        job_id, job_title, company_name, student_id, student_name, student_email,
        status, submitted_at, cv_filename, cv_file_type, cv_mime_type, cv_data,
        cover_letter, skills_json, gpa, experience, certificates_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'DA_NOP', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      jobId, jobTitle, companyName, req.user.id, req.user.name, req.user.email,
      now, cvFileName, cvFileType, mimeType, buffer,
      coverLetter, JSON.stringify(skills), gpa, experience, JSON.stringify(certificates), now
    );
    const id = Number(result.lastInsertRowid);
    audit(req.user.id, 'APPLICATION_CREATED', 'application', id, { jobId, jobTitle, companyName, cvFileName });
    res.status(201).json({ application: serializeApplication(readApplicationSummary(id)) });
  });

  app.post('/api/student/applications/:id/withdraw', auth, requireRole('student'), (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT id, student_id, status FROM applications WHERE id = ?').get(id);
    if (!row || row.student_id !== req.user.id) throw new HttpError(404, 'Không tìm thấy đơn ứng tuyển.');
    if (row.status === 'DA_RUT') throw new HttpError(409, 'Đơn ứng tuyển này đã được rút trước đó.');
    if (row.status === 'DAT') throw new HttpError(409, 'Không thể rút đơn đã đạt kết quả.');
    db.prepare('UPDATE applications SET status = ?, updated_at = ? WHERE id = ?').run('DA_RUT', new Date().toISOString(), id);
    audit(req.user.id, 'APPLICATION_WITHDRAWN', 'application', id, {});
    res.json({ application: serializeApplication(readApplicationSummary(id)) });
  });

  app.get('/api/employer/applications', auth, requireRole('employer', 'admin', 'lecturer'), (req, res) => {
    const rows = db.prepare(`
      SELECT id, job_id, job_title, company_name, student_id, student_name, student_email,
             status, submitted_at, cv_filename, cv_file_type, cv_mime_type,
             CASE WHEN cv_data IS NOT NULL AND length(cv_data) > 0 THEN 1 ELSE 0 END AS has_cv_file,
             cover_letter, skills_json, gpa, experience, certificates_json,
             interview_at, employer_note, ai_score, updated_at
      FROM applications
      ORDER BY id DESC
    `).all();
    res.json({ applications: rows.map(serializeApplication) });
  });

  app.patch('/api/employer/applications/:id', auth, requireRole('employer', 'admin', 'lecturer'), (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT id FROM applications WHERE id = ?').get(id);
    if (!row) throw new HttpError(404, 'Không tìm thấy đơn ứng tuyển.');
    const status = String(req.body?.status || '').trim();
    if (!APPLICATION_STATUSES.has(status)) throw new HttpError(400, 'Trạng thái đơn ứng tuyển không hợp lệ.');
    const interviewAt = String(req.body?.interview || '').trim().slice(0, 64);
    const employerNote = String(req.body?.note || '').trim();
    if (employerNote.length > 2000) throw new HttpError(400, 'Ghi chú tối đa 2000 ký tự.');
    const scoreRaw = req.body?.score;
    const aiScore = scoreRaw == null || scoreRaw === '' ? null : Number(scoreRaw);
    if (aiScore !== null && (!Number.isInteger(aiScore) || aiScore < 0 || aiScore > 100)) {
      throw new HttpError(400, 'Điểm đánh giá phải từ 0 đến 100.');
    }
    db.prepare(`
      UPDATE applications
      SET status = ?, interview_at = ?, employer_note = ?, ai_score = COALESCE(?, ai_score), updated_at = ?
      WHERE id = ?
    `).run(status, interviewAt, employerNote, aiScore, new Date().toISOString(), id);
    audit(req.user.id, 'APPLICATION_UPDATED', 'application', id, { status, interviewAt });
    res.json({ application: serializeApplication(readApplicationSummary(id)) });
  });

  app.get('/api/applications/:id/cv', auth, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT id, student_id, cv_filename, cv_mime_type, cv_data FROM applications WHERE id = ?').get(id);
    if (!row || !row.cv_data) throw new HttpError(404, 'Không tìm thấy tệp CV.');
    if (req.user.role === 'student' && row.student_id !== req.user.id) {
      throw new HttpError(403, 'Bạn không có quyền tải tệp CV này.');
    }
    if (!['student', 'employer', 'lecturer', 'admin'].includes(req.user.role)) {
      throw new HttpError(403, 'Bạn không có quyền tải tệp CV này.');
    }
    const safeFilename = path.basename(row.cv_filename || 'cv-ung-vien.pdf').replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', row.cv_mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodeURIComponent(safeFilename)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(Buffer.from(row.cv_data));
  });

  app.get('/api/student/certificates/:id/pdf', auth, requireRole('student'), (req, res) => {
    const certificate = db.prepare(`
      SELECT c.*, i.student_id FROM internship_certificates c
      JOIN internships i ON i.id = c.internship_id WHERE c.id = ?
    `).get(Number(req.params.id));
    if (!certificate || certificate.student_id !== req.user.id) throw new HttpError(404, 'Không tìm thấy giấy xác nhận.');
    sendCertificatePdf(certificate, res);
  });

  app.post('/api/evaluations/sync', auth, requireRole('employer', 'lecturer'), (req, res) => {
    const body = req.body || {};
    const evalRole = req.user.role;
    const score = Number(body.score);
    if (!Number.isFinite(score) || score < 0 || score > 10) {
      throw new HttpError(400, 'Điểm đánh giá phải từ 0 đến 10.');
    }
    const comments = String(body.comments || '').trim();
    const studentEmail = String(body.studentEmail || '').trim().toLowerCase();
    const rawCode = String(body.studentNumber || '').trim();
    const studentNumber = /^\d{4,20}$/.test(rawCode) ? rawCode : '';
    const studentName = String(body.studentName || 'Sinh viên').trim();
    const companyName = String(body.companyName || 'Doanh nghiệp').trim();
    const startsOn = /^\d{4}-\d{2}-\d{2}$/.test(String(body.startsOn || '')) ? body.startsOn : new Date().toISOString().slice(0, 10);
    let endsOn = /^\d{4}-\d{2}-\d{2}$/.test(String(body.endsOn || '')) ? body.endsOn : new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
    if (endsOn < startsOn) endsOn = startsOn;
    const status = body.completed ? 'HOAN_THANH' : 'DANG_THUC_TAP';

    let student = null;
    if (studentEmail) {
      student = db.prepare("SELECT * FROM users WHERE role = 'student' AND lower(email) = ?").get(studentEmail);
    }
    if (!student && studentNumber) {
      student = db.prepare("SELECT * FROM users WHERE role = 'student' AND student_number = ?").get(studentNumber);
    }
    if (!student && studentName) {
      student = db.prepare("SELECT * FROM users WHERE role = 'student' AND lower(name) = ? ORDER BY id DESC").get(studentName.toLowerCase());
    }
    if (!student) {
      const fallbackEmail = studentEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)
        ? studentEmail
        : `sv.${Date.now()}.${Math.floor(Math.random() * 1000)}@hutech.edu.vn`;
      const fallbackCode = STUDENT_NUMBER_PATTERN.test(studentNumber) ? studentNumber : String(Date.now()).slice(-10);
      student = createUser(db, {
        email: fallbackEmail,
        name: studentName,
        role: 'student',
        password: '123',
        studentNumber: fallbackCode,
        allowWeakPassword: true
      });
    }

    const employer = req.user.role === 'employer'
      ? req.user
      : db.prepare("SELECT * FROM users WHERE role = 'employer' AND disabled = 0 ORDER BY id ASC").get();
    const lecturer = req.user.role === 'lecturer'
      ? req.user
      : db.prepare("SELECT * FROM users WHERE role = 'lecturer' AND disabled = 0 ORDER BY id ASC").get();
    if (!employer || !lecturer) {
      throw new HttpError(409, 'Cần có tài khoản doanh nghiệp và giảng viên trên hệ thống.');
    }

    const now = new Date().toISOString();
    let internship = db.prepare(`
      SELECT * FROM internships WHERE student_id = ? AND lower(company_name) = ? ORDER BY id DESC
    `).get(student.id, companyName.toLowerCase());
    if (!internship) {
      const info = db.prepare(`
        INSERT INTO internships (student_id, employer_id, lecturer_id, company_name, starts_on, ends_on, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(student.id, employer.id, lecturer.id, companyName, startsOn, endsOn, status, req.user.id, now);
      internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(info.lastInsertRowid);
    } else if (status === 'HOAN_THANH' && internship.status !== 'HOAN_THANH') {
      db.prepare('UPDATE internships SET status = ? WHERE id = ?').run('HOAN_THANH', internship.id);
    }

    const evaluatorId = evalRole === 'employer' ? employer.id : lecturer.id;
    db.prepare(`
      INSERT INTO internship_evaluations (internship_id, evaluator_id, evaluator_role, score, comments, submitted_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(internship_id, evaluator_role) DO UPDATE SET
        evaluator_id = excluded.evaluator_id,
        score = excluded.score,
        comments = excluded.comments,
        submitted_at = excluded.submitted_at
    `).run(internship.id, evaluatorId, evalRole, score, comments, now);

    const full = readInternship(internship.id);
    if (evalRole === 'employer') {
      createNotification(full.lecturerId, {
        type: 'EMPLOYER_EVALUATION_RECEIVED',
        title: `Doanh nghiệp đã gửi đánh giá thực tập: ${full.studentName}`,
        message: `${full.companyName} đã chấm ${score}/10${comments ? ` · Nhận xét: "${comments}"` : ''}. Vui lòng chấm điểm giảng viên và tạo mã QR gửi sinh viên.`,
        link: 'hutech-it-pro.html#lecturerInternships'
      });
    } else if (evalRole === 'lecturer') {
      createNotification(full.studentId, {
        type: 'LECTURER_EVALUATION_SAVED',
        title: `Giảng viên đã chấm điểm thực tập (${score}/10)`,
        message: `Giảng viên ${full.lecturerName} đã đánh giá kỳ thực tập tại ${full.companyName}${comments ? `: "${comments}"` : ''}.`,
        link: 'giay-xac-nhan.html'
      });
    }

    res.json({ ok: true, internship: full });
  });

  app.get('/api/certificates/:id/qr', auth, requireRole('lecturer', 'student'), async (req, res, next) => {
    try {
      const certificate = db.prepare(`
        SELECT c.*, i.student_id, i.lecturer_id, i.employer_id
        FROM internship_certificates c
        JOIN internships i ON i.id = c.internship_id
        WHERE c.id = ?
      `).get(Number(req.params.id));
      if (!certificate) throw new HttpError(404, 'Không tìm thấy giấy xác nhận.');
      if (req.user.role === 'student' && certificate.student_id !== req.user.id) {
        throw new HttpError(403, 'Bạn không có quyền xem mã QR này.');
      }
      if (req.user.role === 'lecturer' && certificate.lecturer_id !== req.user.id) {
        throw new HttpError(403, 'Bạn không có quyền xem mã QR này.');
      }
      const snapshot = JSON.parse(certificate.snapshot_json || '{}');
      const evals = getEvaluations(certificate.internship_id);
      const verificationUrl = snapshot.verificationUrl || '';
      if (!verificationUrl) {
        throw new HttpError(409, 'Giấy cũ chưa lưu đường dẫn QR, vui lòng bấm Cấp lại để tạo mã QR mới.');
      }
      const qrDataUrl = await QRCode.toDataURL(verificationUrl, { width: 300, margin: 2 });
      res.setHeader('Cache-Control', 'private, no-store');
      res.json({
        id: certificate.id,
        status: certificate.status,
        serialNumber: certificate.serial_number,
        issuedAt: certificate.issued_at,
        verificationUrl,
        qrDataUrl,
        studentName: snapshot.studentName,
        studentNumber: snapshot.studentNumber,
        companyName: snapshot.companyName,
        startsOn: snapshot.startsOn,
        endsOn: snapshot.endsOn,
        classification: snapshot.classification,
        averageScore: snapshot.averageScore,
        employerScore: snapshot.employerScore ?? evals.employer?.score ?? null,
        employerComment: snapshot.employerComment || evals.employer?.comments || '',
        lecturerScore: snapshot.lecturerScore ?? evals.lecturer?.score ?? null,
        lecturerComment: snapshot.lecturerComment || evals.lecturer?.comments || ''
      });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/lecturer/certificates', auth, requireRole('lecturer'), (req, res) => {
    const rows = db.prepare(`
      SELECT id FROM internships WHERE lecturer_id = ? ORDER BY id DESC
    `).all(req.user.id);
    const items = rows.map(row => readInternship(row.id));
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ internships: items });
  });

  app.use('/api/public/verify/:token/check-file', express.raw({ type: 'application/pdf', limit: '5mb' }));
  const publicRateLimit = rateLimit('public-verify', req => req.ip, 60, 30);
  app.get('/api/public/verify/:token', publicRateLimit, (req, res) => {
    const token = String(req.params.token || '');
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).json({ status: 'NOT_FOUND', message: 'Không tìm thấy giấy xác nhận.' });
    const certificate = db.prepare('SELECT * FROM internship_certificates WHERE verification_hash = ?').get(hash(token));
    if (!certificate) return res.status(404).json({ status: 'NOT_FOUND', message: 'Không tìm thấy giấy xác nhận.' });
    if (certificate.status === 'HIEU_LUC') {
      const filePath = path.join(storageDir, certificate.pdf_filename);
      if (!fs.existsSync(filePath) || hash(fs.readFileSync(filePath)) !== certificate.content_hash) {
        return res.status(409).json({ status: 'INTEGRITY_ERROR', message: 'Không xác minh được tính toàn vẹn của giấy.' });
      }
    }
    const snapshot = JSON.parse(certificate.snapshot_json);
    const liveEvals = getEvaluations(certificate.internship_id);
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
      averageScore: snapshot.averageScore ?? null,
      employerScore: snapshot.employerScore ?? liveEvals.employer?.score ?? null,
      employerComment: snapshot.employerComment || liveEvals.employer?.comments || '',
      employerName: snapshot.employerName || '',
      lecturerScore: snapshot.lecturerScore ?? liveEvals.lecturer?.score ?? null,
      lecturerComment: snapshot.lecturerComment || liveEvals.lecturer?.comments || '',
      lecturerName: snapshot.lecturerName || '',
      issuedAt: certificate.issued_at,
      revokedAt: certificate.revoked_at
    });
  });

  app.post('/api/public/verify/:token/check-file', publicRateLimit, (req, res) => {
    const token = String(req.params.token || '');
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).json({ valid: false, message: 'Không tìm thấy giấy xác nhận.' });
    const certificate = db.prepare('SELECT content_hash, status FROM internship_certificates WHERE verification_hash = ?').get(hash(token));
    if (!certificate) return res.status(404).json({ valid: false, message: 'Không tìm thấy giấy xác nhận.' });
    if (certificate.status !== 'HIEU_LUC') return res.status(409).json({ valid: false, message: 'Giấy xác nhận đã bị thu hồi.' });
    if (!Buffer.isBuffer(req.body) || req.body.length < 5 || req.body.subarray(0, 5).toString() !== '%PDF-') {
      throw new HttpError(400, 'Tệp gửi lên không phải PDF hợp lệ.');
    }
    const valid = hash(req.body) === certificate.content_hash;
    res.json({
      valid,
      message: valid ? 'Tệp PDF khớp với giấy xác nhận đã cấp.' : 'Tệp PDF đã bị thay đổi hoặc không phải bản gốc.'
    });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Không tìm thấy API.' }));
  app.use((req, res, next) => {
    if (['/backend', '/server', '/node_modules', '/.git', '/.github'].some(prefix =>
      req.path === prefix || req.path.startsWith(`${prefix}/`)
    )) return res.status(404).end();
    next();
  });
  app.use(express.static(FRONTEND_DIR, { dotfiles: 'deny', maxAge: 0, index: 'index.html' }));
  app.use((req, res) => res.status(404).send('Không tìm thấy trang.'));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = Number(error.status) || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? 'Máy chủ không thể xử lý yêu cầu.' : error.message });
  });

  return { app, db, storageDir, close: () => db.close() };
}

if (require.main === module) {
  if (process.env.NODE_ENV === 'production' && !process.env.PUBLIC_BASE_URL) {
    throw new Error('PUBLIC_BASE_URL phải được cấu hình khi chạy production.');
  }
  const { app, db } = createApp();
  const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
  const server = app.listen(PORT, host, () => {
    console.log(`ANDIEM Intern đang chạy tại http://localhost:${PORT}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log('Tài khoản demo cục bộ: admin@gmail.com / 123, giangvien@gmail.com / 123, nhatuyendung@gmail.com / 123');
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
