/**
 * Hàm dùng chung toàn hệ thống
 */

const TRANG_THAI_DON = {
  DA_NOP:     { label: 'Đã nộp',     cls: 'da-nop' },
  DA_XEM:     { label: 'Đã xem',     cls: 'da-xem' },
  PHONG_VAN:  { label: 'Phỏng vấn',  cls: 'phong-van' },
  DAT:        { label: 'Đạt',        cls: 'dat' },
  KHONG_DAT:  { label: 'Không đạt',  cls: 'khong-dat' },
  DA_RUT:     { label: 'Đã rút',     cls: 'da-rut' }
};

const HINH_THUC = {
  TAI_CHO:  'Tại chỗ',
  TU_XA:    'Từ xa',
  KET_HOP:  'Kết hợp'
};

const PORTAL_KEYS = {
  savedJobs: 'hutech.savedJobs',
  applications: 'hutech.applications',
  notifications: 'hutech.notifications',
  jobs: 'hutech.jobs',
  profile: 'hutech.profile',
  cvs: 'hutech.cvs',
  messages: 'hutech.messages',
  users: 'hutech.users',
  publicAnnouncements: 'hutech.publicAnnouncements'
};

function readPortalValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function writePortalValue(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

function migrateSampleApplicationNames() {
  const applications = readPortalValue(PORTAL_KEYS.applications, null);
  if (!Array.isArray(applications)) return;

  const fallbackNames = [
    'Trần Minh Anh', 'Nguyễn Bảo Ngọc', 'Lê Hoàng Nam', 'Phạm Gia Hân',
    'Đỗ Quốc Bảo', 'Võ Thanh Tâm', 'Hoàng Đức Thịnh', 'Bùi Khánh Linh'
  ];
  const usedNames = new Set(applications
    .map(application => application.TenUngVien)
    .filter(name => name && name !== 'Nguyễn Văn A'));
  let nameIndex = 0;
  const nextUniqueName = () => {
    while (nameIndex < fallbackNames.length && usedNames.has(fallbackNames[nameIndex])) nameIndex++;
    const name = fallbackNames[nameIndex] || `Ứng viên ${nameIndex + 1}`;
    nameIndex++;
    usedNames.add(name);
    return name;
  };

  let changed = false;
  const updated = applications.map(application => {
    const sample = DON_UNG_TUYEN.find(item =>
      item.MaDon === application.MaDon && item.TieuDe === application.TieuDe
    );
    if (application.TenUngVien !== 'Nguyễn Văn A') return application;
    changed = true;
    const name = sample && !usedNames.has(sample.TenUngVien) ? sample.TenUngVien : nextUniqueName();
    usedNames.add(name);
    return { ...application, TenUngVien: name };
  });

  if (changed) writePortalValue(PORTAL_KEYS.applications, updated);
}

migrateSampleApplicationNames();

function getSavedJobIds() {
  return readPortalValue(PORTAL_KEYS.savedJobs, []);
}

function getAllPortalJobs() {
  const customJobs = readPortalValue(PORTAL_KEYS.jobs, []);
  return [...TIN_TUYEN_DUNG, ...customJobs.filter(job => job.TrangThai === 'DANG_TUYEN' && !TIN_TUYEN_DUNG.some(seed => seed.MaTin === job.MaTin))];
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str);
  return d.toLocaleDateString('vi-VN');
}

function daysLeft(hanNop) {
  const today = new Date();
  today.setHours(0,0,0,0);
  const end = new Date(hanNop);
  const diff = Math.ceil((end - today) / 86400000);
  if (diff < 0) return 'Đã hết hạn';
  if (diff === 0) return 'Hết hạn hôm nay';
  return `Còn ${diff} ngày`;
}

