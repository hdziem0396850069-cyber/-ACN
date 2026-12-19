'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { after, test } = require('node:test');
const { createApp } = require('./server');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hutech-cert-test-'));
const service = createApp({
  dataDir: tempDir,
  seedDemo: true,
  env: { NODE_ENV: 'test', PORT: '3000' }
});
const server = service.app.listen(0, '127.0.0.1');
const baseUrl = new Promise(resolve => server.once('listening', () => resolve(`http://127.0.0.1:${server.address().port}`)));

after(async () => {
  await new Promise(resolve => server.close(resolve));
  service.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function request(pathname, { method = 'GET', body, cookie, contentType = 'application/json' } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers['Content-Type'] = contentType;
  const response = await fetch(`${await baseUrl}${pathname}`, {
    method,
    headers,
    body: body === undefined ? undefined : contentType === 'application/json' ? JSON.stringify(body) : body
  });
  const result = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : await response.arrayBuffer();
  return { response, result };
}

async function login(email, password, role) {
  const { response, result } = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password, role }
  });
  assert.equal(response.status, 200);
  return `hutech_session=${response.headers.get('set-cookie').match(/hutech_session=([^;]+)/)[1]}`;
}

test('secure certificate lifecycle, public verification, PDF integrity and access controls', async () => {
  const adminCookie = await login('admin@gmail.com', '123', 'admin');
  const [studentResult, employerResult, lecturerResult] = await Promise.all([
    request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Nguyen Student', email: 'student@example.test', password: '123', studentNumber: '2011062199' }
    }),
    request('/api/admin/users', {
      method: 'POST',
      cookie: adminCookie,
      body: { name: 'Test Employer', email: 'employer@example.test', password: 'EmployerPass123', role: 'employer' }
    }),
    request('/api/admin/users', {
      method: 'POST',
      cookie: adminCookie,
      body: { name: 'Test Lecturer', email: 'lecturer@example.test', password: 'LecturerPass123', role: 'lecturer' }
    })
  ]);
  assert.equal(studentResult.response.status, 201);
  assert.equal(employerResult.response.status, 201);
  assert.equal(lecturerResult.response.status, 201);
  const duplicateStudentNumber = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Duplicate Student', email: 'duplicate@example.test', password: '123', studentNumber: '2011062199' }
  });
  assert.equal(duplicateStudentNumber.response.status, 409);
  assert.match(duplicateStudentNumber.result.error, /MSSV/);
  const duplicateEmail = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Duplicate Email', email: 'student@example.test', password: '123', studentNumber: '2011062188' }
  });
  assert.equal(duplicateEmail.response.status, 409);
  assert.match(duplicateEmail.result.error, /Email/);
  const studentCookie = await login('student@example.test', '123', 'student');
  const employerCookie = await login('employer@example.test', 'EmployerPass123', 'employer');
  const lecturerCookie = await login('lecturer@example.test', 'LecturerPass123', 'lecturer');

  const studentId = studentResult.result.user.id;
  const employerId = employerResult.result.user.id;
  const internship = await request('/api/lecturer/internships', {
    method: 'POST',
    cookie: lecturerCookie,
    body: {
      studentId,
      employerId,
      companyName: 'HUTECH Test Company',
      startsOn: '2026-01-01',
      endsOn: '2026-05-01',
      status: 'DANG_THUC_TAP'
    }
  });
  assert.equal(internship.response.status, 201);
  const internshipId = internship.result.internship.id;

  // Lecturer logs weekly progress comments until internship completion
  const week1 = await request(`/api/internships/${internshipId}/weekly-logs`, {
    method: 'POST',
    cookie: lecturerCookie,
    body: { weekNumber: 1, progressPercent: 25, comment: 'Tuần 1 làm quen môi trường tốt.' }
  });
  assert.equal(week1.response.status, 201);
  assert.equal(week1.result.internship.weeklyLogs.length, 1);

  const deniedWeekly = await request(`/api/internships/${internshipId}/weekly-logs`, {
    method: 'POST',
    cookie: adminCookie,
    body: { weekNumber: 2, progressPercent: 50, comment: 'Admin cannot log weekly progress' }
  });
  assert.equal(deniedWeekly.response.status, 403);

  const initialProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(initialProgress.response.status, 200);
  assert.equal(initialProgress.result.internships[0].progressStatus, 'INTERNSHIP_IN_PROGRESS');
  assert.equal(initialProgress.result.internships[0].weeklyLogs.length, 1);
  assert.equal(initialProgress.result.internships[0].evaluations.employer, null);
  const deniedProgress = await request('/api/student/internships', { cookie: employerCookie });
  assert.equal(deniedProgress.response.status, 403);

  // Admin certificate/evaluation endpoints have been completely removed
  const adminRemovedIssue = await request(`/api/admin/internships/${internshipId}/issue`, {
    method: 'POST',
    cookie: adminCookie
  });
  assert.equal(adminRemovedIssue.response.status, 404);

  const prematureIssue = await request(`/api/lecturer/internships/${internshipId}/issue`, {
    method: 'POST',
    cookie: lecturerCookie
  });
  assert.equal(prematureIssue.response.status, 409);

  const deniedEvaluation = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: adminCookie,
    body: { score: 9, comments: 'Not an evaluator' }
  });
  assert.equal(deniedEvaluation.response.status, 403);

  // Final weekly log ends the internship
  const finalWeek = await request(`/api/internships/${internshipId}/weekly-logs`, {
    method: 'POST',
    cookie: lecturerCookie,
    body: { weekNumber: 12, progressPercent: 100, comment: 'Hoàn tất kỳ thực tập đúng hạn.', markCompleted: true }
  });
  assert.equal(finalWeek.response.status, 201);
  assert.equal(finalWeek.result.internship.status, 'HOAN_THANH');

  // Employer grades and sends evaluation to Lecturer
  const employerEvaluation = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: employerCookie,
    body: { score: 8.5, comments: 'Đã hoàn thành công việc.' }
  });
  assert.equal(employerEvaluation.response.status, 200);

  const lecturerNotifs = await request('/api/notifications', { cookie: lecturerCookie });
  assert.equal(lecturerNotifs.response.status, 200);
  assert.ok(lecturerNotifs.result.notifications.some(n => n.type === 'EMPLOYER_EVALUATION_RECEIVED'));

  // Lecturer grades with lecturer role
  const lecturerEvaluation = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: lecturerCookie,
    body: { score: 9, comments: 'Báo cáo đạt yêu cầu.' }
  });
  assert.equal(lecturerEvaluation.response.status, 200);

  const eligibleProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(eligibleProgress.result.internships[0].progressStatus, 'WAITING_LECTURER_ISSUE');
  assert.equal(eligibleProgress.result.internships[0].eligibleForCertificate, true);
  assert.equal('studentEmail' in eligibleProgress.result.internships[0], false);

  // Lecturer issues QR certificate and delivers to student account + email
  const issued = await request(`/api/lecturer/internships/${internshipId}/issue`, {
    method: 'POST',
    cookie: lecturerCookie,
    body: {}
  });
  assert.equal(issued.response.status, 201);
  assert.match(issued.result.certificate.serialNumber, /^HUTECH-XN-\d{4}-\d{6}$/);
  assert.ok(issued.result.qrDataUrl.startsWith('data:image/png;base64,'));
  assert.ok(issued.result.emailDelivery);

  const studentNotifs = await request('/api/notifications', { cookie: studentCookie });
  assert.equal(studentNotifs.response.status, 200);
  assert.ok(studentNotifs.result.notifications.some(n => n.type === 'CERTIFICATE_QR_ISSUED'));

  const issuedProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(issuedProgress.result.internships[0].progressStatus, 'ISSUED');
  const lecturerPdf = await request(`/api/lecturer/certificates/${issued.result.certificate.id}/pdf`, { cookie: lecturerCookie });
  assert.equal(lecturerPdf.response.status, 200);
  assert.equal(Buffer.from(lecturerPdf.result).subarray(0, 5).toString(), '%PDF-');
  const deniedLecturerPdf = await request(`/api/lecturer/certificates/${issued.result.certificate.id}/pdf`, { cookie: studentCookie });
  assert.equal(deniedLecturerPdf.response.status, 403);
  const token = new URL(issued.result.certificate.verificationUrl).searchParams.get('code');
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal(issued.result.certificate.verificationUrl.includes('student@example.test'), false);

  const publicResult = await request(`/api/public/verify/${token}`);
  assert.equal(publicResult.response.status, 200);
  assert.equal(publicResult.result.status, 'HIEU_LUC');
  assert.equal(publicResult.result.studentName, 'Nguyen Student');
  assert.equal(publicResult.result.maskedStudentNumber, '20*****199');
  assert.equal('studentEmail' in publicResult.result, false);

  const studentCertificates = await request('/api/student/certificates', { cookie: studentCookie });
  assert.equal(studentCertificates.result.certificates.length, 1);
  const certificateId = studentCertificates.result.certificates[0].id;
  const pdf = await request(`/api/student/certificates/${certificateId}/pdf`, { cookie: studentCookie });
  assert.equal(pdf.response.status, 200);
  const pdfBuffer = Buffer.from(pdf.result);
  assert.equal(pdfBuffer.subarray(0, 5).toString(), '%PDF-');
  const fileCheck = await request(`/api/public/verify/${token}/check-file`, {
    method: 'POST',
    contentType: 'application/pdf',
    body: pdfBuffer
  });
  assert.equal(fileCheck.result.valid, true);
  const alteredPdf = Buffer.concat([pdfBuffer, Buffer.from('tampered')]);
  const alteredFileCheck = await request(`/api/public/verify/${token}/check-file`, {
    method: 'POST',
    contentType: 'application/pdf',
    body: alteredPdf
  });
  assert.equal(alteredFileCheck.result.valid, false);

  const wrongStudent = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Other Student', email: 'other@example.test', password: 'OtherPass123', studentNumber: '2011062188' }
  });
  const otherCookie = `hutech_session=${wrongStudent.response.headers.get('set-cookie').match(/hutech_session=([^;]+)/)[1]}`;
  const deniedDownload = await request(`/api/student/certificates/${certificateId}/pdf`, { cookie: otherCookie });
  assert.equal(deniedDownload.response.status, 404);

  const adminRemovedRevoke = await request(`/api/admin/certificates/${certificateId}/revoke`, {
    method: 'POST',
    cookie: adminCookie,
    body: { reason: 'Admin should not revoke.' }
  });
  assert.equal(adminRemovedRevoke.response.status, 404);

  const revoked = await request(`/api/lecturer/certificates/${certificateId}/revoke`, {
    method: 'POST',
    cookie: lecturerCookie,
    body: { reason: 'Yêu cầu cấp lại.' }
  });
  assert.equal(revoked.result.status, 'DA_THU_HOI');
  const revokedPublic = await request(`/api/public/verify/${token}`);
  assert.equal(revokedPublic.result.status, 'DA_THU_HOI');
  const revokedProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(revokedProgress.result.internships[0].progressStatus, 'REISSUE_REQUIRED');

  const reissued = await request(`/api/lecturer/certificates/${certificateId}/reissue`, {
    method: 'POST',
    cookie: lecturerCookie,
    body: { reason: 'Cấp bản thay thế.' }
  });
  assert.equal(reissued.response.status, 201);
  assert.notEqual(reissued.result.certificate.serialNumber, issued.result.certificate.serialNumber);

  const newToken = new URL(reissued.result.certificate.verificationUrl).searchParams.get('code');
  const changedScore = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: lecturerCookie,
    body: { score: 9.5, comments: 'Điều chỉnh điểm sau khi rà soát.' }
  });
  assert.equal(changedScore.result.certificateRevoked, true);
  const afterScoreChange = await request(`/api/public/verify/${newToken}`);
  assert.equal(afterScoreChange.result.status, 'DA_THU_HOI');
  const scoreChangeProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(scoreChangeProgress.result.internships[0].progressStatus, 'REISSUE_REQUIRED');

  const invalid = await request(`/api/public/verify/${crypto.randomBytes(32).toString('hex')}`);
  assert.equal(invalid.response.status, 404);

  const rateChecks = await Promise.all(Array.from({ length: 31 }, () =>
    request(`/api/public/verify/${crypto.randomBytes(32).toString('hex')}`)
  ));
  assert.ok(rateChecks.some(item => item.response.status === 429));
});

