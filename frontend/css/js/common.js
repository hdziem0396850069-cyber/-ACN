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
    <article class="job-card" data-id="${Number(job.MaTin)}" data-company-id="${Number(job.MaDoanhNghiep || 0)}">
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
      ['Hồ sơ', 'fa-solid fa-user', 'ho-so.html'],
      ['Ứng tuyển & Quản lý CV', 'fa-solid fa-file-signature', 'ung-tuyen.html'],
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
      ['Đơn ứng tuyển', 'fa-solid fa-file-lines', 'admin.html#adminApplications']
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

function isHomeRoute() {
  const pageName = location.pathname.split('/').pop().toLowerCase();
  return !location.pathname.includes('/pages/') || !pageName || pageName === 'index' || pageName === 'index.html';
}

function initBackButton() {
  if (isHomeRoute()) {
    document.querySelectorAll('.page-back-button').forEach(el => el.remove());
    document.body.classList.remove('has-page-back-button');
    return;
  }
  const headerInner = document.querySelector('.header-inner');
  const logo = headerInner?.querySelector('.logo, .brand-wrap');
  const pageName = location.pathname.split('/').pop().toLowerCase();
  if (!headerInner || !logo || document.querySelector('.page-back-button')) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'page-back-button';
  button.setAttribute('aria-label', 'Quay lại trang trước');
  button.title = 'Quay lại trang trước';
  button.innerHTML = '<i class="fas fa-arrow-left" aria-hidden="true"></i>';
  document.body.classList.add('has-page-back-button');
  button.addEventListener('click', () => {
    let sameOriginReferrer = false;
    try { sameOriginReferrer = Boolean(document.referrer) && new URL(document.referrer).origin === location.origin; } catch { sameOriginReferrer = false; }
    if (history.length > 1 && sameOriginReferrer) {
      history.back();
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
  logo.insertAdjacentElement('afterend', button);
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
  headerInner.prepend(container);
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
window.addEventListener('pageshow', initBackButton);
initBackButton();
initRoleMenu();

function initAdminZaloFloatingButton() {
  if (document.getElementById('zaloAdminFloat')) return;
  const ADMIN_ZALO_PHONE = '0396850069';
  const baseAsset = location.pathname.includes('/pages/') ? '../assets/' : 'assets/';

  if (!document.getElementById('zaloAdminFloatStyles')) {
    const style = document.createElement('style');
    style.id = 'zaloAdminFloatStyles';
    style.textContent = `
      .zalo-float-btn {
        position: fixed;
        right: 20px;
        bottom: 22px;
        z-index: 1050;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: #ffffff;
        border: 2px solid #0068ff;
        box-shadow: 0 10px 28px rgba(0, 104, 255, 0.34);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        animation: zaloPulse 2.4s ease-in-out infinite;
      }
      .zalo-float-btn:hover {
        transform: translateY(-3px) scale(1.06);
        box-shadow: 0 14px 34px rgba(0, 104, 255, 0.48);
      }
      .zalo-float-btn img {
        width: 40px;
        height: 40px;
        object-fit: cover;
        border-radius: 50%;
        display: block;
      }
      .zalo-float-tooltip {
        position: absolute;
        right: calc(100% + 12px);
        top: 50%;
        transform: translateY(-50%) translateX(6px);
        padding: 7px 12px;
        border-radius: 10px;
        background: #0f172a;
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 700;
        white-space: nowrap;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.26);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.18s ease, transform 0.18s ease;
      }
      .zalo-float-btn:hover .zalo-float-tooltip,
      .zalo-float-btn:focus-visible .zalo-float-tooltip {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
      @keyframes zaloPulse {
        0%, 100% { box-shadow: 0 10px 26px rgba(0, 104, 255, 0.32), 0 0 0 0 rgba(0, 104, 255, 0.35); }
        50% { box-shadow: 0 10px 26px rgba(0, 104, 255, 0.32), 0 0 0 10px rgba(0, 104, 255, 0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .zalo-float-btn { animation: none; }
      }
      @media (max-width: 640px) {
        .zalo-float-btn { right: 14px; bottom: 16px; width: 50px; height: 50px; }
        .zalo-float-btn img { width: 34px; height: 34px; }
        .zalo-float-tooltip { display: none; }
      }
    `;
    document.head.append(style);
  }

  const link = document.createElement('a');
  link.id = 'zaloAdminFloat';
  link.className = 'zalo-float-btn';
  link.href = `https://zalo.me/${ADMIN_ZALO_PHONE}`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'Chat với Chăm sóc khách hàng qua Zalo');
  link.title = 'Chat với Chăm sóc khách hàng qua Zalo';
  link.innerHTML = `<img src="${baseAsset}zalo-icon.png" alt="Zalo"><span class="zalo-float-tooltip">Chat Chăm sóc khách hàng qua Zalo</span>`;
  document.body.append(link);
}

function preventSearchAutofill() {
  const inputs = document.querySelectorAll('input[type="search"]');
  if (!inputs.length) return;
  inputs.forEach(input => {
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    if (!input.getAttribute('name')) {
      input.setAttribute('name', `q_${input.id || Math.random().toString(36).slice(2, 8)}`);
    }
    input.addEventListener('keydown', () => { input.dataset.userTyped = '1'; }, { once: true });
    input.addEventListener('paste', () => { input.dataset.userTyped = '1'; }, { once: true });
  });
  const clearAutofilled = () => {
    inputs.forEach(input => {
      if (input.dataset.userTyped === '1') return;
      if (input.value) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  };
  clearAutofilled();
  setTimeout(clearAutofilled, 150);
  setTimeout(clearAutofilled, 500);
}

function initCompanyHoverPreview() {
  if (typeof DOANH_NGHIEP === 'undefined' || !Array.isArray(DOANH_NGHIEP)) return;
  if (document.getElementById('globalCompanyHoverCard')) return;

  if (!document.getElementById('companyHoverPreviewStyles')) {
    const style = document.createElement('style');
    style.id = 'companyHoverPreviewStyles';
    style.textContent = `
      .company-float-popover {
        position: fixed;
        z-index: 1250;
        width: min(350px, calc(100vw - 24px));
        background: #ffffff;
        border: 1px solid #d1fae5;
        border-radius: 16px;
        padding: 15px 16px;
        box-shadow: 0 20px 44px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(16, 185, 129, 0.08);
        opacity: 0;
        visibility: hidden;
        transform: translateY(6px);
        transition: opacity 0.16s ease, transform 0.16s ease, visibility 0.16s ease;
        pointer-events: none;
      }
      .company-float-popover.is-open {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
        pointer-events: auto;
      }
      .cfp-head { display: flex; align-items: center; gap: 11px; margin-bottom: 10px; }
      .cfp-head img {
        width: 44px; height: 44px; object-fit: contain; border-radius: 10px;
        border: 1px solid #e2e8f0; background: #fff; padding: 4px; flex-shrink: 0;
      }
      .cfp-head strong { display: block; font-size: 14.5px; color: #0f172a; line-height: 1.25; }
      .cfp-tag {
        display: inline-block; margin-top: 3px; padding: 2px 8px; border-radius: 999px;
        background: #ecfdf5; color: #047857; font-size: 11px; font-weight: 700;
      }
      .cfp-desc {
        margin: 0 0 10px; font-size: 12.8px; color: #334155; line-height: 1.5;
      }
      .cfp-meta {
        display: grid; gap: 5px; font-size: 12px; color: #475569;
        padding-top: 8px; border-top: 1px solid #f1f5f9;
      }
      .cfp-meta span { display: flex; align-items: flex-start; gap: 7px; line-height: 1.35; }
      .cfp-meta i { color: #059669; margin-top: 2px; width: 13px; text-align: center; flex-shrink: 0; }
      .cfp-links {
        display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; padding-top: 8px;
        border-top: 1px solid #f1f5f9;
      }
      .cfp-links a {
        display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px;
        border-radius: 8px; font-size: 12px; font-weight: 700; text-decoration: none;
        background: #f0fdf4; color: #047857; border: 1px solid #bbf7d0;
      }
      .cfp-links a:hover { background: #059669; color: #fff; border-color: #059669; }
    `;
    document.head.append(style);
  }

  const popover = document.createElement('div');
  popover.id = 'globalCompanyHoverCard';
  popover.className = 'company-float-popover';
  popover.setAttribute('role', 'tooltip');
  document.body.append(popover);

  let hideTimer = null;
  let activeCard = null;
  const inPages = location.pathname.includes('/pages/');

  const findCompanyForCard = card => {
    const cid = Number(card.dataset.companyId || 0);
    if (cid > 0) {
      const byId = DOANH_NGHIEP.find(c => c.MaDoanhNghiep === cid);
      if (byId) return byId;
    }
    const jobId = Number(card.dataset.id || 0);
    if (jobId > 0 && typeof TIN_TUYEN_DUNG !== 'undefined') {
      const job = TIN_TUYEN_DUNG.find(j => j.MaTin === jobId);
      if (job) {
        const byJob = DOANH_NGHIEP.find(c => c.MaDoanhNghiep === job.MaDoanhNghiep);
        if (byJob) return byJob;
      }
    }
    const nameEl = card.querySelector('.job-company, h3');
    const nameText = (nameEl?.textContent || '').trim().toLowerCase();
    if (nameText) {
      return DOANH_NGHIEP.find(c => String(c.TenDoanhNghiep || '').toLowerCase() === nameText) || null;
    }
    return null;
  };

  const positionPopover = card => {
    const rect = card.getBoundingClientRect();
    const popW = Math.min(350, window.innerWidth - 24);
    const popH = popover.offsetHeight || 220;
    let left = rect.left + (rect.width - popW) / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - popW - 12));
    let top = rect.top - popH - 10;
    if (top < 12) top = rect.bottom + 10;
    if (top + popH > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - popH - 12);
    }
    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  };

  const showForCard = card => {
    const company = findCompanyForCard(card);
    if (!company) return;
    clearTimeout(hideTimer);
    activeCard = card;
    const tinh = typeof TINH_THANH !== 'undefined'
      ? TINH_THANH.find(t => t.MaTinhThanh === company.MaTinhThanh)
      : null;
    const soTin = typeof TIN_TUYEN_DUNG !== 'undefined'
      ? TIN_TUYEN_DUNG.filter(t => t.MaDoanhNghiep === company.MaDoanhNghiep).length
      : 0;
    const logo = company.LinkLogo
      ? (inPages && company.LinkLogo.startsWith('assets/') ? `../${company.LinkLogo}` : company.LinkLogo)
      : '';
    const detailHref = `${inPages ? '' : 'pages/'}viec-lam.html?company=${company.MaDoanhNghiep}`;
    popover.innerHTML = `
      <div class="cfp-head">
        ${logo ? `<img src="${escapeHTML(logo)}" alt="${escapeHTML(company.TenDoanhNghiep)}">` : ''}
        <div>
          <strong>${escapeHTML(company.TenDoanhNghiep)}</strong>
          <span class="cfp-tag">${escapeHTML(company.LinhVucChinh || 'Công nghệ thông tin')}</span>
        </div>
      </div>
      <p class="cfp-desc">${escapeHTML(company.MoTa || 'Doanh nghiệp công nghệ đối tác thực tập của sinh viên HUTECH.')}</p>
      <div class="cfp-meta">
        <span><i class="fas fa-location-dot"></i> ${escapeHTML(company.DiaChi || tinh?.TenTinhThanh || 'TP. Hồ Chí Minh')}</span>
        <span><i class="fas fa-users"></i> Quy mô: ${escapeHTML(company.QuyMo || 'Đang cập nhật')} nhân sự · <strong>${soTin} tin đang tuyển</strong></span>
      </div>
      <div class="cfp-links">
        <a href="${escapeHTML(detailHref)}"><i class="fas fa-briefcase"></i> Xem tin công ty</a>
        ${company.LinkWebsite ? `<a href="${escapeHTML(company.LinkWebsite)}" target="_blank" rel="noopener noreferrer"><i class="fas fa-globe"></i> Website</a>` : ''}
        ${company.LinkFanpage ? `<a href="${escapeHTML(company.LinkFanpage)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-facebook"></i> Fanpage</a>` : ''}
      </div>
    `;
    popover.classList.add('is-open');
    positionPopover(card);
  };

  const scheduleHide = () => {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      popover.classList.remove('is-open');
      activeCard = null;
    }, 160);
  };

  document.addEventListener('mouseover', event => {
    const card = event.target.closest('.job-card');
    if (card && card !== activeCard) {
      showForCard(card);
    }
  });
  document.addEventListener('mouseout', event => {
    if (!activeCard) return;
    const related = event.relatedTarget;
    if (related && (activeCard.contains(related) || popover.contains(related))) return;
    if (event.target.closest('.job-card') === activeCard) {
      scheduleHide();
    }
  });
  popover.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  popover.addEventListener('mouseleave', scheduleHide);
  window.addEventListener('scroll', () => {
    if (activeCard && popover.classList.contains('is-open')) positionPopover(activeCard);
  }, { passive: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initAdminZaloFloatingButton();
    preventSearchAutofill();
    initCompanyHoverPreview();
  });
} else {
  initAdminZaloFloatingButton();
  preventSearchAutofill();
  initCompanyHoverPreview();
}

