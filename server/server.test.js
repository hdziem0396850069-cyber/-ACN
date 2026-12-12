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
  const lecturerId = lecturerResult.result.user.id;
  const internship = await request('/api/admin/internships', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      studentId,
      employerId,
      lecturerId,
      companyName: 'HUTECH Test Company',
      startsOn: '2026-01-01',
      endsOn: '2026-05-01',
      status: 'DANG_THUC_TAP'
    }
  });
  assert.equal(internship.response.status, 201);
  const internshipId = internship.result.internship.id;

  const initialProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(initialProgress.response.status, 200);
  assert.equal(initialProgress.result.internships[0].progressStatus, 'INTERNSHIP_IN_PROGRESS');
  assert.equal(initialProgress.result.internships[0].evaluations.employer, null);
  const deniedProgress = await request('/api/student/internships', { cookie: employerCookie });
  assert.equal(deniedProgress.response.status, 403);

  const prematureIssue = await request(`/api/admin/internships/${internshipId}/issue`, {
    method: 'POST',
    cookie: adminCookie
  });
  assert.equal(prematureIssue.response.status, 409);

  const deniedEvaluation = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: adminCookie,
    body: { score: 9, comments: 'Not an evaluator' }
  });
  assert.equal(deniedEvaluation.response.status, 403);

  const employerEvaluation = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: employerCookie,
    body: { score: 8.5, comments: 'Đã hoàn thành công việc.' }
  });
  const lecturerEvaluation = await request(`/api/internships/${internshipId}/evaluation`, {
    method: 'PUT',
    cookie: lecturerCookie,
    body: { score: 9, comments: 'Báo cáo đạt yêu cầu.' }
  });
  assert.equal(employerEvaluation.response.status, 200);
  assert.equal(lecturerEvaluation.response.status, 200);

  await request(`/api/admin/internships/${internshipId}`, {
    method: 'PATCH',
    cookie: adminCookie,
    body: { status: 'HOAN_THANH' }
  });
  const eligibleProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(eligibleProgress.result.internships[0].progressStatus, 'WAITING_ADMIN_ISSUE');
  assert.equal(eligibleProgress.result.internships[0].eligibleForCertificate, true);
  assert.equal('studentEmail' in eligibleProgress.result.internships[0], false);
  const issued = await request(`/api/admin/internships/${internshipId}/issue`, {
    method: 'POST',
    cookie: adminCookie
  });
  assert.equal(issued.response.status, 201);
  assert.match(issued.result.certificate.serialNumber, /^HUTECH-XN-\d{4}-\d{6}$/);
  const issuedProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(issuedProgress.result.internships[0].progressStatus, 'ISSUED');
  const adminPdf = await request(`/api/admin/certificates/${issued.result.certificate.id}/pdf`, { cookie: adminCookie });
  assert.equal(adminPdf.response.status, 200);
  assert.equal(Buffer.from(adminPdf.result).subarray(0, 5).toString(), '%PDF-');
  const deniedAdminPdf = await request(`/api/admin/certificates/${issued.result.certificate.id}/pdf`, { cookie: studentCookie });
  assert.equal(deniedAdminPdf.response.status, 403);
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

  const revoked = await request(`/api/admin/certificates/${certificateId}/revoke`, {
    method: 'POST',
    cookie: adminCookie,
    body: { reason: 'Yêu cầu cấp lại.' }
  });
  assert.equal(revoked.result.status, 'DA_THU_HOI');
  const revokedPublic = await request(`/api/public/verify/${token}`);
  assert.equal(revokedPublic.result.status, 'DA_THU_HOI');
  const revokedProgress = await request('/api/student/internships', { cookie: studentCookie });
  assert.equal(revokedProgress.result.internships[0].progressStatus, 'REISSUE_REQUIRED');

  const reissued = await request(`/api/admin/certificates/${certificateId}/reissue`, {
    method: 'POST',
    cookie: adminCookie,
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
