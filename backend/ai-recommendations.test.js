'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const aiSource = fs.readFileSync(path.join(__dirname, '..', 'frontend', 'css', 'js', 'ai-assistant.js'), 'utf8');

function loadHutechAI(storageEntries = []) {
  const values = new Map(storageEntries);
  const localStorage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    }
  };
  const window = {};
  const context = {
    window,
    localStorage,
    document: { addEventListener() {} },
    PORTAL_KEYS: { profile: 'hutech.profile', cvs: 'hutech.cvs' },
    readPortalValue(key, fallback) {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    }
  };
  vm.runInNewContext(aiSource, context);
  return window.HutechAI;
}

test('job fit uses the signed-in student profile and explains match factors', () => {
  const email = 'student@example.test';
  const scopedProfileKey = `hutech.profile.${encodeURIComponent(email)}`;
  const ai = loadHutechAI([
    ['HUTECH IT_user', JSON.stringify({ email })],
    ['hutech.profile', JSON.stringify({ 'Kỹ năng': ['ReactJS'] })],
    [scopedProfileKey, JSON.stringify({
      'Kỹ năng': ['Python', 'SQL'],
      'Nguyện vọng thực tập': { field0: 'Data Analyst', field1: 'Dữ liệu', field2: 'Hà Nội' }
    })]
  ]);
  const job = {
    TieuDe: 'Data Engineer Intern',
    TenLinhVuc: 'Dữ liệu',
    TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO',
    KyNang: ['Python', 'SQL', 'Linux']
  };

  const fit = ai.computeJobFit(job);
  assert.equal(fit.score, 77);
  assert.deepEqual(Array.from(fit.matched), ['Python', 'SQL']);
  assert.deepEqual(Array.from(fit.missing), ['Linux']);
  assert.equal(fit.reasons.length, 3);
});

test('job availability excludes expired deadlines and permits open or undated listings', () => {
  const ai = loadHutechAI();

  assert.equal(ai.isJobOpen({ HanNop: '2000-01-01' }), false);
  assert.equal(ai.isJobOpen({ HanNop: '2999-01-01' }), true);
  assert.equal(ai.isJobOpen({}), true);
});