test('production registration rejects the development-only password 123', async () => {
  const productionDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hutech-production-test-'));
  const productionService = createApp({
    dataDir: productionDir,
    seedDemo: false,
    env: { NODE_ENV: 'production', PORT: '3000' }
  });
  const productionServer = productionService.app.listen(0, '127.0.0.1');
  try {
    await new Promise(resolve => productionServer.once('listening', resolve));
    const response = await fetch(`http://127.0.0.1:${productionServer.address().port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Production Student',
        email: 'production@example.test',
        password: '123',
        studentNumber: '2011062198'
      })
    });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /8 đến 200/);
  } finally {
    await new Promise(resolve => productionServer.close(resolve));
    productionService.close();
    fs.rmSync(productionDir, { recursive: true, force: true });
  }
});

test('student CV submission is visible and downloadable by employer', async () => {
  const appDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hutech-app-test-'));
  const svc = createApp({ dataDir: appDir, seedDemo: true, env: { NODE_ENV: 'test', PORT: '3000' } });
  const srv = svc.app.listen(0, '127.0.0.1');
  try {
    await new Promise(resolve => srv.once('listening', resolve));
    const url = `http://127.0.0.1:${srv.address().port}`;
    const call = async (route, opts = {}) => {
      const headers = { ...(opts.headers || {}) };
      if (opts.cookie) headers.Cookie = opts.cookie;
      if (opts.body && typeof opts.body === 'object' && !Buffer.isBuffer(opts.body)) {
        headers['Content-Type'] = 'application/json';
      }
      const res = await fetch(`${url}${route}`, {
        method: opts.method || 'GET',
        headers,
        body: opts.body && typeof opts.body === 'object' && !Buffer.isBuffer(opts.body) ? JSON.stringify(opts.body) : opts.body
      });
      const ct = res.headers.get('content-type') || '';
      const body = ct.includes('application/json') ? await res.json() : Buffer.from(await res.arrayBuffer());
      return { res, body };
    };

    const reg = await call('/api/auth/register', {
      method: 'POST',
      body: { name: 'Tran Thi SV', email: 'sv.cv@example.test', password: 'Password123', studentNumber: '2011069999' }
    });
    assert.equal(reg.res.status, 201);
    const svCookie = `hutech_session=${reg.res.headers.get('set-cookie').match(/hutech_session=([^;]+)/)[1]}`;

    const empLogin = await call('/api/auth/login', {
      method: 'POST',
      body: { email: 'nhatuyendung@gmail.com', password: '123', role: 'employer' }
    });
    assert.equal(empLogin.res.status, 200);
    const empCookie = `hutech_session=${empLogin.res.headers.get('set-cookie').match(/hutech_session=([^;]+)/)[1]}`;

    const samplePdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const cvDataUrl = `data:application/pdf;base64,${samplePdf.toString('base64')}`;

    const created = await call('/api/student/applications', {
      method: 'POST',
      cookie: svCookie,
      body: {
        jobId: 1,
        jobTitle: 'Thực tập sinh Frontend ReactJS',
        companyName: 'FPT Software',
        cvFileName: 'CV-TranThiSV.pdf',
        cvFileType: 'PDF',
        cvFileData: cvDataUrl,
        letter: 'Em xin ứng tuyển vị trí Frontend.',
        skills: ['JavaScript', 'ReactJS'],
        gpa: 3.6
      }
    });
    assert.equal(created.res.status, 201);
    const appId = created.body.application.MaDon;
    assert.equal(created.body.application.hasCvFile, true);
    assert.equal(created.body.application.cvDownloadUrl, `/api/applications/${appId}/cv`);

    const employerList = await call('/api/employer/applications', { cookie: empCookie });
    assert.equal(employerList.res.status, 200);
    assert.equal(employerList.body.applications.length, 1);
    assert.equal(employerList.body.applications[0].TenUngVien, 'Tran Thi SV');
    assert.equal(employerList.body.applications[0].CV, 'CV-TranThiSV.pdf');

    const downloaded = await call(`/api/applications/${appId}/cv`, { cookie: empCookie });
    assert.equal(downloaded.res.status, 200);
    assert.equal(downloaded.res.headers.get('content-type'), 'application/pdf');
    assert.deepEqual(downloaded.body, samplePdf);

    const updated = await call(`/api/employer/applications/${appId}`, {
      method: 'PATCH',
      cookie: empCookie,
      body: { status: 'PHONG_VAN', interview: '2026-12-20T09:00', note: 'Mời phỏng vấn vòng 1' }
    });
    assert.equal(updated.res.status, 200);
    assert.equal(updated.body.application.TrangThai, 'PHONG_VAN');

    const studentList = await call('/api/student/applications', { cookie: svCookie });
    assert.equal(studentList.res.status, 200);
    assert.equal(studentList.body.applications[0].TrangThai, 'PHONG_VAN');

    const createdSecond = await call('/api/student/applications', {
      method: 'POST',
      cookie: svCookie,
      body: {
        jobId: 2,
        jobTitle: 'Intern Backend Java',
        companyName: 'VNG Corporation',
        cvFileName: 'CV-Backend.pdf',
        cvFileData: cvDataUrl
      }
    });
    assert.equal(createdSecond.res.status, 201);
    const withdrawn = await call(`/api/student/applications/${createdSecond.body.application.MaDon}/withdraw`, {
      method: 'POST',
      cookie: svCookie
    });
    assert.equal(withdrawn.res.status, 200);
    assert.equal(withdrawn.body.application.TrangThai, 'DA_RUT');
  } finally {
    await new Promise(resolve => srv.close(resolve));
    svc.close();
    fs.rmSync(appDir, { recursive: true, force: true });
  }
});

test('student forgot password sends OTP and resets password', async () => {
  const otpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hutech-otp-test-'));
  const svc = createApp({ dataDir: otpDir, seedDemo: false, env: { NODE_ENV: 'test', PORT: '3000' } });
  const srv = svc.app.listen(0, '127.0.0.1');
  try {
    await new Promise(resolve => srv.once('listening', resolve));
    const url = `http://127.0.0.1:${srv.address().port}`;
    const call = async (route, body) => {
      const res = await fetch(`${url}${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      return { res, body: await res.json() };
    };

    const reg = await call('/api/auth/register', {
      name: 'Nguyen Forgot',
      email: 'forgot@example.test',
      password: 'OldPassword123',
      studentNumber: '2011068888'
    });
    assert.equal(reg.res.status, 201);

    const forgot = await call('/api/auth/forgot-password', { email: 'forgot@example.test' });
    assert.equal(forgot.res.status, 200);
    assert.equal(forgot.body.ok, true);
    assert.match(forgot.body.demoOtp, /^\d{6}$/);

    const wrongOtp = await call('/api/auth/reset-password', {
      email: 'forgot@example.test',
      otp: '000000',
      newPassword: 'NewPassword123'
    });
    assert.equal(wrongOtp.res.status, 400);

    const reset = await call('/api/auth/reset-password', {
      email: 'forgot@example.test',
      otp: forgot.body.demoOtp,
      newPassword: 'NewPassword123'
    });
    assert.equal(reset.res.status, 200);

    const oldLogin = await call('/api/auth/login', {
      email: 'forgot@example.test',
      password: 'OldPassword123',
      role: 'student'
    });
    assert.equal(oldLogin.res.status, 401);

    const newLogin = await call('/api/auth/login', {
      email: 'forgot@example.test',
      password: 'NewPassword123',
      role: 'student'
    });
    assert.equal(newLogin.res.status, 200);
  } finally {
    await new Promise(resolve => srv.close(resolve));
    svc.close();
    fs.rmSync(otpDir, { recursive: true, force: true });
  }
});

test('student registration enforces numeric studentNumber with at least 10 digits', async () => {
  const shortCode = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Short MSSV', email: 'short-mssv@example.test', password: '123', studentNumber: '123456789' }
  });
  assert.equal(shortCode.response.status, 400);
  assert.match(shortCode.result.error, /10 chữ số/);

  const alphaCode = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Alpha MSSV', email: 'alpha-mssv@example.test', password: '123', studentNumber: '20110621AB' }
  });
  assert.equal(alphaCode.response.status, 400);
  assert.match(alphaCode.result.error, /chữ số/);

  const validCode = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Valid MSSV', email: 'valid-mssv@example.test', password: '123', studentNumber: '201106219901' }
  });
  assert.equal(validCode.response.status, 201);
  assert.equal(validCode.result.user.studentNumber, '201106219901');
});
