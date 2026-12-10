document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('filter-linhvuc').innerHTML = LINH_VUC.map(lv =>
    `<label><input type="checkbox" value="${lv.MaLinhVuc}" class="filter-lv"> ${lv.TenLinhVuc}</label>`
  ).join('');

  document.getElementById('filter-tinh').innerHTML = TINH_THANH.map(t =>
    `<label><input type="checkbox" value="${t.MaTinhThanh}" class="filter-tinh"> ${t.TenTinhThanh}</label>`
  ).join('');

  const lvParam = getQueryParam('linhvuc');
  if (lvParam) {
    const cb = document.querySelector(`.filter-lv[value="${lvParam}"]`);
    if (cb) cb.checked = true;
  }

  applyFilter();
});

function normalizeJobMatchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi')
    .replace(/đ/g, 'd')
    .replace(/ơ/g, 'o')
    .replace(/ư/g, 'u')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .trim();
}

function getJobMatchProfile() {
  const savedProfile = readPortalValue(PORTAL_KEYS.profile, {});
  const profile = savedProfile && typeof savedProfile === 'object' ? savedProfile : {};
  const savedSkills = profile['Kỹ năng'];
  const skills = Array.isArray(savedSkills)
    ? savedSkills
    : ['JavaScript', 'ReactJS', 'HTML/CSS', 'Git', 'SQL', 'Node.js'];
  const hasSavedPreferences = profile['Nguyện vọng thực tập']
    && typeof profile['Nguyện vọng thực tập'] === 'object';
  const preferences = hasSavedPreferences ? profile['Nguyện vọng thực tập'] : {};

  return {
    skills: new Set(skills.map(normalizeJobMatchText).filter(Boolean)),
    roles: (hasSavedPreferences
      ? [preferences.field0, preferences.field1]
      : ['Frontend Developer Intern', 'Lập trình Web'])
      .map(normalizeJobMatchText).filter(Boolean),
    location: normalizeJobMatchText(hasSavedPreferences ? preferences.field2 : 'TP. Hồ Chí Minh')
  };
}

function scoreJobMatch(job, profile) {
  const requiredSkills = (job.KyNang || []).map(normalizeJobMatchText).filter(Boolean);
  const skillRatio = requiredSkills.length
    ? requiredSkills.filter(skill => profile.skills.has(skill)).length / requiredSkills.length
    : 0;
  const jobText = normalizeJobMatchText(`${job.TieuDe || ''} ${job.TenLinhVuc || ''}`);
  const roleMatch = profile.roles.some(role =>
    jobText.includes(role) || role.split(' ').some(word => word.length >= 5 && jobText.includes(word))
  );
  const locationMatch = profile.location
    && normalizeJobMatchText(job.TenTinhThanh).includes(profile.location);

  return Math.round(skillRatio * 70 + (roleMatch ? 20 : 0) + (locationMatch ? 10 : 0));
}

function applyFilter() {
  let jobs = getAllPortalJobs();

  const lvChecked = [...document.querySelectorAll('.filter-lv:checked')].map(c => +c.value);
  if (lvChecked.length) jobs = jobs.filter(j => lvChecked.includes(j.MaLinhVuc));

  const tinhChecked = [...document.querySelectorAll('.filter-tinh:checked')].map(c => +c.value);
  if (tinhChecked.length) jobs = jobs.filter(j => tinhChecked.includes(j.MaTinhThanh));

  const company = Number(getQueryParam('company'));
  if (company) jobs = jobs.filter(j => j.MaDoanhNghiep === company);

  const keyword = (getQueryParam('q') || '').trim().toLocaleLowerCase('vi');
  if (keyword) jobs = jobs.filter(j => [j.TieuDe, j.TenDoanhNghiep, j.TenLinhVuc, ...(j.KyNang || [])]
    .some(value => String(value).toLocaleLowerCase('vi').includes(keyword)));

  const category = getQueryParam('linhvuc');
  if (category && !/^\d+$/.test(category)) {
    const normalizedCategory = category.toLocaleLowerCase('vi');
    const categoryIds = {
      'frontend developer': 1, 'backend developer': 1, 'fullstack developer': 1,
      'mobile developer': 2, 'ai engineer': 3, 'data analyst': 4,
      'qa tester': 5, 'devops engineer': 6, 'cyber security': 7
    };
    if (categoryIds[normalizedCategory]) {
      jobs = jobs.filter(j => j.MaLinhVuc === categoryIds[normalizedCategory]);
    } else {
      jobs = jobs.filter(j => [j.TieuDe, j.TenLinhVuc, ...(j.KyNang || [])]
        .some(value => String(value).toLocaleLowerCase('vi').includes(normalizedCategory)));
    }
  }

  const htChecked = [...document.querySelectorAll('.filter-hinhthuc:checked')].map(c => c.value);
  if (htChecked.length) jobs = jobs.filter(j => htChecked.includes(j.HinhThucLamViec));

  if (document.getElementById('filter-luong').checked) {
    jobs = jobs.filter(j => j.CoLuong);
  }

  const sort = document.getElementById('sort-select').value;
  const matchScores = new Map();
  if (sort === 'ai') {
    const profile = getJobMatchProfile();
    jobs.forEach(job => matchScores.set(job.MaTin, scoreJobMatch(job, profile)));
    jobs.sort((a, b) => matchScores.get(b.MaTin) - matchScores.get(a.MaTin));
  }
  if (sort === 'moi') jobs.sort((a, b) => new Date(b.NgayTao) - new Date(a.NgayTao));
  else if (sort === 'luotxem') jobs.sort((a, b) => b.LuotXem - a.LuotXem);
  else if (sort === 'han') jobs.sort((a, b) => new Date(a.HanNop) - new Date(b.HanNop));

  document.getElementById('result-count').textContent = `Tìm thấy ${jobs.length} tin tuyển dụng`;
  const aiMatchNote = document.getElementById('ai-match-note');
  if (aiMatchNote) aiMatchNote.hidden = sort !== 'ai';
  document.getElementById('job-list').innerHTML = jobs.length
    ? jobs.map(job => renderJobCard(job, matchScores.get(job.MaTin) ?? null)).join('')
    : `<div class="empty-state"><i class="fas fa-search"></i><h3>Không tìm thấy tin phù hợp</h3><button type="button" class="btn btn-primary" id="clear-job-filters">Xóa bộ lọc</button></div>`;

  document.getElementById('clear-job-filters')?.addEventListener('click', () => {
    document.querySelectorAll('.filter-lv, .filter-tinh, .filter-hinhthuc').forEach(input => {
      input.checked = false;
    });
    const salaryFilter = document.getElementById('filter-luong');
    if (salaryFilter) salaryFilter.checked = false;
    const sort = document.getElementById('sort-select');
    if (sort) sort.value = 'moi';
    if (location.search) history.replaceState(null, '', location.pathname);
    applyFilter();
  });
}