// ===== ENFORCED AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC) =====
(async function enforcePageAccessControl() {
  const path = window.location.pathname || '';
  if (!path.includes('/pages/')) return;
  const pageName = path.split('/').pop().toLowerCase();

  const PAGE_ROLES = {
    'ho-so.html': ['student'],
    'ung-tuyen.html': ['student'],
    'yeu-thich.html': ['student'],
    'giay-xac-nhan.html': ['student'],
    'doanh-nghiep.html': ['employer'],
    'dang-tin.html': ['employer'],
    'hutech-it-pro.html': ['lecturer'],
    'danh-gia-thuc-tap.html': ['employer', 'lecturer'],
    'admin.html': ['admin'],
    'thong-bao.html': ['student', 'employer', 'lecturer', 'admin'],
    'chat.html': ['student', 'employer', 'lecturer', 'admin']
  };

  const allowedRoles = PAGE_ROLES[pageName];
  const renderGuestHeader = () => {
    const headerRight = document.querySelector('.header-right');
    if (!headerRight) return;
    const nextTarget = encodeURIComponent(pageName + (window.location.search || ''));
    headerRight.innerHTML = `
      <div class="auth-logged-out" style="display:flex;align-items:center;gap:10px;">
        <a href="../index.html?portal=student&next=${nextTarget}" class="btn btn-auth btn-outline">Đăng nhập</a>
        <a href="../index.html?portal=student&next=${nextTarget}" class="btn btn-auth btn-primary">Đăng ký</a>
      </div>
    `;
  };

  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
    const data = res.ok ? await res.json().catch(() => ({})) : {};
    const user = data?.user || null;

    if (!user) {
      localStorage.removeItem('HUTECH IT_user');
      sessionStorage.removeItem('HUTECH IT_user');
      if (allowedRoles) {
        const requiredRole = allowedRoles[0] || 'student';
        const nextTarget = encodeURIComponent(pageName + (window.location.search || ''));
        window.location.replace(`../index.html?portal=${requiredRole}&next=${nextTarget}`);
        return;
      }
      renderGuestHeader();
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      const roleNames = {
        student: 'Sinh viên',
        employer: 'Doanh nghiệp',
        lecturer: 'Giảng viên',
        admin: 'Quản trị viên'
      };
      alert(`Tài khoản ${roleNames[user.role] || user.role} không có quyền truy cập trang này.`);
      window.location.replace('../index.html');
      return;
    }

    document.querySelectorAll('.header-right .user-name').forEach((el) => {
      if (user.name) el.textContent = user.name;
    });
  } catch {
    let localUser = null;
    try { localUser = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch {}
    if (!localUser) {
      if (allowedRoles) {
        window.location.replace(`../index.html?portal=${allowedRoles[0] || 'student'}`);
        return;
      }
      renderGuestHeader();
    } else if (allowedRoles && !allowedRoles.includes(localUser.role)) {
      window.location.replace('../index.html');
    }
  }
})();