function renderJobCard(job, matchScore = null) {
  const isSaved = getSavedJobIds().includes(job.MaTin);
  const salary = job.CoLuong
    ? `<span class="salary"><i class="fas fa-money-bill-wave"></i> ${escapeHTML(job.MucHoTro)}</span>`
    : `<span><i class="fas fa-hand-holding-heart"></i> Không lương</span>`;
  const matchBadge = Number.isFinite(matchScore)
    ? `<span class="ai-match-badge"><i class="fas fa-wand-magic-sparkles"></i> AI phù hợp: ${matchScore}%</span>`
    : '';

  const base = location.pathname.includes('/pages/') ? '' : 'pages/';
  const logo = job.LinkLogo
    ? (location.pathname.includes('/pages/') && job.LinkLogo.startsWith('assets/')
      ? `../${job.LinkLogo}`
      : job.LinkLogo)
    : '';

  return `
    <article class="job-card" data-id="${Number(job.MaTin)}">
      ${job.LuotXem > 1000 ? '<span class="badge-hot">HOT</span>' : ''}
      <div class="job-card-header">
        <img src="${escapeHTML(logo)}" alt="${escapeHTML(job.TenDoanhNghiep)}" class="job-logo">
        <div>
          <a href="${base}chi-tiet-tin.html?id=${Number(job.MaTin)}" class="job-title">${escapeHTML(job.TieuDe)}</a>
          <div class="job-company">${escapeHTML(job.TenDoanhNghiep)}</div>
        </div>
      </div>
      <div class="job-meta">
        ${salary}
        <span><i class="fas fa-map-marker-alt"></i> ${escapeHTML(job.TenTinhThanh)}</span>
        <span><i class="fas fa-clock"></i> ${escapeHTML(job.ThoiGianThang || '?')} tháng</span>
        <span><i class="fas fa-laptop-house"></i> ${escapeHTML(HINH_THUC[job.HinhThucLamViec] || job.HinhThucLamViec)}</span>
      </div>
      ${matchBadge}
      <div class="job-footer">
        <span class="time"><i class="far fa-calendar"></i> ${escapeHTML(daysLeft(job.HanNop))}</span>
        <button class="btn-save ${isSaved ? 'saved' : ''}" title="Lưu tin" aria-label="Lưu tin" aria-pressed="${isSaved}" onclick="toggleSave(this, ${Number(job.MaTin)})">
          <i class="${isSaved ? 'fas' : 'far'} fa-heart"></i>
        </button>
      </div>
    </article>
  `;
}

function toggleSave(btn, maTin) {
  const saved = getSavedJobIds();
  const isSaved = saved.includes(maTin);
  writePortalValue(PORTAL_KEYS.savedJobs, isSaved ? saved.filter(id => id !== maTin) : [...saved, maTin]);
  btn.classList.toggle('saved', !isSaved);
  btn.setAttribute('aria-pressed', String(!isSaved));
  btn.title = isSaved ? 'Lưu tin' : 'Bỏ lưu tin';
  btn.setAttribute('aria-label', btn.title);
  const label = btn.querySelector('[data-save-label]');
  if (label) label.textContent = isSaved ? 'Lưu tin' : 'Đã lưu';
  const icon = btn.querySelector('i');
  if (!isSaved) {
    icon.classList.replace('far', 'fas');
  } else {
    icon.classList.replace('fas', 'far');
  }
}

function renderStatusBadge(trangThai) {
  const info = TRANG_THAI_DON[trangThai] || { label: trangThai, cls: '' };
  return `<span class="badge-status ${escapeHTML(info.cls)}">${escapeHTML(info.label)}</span>`;
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

const ROLE_NAVIGATION = {
  student: {
    label: 'Chức năng sinh viên',
    links: [
      ['Việc làm', 'fa-solid fa-magnifying-glass', 'viec-lam.html'],
      ['Tạo CV', 'fa-solid fa-file-circle-plus', 'cv.html'],
      ['Hồ sơ', 'fa-solid fa-user', 'ho-so.html'],
      ['Đơn ứng tuyển', 'fa-solid fa-file-signature', 'ung-tuyen.html'],
      ['Giấy xác nhận thực tập', 'fa-solid fa-certificate', 'giay-xac-nhan.html'],
      ['Tin đã lưu', 'fa-solid fa-heart', 'yeu-thich.html']
    ]
  },
  lecturer: {
    label: 'Chức năng giảng viên',
    links: [
      ['Tổng quan', 'fa-solid fa-chart-line', 'hutech-it-pro.html#lecturerOverview'],
      ['Sinh viên', 'fa-solid fa-users', 'hutech-it-pro.html#lecturerStudents'],
      ['Quản lý thực tập', 'fa-solid fa-briefcase', 'hutech-it-pro.html#lecturerInternships'],
      ['Báo cáo & đánh giá', 'fa-solid fa-file-signature', 'hutech-it-pro.html#lecturerReports'],
      ['Đánh giá thực tập', 'fa-solid fa-star', 'danh-gia-thuc-tap.html']
    ]
  },
  employer: {
    label: 'Chức năng doanh nghiệp',
    links: [
      ['Dashboard', 'fa-solid fa-chart-pie', 'doanh-nghiep.html'],
      ['Đăng tin', 'fa-solid fa-plus', 'dang-tin.html'],
      ['Quản lý ứng viên', 'fa-solid fa-user-check', 'doanh-nghiep.html#employerCandidates'],
      ['Đánh giá thực tập', 'fa-solid fa-star', 'danh-gia-thuc-tap.html'],
      ['Tin nhắn', 'fa-solid fa-comments', 'chat.html']
    ]
  },
  admin: {
    label: 'Chức năng quản trị',
    links: [
      ['Tổng quan', 'fa-solid fa-chart-line', 'admin.html#adminDashboard'],
      ['Kiểm duyệt tin', 'fa-solid fa-clipboard-check', 'admin.html#adminModeration'],
      ['Quản lý tài khoản', 'fa-solid fa-users-gear', 'admin.html#adminAccounts'],
      ['Đơn ứng tuyển', 'fa-solid fa-file-lines', 'admin.html#adminApplications'],
      ['Giấy xác nhận thực tập', 'fa-solid fa-certificate', 'admin.html#certificateAdminPanel']
    ]
  }
};

function updateRoleMenuActive() {
  document.querySelectorAll('.role-menu-link').forEach(link => {
    const target = new URL(link.href, location.href);
    const isActive = target.pathname === location.pathname
      && (target.hash ? target.hash === location.hash : !location.hash);
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function closeRoleMenu() {
  const button = document.querySelector('.role-menu-toggle');
  const menu = document.querySelector('.role-menu-panel');
  if (!button || !menu) return;
  menu.hidden = true;
  button.setAttribute('aria-expanded', 'false');
}

function initBackButton() {
  const headerInner = document.querySelector('.header-inner');
  const logo = headerInner?.querySelector('.logo, .brand-wrap');
  const pageName = location.pathname.split('/').pop().toLowerCase();
  const homePage = !pageName || pageName === 'index.html';
  if (!headerInner || !logo || headerInner.querySelector('.page-back-button')) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = `page-back-button${homePage ? ' page-back-button--home' : ''}`;
  button.setAttribute('aria-label', 'Quay lại trang trước');
  button.title = 'Quay lại trang trước';
  button.innerHTML = '<i class="fas fa-arrow-left" aria-hidden="true"></i>';
  if (!homePage) document.body.classList.add('has-page-back-button');
  button.addEventListener('click', () => {
    let sameOriginReferrer = false;
    try { sameOriginReferrer = Boolean(document.referrer) && new URL(document.referrer).origin === location.origin; } catch { sameOriginReferrer = false; }
    if (history.length > 1 && sameOriginReferrer) {
      history.back();
      return;
    }
    if (homePage) {
      location.href = 'pages/viec-lam.html';
      return;
    }

    let role = 'guest';
    try { role = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null')?.role || role; } catch { role = 'guest'; }
    const destinations = {
      student: '../index.html',
      employer: 'doanh-nghiep.html#employerCandidates',
      lecturer: 'hutech-it-pro.html#lecturerStudents',
      admin: 'admin.html'
    };
    const destination = destinations[role] || '../index.html';
    const dashboardPage = destination.split('#')[0];
    location.href = pageName === dashboardPage ? '../index.html' : destination;
  });
  if (homePage) headerInner.insertBefore(button, headerInner.firstChild);
  else logo.insertAdjacentElement('afterend', button);
}

function initRoleMenu() {
  const header = document.querySelector('.header');
  const headerInner = header?.querySelector('.header-inner');
  if (!header || !headerInner) return;

  let user;
  try { user = JSON.parse(localStorage.getItem('HUTECH IT_user')); } catch { user = null; }
  const navigation = user && ROLE_NAVIGATION[user.role];
  headerInner.querySelector('.role-menu-container')?.remove();
  headerInner.querySelectorAll('.nav-main').forEach(nav => { nav.hidden = Boolean(navigation); });
  if (!navigation) return;

  const base = location.pathname.includes('/pages/') ? '' : 'pages/';
  const container = document.createElement('div');
  container.className = 'role-menu-container';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'role-menu-toggle';
  button.setAttribute('aria-label', `${navigation.label} - mở menu chức năng`);
  button.setAttribute('aria-controls', 'roleMenuPanel');
  button.setAttribute('aria-expanded', 'false');
  button.title = navigation.label;
  button.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';

  const nav = document.createElement('nav');
  nav.className = 'role-menu-panel';
  nav.id = 'roleMenuPanel';
  nav.hidden = true;
  nav.setAttribute('aria-label', navigation.label);
  nav.innerHTML = navigation.links.map(([label, icon, href]) => `
    <a class="role-menu-link" href="${base}${href}">
      <i class="${icon}" aria-hidden="true"></i><span>${label}</span>
    </a>
  `).join('');

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    nav.hidden = isOpen;
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) closeRoleMenu();
  });

  container.append(button, nav);
  const homeBackButton = headerInner.querySelector('.page-back-button--home');
  if (homeBackButton) homeBackButton.insertAdjacentElement('afterend', container);
  else headerInner.prepend(container);
  updateRoleMenuActive();
}

window.addEventListener('hutech:auth-change', initRoleMenu);
window.addEventListener('storage', event => {
  if (event.key === 'HUTECH IT_user') initRoleMenu();
});
window.addEventListener('click', event => {
  const container = document.querySelector('.role-menu-container');
  if (container && !container.contains(event.target)) closeRoleMenu();
});
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeRoleMenu();
    document.querySelector('.role-menu-toggle')?.focus();
  }
});
window.addEventListener('hashchange', updateRoleMenuActive);
initBackButton();
initRoleMenu();
