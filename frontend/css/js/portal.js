(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const read = (key, fallback) => readPortalValue(key, fallback);
  const write = (key, value) => writePortalValue(key, value);

  async function apiRequest(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const response = await fetch(url, { credentials: 'same-origin', ...options, headers });
    const result = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.error || result.message || 'Yêu cầu không thành công.');
      error.status = response.status;
      throw error;
    }
    return result;
  }

  function getApplicationCvUrl(item) {
    if (item?.cvDownloadUrl) return item.cvDownloadUrl;
    return /^data:application\/(?:pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,/i.test(item?.CVFileData || '')
      ? item.CVFileData
      : '';
  }

  function getActiveCvsKey(userObj = null) {
    try {
      const user = userObj || JSON.parse(localStorage.getItem('HUTECH IT_user') || sessionStorage.getItem('HUTECH IT_user') || 'null');
      const identity = String(user?.email || user?.id || '').trim().toLowerCase();
      if (identity) return `${PORTAL_KEYS.cvs}.${encodeURIComponent(identity)}`;
    } catch { /* ignore */ }
    return '';
  }

  function saveUploadedCvToLibrary(cvFileName, cvFileType, cvFileData) {
    if (!cvFileName) return;
    const key = getActiveCvsKey();
    if (!key) return;
    const list = read(key, []);
    const cleanName = String(cvFileName).replace(/\.[^.]+$/, '').trim() || cvFileName;
    const ext = (cvFileType || String(cvFileName).split('.').pop() || 'PDF').toUpperCase();
    const today = new Date().toLocaleDateString('vi-VN');
    const existingIdx = list.findIndex(item => String(item.name || '').trim().toLowerCase() === cleanName.toLowerCase());
    if (existingIdx >= 0) {
      list[existingIdx] = {
        ...list[existingIdx],
        type: ext,
        date: today,
        ...(cvFileData ? { data: cvFileData } : {})
      };
    } else {
      list.unshift({
        id: Date.now(),
        name: cleanName,
        type: ext,
        date: today,
        default: list.length === 0,
        data: cvFileData || ''
      });
    }
    try {
      write(key, list);
    } catch {
      // If base64 exceeds localStorage quota, store metadata without raw data
      const trimmed = list.map((item, idx) => (idx === 0 ? { ...item, data: '' } : item));
      try { write(key, trimmed); } catch { /* ignore */ }
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function jobs() {
    const custom = read(PORTAL_KEYS.jobs, []);
    return [...TIN_TUYEN_DUNG, ...custom.filter(job => !TIN_TUYEN_DUNG.some(seed => seed.MaTin === job.MaTin))];
  }

  function toast(message, type = 'success') {
    $('.portal-toast')?.remove();
    const item = document.createElement('div');
    item.className = `portal-toast ${type}`;
    item.setAttribute('role', 'status');
    item.textContent = message;
    document.body.append(item);
    setTimeout(() => item.remove(), 2800);
  }

  function openForm(title, fields, onSubmit) {
    $('.portal-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'portal-modal';
    const isApplicationForm = fields.some(field => field.name === 'cvFile');
    const fieldMarkup = fields.map(field => {
      const value = escapeHtml(field.value || '');
      const required = field.required === false ? '' : 'required';
      let control;
      const placeholder = field.placeholder ? `placeholder="${escapeHtml(field.placeholder)}"` : '';
      if (field.type === 'textarea') {
        control = `<textarea class="form-control" name="${escapeHtml(field.name)}" rows="4" ${placeholder} autocomplete="off" ${required}>${value}</textarea>`;
      } else if (field.type === 'file') {
        control = `<input class="form-control" name="${escapeHtml(field.name)}" type="file" accept="${escapeHtml(field.accept || '.pdf,.doc,.docx')}" ${required}>`;
      } else if (field.type === 'select') {
        control = `<select class="form-control" name="${escapeHtml(field.name)}" ${required}>${field.options.map(option => `<option value="${escapeHtml(option.value)}" ${String(option.value) === String(field.value) ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}</select>`;
      } else {
        control = `<input class="form-control" name="${escapeHtml(field.name)}" type="${field.type || 'text'}" value="${value}" ${placeholder} autocomplete="off" ${required}>`;
      }
      return `<label class="portal-field"><span>${escapeHtml(field.label)}</span>${control}${field.hint ? `<small class="portal-field-hint">${escapeHtml(field.hint)}</small>` : ''}</label>`;
    }).join('');
    const headingMarkup = isApplicationForm
      ? `<header class="portal-dialog-heading">
          <span class="portal-dialog-icon" aria-hidden="true"><i class="fas fa-paper-plane"></i></span>
          <div><span class="portal-dialog-kicker">HUTECH IT INTERN</span>
            <h2 id="portal-dialog-title">${escapeHtml(title)}</h2>
          </div>
        </header>`
      : `<h2 id="portal-dialog-title">${escapeHtml(title)}</h2>`;
    overlay.innerHTML = `
      <form class="portal-dialog${isApplicationForm ? ' portal-dialog--application' : ''}" role="dialog" aria-modal="true" aria-labelledby="portal-dialog-title" autocomplete="off" tabindex="-1">
        <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
        ${headingMarkup}
        <div class="portal-fields">${fieldMarkup}</div>
        <div class="portal-dialog-actions">
          <button class="btn btn-outline" type="button" data-cancel>Hủy</button>
          <button class="btn btn-primary" type="submit">${isApplicationForm ? '<i class="fas fa-paper-plane" aria-hidden="true"></i> Gửi ứng tuyển' : 'Lưu'}</button>
        </div>
      </form>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-cancel]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    $('.portal-dialog', overlay).addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (form.dataset.submitting === 'true') return;
      const submitButton = $('button[type="submit"]', form);
      const idleLabel = submitButton.innerHTML;
      form.dataset.submitting = 'true';
      form.setAttribute('aria-busy', 'true');
      submitButton.disabled = true;
      submitButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Đang gửi...';
      try {
        const values = Object.fromEntries(new FormData(form).entries());
        const fileInput = form.querySelector('input[type="file"]');
        if (fileInput?.files?.[0]) {
          const file = fileInput.files[0];
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Không thể đọc tệp CV.'));
            reader.readAsDataURL(file);
          });
          values.cvFileName = file.name;
          values.cvFileType = file.name.split('.').pop().toUpperCase();
          values.cvFileData = dataUrl;
        }
        await onSubmit(values);
        close();
      } catch (error) {
        toast(error?.message || 'Không thể gửi đơn ứng tuyển. Vui lòng thử lại.', 'error');
        delete form.dataset.submitting;
        form.removeAttribute('aria-busy');
        submitButton.disabled = false;
        submitButton.innerHTML = idleLabel;
      }
    });
    ($('input:not([type="file"]), textarea, select', overlay) || $('.portal-dialog', overlay))?.focus();
  }

  function addNotification(title, message, type = 'DON_MOI') {
    const items = read(PORTAL_KEYS.notifications, THONG_BAO);
    items.unshift({
      MaThongBao: Date.now(), Loai: type, TieuDe: title, NoiDung: message,
      DaDoc: false, NgayTao: new Date().toLocaleString('vi-VN')
    });
    // Notifications are a local convenience. A full localStorage must not turn a
    // successful server-side application submission into a reported failure.
    try { write(PORTAL_KEYS.notifications, items); } catch { /* Ignore local notification quota errors. */ }
  }

  function showInfo(title, details, variant = '') {
    $('.portal-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'portal-modal';
    const isApplicationDetail = variant === 'application-detail';
    const isStudentProfile = variant === 'student-profile';
    const detailsMarkup = details.map(detail => {
      if (isStudentProfile) {
        if (detail.type === 'applications') {
          const applicationCards = detail.applications.map(application => {
            const fields = [
              ['CV', application.CV],
              ['Kỹ năng', Array.isArray(application.KyNang) ? application.KyNang.join(', ') : ''],
              ['Kinh nghiệm', application.KinhNghiem],
              ['Chứng chỉ', Array.isArray(application.ChungChi) ? application.ChungChi.join(', ') : ''],
              ['Lời nhắn', application.LoiNhan],
              ['Điểm AI', application.Diem == null ? '' : `${application.Diem}/100`]
            ].filter(([, value]) => value);
            return `<article class="student-application-card">
              <div class="student-application-header">
                <div><h4>${escapeHtml(application.TieuDe || 'Đơn ứng tuyển')}</h4>
                  <p>${escapeHtml(application.TenDoanhNghiep || 'Chưa cập nhật')} · ${application.NgayNop ? formatDate(application.NgayNop) : 'Chưa rõ ngày nộp'}</p>
                </div>
                <span class="student-profile-status">${escapeHtml(TRANG_THAI_DON[application.TrangThai]?.label || application.TrangThai || 'Chưa cập nhật')}</span>
              </div>
              ${fields.length ? `<dl>${fields.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>` : ''}
            </article>`;
          }).join('');
          return `<section class="student-profile-applications">
            <h3>Đơn ứng tuyển (${detail.applications.length})</h3>
            ${applicationCards || '<p class="student-profile-empty">Chưa có đơn ứng tuyển liên kết với email sinh viên này.</p>'}
          </section>`;
        }

        const wide = detail.wide ? ' student-profile-item--wide' : '';
        let value = escapeHtml(detail.value);
        if (detail.type === 'progress') {
          const progress = Math.max(0, Math.min(100, Number(detail.progress) || 0));
          value = `<div class="student-profile-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
            <div><span style="width:${progress}%"></span></div><strong>${progress}%</strong>
          </div>`;
        } else if (detail.type === 'status') {
          value = `<span class="student-profile-status ${escapeHtml(detail.statusClass || '')}">${escapeHtml(detail.value)}</span>`;
        }
        return `<article class="student-profile-item${wide}">
          <span class="student-profile-label">${escapeHtml(detail.label)}</span>
          <div class="student-profile-value">${value}</div>
        </article>`;
      }

      if (!isApplicationDetail) {
        return `<p><strong>${escapeHtml(detail.label)}:</strong> ${detail.downloadUrl
          ? `<a href="${escapeHtml(detail.downloadUrl)}" download="${escapeHtml(detail.downloadName || detail.value)}" class="link-more">${escapeHtml(detail.value)} · Tải xuống</a>`
          : escapeHtml(detail.value)}</p>`;
      }

      const wide = ['CV', 'Lời nhắn', 'Kỹ năng', 'Kỹ năng phù hợp', 'Kỹ năng còn thiếu', 'Kinh nghiệm', 'Chứng chỉ', 'Đánh giá của AI']
        .includes(detail.label) ? ' application-detail-item--wide' : '';
      const value = detail.status
        ? renderStatusBadge(detail.status)
        : detail.downloadUrl
          ? `<a href="${escapeHtml(detail.downloadUrl)}" download="${escapeHtml(detail.downloadName || detail.value)}" class="application-detail-download">
              <i class="fas fa-file-arrow-down" aria-hidden="true"></i>
              <span><strong>${escapeHtml(detail.value)}</strong><small>Nhấn để tải CV</small></span>
              <i class="fas fa-download" aria-hidden="true"></i>
            </a>`
          : escapeHtml(detail.value);
      return `<article class="application-detail-item${wide}">
        <span class="application-detail-label">${escapeHtml(detail.label)}</span>
        <div class="application-detail-value">${value}</div>
      </article>`;
    }).join('');
    const heading = isApplicationDetail
      ? `<header class="application-detail-header">
          <span class="application-detail-icon" aria-hidden="true"><i class="fas fa-file-circle-check"></i></span>
          <div><span class="application-detail-kicker">HUTECH IT INTERN</span>
            <h2 id="portal-info-title">${escapeHtml(title)}</h2>
          </div>
        </header>`
      : isStudentProfile
        ? `<header class="student-profile-header">
            <span class="student-profile-icon" aria-hidden="true"><i class="fas fa-user-graduate"></i></span>
            <div><span class="student-profile-kicker">HỒ SƠ SINH VIÊN</span>
              <h2 id="portal-info-title">${escapeHtml(title)}</h2>
              <p>Thông tin học tập và thực tập</p>
            </div>
          </header>`
      : `<h2 id="portal-info-title">${escapeHtml(title)}</h2>`;
    overlay.innerHTML = `<section class="portal-dialog${isApplicationDetail ? ' application-detail-dialog' : ''}${isStudentProfile ? ' student-profile-dialog' : ''}" role="dialog" aria-modal="true" aria-labelledby="portal-info-title">
      <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
      ${heading}
      <div class="portal-fields${isApplicationDetail ? ' application-detail-fields' : ''}${isStudentProfile ? ' student-profile-fields' : ''}">${detailsMarkup}</div>
      <div class="portal-dialog-actions"><button class="btn btn-primary" type="button" data-close>${isApplicationDetail || isStudentProfile ? '<i class="fas fa-check" aria-hidden="true"></i> ' : ''}Đóng</button></div>
    </section>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-close]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  }

  function confirmApplicationWithdrawal(applicationId, applicationList = null, onUpdated = null) {
    const sourceList = Array.isArray(applicationList) ? applicationList : read(PORTAL_KEYS.applications, []);
    const application = sourceList.find(item => String(item.MaDon) === String(applicationId));
    if (!application || application.TrangThai !== 'DA_NOP') {
      toast('Không tìm thấy đơn đang chờ xử lý để rút.', 'error');
      if (onUpdated) onUpdated();
      else renderApplications($('.tabs [data-status].active')?.dataset.status || 'ALL');
      return;
    }

    $('.application-withdraw-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'portal-modal application-withdraw-modal';
    overlay.innerHTML = `<section class="portal-dialog application-withdraw-dialog" role="alertdialog" aria-modal="true" aria-labelledby="withdraw-dialog-title" aria-describedby="withdraw-dialog-description" tabindex="-1">
      <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
      <span class="application-withdraw-icon" aria-hidden="true"><i class="fas fa-triangle-exclamation"></i></span>
      <h2 id="withdraw-dialog-title">Xác nhận rút đơn</h2>
      <p id="withdraw-dialog-description">Bạn có chắc muốn rút hồ sơ ứng tuyển này không?</p>
      <div class="application-withdraw-summary">
        <strong>${escapeHtml(application.TieuDe)}</strong>
        <span>${escapeHtml(application.TenDoanhNghiep)}</span>
      </div>
      <div class="portal-dialog-actions">
        <button class="btn btn-outline" type="button" data-cancel>Giữ đơn</button>
        <button class="btn btn-danger" type="button" data-confirm-withdraw><i class="fas fa-xmark" aria-hidden="true"></i> Rút đơn</button>
      </div>
    </section>`;
    document.body.append(overlay);

    const close = () => overlay.remove();
    const cancelButton = $('[data-cancel]', overlay);
    const confirmButton = $('[data-confirm-withdraw]', overlay);
    $('.portal-close', overlay).addEventListener('click', close);
    cancelButton.addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    overlay.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
    confirmButton.addEventListener('click', async () => {
      confirmButton.disabled = true;
      confirmButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Đang cập nhật...';
      try {
        await apiRequest(`/api/student/applications/${encodeURIComponent(applicationId)}/withdraw`, { method: 'POST' });
        const activeStatus = $('.tabs [data-status].active')?.dataset.status || 'ALL';
        const nextStatus = activeStatus === 'DA_NOP' ? 'DA_RUT' : activeStatus;
        $$('.tabs [data-status]').forEach(tab => tab.classList.toggle('active', tab.dataset.status === nextStatus));
        close();
        if (onUpdated) await onUpdated(nextStatus);
        else renderApplications(nextStatus);
        toast('Đã rút đơn ứng tuyển.');
      } catch (error) {
        confirmButton.disabled = false;
        confirmButton.innerHTML = '<i class="fas fa-xmark" aria-hidden="true"></i> Rút đơn';
        toast(error?.message || 'Không thể lưu thay đổi. Vui lòng thử lại.', 'error');
      }
    });
    cancelButton.focus();
  }

  function resolveStudentEmail(record) {
    if (record?.studentEmail && String(record.studentEmail).trim()) {
      return String(record.studentEmail).trim().toLowerCase();
    }
    const knownEmails = {
      '2180601024': 'hongdiemng12@gmail.com',
      '2180602158': 'nguyenbaongoc.2180602158@gmail.com',
      '2180603312': 'lehoangnam.2180603312@gmail.com',
      '2180604489': 'phamgiahan.2180604489@gmail.com',
      '2180605120': 'voquochuy.2180605120@gmail.com'
    };
    const code = String(record?.studentCode || '').trim();
    if (knownEmails[code]) return knownEmails[code];
    const users = read(PORTAL_KEYS.users, []);
    const matchedUser = Array.isArray(users) && users.find(u => u.role === 'student' && (
      (code && String(u.studentNumber || u.student_number || '').trim() === code) ||
      (record?.studentName && String(u.name || '').trim().toLowerCase() === String(record.studentName).trim().toLowerCase())
    ));
    if (matchedUser?.email) return String(matchedUser.email).trim().toLowerCase();
    const slug = String(record?.studentName || 'sinhvien')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
      .toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24) || 'sinhvien';
    const suffix = code && /^\d+$/.test(code) ? `.${code}` : '';
    return `${slug}${suffix}@gmail.com`;
  }

  async function sendStudentGmailNotification(payload) {
    const recipient = String(payload?.to || '').trim().toLowerCase();
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) return null;
    try {
      const response = await fetch('/api/employer/notify-student-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, to: recipient })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast(result.error || `Không thể gửi Gmail đến ${recipient}.`, 'error');
        return null;
      }
      if (result.delivery === 'email') {
        toast(`Đã gửi Gmail thực đến ${recipient}.`);
      } else {
        toast(`Đã lưu. Để gửi Gmail thực đến ${recipient}, hãy điền SMTP_USER & SMTP_PASS trong file .env.`, 'info');
      }
      return result;
    } catch {
      toast('Không kết nối được máy chủ gửi Gmail.', 'error');
      return null;
    }
  }

  function extractTextFromCvDataUrl(dataUrl) {
    if (!dataUrl || typeof dataUrl !== 'string') return '';
    try {
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx < 0) return '';
      const b64 = dataUrl.slice(commaIdx + 1);
      const binary = atob(b64);
      // Extract readable ASCII/UTF-8 text segments from PDF/DOCX/TXT binary
      const chunks = binary.match(/[A-Za-z0-9À-ỹ+#._@/:,\-\s]{4,}/g) || [];
      return chunks.join(' ').replace(/\s+/g, ' ').slice(0, 20000);
    } catch {
      return '';
    }
  }

  function parseCvTextMetadata(cvText) {
    const text = String(cvText || '');
    if (!text.trim()) return { skills: [], gpa: 0, experience: '', certificates: [] };
    const knownSkills = [
      'JavaScript', 'TypeScript', 'ReactJS', 'React', 'Vue', 'Angular', 'Next.js',
      'HTML/CSS', 'HTML', 'CSS', 'Tailwind', 'Bootstrap',
      'Node.js', 'Express', 'Java', 'Spring Boot', 'Python', 'Django', 'FastAPI',
      'C#', '.NET', 'ASP.NET', 'PHP', 'Laravel', 'Go', 'C++',
      'SQL', 'MySQL', 'PostgreSQL', 'SQL Server', 'MongoDB', 'Redis',
      'Power BI', 'Tableau', 'Excel', 'Pandas', 'NumPy', 'Machine Learning', 'AI',
      'Flutter', 'React Native', 'Swift', 'Kotlin', 'Android', 'iOS',
      'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux', 'CI/CD',
      'Git', 'Figma', 'UI/UX', 'QA', 'Tester', 'Selenium', 'Cypress', 'Playwright', 'Postman'
    ];
    const lower = text.toLowerCase();
    const skills = knownSkills.filter(sk => {
      const escaped = sk.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, 'i').test(lower);
    });
    const gpaMatch = text.match(/gpa\s*[:\-]?\s*([0-4](?:[.,]\d{1,2})?)/i);
    const gpa = gpaMatch ? Math.min(4, Math.max(0, Number(gpaMatch[1].replace(',', '.')))) : 0;
    const hasExp = /(kinh nghiệm|experience|dự án|project|thực tập|intern|developer|engineer|analyst)/i.test(text);
    const certMatches = text.match(/(toeic\s*\d*|ielts\s*[\d.]*|aws\s*\w*|google\s*\w*|azure\s*\w*|mos|jlpt\s*n?\d|hsk\s*\d|cisco|ccna|oracle|coursera|udemy|chứng chỉ)/gi) || [];
    const certificates = [...new Set(certMatches.map(c => c.trim()))];
    return {
      skills,
      gpa,
      experience: hasExp ? 'Có đề cập kinh nghiệm / dự án trong CV' : '',
      certificates
    };
  }

  function aiReviewApplication(application, job) {
    const normalizeSkill = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9+#.]/g, '');
    const skillAliases = {
      reactjs: ['react', 'reactjs', 'frontend'],
      javascript: ['js', 'javascript', 'es6', 'typescript'],
      nodejs: ['node', 'nodejs', 'express'],
      springboot: ['spring', 'springboot', 'java'],
      manualtesting: ['qa', 'tester', 'testing', 'manualtesting'],
      selenium: ['automation', 'selenium', 'cypress', 'playwright'],
      python: ['python', 'django', 'fastapi', 'ml'],
      sql: ['sql', 'mysql', 'postgresql', 'mssql', 'database'],
      'c#': ['c#', 'csharp', 'dotnet', '.net', 'aspnet'],
      git: ['git', 'github', 'gitlab']
    };
    const cvExtractedText = extractTextFromCvDataUrl(application.CVFileData);
    const cvMeta = parseCvTextMetadata(cvExtractedText);
    const required = (job?.KyNang || []).map(skill => String(skill));
    const candidateSkills = [
      ...(Array.isArray(application.KyNang) ? application.KyNang : []),
      ...cvMeta.skills
    ].map(skill => String(skill));
    const extraText = `${cvExtractedText} ${application.KinhNghiem || ''} ${application.LoiNhan || ''}`.toLowerCase();
    const normCand = candidateSkills.map(normalizeSkill);

    const hasSkill = reqSkill => {
      const key = normalizeSkill(reqSkill);
      if (!key) return false;
      if (normCand.some(c => c && (c === key || c.includes(key) || key.includes(c)))) return true;
      const aliases = skillAliases[key] || [];
      if (aliases.some(a => a && (normCand.some(c => c && c.includes(a)) || extraText.includes(a)))) return true;
      return extraText.includes(reqSkill.toLowerCase());
    };

    const matched = required.filter(hasSkill);
    const missing = required.filter(skill => !hasSkill(skill));
    const matchRatio = required.length ? matched.length / required.length : 0;
    const gpa = Number(application.GPA || cvMeta.gpa || 0);
    const gpaScore = gpa >= 3.2 ? 15 : gpa >= 2.8 ? 12 : gpa >= 2.5 ? 10 : gpa > 0 ? 5 : 0;
    const expText = String(application.KinhNghiem || cvMeta.experience || '').trim();
    const experience = expText && !/không có/i.test(expText) ? 15 : 0;
    const certs = (Array.isArray(application.ChungChi) && application.ChungChi.length) ? application.ChungChi : cvMeta.certificates;
    const certificateScore = certs.length ? 10 : 0;
    const skillScore = Math.round(matchRatio * 60);
    const score = Math.max(0, Math.min(100, skillScore + gpaScore + experience + certificateScore));
    const level = score >= 80 ? 'Rất phù hợp' : score >= 60 ? 'Cần xem xét' : 'Chưa phù hợp';
    const recommendation = score >= 80 ? 'PHONG_VAN' : score >= 60 ? 'DA_XEM' : 'KHONG_DAT';

    const interviewQuestions = [];
    if (matched.length) {
      interviewQuestions.push(`Hãy trình bày 1 dự án thực tế bạn đã áp dụng ${matched.slice(0, 2).join(' & ')}.`);
    }
    if (missing.length) {
      interviewQuestions.push(`Bạn có kế hoạch tiếp cận ${missing.slice(0, 2).join(', ')} như thế nào trong 2 tuần đầu thực tập?`);
    }
    interviewQuestions.push('Khi gặp bug khó hoặc trễ deadline trong nhóm, bạn xử lý và báo cáo ra sao?');

    return {
      score, level, matched, missing, recommendation, interviewQuestions,
      breakdown: { skills: skillScore, gpa: gpaScore, experience, certificates: certificateScore },
      summary: score >= 80
        ? 'Ứng viên có mức độ tương thích cao với bộ kỹ năng yêu cầu và nền tảng học tập vững.'
        : score >= 60
          ? 'Ứng viên đáp ứng một phần yêu cầu; nên phỏng vấn nhanh để kiểm tra khả năng học hỏi.'
          : 'Ứng viên còn thiếu nhiều kỹ năng cốt lõi của vị trí, cân nhắc vị trí phù hợp hơn.'
    };
  }

  function showAICandidateReview(job, applications, allEmployerApps = []) {
    $('.portal-modal')?.remove();
    const directApps = Array.isArray(applications) ? applications : [];
    const ranked = directApps
      .map(application => ({ application, ai: aiReviewApplication(application, job) }))
      .sort((a, b) => b.ai.score - a.ai.score);

    const highCount = ranked.filter(r => r.ai.score >= 80).length;
    const medCount = ranked.filter(r => r.ai.score >= 60 && r.ai.score < 80).length;
    const avgScore = ranked.length ? Math.round(ranked.reduce((s, r) => s + r.ai.score, 0) / ranked.length) : 0;

    const renderCandidateCards = (filterTier = 'ALL') => {
      const visible = ranked.filter(({ ai }) => {
        if (filterTier === 'HIGH') return ai.score >= 80;
        if (filterTier === 'MEDIUM') return ai.score >= 60 && ai.score < 80;
        if (filterTier === 'LOW') return ai.score < 60;
        return true;
      });
      if (!ranked.length) {
        return '<div class="ai-empty-state"><i class="fas fa-user-group" aria-hidden="true"></i><strong>Chưa có ứng viên nào ứng tuyển vị trí này</strong><span>Khi có sinh viên nộp đơn, AI sẽ tự động phân tích và xếp hạng hồ sơ tại đây. Bạn cũng có thể dùng tab Quét & chấm điểm CV nhanh.</span></div>';
      }
      if (!visible.length) {
        return '<div class="ai-empty-state"><i class="fas fa-user-group" aria-hidden="true"></i><strong>Không có ứng viên ở mức điểm này</strong><span>Thử chọn bộ lọc khác hoặc dùng tab Phân tích CV nhanh.</span></div>';
      }
      return visible.map(({ application, ai }) => `
        <article class="ai-candidate" data-candidate-id="${application.MaDon}">
          <div class="ai-candidate-head">
            <div class="ai-candidate-identity">
              <span class="ai-candidate-kicker">${application._suggested ? 'GỢI Ý TỪ HỆ THỐNG (AI MATCH)' : 'ỨNG VIÊN ĐÃ NỘP'}</span>
              <strong>${escapeHtml(application.TenUngVien || 'Ứng viên')}</strong>
              <span>${escapeHtml(application.EmailUngVien || application.CV || 'Thông tin liên hệ chưa cập nhật')}</span>
            </div>
          </div>
          <div class="ai-candidate-meta">
            <span><i class="fas fa-briefcase" aria-hidden="true"></i> ${escapeHtml(application.TieuDe || job.TieuDe)}</span>
            <span><i class="fas fa-calendar-day" aria-hidden="true"></i> Nộp ${formatDate(application.NgayNop)}</span>
            <span><i class="fas fa-circle-info" aria-hidden="true"></i> Trạng thái: ${renderStatusBadge(application.TrangThai)}</span>
          </div>
          <p class="ai-summary">${escapeHtml(ai.summary)}</p>
          <div class="ai-score-breakdown" aria-label="Chi tiết điểm đánh giá">
            <div><span>Kỹ năng</span><strong>${ai.breakdown.skills}<small>/60</small></strong></div>
            <div><span>GPA</span><strong>${ai.breakdown.gpa}<small>/15</small></strong></div>
            <div><span>Kinh nghiệm</span><strong>${ai.breakdown.experience}<small>/15</small></strong></div>
            <div><span>Chứng chỉ</span><strong>${ai.breakdown.certificates}<small>/10</small></strong></div>
          </div>
          <div class="ai-skill-analysis">
            <div><strong><i class="fas fa-check-circle" aria-hidden="true"></i> Kỹ năng phù hợp</strong>
              <p>${ai.matched.length ? ai.matched.map(skill => `<span>${escapeHtml(skill)}</span>`).join('') : '<em>Chưa có kỹ năng trùng khớp</em>'}</p>
            </div>
            <div><strong><i class="fas fa-circle-minus" aria-hidden="true"></i> Kỹ năng cần bổ sung</strong>
              <p>${ai.missing.length ? ai.missing.map(skill => `<span>${escapeHtml(skill)}</span>`).join('') : '<em>Đáp ứng đầy đủ kỹ năng yêu cầu</em>'}</p>
            </div>
          </div>
          <details class="ai-questions-box">
            <summary><i class="fas fa-comments"></i> Gợi ý câu hỏi phỏng vấn từ AI (${ai.interviewQuestions.length})</summary>
            <ul>${ai.interviewQuestions.map(q => `<li>${escapeHtml(q)}</li>`).join('')}</ul>
          </details>
          <div class="ai-actions">
            <button class="btn btn-outline" data-ai-detail="${application.MaDon}">Chi tiết CV</button>
            <button class="btn btn-primary" data-ai-status="${application.MaDon}" data-status="PHONG_VAN"><i class="fas fa-calendar-check"></i> Mời phỏng vấn</button>
            <button class="btn btn-outline" data-ai-status="${application.MaDon}" data-status="DAT"><i class="fas fa-user-plus"></i> Nhận thực tập</button>
            ${application.TrangThai !== 'KHONG_DAT' ? `<button class="btn btn-outline ai-reject" data-ai-status="${application.MaDon}" data-status="KHONG_DAT">Loại</button>` : ''}
          </div>
        </article>`).join('');
    };

    const allSystemApps = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
    const serverApps = Array.isArray(allEmployerApps) ? allEmployerApps : [];
    const knownCandidates = [];
    const seenCandidateNames = new Set();
    for (const app of [...directApps, ...serverApps, ...allSystemApps]) {
      const name = String(app?.TenUngVien || '').trim();
      const key = name.toLowerCase().replace(/\s+/g, ' ');
      if (name && !seenCandidateNames.has(key)) {
        seenCandidateNames.add(key);
        knownCandidates.push(app);
      }
    }

    const overlay = document.createElement('div');
    overlay.className = 'portal-modal';
    overlay.innerHTML = `<section class="portal-dialog ai-review-dialog" role="dialog" aria-modal="true" aria-label="Xét duyệt CV bằng AI">
      <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
      <header class="ai-review-header">
        <span class="ai-review-icon" aria-hidden="true"><i class="fas fa-wand-magic-sparkles"></i></span>
        <div><span class="ai-review-kicker">ANDIEM INTERN · AI TUYỂN DỤNG NÂNG CAO</span>
          <h2>Xét duyệt CV bằng AI</h2>
          <p>${escapeHtml(job.TieuDe)} · ${escapeHtml(job.TenDoanhNghiep || 'Doanh nghiệp')} · Yêu cầu: ${escapeHtml((job.KyNang || []).join(', ') || 'CNTT')}</p>
        </div>
      </header>
      <div class="ai-review-body">
        <div class="ai-modal-tabs">
          <button type="button" class="ai-modal-tab active" data-ai-tab="candidates"><i class="fas fa-users"></i> Ứng viên (${ranked.length})</button>
          <button type="button" class="ai-modal-tab" data-ai-tab="scanner"><i class="fas fa-file-magnifying-glass"></i> Quét & chấm điểm CV nhanh</button>
        </div>

        <div data-ai-pane="candidates">
          ${!directApps.length ? '<p class="ai-disclaimer"><i class="fas fa-circle-info" aria-hidden="true"></i> Vị trí này chưa có ứng viên nào nộp đơn. Khi có hồ sơ ứng tuyển, AI sẽ tự động chấm điểm và xếp hạng tại đây.</p>' : '<p class="ai-disclaimer"><i class="fas fa-circle-info" aria-hidden="true"></i> Điểm tham khảo theo kỹ năng (60), GPA (15), kinh nghiệm (15) và chứng chỉ (10). AI gợi ý câu hỏi phỏng vấn nhưng không tự quyết định thay doanh nghiệp.</p>'}
          <div class="ai-kpi-strip" style="grid-template-columns:repeat(3,1fr);">
            <div><strong>${ranked.length}</strong><span>Hồ sơ phân tích</span></div>
            <div><strong>${highCount}</strong><span>Rất phù hợp (≥80)</span></div>
            <div><strong>${medCount}</strong><span>Cần xem xét (60-79)</span></div>
          </div>
          <div class="ai-filter-bar">
            <div class="ai-filter-pills">
              <button type="button" class="ai-pill active" data-ai-filter="ALL">Tất cả (${ranked.length})</button>
              <button type="button" class="ai-pill" data-ai-filter="HIGH">Rất phù hợp (${highCount})</button>
              <button type="button" class="ai-pill" data-ai-filter="MEDIUM">Cần xem xét (${medCount})</button>
              <button type="button" class="ai-pill" data-ai-filter="LOW">Chưa phù hợp (${ranked.length - highCount - medCount})</button>
            </div>
          </div>
          <div class="ai-candidate-list" id="aiCandidateList">${renderCandidateCards('ALL')}</div>
        </div>

        <div data-ai-pane="scanner" hidden>
          <p class="ai-disclaimer"><i class="fas fa-wand-magic-sparkles" aria-hidden="true"></i> Dán nội dung CV hoặc nhập kỹ năng của ứng viên bất kỳ để AI chấm điểm độ phù hợp với vị trí <strong>${escapeHtml(job.TieuDe)}</strong> ngay lập tức.</p>
          <form id="aiQuickScanForm" class="ai-scan-form">
            <div class="ai-scan-grid">
              <div><label>Họ tên ứng viên</label><input class="form-control" name="name" type="text" list="aiQuickScanCandidates" autocomplete="off" placeholder="Nhập hoặc chọn tên ứng viên..." required><datalist id="aiQuickScanCandidates">${knownCandidates.map(c => `<option value="${escapeHtml(c.TenUngVien)}"></option>`).join('')}</datalist></div>
              <div><label>GPA (thang 4.0)</label><input class="form-control" name="gpa" type="number" step="0.01" min="0" max="4" value="3.35"></div>
            </div>
            <div><label>Kỹ năng (ngăn cách bởi dấu phẩy)</label><input class="form-control" name="skills" type="text" placeholder="VD: ${(job.KyNang || ['JavaScript', 'Git']).join(', ')}" required></div>
            <div><label>Kinh nghiệm / Dự án / Chứng chỉ</label><textarea class="form-control" name="exp" rows="3" placeholder="Mô tả đồ án, kinh nghiệm thực tế, TOEIC/chứng chỉ..."></textarea></div>
            <div class="ai-scan-actions">
              <button type="button" class="btn btn-outline" id="aiFillSampleCv"><i class="fas fa-magic"></i> Điền CV mẫu</button>
              <button type="submit" class="btn btn-primary"><i class="fas fa-wand-magic-sparkles"></i> Chấm điểm AI ngay</button>
            </div>
          </form>
          <div id="aiQuickScanResult" style="margin-top:14px;"></div>
        </div>
      </div>
      <div class="portal-dialog-actions ai-review-footer"><button class="btn btn-primary" type="button" data-close>Đóng</button></div>
    </section>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-close]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });

    const updateApplicationStatus = async (applicationId, nextStatus) => {
      const targetApplication = ranked.find(entry => String(entry.application.MaDon) === String(applicationId))?.application;
      const score = targetApplication ? aiReviewApplication(targetApplication, job).score : null;
      try {
        await apiRequest(`/api/employer/applications/${encodeURIComponent(applicationId)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: nextStatus,
            interview: targetApplication?.LichPhongVan || '',
            note: targetApplication?.GhiChuNhaTuyenDung || '',
            score
          })
        });
      } catch {
        // Fallback to localStorage in demo mode
      }
      const storedApps = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      const updatedApps = storedApps.map(app => String(app.MaDon) === String(applicationId)
        ? { ...app, TrangThai: nextStatus, Diem: score ?? app.Diem }
        : app);
      write(PORTAL_KEYS.applications, updatedApps);

      if (nextStatus === 'DAT' && targetApplication) {
        const trackingKey = 'hutech.lecturerInternshipTracking';
        const list = read(trackingKey, []);
        const exists = list.some(t => t.studentName.toLowerCase() === String(targetApplication.TenUngVien || '').toLowerCase()
          && t.company.toLowerCase() === String(job.TenDoanhNghiep || targetApplication.TenDoanhNghiep || '').toLowerCase());
        if (!exists) {
          const today = new Date().toISOString().slice(0, 10);
          const end = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
          write(trackingKey, [{
            id: `trk-${Date.now()}`,
            studentName: targetApplication.TenUngVien || 'Sinh viên',
            studentCode: targetApplication.MaSV || 'Đang cập nhật',
            studentEmail: resolveStudentEmail({
              studentEmail: targetApplication.EmailUngVien,
              studentName: targetApplication.TenUngVien,
              studentCode: targetApplication.MaSV
            }),
            company: job.TenDoanhNghiep || targetApplication.TenDoanhNghiep || 'Doanh nghiệp',
            position: job.TieuDe || targetApplication.TieuDe || 'Thực tập sinh CNTT',
            startDate: today,
            endDate: end,
            progress: 10,
            note: `Được xét duyệt qua AI (${score}/100) và tiếp nhận thực tập.`
          }, ...list]);
        }
      }
    };

    overlay.addEventListener('click', async event => {
      const tabBtn = event.target.closest('[data-ai-tab]');
      if (tabBtn) {
        $$('[data-ai-tab]', overlay).forEach(b => b.classList.toggle('active', b === tabBtn));
        $$('[data-ai-pane]', overlay).forEach(p => { p.hidden = p.dataset.aiPane !== tabBtn.dataset.aiTab; });
        return;
      }

      const filterPill = event.target.closest('[data-ai-filter]');
      if (filterPill) {
        $$('[data-ai-filter]', overlay).forEach(p => p.classList.toggle('active', p === filterPill));
        const listEl = $('#aiCandidateList', overlay);
        if (listEl) listEl.innerHTML = renderCandidateCards(filterPill.dataset.aiFilter);
        return;
      }

      if (event.target.closest('#aiBatchApprove')) {
        const topCandidates = ranked.filter(r => r.ai.score >= 80);
        for (const entry of topCandidates) {
          await updateApplicationStatus(entry.application.MaDon, 'PHONG_VAN');
        }
        addNotification('AI đã đề xuất phỏng vấn hàng loạt', `${topCandidates.length} ứng viên phù hợp cho ${job.TieuDe}`, 'DOI_TRANG_THAI');
        toast(`Đã chuyển ${topCandidates.length} ứng viên ≥80 điểm sang Phỏng vấn.`);
        close();
        initEmployerDashboard();
        return;
      }

      if (event.target.closest('#aiFillSampleCv')) {
        const form = $('#aiQuickScanForm', overlay);
        if (form) {
          form.name.value = 'Nguyễn Minh Khoa';
          form.gpa.value = '3.48';
          form.skills.value = (job.KyNang && job.KyNang.length ? job.KyNang : ['JavaScript', 'ReactJS', 'Git']).join(', ');
          form.exp.value = 'Đã thực hiện đồ án web thực tế 4 tháng, sử dụng Git flow, đạt chứng chỉ TOEIC 780.';
        }
        return;
      }

      const statusButton = event.target.closest('[data-ai-status]');
      const detailButton = event.target.closest('[data-ai-detail]');
      if (statusButton) {
        const applicationId = statusButton.dataset.aiStatus;
        const nextStatus = statusButton.dataset.status;
        const targetApplication = ranked.find(entry => String(entry.application.MaDon) === String(applicationId))?.application;
        const candidateEmail = targetApplication?.EmailUngVien || prompt(`Nhập địa chỉ Gmail của sinh viên ${targetApplication?.TenUngVien || ''} để gửi thông báo:`, 'hongdiemng12@gmail.com') || '';
        await updateApplicationStatus(applicationId, nextStatus);
        const msg = nextStatus === 'DAT'
          ? 'Đã tiếp nhận thực tập và thêm vào danh sách theo dõi.'
          : nextStatus === 'PHONG_VAN'
            ? 'Đã chuyển ứng viên sang phỏng vấn.'
            : 'Đã cập nhật ứng viên không đạt.';
        addNotification('Cập nhật từ Xét duyệt AI', `${job.TieuDe} · ${msg}`, 'DOI_TRANG_THAI');
        toast(msg);
        if (candidateEmail.trim()) {
          const emailType = nextStatus === 'DAT' ? 'ACCEPTED' : nextStatus === 'PHONG_VAN' ? 'INTERVIEW' : 'REJECTED';
          await sendStudentGmailNotification({
            to: candidateEmail.trim(),
            studentName: targetApplication?.TenUngVien || 'Sinh viên',
            company: job.TenDoanhNghiep || targetApplication?.TenDoanhNghiep || 'Doanh nghiệp',
            position: job.TieuDe || targetApplication?.TieuDe || 'Thực tập sinh CNTT',
            type: emailType,
            note: targetApplication?.GhiChuNhaTuyenDung || ''
          });
        }
        close();
        initEmployerDashboard();
      }
      if (detailButton) {
        const item = ranked.find(entry => String(entry.application.MaDon) === detailButton.dataset.aiDetail)?.application;
        if (item) {
          const ai = aiReviewApplication(item, job);
          const cvDataUrl = getApplicationCvUrl(item);
          showInfo(`Hồ sơ ứng tuyển · ${item.TenUngVien || 'Ứng viên'}`, [
          { label: 'Vị trí ứng tuyển', value: item.TieuDe || job.TieuDe },
          { label: 'Doanh nghiệp', value: item.TenDoanhNghiep || job.TenDoanhNghiep || 'Chưa cập nhật' },
          { label: 'Email', value: item.EmailUngVien || 'Chưa cập nhật' },
          { label: 'Ngày nộp', value: item.NgayNop ? formatDate(item.NgayNop) : 'Chưa cập nhật' },
          { label: 'Trạng thái đơn', value: TRANG_THAI_DON[item.TrangThai]?.label || item.TrangThai || 'Chưa cập nhật', status: item.TrangThai },
          { label: 'CV', value: item.CV || 'CV trong hồ sơ', downloadUrl: cvDataUrl, downloadName: item.CV || 'CV-ung-vien' },
          { label: 'Điểm AI', value: `${ai.score}/100 · ${ai.level}` },
          { label: 'Điểm kỹ năng', value: `${ai.breakdown.skills}/60` },
          { label: 'Điểm GPA', value: `${ai.breakdown.gpa}/15` },
          { label: 'Điểm kinh nghiệm', value: `${ai.breakdown.experience}/15` },
          { label: 'Điểm chứng chỉ', value: `${ai.breakdown.certificates}/10` },
          { label: 'Kỹ năng', value: (item.KyNang || []).join(', ') || 'Chưa cập nhật' },
          { label: 'Kỹ năng phù hợp', value: ai.matched.join(', ') || 'Chưa có kỹ năng trùng khớp' },
          { label: 'Kỹ năng còn thiếu', value: ai.missing.join(', ') || 'Đáp ứng các kỹ năng yêu cầu' },
          { label: 'GPA', value: item.GPA ? `${item.GPA} / 4.0` : 'Chưa cập nhật' },
          { label: 'Kinh nghiệm', value: item.KinhNghiem || 'Chưa cập nhật' },
          { label: 'Chứng chỉ', value: (item.ChungChi || []).join(', ') || 'Chưa có' },
          { label: 'Lời nhắn', value: item.LoiNhan || 'Không có' },
          { label: 'Đánh giá của AI', value: ai.summary }
          ], 'application-detail');
        }
      }
    });

    const quickScanForm = $('#aiQuickScanForm', overlay);
    if (quickScanForm) {
      let lastAutofilledKey = '';
      const autofillCandidateByName = () => {
        const typedKey = quickScanForm.name.value.trim().toLowerCase().replace(/\s+/g, ' ');
        if (!typedKey || typedKey === lastAutofilledKey) return;
        const matched = knownCandidates.find(c => String(c.TenUngVien || '').trim().toLowerCase().replace(/\s+/g, ' ') === typedKey);
        if (!matched) return;
        lastAutofilledKey = typedKey;
        if (matched.GPA !== undefined && matched.GPA !== null && matched.GPA !== '') {
          quickScanForm.gpa.value = Number(matched.GPA).toFixed(2);
        }
        const skillList = Array.isArray(matched.KyNang) ? matched.KyNang.filter(Boolean) : [];
        quickScanForm.skills.value = skillList.join(', ');
        const expParts = [];
        if (matched.KinhNghiem) expParts.push(String(matched.KinhNghiem).trim());
        const certs = Array.isArray(matched.ChungChi) ? matched.ChungChi.filter(Boolean) : [];
        if (certs.length) expParts.push(`Chứng chỉ: ${certs.join(', ')}`);
        quickScanForm.exp.value = expParts.join('\n');
        toast(`Đã tự động điền thông tin hồ sơ của ${matched.TenUngVien}.`);
      };
      quickScanForm.name.addEventListener('input', autofillCandidateByName);
      quickScanForm.name.addEventListener('change', autofillCandidateByName);
    }

    $('#aiQuickScanForm', overlay)?.addEventListener('submit', event => {
      event.preventDefault();
      const form = event.currentTarget;
      const candidateName = form.name.value.trim();
      const rawSkills = form.skills.value.trim();
      if (!candidateName) {
        toast('Vui lòng nhập họ tên ứng viên.');
        form.name.focus();
        return;
      }
      if (!rawSkills) {
        toast('Vui lòng nhập ít nhất 1 kỹ năng của ứng viên.');
        form.skills.focus();
        return;
      }

      const skills = rawSkills.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
      const rawGpa = parseFloat(form.gpa.value);
      const gpa = Number.isFinite(rawGpa) ? Math.max(0, Math.min(4, rawGpa)) : 0;
      const expText = form.exp.value.trim();
      const certMatches = expText.match(/(toeic\s*\d*|ielts\s*[\d.]*|aws|google|azure|mos|jlpt|hsk|cisco|ccna|oracle|coursera|udemy|chứng chỉ|cert\w*)/gi) || [];
      const uniqueCerts = [...new Set(certMatches.map(c => c.trim()))];

      const mockCandidate = {
        TenUngVien: candidateName,
        GPA: gpa,
        KyNang: skills,
        KinhNghiem: expText,
        ChungChi: uniqueCerts
      };
      const ai = aiReviewApplication(mockCandidate, job);
      const recLabel = ai.recommendation === 'PHONG_VAN'
        ? 'Đề xuất: Mời phỏng vấn'
        : ai.recommendation === 'DA_XEM'
          ? 'Đề xuất: Cần xem xét thêm'
          : 'Đề xuất: Chưa phù hợp vị trí';
      const requiredCount = (job.KyNang || []).length;
      const resultBox = $('#aiQuickScanResult', overlay);
      if (resultBox) {
        resultBox.innerHTML = `<article class="ai-candidate">
          <div class="ai-candidate-head">
            <div class="ai-candidate-identity">
              <span class="ai-candidate-kicker">KẾT QUẢ QUÉT CV NHANH · ${escapeHtml(recLabel.toUpperCase())}</span>
              <strong>${escapeHtml(mockCandidate.TenUngVien)}</strong>
              <span>GPA: ${mockCandidate.GPA.toFixed(2)}/4.0 · ${skills.length} kỹ năng khai báo${uniqueCerts.length ? ` · Chứng chỉ: ${escapeHtml(uniqueCerts.join(', '))}` : ''}</span>
            </div>
            <div class="ai-score-panel">
              <div class="ai-score ai-score-${ai.score >= 80 ? 'high' : ai.score >= 60 ? 'medium' : 'low'}">${ai.score}<small>/100</small></div>
              <span>${escapeHtml(ai.level)}</span>
            </div>
          </div>
          <p class="ai-summary">${escapeHtml(ai.summary)}</p>
          <div class="ai-score-breakdown">
            <div><span>Kỹ năng (${ai.matched.length}/${requiredCount || skills.length})</span><strong>${ai.breakdown.skills}<small>/60</small></strong></div>
            <div><span>GPA (${mockCandidate.GPA.toFixed(2)})</span><strong>${ai.breakdown.gpa}<small>/15</small></strong></div>
            <div><span>Kinh nghiệm</span><strong>${ai.breakdown.experience}<small>/15</small></strong></div>
            <div><span>Chứng chỉ</span><strong>${ai.breakdown.certificates}<small>/10</small></strong></div>
          </div>
          <div class="ai-skill-analysis">
            <div><strong><i class="fas fa-check-circle"></i> Kỹ năng phù hợp</strong>
              <p>${ai.matched.length ? ai.matched.map(s => `<span>${escapeHtml(s)}</span>`).join('') : '<em>Chưa có kỹ năng trùng khớp</em>'}</p>
            </div>
            <div><strong><i class="fas fa-circle-minus"></i> Kỹ năng cần bổ sung</strong>
              <p>${ai.missing.length ? ai.missing.map(s => `<span>${escapeHtml(s)}</span>`).join('') : '<em>Đáp ứng đầy đủ kỹ năng yêu cầu</em>'}</p>
            </div>
          </div>
          <details class="ai-questions-box" open>
            <summary><i class="fas fa-comments"></i> Gợi ý câu hỏi phỏng vấn từ AI (${ai.interviewQuestions.length})</summary>
            <ul>${ai.interviewQuestions.map(q => `<li>${escapeHtml(q)}</li>`).join('')}</ul>
          </details>
          <div class="ai-actions">
            <button type="button" class="btn btn-outline" id="aiQuickScanReset"><i class="fas fa-rotate-left"></i> Chấm CV khác</button>
          </div>
        </article>`;
        $('#aiQuickScanReset', resultBox)?.addEventListener('click', () => {
          form.reset();
          resultBox.innerHTML = '';
          form.name.focus();
        });
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        toast(`Đã chấm điểm AI cho ${mockCandidate.TenUngVien}: ${ai.score}/100 (${ai.level}).`);
      }
    });
  }

  function renderSavedJobs() {
    const container = $('#saved-list');
    if (!container) return;
    const ids = getSavedJobIds();
    const savedJobs = jobs().filter(job => ids.includes(job.MaTin));
    container.innerHTML = savedJobs.length
      ? savedJobs.map(renderJobCard).join('')
      : '<div class="empty-state"><i class="far fa-heart"></i><h3>Bạn chưa lưu tin nào</h3><p>Nhấn biểu tượng trái tim ở tin tuyển dụng để lưu lại.</p><a class="btn btn-primary" href="viec-lam.html">Khám phá việc làm</a></div>';
    container.onclick = event => {
      if (event.target.closest('.btn-save')) setTimeout(renderSavedJobs, 0);
    };
  }

  function getCurrentStudentApplications() {
    let user;
    try { user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { user = null; }
    if (user?.role !== 'student') return { user: null, applications: [] };

    const normalize = value => String(value || '').trim().toLowerCase();
    const email = normalize(user.email);
    const name = normalize(user.name);
    const applications = read(PORTAL_KEYS.applications, [])
      .filter(application => {
        const applicantEmail = normalize(application.EmailUngVien);
        if (applicantEmail) return Boolean(email && applicantEmail === email);
        return Boolean(name && normalize(application.TenUngVien) === name);
      })
      .sort((a, b) => (Number(b.MaDon) || Date.parse(b.NgayNop) || 0) - (Number(a.MaDon) || Date.parse(a.NgayNop) || 0));
    return { user, applications };
  }

  function updateApplicationSummary(applications) {
    const counts = {
      ALL: applications.length,
      DA_NOP: applications.filter(item => item.TrangThai === 'DA_NOP').length,
      DA_XEM: applications.filter(item => item.TrangThai === 'DA_XEM').length,
      PHONG_VAN: applications.filter(item => item.TrangThai === 'PHONG_VAN').length,
      DAT: applications.filter(item => item.TrangThai === 'DAT').length,
      KHONG_DAT: applications.filter(item => item.TrangThai === 'KHONG_DAT').length,
      DA_RUT: applications.filter(item => item.TrangThai === 'DA_RUT').length
    };
    const stats = {
      total: counts.ALL,
      pending: counts.DA_NOP + counts.DA_XEM,
      interview: counts.PHONG_VAN,
      result: counts.DAT + counts.KHONG_DAT
    };
    $$('[data-app-stat]').forEach(item => {
      item.textContent = String(stats[item.dataset.appStat] || 0);
    });
    $$('.tabs [data-status-count]').forEach(item => {
      item.textContent = String(counts[item.dataset.statusCount] || 0);
    });
  }

  function renderApplicationTimeline(status) {
    const steps = [
      { key: 'DA_NOP', label: 'Đã nộp' },
      { key: 'DA_XEM', label: 'Đã xem' },
      { key: 'PHONG_VAN', label: 'Phỏng vấn' },
      { key: 'RESULT', label: status === 'KHONG_DAT' ? 'Chưa đạt' : status === 'DA_RUT' ? 'Đã rút' : 'Kết quả' }
    ];
    const order = { DA_NOP: 0, DA_XEM: 1, PHONG_VAN: 2, DAT: 3, KHONG_DAT: 3, DA_RUT: 3 };
    const idx = order[status] ?? 0;
    return `<div class="app-timeline" aria-label="Tiến trình xét duyệt">${steps.map((step, i) => {
      let cls = '';
      let icon = 'fa-regular fa-circle';
      if (status === 'KHONG_DAT' && i === 3) {
        cls = 'is-fail';
        icon = 'fas fa-circle-xmark';
      } else if (status === 'DA_RUT' && i === 3) {
        cls = 'is-fail';
        icon = 'fas fa-ban';
      } else if (i < idx || (i === 3 && status === 'DAT')) {
        cls = 'is-done';
        icon = 'fas fa-circle-check';
      } else if (i === idx) {
        cls = 'is-current';
        icon = 'fas fa-circle-dot';
      }
      return `<span class="app-step ${cls}"><i class="${icon}"></i> ${step.label}</span>`;
    }).join('')}</div>`;
  }

  function renderApplications(status = 'ALL', loadedApplications = null) {
    const container = $('#don-list');
    if (!container) return;
    const { user, applications: localApplications } = getCurrentStudentApplications();
    let applications = Array.isArray(loadedApplications) ? [...loadedApplications] : [...localApplications];
    updateApplicationSummary(applications);
    if (!user) {
      container.innerHTML = `<div class="application-empty">
        <span class="application-empty-icon"><i class="fas fa-user-lock"></i></span>
        <h3>Đăng nhập để theo dõi đơn ứng tuyển</h3>
        <p>Đăng nhập bằng tài khoản sinh viên để xem trạng thái và thông tin các đơn của bạn.</p>
        <a class="btn btn-primary" href="../index.html"><i class="fas fa-right-to-bracket"></i> Về trang đăng nhập</a>
      </div>`;
      return;
    }

    const searchKw = ($('#appSearchInput')?.value || '').trim().toLowerCase();
    const sortBy = $('#appSortSelect')?.value || 'newest';
    if (status !== 'ALL') applications = applications.filter(item => item.TrangThai === status);
    if (searchKw) {
      applications = applications.filter(item => [item.TieuDe, item.TenDoanhNghiep, item.MaDon, item.CV, item.LoiNhan]
        .join(' ').toLowerCase().includes(searchKw));
    }
    applications.sort((a, b) => {
      if (sortBy === 'score') {
        const sa = Number(a.Diem ?? aiReviewApplication(a, jobs().find(j => j.MaTin === a.MaTin)).score) || 0;
        const sb = Number(b.Diem ?? aiReviewApplication(b, jobs().find(j => j.MaTin === b.MaTin)).score) || 0;
        return sb - sa;
      }
      if (sortBy === 'company') {
        return String(a.TenDoanhNghiep || '').localeCompare(String(b.TenDoanhNghiep || ''), 'vi');
      }
      return String(b.NgayNop || '').localeCompare(String(a.NgayNop || ''));
    });

    container.innerHTML = applications.length ? applications.map(item => {
      const aiScore = item.Diem ?? aiReviewApplication(item, jobs().find(job => job.MaTin === item.MaTin)).score;
      const canModify = item.TrangThai === 'DA_NOP' || item.TrangThai === 'DA_XEM';
      const extraInfo = [];
      if (item.LichPhongVan) extraInfo.push(`<strong>Lịch phỏng vấn:</strong> ${escapeHtml(item.LichPhongVan.replace('T', ' '))}`);
      if (item.GhiChuNhaTuyenDung) extraInfo.push(`<strong>Phản hồi DN:</strong> ${escapeHtml(item.GhiChuNhaTuyenDung)}`);
      return `<article class="don-card">
        <div class="don-card-main">
          <div class="don-card-heading">
            <div><h3>${escapeHtml(item.TieuDe)}</h3>
              <p class="company"><i class="fas fa-building"></i> ${escapeHtml(item.TenDoanhNghiep)}</p>
            </div>
            ${renderStatusBadge(item.TrangThai)}
          </div>
          <div class="don-card-meta">
            <span><i class="far fa-calendar"></i> Nộp ngày ${formatDate(item.NgayNop)}</span>
            <span><i class="fas fa-file-pdf"></i> ${escapeHtml(item.CV || 'CV trong hồ sơ')}</span>
            <span><i class="fas fa-hashtag"></i> Mã đơn ${escapeHtml(item.MaDon)}</span>
          </div>
          ${extraInfo.length ? `<div class="app-extra-note">${extraInfo.join(' · ')}</div>` : ''}
          ${renderApplicationTimeline(item.TrangThai)}
        </div>
        <div class="don-card-actions">
          ${aiScore != null ? `<span class="diem"><i class="fas fa-wand-magic-sparkles"></i> AI: ${escapeHtml(aiScore)}/100</span>` : ''}
          <div class="don-card-buttons">
            <button class="btn btn-outline" data-app-map="${escapeHtml(item.MaDon)}" style="border-color:#059669;color:#047857;"><i class="fas fa-satellite"></i> Vị trí vệ tinh</button>
            <button class="btn btn-outline" data-app-detail="${escapeHtml(item.MaDon)}"><i class="fas fa-eye"></i> Chi tiết</button>
            ${canModify ? `<button class="btn btn-outline" data-app-edit="${escapeHtml(item.MaDon)}"><i class="fas fa-pen"></i> Sửa đơn</button>` : ''}
            <button class="btn btn-outline" data-app-chat="${escapeHtml(item.MaDon)}"><i class="fas fa-comment"></i> Chat</button>
            ${canModify ? `<button class="btn btn-outline" data-app-withdraw="${escapeHtml(item.MaDon)}"><i class="fas fa-xmark"></i> Rút đơn</button>` : ''}
          </div>
        </div>
      </article>`;
    }).join('') : status === 'ALL' && !searchKw
      ? `<div class="application-empty">
          <span class="application-empty-icon"><i class="fas fa-inbox"></i></span>
          <h3>Bạn chưa có đơn ứng tuyển nào</h3>
          <p>Bạn có thể bấm <strong>Nộp đơn nhanh</strong> ngay tại đây hoặc tìm việc làm IT phù hợp.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="btn btn-primary" data-trigger-quick-apply><i class="fas fa-paper-plane"></i> Nộp đơn nhanh</button>
            <a class="btn btn-outline" href="viec-lam.html"><i class="fas fa-magnifying-glass"></i> Tìm việc phù hợp</a>
          </div>
        </div>`
      : `<div class="application-empty application-empty--compact">
          <span class="application-empty-icon"><i class="fas fa-filter-circle-xmark"></i></span>
          <h3>Không có đơn phù hợp</h3>
          <p>Thử chọn trạng thái khác hoặc xóa từ khóa tìm kiếm.</p>
        </div>`;
  }

  function initApplications() {
    if (!$('#don-list')) return;
    let studentApplications = [];
    const mergeApplications = (serverApps, localApps) => {
      const map = new Map();
      [...serverApps, ...localApps].forEach(app => {
        if (!app || app.MaDon == null) return;
        const key = String(app.MaDon);
        if (!map.has(key)) map.set(key, app);
      });
      return [...map.values()];
    };
    const loadAndRender = async (status = $('.tabs [data-status].active')?.dataset.status || 'ALL') => {
      let user = null;
      try { user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { user = null; }
      try {
        const me = await apiRequest('/api/auth/me');
        if (me?.user) {
          user = me.user;
          try { localStorage.setItem('HUTECH IT_user', JSON.stringify(user)); } catch {}
        }
      } catch { /* fallback to cached user */ }
      if (!user) {
        renderApplications(status, []);
        return;
      }
      try {
        const result = await apiRequest('/api/student/applications');
        studentApplications = Array.isArray(result.applications) ? result.applications : [];
      } catch {
        const email = String(user.email || '').trim().toLowerCase();
        const { applications: localApps } = getCurrentStudentApplications();
        studentApplications = email
          ? localApps.filter(app => String(app?.EmailUngVien || '').trim().toLowerCase() === email)
          : [];
      }
      renderApplications(status, studentApplications);
    };
    loadAndRender('ALL');

    const openQuickApply = () => {
      let user = null;
      try { user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { user = null; }
      if (!user) {
        toast('Vui lòng đăng nhập bằng tài khoản sinh viên để nộp đơn.', 'error');
        return;
      }
      const allJobs = jobs();
      const profile = read(PORTAL_KEYS.profile, {});
      const personal = profile['Thông tin cá nhân'] || {};
      const skills = Array.isArray(profile['Kỹ năng']) && profile['Kỹ năng'].length
        ? profile['Kỹ năng']
        : [];
      openForm('Nộp đơn ứng tuyển nhanh', [
        {
          name: 'jobId',
          label: 'Chọn vị trí thực tập IT',
          type: 'select',
          options: allJobs.map(j => ({ value: String(j.MaTin), label: `${j.TieuDe} — ${j.TenDoanhNghiep}` }))
        },
        {
          name: 'cvFile',
          label: 'Chọn file CV từ máy tính (PDF, DOC, DOCX)',
          type: 'file',
          accept: '.pdf,.doc,.docx',
          hint: 'Nhấn Choose File để chọn tệp CV trong thư mục máy tính của bạn.'
        },
        { name: 'letter', label: 'Lời nhắn giới thiệu tới doanh nghiệp', type: 'textarea', required: false, value: 'Em rất mong muốn được thực tập và đóng góp cho dự án tại quý công ty.' }
      ], async values => {
        const job = allJobs.find(j => String(j.MaTin) === String(values.jobId)) || allJobs[0];
        if (!job) return;
        const cvMeta = parseCvTextMetadata(extractTextFromCvDataUrl(values.cvFileData));
        const gpaMatch = String(personal.field3 || '').match(/(\d+(?:[.,]\d+)?)/);
        const gpa = cvMeta.gpa || (gpaMatch ? Number(gpaMatch[1].replace(',', '.')) : 0);
        const finalSkills = cvMeta.skills.length ? cvMeta.skills : skills;
        const finalExperience = cvMeta.experience || (Array.isArray(profile['Kinh nghiệm']) && profile['Kinh nghiệm'].length ? profile['Kinh nghiệm'].join('; ') : '');
        const finalCertificates = cvMeta.certificates.length ? cvMeta.certificates : (Array.isArray(profile['Chứng chỉ']) ? profile['Chứng chỉ'] : []);
        const attachedName = values.cvFileName || `CV_${(personal.fullName || user.name || 'SinhVien').replace(/\s+/g, '_')}.pdf`;
        const payload = {
          jobId: job.MaTin,
          jobTitle: job.TieuDe,
          companyName: job.TenDoanhNghiep,
          cvFileName: attachedName,
          cvFileType: values.cvFileType || null,
          cvFileData: values.cvFileData || null,
          letter: (values.letter || '').trim(),
          skills: finalSkills,
          gpa,
          experience: finalExperience,
          certificates: finalCertificates
        };
        let createdApp = null;
        try {
          const result = await apiRequest('/api/student/applications', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          if (result.application) createdApp = result.application;
        } catch {
          // Graceful local fallback when server session is not present
        }
        if (!createdApp) {
          const aiScore = aiReviewApplication({ KyNang: skills, GPA: gpa, KinhNghiem: payload.experience, ChungChi: payload.certificates }, job).score;
          createdApp = {
            MaDon: Date.now(),
            MaTin: job.MaTin,
            TieuDe: job.TieuDe,
            TenDoanhNghiep: job.TenDoanhNghiep,
            TenUngVien: personal.fullName || user.name || 'Sinh viên',
            EmailUngVien: (personal.email || user.email || '').trim().toLowerCase(),
            MaSV: personal.mssv || user.studentNumber || '',
            CV: attachedName,
            CVFileType: values.cvFileType || null,
            CVFileData: values.cvFileData || null,
            LoiNhan: payload.letter,
            TrangThai: 'DA_NOP',
            NgayNop: new Date().toISOString().slice(0, 10),
            Diem: aiScore,
            KyNang: skills,
            GPA: gpa,
            KinhNghiem: payload.experience,
            ChungChi: payload.certificates
          };
        }
        if (values.cvFileName) {
          saveUploadedCvToLibrary(values.cvFileName, values.cvFileType, values.cvFileData);
        }
        const stored = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
        write(PORTAL_KEYS.applications, [createdApp, ...stored.filter(a => String(a.MaDon) !== String(createdApp.MaDon))]);
        studentApplications = [createdApp, ...studentApplications.filter(a => String(a.MaDon) !== String(createdApp.MaDon))];
        addNotification('Ứng tuyển thành công', `Đơn ứng tuyển ${job.TieuDe} tại ${job.TenDoanhNghiep} đã được gửi.`);
        renderApplications($('.tabs [data-status].active')?.dataset.status || 'ALL', studentApplications);
        toast(`Đã gửi đơn ứng tuyển "${job.TieuDe}" thành công.`);
      });
    };

    $('#quickApplyBtn')?.addEventListener('click', openQuickApply);
    $('#appSearchInput')?.addEventListener('input', () => renderApplications($('.tabs [data-status].active')?.dataset.status || 'ALL', studentApplications));
    $('#appSortSelect')?.addEventListener('change', () => renderApplications($('.tabs [data-status].active')?.dataset.status || 'ALL', studentApplications));

    $$('.tabs [data-status]').forEach(tab => tab.addEventListener('click', () => {
      $$('.tabs [data-status]').forEach(item => item.classList.toggle('active', item === tab));
      renderApplications(tab.dataset.status, studentApplications);
    }));
    $('#don-list').addEventListener('click', event => {
      if (event.target.closest('[data-trigger-quick-apply]')) {
        openQuickApply();
        return;
      }
      const detail = event.target.closest('[data-app-detail]');
      const editBtn = event.target.closest('[data-app-edit]');
      const chatBtn = event.target.closest('[data-app-chat]');
      const withdraw = event.target.closest('[data-app-withdraw]');
      if (withdraw) {
        confirmApplicationWithdrawal(withdraw.dataset.appWithdraw, studentApplications, nextStatus => loadAndRender(nextStatus));
        return;
      }
      const mapBtn = event.target.closest('[data-app-map]');
      if (mapBtn && window.GPSMap) {
        const item = studentApplications.find(app => String(app.MaDon) === mapBtn.dataset.appMap);
        if (item) {
          const matchedJob = jobs().find(j => Number(j.MaTin) === Number(item.MaTin));
          GPSMap.openCompanySatelliteModal(matchedJob || { TenDoanhNghiep: item.TenDoanhNghiep });
        }
        return;
      }
      if (chatBtn) {
        const item = studentApplications.find(app => String(app.MaDon) === chatBtn.dataset.appChat);
        if (item) {
          const params = new URLSearchParams({ contact: item.TenDoanhNghiep || 'Doanh nghiệp', applicationId: String(item.MaDon) });
          window.location.href = `chat.html?${params}`;
        }
        return;
      }
      if (editBtn) {
        const item = studentApplications.find(app => String(app.MaDon) === editBtn.dataset.appEdit);
        if (!item) return;
        openForm(`Chỉnh sửa đơn: ${item.TieuDe}`, [
          {
            name: 'cvFile',
            label: `Thay file CV mới (hiện tại: ${item.CV || 'CV trong hồ sơ'})`,
            type: 'file',
            accept: '.pdf,.doc,.docx',
            required: false,
            hint: 'Bỏ trống nếu giữ nguyên CV hiện tại.'
          },
          { name: 'letter', label: 'Lời nhắn cho nhà tuyển dụng', type: 'textarea', required: false, value: item.LoiNhan || '' }
        ], values => {
          const updatedItem = {
            ...item,
            CV: values.cvFileName || item.CV,
            CVFileType: values.cvFileType || item.CVFileType || null,
            CVFileData: values.cvFileData || item.CVFileData || null,
            LoiNhan: (values.letter || '').trim()
          };
          studentApplications = studentApplications.map(a => String(a.MaDon) === String(item.MaDon) ? updatedItem : a);
          if (values.cvFileName) {
          saveUploadedCvToLibrary(values.cvFileName, values.cvFileType, values.cvFileData);
        }
        const stored = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
          write(PORTAL_KEYS.applications, stored.map(a => String(a.MaDon) === String(item.MaDon) ? updatedItem : a));
          renderApplications($('.tabs [data-status].active')?.dataset.status || 'ALL', studentApplications);
          toast('Đã cập nhật nội dung đơn ứng tuyển.');
        });
        return;
      }
      if (detail) {
        const item = studentApplications.find(app => String(app.MaDon) === detail.dataset.appDetail);
        if (item) {
          const aiScore = item.Diem ?? aiReviewApplication(item, jobs().find(job => job.MaTin === item.MaTin)).score;
          showInfo('Chi tiết đơn ứng tuyển', [
            { label: 'Vị trí', value: item.TieuDe },
            { label: 'Doanh nghiệp', value: item.TenDoanhNghiep },
            { label: 'Ngày nộp', value: formatDate(item.NgayNop) },
            { label: 'Trạng thái', value: TRANG_THAI_DON[item.TrangThai]?.label || item.TrangThai, status: item.TrangThai },
            { label: 'Điểm tương thích AI', value: `${aiScore}/100` },
            ...(item.LichPhongVan ? [{ label: 'Lịch phỏng vấn', value: item.LichPhongVan.replace('T', ' ') }] : []),
            ...(item.GhiChuNhaTuyenDung ? [{ label: 'Phản hồi doanh nghiệp', value: item.GhiChuNhaTuyenDung }] : []),
            { label: 'CV', value: item.CV || 'CV trong hồ sơ', downloadUrl: getApplicationCvUrl(item), downloadName: item.CV || 'CV-ung-vien' },
            { label: 'Lời nhắn', value: item.LoiNhan || 'Không có' }
          ], 'application-detail');
        }
      }
    });
  }

  function initJobApplication() {
    const button = $('#applyJobBtn');
    if (!button) return;
    let studentApplications = [];
    const updateButtonLabel = () => {
      const hasApplied = studentApplications.some(item => item.MaTin === Number(button.dataset.jobId));
      button.innerHTML = `<i class="fas fa-paper-plane"></i> ${hasApplied ? 'Ứng tuyển lại' : 'Ứng tuyển ngay'}`;
    };
    const loadAppliedState = async () => {
      try {
        const result = await apiRequest('/api/student/applications');
        studentApplications = Array.isArray(result.applications) ? result.applications : [];
      } catch {
        studentApplications = [];
      }
      updateButtonLabel();
    };
    loadAppliedState();
    button.addEventListener('click', async () => {
      let currentUser = null;
      try { currentUser = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { currentUser = null; }
      if (!currentUser) {
        toast('Vui lòng đăng nhập bằng tài khoản sinh viên để ứng tuyển.', 'error');
        return;
      }
      if (currentUser.role !== 'student') {
        toast('Chỉ tài khoản sinh viên mới có thể gửi đơn ứng tuyển.', 'error');
        return;
      }
      button.disabled = true;
      try {
        const result = await apiRequest('/api/student/applications');
        studentApplications = Array.isArray(result.applications) ? result.applications : [];
      } catch {
        studentApplications = getCurrentStudentApplications().applications;
      } finally {
        button.disabled = false;
      }
      const job = jobs().find(item => item.MaTin === Number(button.dataset.jobId));
      if (!job) return;
      const generatedCoverLetter = (document.getElementById('aiCoverText')?.value || '').trim();
      openForm('Ứng tuyển: ' + job.TieuDe, [
        { name: 'cvFile', label: 'Chọn CV từ máy tính (PDF, DOC, DOCX)', type: 'file', accept: '.pdf,.doc,.docx', hint: 'Tệp CV sẽ được gửi kèm đơn ứng tuyển.' },
        { name: 'letter', label: 'Lời nhắn / Thư ứng tuyển gửi nhà tuyển dụng', type: 'textarea', required: false, value: generatedCoverLetter }
      ], async values => {
        const attachedCVName = values.cvFileName || 'CV_SinhVien.pdf';
        const cvMeta = parseCvTextMetadata(extractTextFromCvDataUrl(values.cvFileData));
        const profile = read(PORTAL_KEYS.profile, {});
        const personal = profile['Thông tin cá nhân'] || {};
        const profileSkills = cvMeta.skills.length
          ? cvMeta.skills
          : (Array.isArray(profile['Kỹ năng']) && profile['Kỹ năng'].length ? profile['Kỹ năng'] : []);
        const gpaMatch = String(personal.field3 || '').match(/(\d+(?:[.,]\d+)?)/);
        const gpa = cvMeta.gpa || (gpaMatch ? Number(gpaMatch[1].replace(',', '.')) : 0);
        const experience = cvMeta.experience || (Array.isArray(profile['Kinh nghiệm']) && profile['Kinh nghiệm'].length
          ? profile['Kinh nghiệm'].join('; ')
          : '');
        const certificates = cvMeta.certificates.length
          ? cvMeta.certificates
          : (Array.isArray(profile['Chứng chỉ']) && profile['Chứng chỉ'].length ? profile['Chứng chỉ'] : []);
        let createdApp = null;
        try {
          const result = await apiRequest('/api/student/applications', {
            method: 'POST',
            body: JSON.stringify({
              jobId: job.MaTin,
              jobTitle: job.TieuDe,
              companyName: job.TenDoanhNghiep,
              cvFileName: attachedCVName,
              cvFileType: values.cvFileType || null,
              cvFileData: values.cvFileData || null,
              letter: values.letter || '',
              skills: profileSkills,
              gpa,
              experience,
              certificates
            })
          });
          if (result.application) createdApp = result.application;
        } catch {
          // Graceful local fallback when server session cookie is missing
        }
        if (!createdApp) {
          const aiScore = aiReviewApplication({ KyNang: profileSkills, GPA: gpa, KinhNghiem: experience, ChungChi: certificates }, job).score;
          createdApp = {
            MaDon: Date.now(),
            MaTin: job.MaTin,
            TieuDe: job.TieuDe,
            TenDoanhNghiep: job.TenDoanhNghiep,
            TenUngVien: personal.fullName || currentUser.name || 'Sinh viên',
            EmailUngVien: (personal.email || currentUser.email || '').trim().toLowerCase(),
            MaSV: personal.mssv || currentUser.studentNumber || '',
            CV: attachedCVName,
            CVFileType: values.cvFileType || null,
            CVFileData: values.cvFileData || null,
            LoiNhan: values.letter || '',
            TrangThai: 'DA_NOP',
            NgayNop: new Date().toISOString().slice(0, 10),
            Diem: aiScore,
            KyNang: profileSkills,
            GPA: gpa,
            KinhNghiem: experience,
            ChungChi: certificates
          };
        }
        studentApplications.unshift(createdApp);
        if (values.cvFileName) {
          saveUploadedCvToLibrary(values.cvFileName, values.cvFileType, values.cvFileData);
        }
        const stored = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
        write(PORTAL_KEYS.applications, [createdApp, ...stored.filter(a => String(a.MaDon) !== String(createdApp.MaDon))]);
        addNotification('Ứng tuyển thành công', `Đơn ứng tuyển ${job.TieuDe} đã được gửi.`);
        updateButtonLabel();
        toast('Đã gửi đơn ứng tuyển thành công!');
      });

      // Chèn thông tin khoảng cách GPS & nút xem bản đồ vệ tinh ngay trong cửa sổ ứng tuyển
      if (window.GPSMap) {
        const fieldsBox = document.querySelector('.portal-modal .portal-fields');
        const company = GPSMap.findCompanyForJob(job);
        if (fieldsBox && company) {
          GPSMap.injectStyles();
          const banner = document.createElement('div');
          banner.className = 'gps-apply-banner';
          const renderBanner = () => {
            const loc = GPSMap.getStudentLocation();
            if (loc) {
              const km = GPSMap.haversineKm(loc.lat, loc.lng, Number(company.Lat), Number(company.Lng));
              const prox = GPSMap.evaluateProximity(km);
              banner.innerHTML = `
                <div class="gps-apply-banner-row">
                  <div>
                    <strong><i class="fas fa-satellite" style="color:#059669;"></i> Vị trí công ty:</strong> ${escapeHtml(company.DiaChi || job.TenTinhThanh)}<br>
                    <span style="font-size:12px;color:#475569;"><i class="fas fa-house-user" style="color:#059669;"></i> Từ chỗ ở của bạn: <strong>${escapeHtml(loc.address)}</strong></span>
                  </div>
                  <span class="gps-prox-pill" style="background:${prox.bg};color:${prox.color};border-color:${prox.border};">${prox.kmText} · ${prox.timeText} · ${prox.label}</span>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  <button type="button" class="btn btn-outline" data-apply-open-sat style="padding:5px 10px;font-size:12px;border-color:#059669;color:#047857;">
                    <i class="fas fa-satellite"></i> Xem trên bản đồ vệ tinh
                  </button>
                  <button type="button" class="btn btn-outline" data-apply-detect-gps style="padding:5px 10px;font-size:12px;">
                    <i class="fas fa-location-crosshairs"></i> Cập nhật GPS
                  </button>
                </div>
              `;
            } else {
              banner.innerHTML = `
                <div class="gps-apply-banner-row">
                  <div>
                    <strong><i class="fas fa-satellite" style="color:#059669;"></i> Vị trí công ty:</strong> ${escapeHtml(company.DiaChi || job.TenTinhThanh)}<br>
                    <span style="font-size:12px;color:#b45309;"><i class="fas fa-circle-info"></i> Bấm định vị GPS để xem công ty có gần chỗ ở hiện tại của bạn không.</span>
                  </div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  <button type="button" class="btn btn-primary" data-apply-detect-gps style="padding:5px 10px;font-size:12px;">
                    <i class="fas fa-location-crosshairs"></i> Định vị GPS ngay
                  </button>
                  <button type="button" class="btn btn-outline" data-apply-open-sat style="padding:5px 10px;font-size:12px;border-color:#059669;color:#047857;">
                    <i class="fas fa-satellite"></i> Xem vệ tinh công ty
                  </button>
                </div>
              `;
            }
            banner.querySelector('[data-apply-open-sat]')?.addEventListener('click', () => {
              GPSMap.openCompanySatelliteModal(company);
            });
            banner.querySelector('[data-apply-detect-gps]')?.addEventListener('click', async e => {
              const btn = e.currentTarget;
              btn.disabled = true;
              btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang lấy GPS...';
              try {
                const detected = await GPSMap.detectCurrentGPS();
                GPSMap.saveStudentLocation(detected);
                renderBanner();
              } catch (err) {
                toast(err.message, 'error');
                renderBanner();
              }
            });
          };
          renderBanner();
          fieldsBox.prepend(banner);
        }
      }
    });
  }

  function initPosting() {
    const form = $('.form-card');
    if (!form || !location.pathname.endsWith('/dang-tin.html')) return;
    const inputs = $$('input, textarea', form);
    if (inputs.length < 5) return;
    inputs[0].required = true;
    inputs[0].name = 'title';
    inputs[1].required = true;
    inputs[1].name = 'location';
    inputs[2].required = true;
    inputs[2].name = 'industry';
    inputs[3].required = true;
    inputs[3].name = 'companyName';
    inputs[4].required = true;
    inputs[4].name = 'description';
    inputs[5].name = 'fanpage';
    const submit = $('button', form);
    submit.type = 'submit';
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      const all = jobs();
      const locationItem = TINH_THANH.find(item => values.location.toLowerCase().includes(item.TenTinhThanh.toLowerCase())) || TINH_THANH[0];
      const industry = LINH_VUC.find(item => values.industry.toLowerCase().includes(item.TenLinhVuc.toLowerCase())) || LINH_VUC[0];
      const custom = read(PORTAL_KEYS.jobs, []);
      const id = Math.max(0, ...all.map(item => item.MaTin)) + 1;
      const fanpageUrl = /^https?:\/\//i.test(values.fanpage || '') ? values.fanpage.trim() : '';
      custom.unshift({
        MaTin: id, TieuDe: values.title, MaDoanhNghiep: 99,
        TenDoanhNghiep: values.companyName,
        LinkLogo: `https://ui-avatars.com/api/?name=${encodeURIComponent(values.companyName)}&background=00b14f&color=fff`,
        LinkFanpage: fanpageUrl,
        MaLinhVuc: industry.MaLinhVuc, TenLinhVuc: industry.TenLinhVuc,
        MaTinhThanh: locationItem.MaTinhThanh, TenTinhThanh: values.location,
        HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true,
        MucHoTro: 'Thỏa thuận', SoLuong: 1, HanNop: '2027-12-31',
        TrangThai: 'CHO_DUYET', LuotXem: 0, NgayTao: new Date().toISOString().slice(0, 10),
        KyNang: [], MoTa: values.description
      });
      write(PORTAL_KEYS.jobs, custom);
      write('hutech.companyName', values.companyName);
      addNotification('Tin tuyển dụng đã được gửi duyệt', values.title);
      toast('Đã đăng tin. Tin đang chờ quản trị viên duyệt.');
      setTimeout(() => { window.location.href = 'doanh-nghiep.html'; }, 900);
    });
  }

  let employerApplications = [];

  function initEmployerDashboard() {
    if (!location.pathname.endsWith('/doanh-nghiep.html')) return;
    const body = $('.table tbody');
    if (!body) return;
    const candidateTable = $('#employerCandidateTable');
    let currentJobs = jobs();
    const renderJobs = () => {
      currentJobs = jobs();
      body.innerHTML = currentJobs.map(job => {
        const relatedCount = employerApplications.filter(app => app.MaTin === job.MaTin).length;
        const state = job.TrangThai === 'CHO_DUYET'
          ? '<span class="badge-status cho-duyet">Chờ duyệt</span>'
          : job.TrangThai === 'TAM_DUNG'
            ? '<span class="badge-status da-xem">Tạm dừng</span>'
            : job.TrangThai === 'TU_CHOI'
              ? '<span class="badge-status khong-dat">Bị từ chối</span>'
              : '<span class="badge-status dang-tuyen">Đang tuyển</span>';
        return `<tr><td><strong>${escapeHtml(job.TieuDe)}</strong></td>
          <td>${state}</td><td>${relatedCount}</td><td>${formatDate(job.HanNop)}</td><td>${job.LuotXem || 0}</td>
          <td><button type="button" class="link-more" data-manage-job="${job.MaTin}"><i class="fas fa-wand-magic-sparkles"></i> Xét duyệt AI</button>
            ${job.TrangThai !== 'CHO_DUYET' && job.TrangThai !== 'TU_CHOI' ? `<button class="btn btn-outline" data-toggle-job="${job.MaTin}">${job.TrangThai === 'TAM_DUNG' ? 'Mở lại' : 'Tạm dừng'}</button>` : ''}</td></tr>`;
      }).join('') || '<tr><td colspan="6">Chưa có tin tuyển dụng.</td></tr>';
      const activeJobs = currentJobs.filter(job => job.TrangThai === 'DANG_TUYEN');
      const stats = {
        jobs: activeJobs.length,
        applications: employerApplications.length,
        interviews: employerApplications.filter(app => app.TrangThai === 'PHONG_VAN').length,
        offers: employerApplications.filter(app => app.TrangThai === 'DAT').length
      };
      Object.entries(stats).forEach(([key, value]) => {
        const target = $(`[data-employer-stat="${key}"]`);
        if (target) target.textContent = value;
      });
    };
    const renderCandidates = () => {
      if (!candidateTable) return;
      const query = ($('#employerCandidateSearch')?.value || '').trim().toLowerCase();
      const status = $('#employerCandidateStatus')?.value || 'ALL';
      const filtered = employerApplications.filter(app => {
        const matchesQuery = !query || `${app.TenUngVien || ''} ${app.TieuDe || ''} ${app.TenDoanhNghiep || ''}`.toLowerCase().includes(query);
        return matchesQuery && (status === 'ALL' || app.TrangThai === status);
      });
      candidateTable.innerHTML = filtered.length ? filtered.map(app => {
        const cvUrl = getApplicationCvUrl(app);
        return `<tr>
        <td><strong>${escapeHtml(app.TenUngVien || 'Ứng viên')}</strong><br><small>${escapeHtml(app.EmailUngVien || '')}</small></td>
        <td>${escapeHtml(app.TieuDe)}</td>
        <td>${cvUrl ? `<button class="btn btn-outline" data-download-cv="${app.MaDon}"><i class="fas fa-download"></i> ${escapeHtml(app.CV || 'Tải CV')}</button>` : escapeHtml(app.CV || 'CV trong hồ sơ')}
          <br><small>Điểm AI: ${escapeHtml(app.Diem ?? aiReviewApplication(app, currentJobs.find(job => job.MaTin === app.MaTin)).score)}/100</small></td>
        <td>${renderStatusBadge(app.TrangThai)}</td>
        <td><button class="btn btn-outline" data-app-review="${app.MaDon}">Cập nhật</button>
          <button class="btn btn-outline" data-app-message="${app.MaDon}"><i class="fas fa-comment"></i> Chat</button></td>
      </tr>`;
      }).join('') : '<tr><td colspan="5">Chưa có ứng viên nào nộp CV hoặc không tìm thấy ứng viên phù hợp.</td></tr>';
    };
    const loadEmployerApplications = async () => {
      try {
        const result = await apiRequest('/api/employer/applications');
        employerApplications = Array.isArray(result.applications) && result.applications.length
          ? result.applications
          : read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      } catch (error) {
        employerApplications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      }
      renderJobs();
      renderCandidates();
    };
    loadEmployerApplications();
    if (body.dataset.employerBound) return;
    body.dataset.employerBound = 'true';
    $('#employerCandidateSearch')?.addEventListener('input', renderCandidates);
    $('#employerCandidateStatus')?.addEventListener('change', renderCandidates);
    $('#employerCreateJob')?.addEventListener('click', () => { window.location.href = 'dang-tin.html'; });
    body.addEventListener('click', event => {
      const aiButton = event.target.closest('[data-manage-job]');
      const toggleButton = event.target.closest('[data-toggle-job]');
      if (aiButton) {
        const jobId = String(aiButton.dataset.manageJob || '');
        const job = currentJobs.find(item => String(item.MaTin) === jobId);
        const related = employerApplications.filter(app =>
          String(app.MaTin) === jobId || (job?.TieuDe && app.TieuDe === job.TieuDe)
        );
        showAICandidateReview(job, related, employerApplications);
      }
      if (toggleButton) {
        const id = Number(toggleButton.dataset.toggleJob);
        const stored = read(PORTAL_KEYS.jobs, []);
        const updated = stored.map(job => job.MaTin === id
          ? { ...job, TrangThai: job.TrangThai === 'TAM_DUNG' ? 'DANG_TUYEN' : 'TAM_DUNG' }
          : job);
        write(PORTAL_KEYS.jobs, updated);
        renderJobs();
        toast('Đã cập nhật trạng thái tin tuyển dụng.');
      }
    });
    candidateTable?.addEventListener('click', event => {
      const review = event.target.closest('[data-app-review]');
      const download = event.target.closest('[data-download-cv]');
      const message = event.target.closest('[data-app-message]');
      const item = employerApplications.find(app => String(app.MaDon) === (review?.dataset.appReview || download?.dataset.downloadCv || message?.dataset.appMessage));
      if (!item) return;
      const cvUrl = getApplicationCvUrl(item);
      if (download && cvUrl) {
        const link = document.createElement('a');
        link.href = cvUrl;
        link.download = item.CV || 'ung-vien-cv';
        document.body.append(link);
        link.click();
        link.remove();
      }
      if (message) {
        const params = new URLSearchParams({
          contact: item.TenUngVien || '',
          email: item.EmailUngVien || '',
          applicationId: String(item.MaDon)
        });
        window.location.href = `chat.html?${params}`;
      }
      if (review) {
        openForm('Cập nhật ứng viên', [
          { name: 'status', label: 'Trạng thái', type: 'select', value: item.TrangThai, options: Object.entries(TRANG_THAI_DON).map(([value, info]) => ({ value, label: info.label })) },
          { name: 'interview', label: 'Lịch phỏng vấn', type: 'datetime-local', value: item.LichPhongVan || '', required: false },
          { name: 'note', label: 'Ghi chú nội bộ', type: 'textarea', value: item.GhiChuNhaTuyenDung || '', required: false }
        ], async values => {
          let updatedApp = { ...item, TrangThai: values.status, LichPhongVan: values.interview || '', GhiChuNhaTuyenDung: values.note || '' };
          try {
            const result = await apiRequest(`/api/employer/applications/${encodeURIComponent(item.MaDon)}`, {
              method: 'PATCH',
              body: JSON.stringify({
                status: values.status,
                interview: values.interview || '',
                note: values.note || ''
              })
            });
            if (result.application) updatedApp = result.application;
          } catch {
            // Fallback to localStorage in demo mode
          }
          employerApplications = employerApplications.map(app => String(app.MaDon) === String(item.MaDon) ? updatedApp : app);
          write(PORTAL_KEYS.applications, employerApplications);
          if (values.status === 'DAT') {
            syncCandidateToInternTracking(updatedApp);
          }
          addNotification('Trạng thái hồ sơ ứng tuyển đã thay đổi', item.TieuDe, 'DOI_TRANG_THAI');
          renderCandidates();
          renderJobs();
          toast('Đã cập nhật hồ sơ ứng viên.');
        });
      }
    });

    const empTrackingKey = 'hutech.lecturerInternshipTracking';
    const empSeedFlagKey = 'hutech.internSeedV2';
    const empDefaultInterns = [
      {
        id: 'trk-1',
        studentName: 'Trần Minh Anh',
        studentCode: '2180601024',
        studentEmail: 'hongdiemng12@gmail.com',
        company: 'FPT Software',
        position: 'Thực tập sinh Frontend ReactJS',
        startDate: '2026-10-01',
        endDate: '2026-12-31',
        progress: 100,
        note: 'Hoàn thành module giao diện dashboard và tối ưu API.',
        employerScore: 8.8,
        employerRating: 'Giỏi',
        employerComment: 'Chủ động học hỏi, code sạch và phối hợp nhóm tốt.'
      },
      {
        id: 'trk-2',
        studentName: 'Nguyễn Bảo Ngọc',
        studentCode: '2180602158',
        studentEmail: 'nguyenbaongoc.2180602158@gmail.com',
        company: 'VNG Corporation',
        position: 'Intern Backend Java / Spring Boot',
        startDate: '2026-09-15',
        endDate: '2026-12-15',
        progress: 100,
        note: 'Đã hoàn tất báo cáo tổng kết và được doanh nghiệp đánh giá tốt.',
        employerScore: 9.4,
        employerRating: 'Xuất sắc',
        employerComment: 'Đáp ứng tốt yêu cầu dự án thực tế, đủ điều kiện nhận offer.'
      },
      {
        id: 'trk-3',
        studentName: 'Lê Hoàng Nam',
        studentCode: '2180603312',
        studentEmail: 'lehoangnam.2180603312@gmail.com',
        company: 'Shopee Vietnam',
        position: 'Data Intern - Phân tích dữ liệu',
        startDate: '2026-10-10',
        endDate: '2027-01-10',
        progress: 55,
        note: 'Đang xây dựng báo cáo Power BI tuần 6.'
      },
      {
        id: 'trk-4',
        studentName: 'Phạm Gia Hân',
        studentCode: '2180604489',
        studentEmail: 'phamgiahan.2180604489@gmail.com',
        company: 'KMS Technology',
        position: 'QA Automation Intern',
        startDate: '2026-11-01',
        endDate: '2027-01-31',
        progress: 35,
        note: 'Cần đẩy nhanh tiến độ viết test script Selenium.'
      },
      {
        id: 'trk-5',
        studentName: 'Võ Quốc Huy',
        studentCode: '2180605120',
        studentEmail: 'voquochuy.2180605120@gmail.com',
        company: 'Viettel Solutions',
        position: 'Thực tập sinh An ninh mạng (SOC)',
        startDate: '2026-11-15',
        endDate: '2027-02-15',
        progress: 65,
        note: 'Tham gia trực giám sát log hệ thống theo ca.'
      },
      {
        id: 'trk-6',
        studentName: 'Đặng Thảo Vy',
        studentCode: '2180606214',
        studentEmail: 'dangthaovy.2180606214@gmail.com',
        company: 'Bosch Global Software',
        position: 'Embedded C/C++ Intern',
        startDate: '2026-09-20',
        endDate: '2026-12-20',
        progress: 100,
        note: 'Hoàn thành kiểm thử firmware ECU và nộp tài liệu kỹ thuật.',
        employerScore: 9.1,
        employerRating: 'Xuất sắc',
        employerComment: 'Tư duy hệ thống tốt, tuân thủ nghiêm quy trình an toàn phần mềm.'
      },
      {
        id: 'trk-7',
        studentName: 'Huỳnh Tấn Phát',
        studentCode: '2180607341',
        studentEmail: 'huynhtanphat.2180607341@gmail.com',
        company: 'NashTech Vietnam',
        position: 'Fullstack .NET / Angular Intern',
        startDate: '2026-10-05',
        endDate: '2027-01-05',
        progress: 80,
        note: 'Đã triển khai xong REST API quản lý đơn hàng và unit test.'
      },
      {
        id: 'trk-8',
        studentName: 'Bùi Khánh Linh',
        studentCode: '2180608452',
        studentEmail: 'buikhanhlinh.2180608452@gmail.com',
        company: 'MISA JSC',
        position: 'Business Analyst (BA) Intern',
        startDate: '2026-09-10',
        endDate: '2026-12-10',
        progress: 100,
        note: 'Hoàn thiện tài liệu SRS và wireframe cho phân hệ kế toán.',
        employerScore: 8.6,
        employerRating: 'Giỏi',
        employerComment: 'Giao tiếp tốt với stakeholder, tài liệu phân tích rõ ràng.'
      },
      {
        id: 'trk-9',
        studentName: 'Ngô Đức Anh',
        studentCode: '2180609518',
        studentEmail: 'ngoducanh.2180609518@gmail.com',
        company: 'Samsung R&D Vietnam',
        position: 'AI / Computer Vision Intern',
        startDate: '2026-10-15',
        endDate: '2027-01-15',
        progress: 70,
        note: 'Đang tối ưu mô hình nhận diện vật thể YOLOv8 trên thiết bị biên.'
      },
      {
        id: 'trk-10',
        studentName: 'Đỗ Ngọc Trâm',
        studentCode: '2280601105',
        studentEmail: 'dongoctram.2280601105@gmail.com',
        company: 'CMC Global',
        position: 'Cloud & DevOps Intern (AWS)',
        startDate: '2026-09-01',
        endDate: '2026-12-01',
        progress: 100,
        note: 'Thiết lập pipeline CI/CD GitHub Actions và Docker thành công.',
        employerScore: 9.0,
        employerRating: 'Xuất sắc',
        employerComment: 'Nắm bắt nhanh kiến trúc Cloud, chủ động xử lý sự cố triển khai.'
      },
      {
        id: 'trk-11',
        studentName: 'Trương Minh Quân',
        studentCode: '2280602234',
        studentEmail: 'truongminhquan.2280602234@gmail.com',
        company: 'Tiki Corporation',
        position: 'Mobile Flutter Intern',
        startDate: '2026-10-20',
        endDate: '2027-01-20',
        progress: 60,
        note: 'Hoàn thiện màn hình giỏ hàng và tích hợp thanh toán QR.'
      },
      {
        id: 'trk-12',
        studentName: 'Phan Thanh Tú',
        studentCode: '2280603367',
        studentEmail: 'phanthanhtu.2280603367@gmail.com',
        company: 'Gameloft Vietnam',
        position: 'Game Developer Intern (Unity C#)',
        startDate: '2026-11-05',
        endDate: '2027-02-05',
        progress: 45,
        note: 'Đang phát triển hệ thống nhiệm vụ ngày và tối ưu FPS trên Android.'
      },
      {
        id: 'trk-13',
        studentName: 'Lý Nhật Minh',
        studentCode: '2280604490',
        studentEmail: 'lynhatminh.2280604490@gmail.com',
        company: 'SotaTek',
        position: 'Backend Node.js / TypeScript Intern',
        startDate: '2026-09-25',
        endDate: '2026-12-25',
        progress: 100,
        note: 'Hoàn thành microservice xác thực JWT và tài liệu Swagger.',
        employerScore: 8.5,
        employerRating: 'Giỏi',
        employerComment: 'Code rõ ràng, chịu khó tiếp thu góp ý từ mentor.'
      },
      {
        id: 'trk-14',
        studentName: 'Vũ Thị Mai Phương',
        studentCode: '2280605512',
        studentEmail: 'vuthimaiphuong.2280605512@gmail.com',
        company: 'Lazada Tech Hub',
        position: 'UI/UX Product Design Intern',
        startDate: '2026-10-12',
        endDate: '2027-01-12',
        progress: 85,
        note: 'Hoàn thiện Design System Figma và kiểm thử usability với 12 người dùng.'
      },
      {
        id: 'trk-15',
        studentName: 'Nguyễn Hoàng Phúc',
        studentCode: '2280606678',
        studentEmail: 'nguyenhoangphuc.2280606678@gmail.com',
        company: 'VinBigData',
        position: 'Data Engineering Intern (Spark/SQL)',
        startDate: '2026-11-10',
        endDate: '2027-02-10',
        progress: 30,
        note: 'Đang làm quen pipeline ETL và tối ưu truy vấn BigQuery.'
      }
    ];
    const readInternTracking = () => {
      const list = read(empTrackingKey, null);
      let base = Array.isArray(list) && list.length ? [...list] : [...empDefaultInterns];
      let changed = !Array.isArray(list) || !list.length;
      if (!read(empSeedFlagKey, false)) {
        const existingIds = new Set(base.map(item => item.id));
        const existingCodes = new Set(base.map(item => String(item.studentCode || '').toLowerCase()));
        empDefaultInterns.forEach(seed => {
          if (!existingIds.has(seed.id) && !existingCodes.has(String(seed.studentCode || '').toLowerCase())) {
            base.push(seed);
            changed = true;
          }
        });
        write(empSeedFlagKey, true);
      }
      const hydrated = base.map(item => {
        const email = resolveStudentEmail(item);
        if (item.studentEmail !== email) {
          changed = true;
          return { ...item, studentEmail: email };
        }
        return item;
      });
      if (changed) write(empTrackingKey, hydrated);
      return hydrated;
    };
    let employerInterns = readInternTracking();

    const formatInternDate = isoDate => {
      if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return 'Chưa cập nhật';
      const [y, m, d] = isoDate.split('-');
      return `${d}/${m}/${y}`;
    };
    const formatInternMonth = isoDate => {
      if (!isoDate || !/^\d{4}-\d{2}/.test(isoDate)) return 'Chưa rõ tháng';
      const [y, m] = isoDate.slice(0, 7).split('-');
      return `Tháng ${m}/${y}`;
    };

    const internTableEl = $('#employerInternTable');
    const internSearchEl = $('#employerInternSearch');
    const internFilterEl = $('#employerInternFilter');

    const renderEmployerInterns = () => {
      if (!internTableEl) return;
      employerInterns = readInternTracking();
      const kw = (internSearchEl?.value || '').trim().toLowerCase();
      const flt = internFilterEl?.value || 'ALL';
      const filtered = employerInterns.filter(item => {
        const matchKw = !kw || [item.studentName, item.studentCode, item.studentEmail, item.company, item.position, item.note, item.employerComment]
          .join(' ').toLowerCase().includes(kw);
        const pct = Number(item.progress) || 0;
        const hasGrade = item.employerScore != null && item.employerScore !== '';
        const matchFlt = flt === 'ALL'
          || (flt === 'ACTIVE' && pct < 100)
          || (flt === 'DONE' && pct >= 100)
          || (flt === 'UNGRADED' && !hasGrade)
          || (flt === 'GRADED' && hasGrade);
        return matchKw && matchFlt;
      });
      internTableEl.innerHTML = filtered.length ? filtered.map(item => {
        const pct = Math.max(0, Math.min(100, Number(item.progress) || 0));
        const pill = pct >= 100 ? { cls: 'is-done', label: 'Hoàn thành' }
          : pct < 40 ? { cls: 'is-warning', label: 'Cần hỗ trợ' }
            : { cls: 'is-active', label: 'Đang thực tập' };
        const hasEmpGrade = item.employerScore != null && item.employerScore !== '';
        const evalHtml = hasEmpGrade
          ? `<strong>${escapeHtml(item.employerScore)}/10</strong>${item.employerRating ? ` · <span class="intern-pill is-done">${escapeHtml(item.employerRating)}</span>` : ''}${item.sentToLecturer ? ' <span class="intern-pill is-active"><i class="fas fa-check"></i> Đã gửi về GV</span>' : ' <span class="intern-pill is-warning">Chưa gửi về GV</span>'}${item.employerComment ? `<br><small>${escapeHtml(item.employerComment)}</small>` : ''}`
          : '<small style="color:#64748b;">Chưa đánh giá</small>';
        const emailText = resolveStudentEmail(item);
        return `<tr>
          <td>
            <strong>${escapeHtml(item.studentName)}</strong>
            <br><small>MSSV: ${escapeHtml(item.studentCode || 'Chưa cập nhật')}</small>
            <br><small style="color:#0369a1;word-break:break-all;"><i class="far fa-envelope"></i> ${escapeHtml(emailText)}</small>
          </td>
          <td><strong>${escapeHtml(item.company || 'Doanh nghiệp')}</strong><br><small>${escapeHtml(item.position || 'Thực tập sinh CNTT')}</small></td>
          <td>
            <div>${escapeHtml(formatInternDate(item.startDate))} &rarr; ${escapeHtml(formatInternDate(item.endDate))}</div>
            <span class="intern-date-badge"><i class="far fa-calendar-alt"></i> ${escapeHtml(formatInternMonth(item.startDate))}</span>
          </td>
          <td style="min-width:165px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;">
              <strong>${pct}%</strong>
              <span class="intern-pill ${pill.cls}">${pill.label}</span>
            </div>
            <div class="intern-progress-track"><span style="width:${pct}%"></span></div>
            ${item.note ? `<small>${escapeHtml(item.note)}</small>` : ''}
          </td>
          <td>${evalHtml}</td>
          <td>
            <button type="button" class="btn btn-outline" data-emp-intern-progress="${escapeHtml(item.id)}"><i class="fas fa-tasks"></i> Tiến độ</button>
            <button type="button" class="btn btn-primary" data-emp-intern-eval="${escapeHtml(item.id)}"><i class="fas fa-star"></i> ${hasEmpGrade ? 'Sửa & Gửi GV' : 'Chấm & Gửi về GV'}</button>
            ${hasEmpGrade ? `<button type="button" class="btn btn-outline" data-emp-send-lecturer="${escapeHtml(item.id)}"><i class="fas fa-paper-plane"></i> ${item.sentToLecturer ? 'Gửi lại về GV' : 'Gửi điểm về GV'}</button>` : ''}
          </td>
        </tr>`;
      }).join('') : '<tr><td colspan="6">Không có thực tập sinh nào phù hợp với bộ lọc.</td></tr>';
    };

    function syncCandidateToInternTracking(app) {
      if (!app) return;
      const list = readInternTracking();
      const exists = list.some(t => t.studentName.toLowerCase() === String(app.TenUngVien || '').toLowerCase()
        && t.company.toLowerCase() === String(app.TenDoanhNghiep || '').toLowerCase());
      if (exists) return;
      const today = new Date().toISOString().slice(0, 10);
      const end = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
      const next = [{
        id: `trk-${Date.now()}`,
        studentName: app.TenUngVien || 'Sinh viên',
        studentCode: app.MaSV || 'Đang cập nhật',
        company: app.TenDoanhNghiep || 'FPT Software',
        position: app.TieuDe || 'Thực tập sinh CNTT',
        startDate: today,
        endDate: end,
        progress: 10,
        note: 'Vừa được doanh nghiệp tiếp nhận thực tập.'
      }, ...list];
      write(empTrackingKey, next);
      renderEmployerInterns();
    }

    renderEmployerInterns();
    fetch('/api/evaluations/my-internships', { credentials: 'same-origin' })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!Array.isArray(data?.internships) || !data.internships.length) return;
        const local = readInternTracking();
        let changed = false;
        const merged = [...local];
        data.internships.forEach(srv => {
          const empEv = srv.evaluations?.employer;
          const lecEv = srv.evaluations?.lecturer;
          const idx = merged.findIndex(item =>
            (item.serverId && item.serverId === srv.id)
            || (item.studentCode && srv.studentNumber && String(item.studentCode).toLowerCase() === String(srv.studentNumber).toLowerCase())
            || (item.studentEmail && srv.studentEmail && String(item.studentEmail).toLowerCase() === String(srv.studentEmail).toLowerCase())
          );
          if (idx >= 0) {
            merged[idx] = {
              ...merged[idx],
              serverId: srv.id,
              studentEmail: srv.studentEmail || merged[idx].studentEmail,
              ...(srv.status === 'HOAN_THANH' ? { progress: 100 } : {}),
              ...(empEv ? { employerScore: empEv.score, employerComment: empEv.comments || merged[idx].employerComment, sentToLecturer: true } : {}),
              ...(lecEv ? { lecturerScore: lecEv.score, lecturerComment: lecEv.comments || merged[idx].lecturerComment } : {})
            };
            changed = true;
          } else {
            merged.unshift({
              id: `srv-${srv.id}`,
              serverId: srv.id,
              studentName: srv.studentName,
              studentCode: srv.studentNumber || '',
              studentEmail: srv.studentEmail || '',
              company: srv.companyName,
              position: 'Thực tập sinh CNTT',
              startDate: srv.startsOn,
              endDate: srv.endsOn,
              progress: srv.status === 'HOAN_THANH' ? 100 : (srv.latestProgress ?? 50),
              note: '',
              ...(empEv ? { employerScore: empEv.score, employerComment: empEv.comments || '', sentToLecturer: true } : {}),
              ...(lecEv ? { lecturerScore: lecEv.score, lecturerComment: lecEv.comments || '' } : {})
            });
            changed = true;
          }
        });
        if (changed) {
          write(empTrackingKey, merged);
          renderEmployerInterns();
        }
      })
      .catch(() => {});
    internSearchEl?.addEventListener('input', renderEmployerInterns);
    internFilterEl?.addEventListener('change', renderEmployerInterns);

    $('#employerExportInternCsv')?.addEventListener('click', () => {
      const list = readInternTracking();
      const header = ['Sinh viên', 'MSSV', 'Email sinh viên', 'Công ty', 'Vị trí', 'Ngày bắt đầu', 'Ngày kết thúc', 'Tiến độ (%)', 'Ghi chú tiến độ', 'Điểm DN', 'Xếp loại', 'Nhận xét DN'];
      const rows = list.map(item => [
        item.studentName || '',
        item.studentCode || '',
        resolveStudentEmail(item),
        item.company || '',
        item.position || '',
        formatInternDate(item.startDate),
        formatInternDate(item.endDate),
        `${Math.max(0, Math.min(100, Number(item.progress) || 0))}%`,
        item.note || '',
        item.employerScore != null && item.employerScore !== '' ? item.employerScore : '',
        item.employerRating || '',
        item.employerComment || ''
      ]);
      const csv = [header, ...rows].map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'danh-sach-thuc-tap-sinh.csv';
      link.click();
      URL.revokeObjectURL(url);
      toast('Đã xuất file CSV danh sách thực tập sinh.');
    });

    $('#employerAddInternBtn')?.addEventListener('click', () => {
      openForm('Thêm sinh viên thực tập mới', [
        { name: 'studentName', label: 'Họ tên sinh viên', type: 'text' },
        { name: 'studentCode', label: 'MSSV', type: 'text' },
        { name: 'studentEmail', label: 'Gmail sinh viên (nhận thông báo)', type: 'email', required: false, value: '' },
        { name: 'company', label: 'Tên doanh nghiệp', type: 'text', value: 'FPT Software' },
        { name: 'position', label: 'Vị trí thực tập', type: 'text', value: 'Thực tập sinh CNTT' },
        { name: 'startDate', label: 'Ngày bắt đầu', type: 'date', value: '2026-10-01' },
        { name: 'endDate', label: 'Ngày kết thúc', type: 'date', value: '2026-12-31' },
        { name: 'progress', label: 'Tiến độ ban đầu (%)', type: 'number', value: '15' },
        { name: 'note', label: 'Ghi chú công việc', type: 'textarea', required: false, value: '' }
      ], async values => {
        const pct = Math.max(0, Math.min(100, Number(values.progress) || 0));
        const studentEmail = (values.studentEmail || '').trim();
        const next = [{
          id: `trk-${Date.now()}`,
          studentName: values.studentName.trim(),
          studentCode: values.studentCode.trim(),
          studentEmail,
          company: values.company.trim() || 'FPT Software',
          position: values.position.trim() || 'Thực tập sinh CNTT',
          startDate: values.startDate,
          endDate: values.endDate,
          progress: pct,
          note: (values.note || '').trim()
        }, ...readInternTracking()];
        write(empTrackingKey, next);
        renderEmployerInterns();
        toast(`Đã thêm ${values.studentName.trim()} vào danh sách thực tập.`);
        if (studentEmail) {
          await sendStudentGmailNotification({
            to: studentEmail,
            studentName: values.studentName.trim(),
            company: values.company.trim() || 'FPT Software',
            position: values.position.trim() || 'Thực tập sinh CNTT',
            type: 'ACCEPTED',
            startDate: formatInternDate(values.startDate),
            endDate: formatInternDate(values.endDate),
            note: (values.note || '').trim()
          });
        }
      });
    });

    internTableEl?.addEventListener('click', event => {
      const progressBtn = event.target.closest('[data-emp-intern-progress]');
      if (progressBtn) {
        const list = readInternTracking();
        const record = list.find(item => item.id === progressBtn.dataset.empInternProgress);
        if (!record) return;
        openForm(`Cập nhật tiến độ: ${record.studentName}`, [
          { name: 'studentEmail', label: 'Gmail sinh viên (gửi thông báo)', type: 'email', required: false, value: record.studentEmail || 'hongdiemng12@gmail.com' },
          { name: 'startDate', label: 'Ngày bắt đầu', type: 'date', value: record.startDate || '2026-10-01' },
          { name: 'endDate', label: 'Ngày kết thúc', type: 'date', value: record.endDate || '2026-12-31' },
          { name: 'progress', label: 'Tiến độ hoàn thành (0-100%)', type: 'number', value: String(record.progress ?? 0) },
          { name: 'note', label: 'Ghi chú theo dõi tiến độ', type: 'textarea', required: false, value: record.note || '' }
        ], async values => {
          const pct = Math.max(0, Math.min(100, Number(values.progress) || 0));
          const studentEmail = (values.studentEmail || '').trim();
          const updated = list.map(item => item.id === record.id
            ? { ...item, studentEmail, startDate: values.startDate, endDate: values.endDate, progress: pct, note: (values.note || '').trim() }
            : item);
          write(empTrackingKey, updated);
          renderEmployerInterns();
          addNotification('Doanh nghiệp cập nhật tiến độ thực tập', `${record.studentName}: ${pct}%`);
          toast(`Đã cập nhật tiến độ ${pct}% cho ${record.studentName}.`);
          if (studentEmail) {
            await sendStudentGmailNotification({
              to: studentEmail,
              studentName: record.studentName,
              company: record.company || 'Doanh nghiệp',
              position: record.position || 'Thực tập sinh CNTT',
              type: 'PROGRESS',
              progress: pct,
              startDate: formatInternDate(values.startDate),
              endDate: formatInternDate(values.endDate),
              note: (values.note || '').trim()
            });
          }
        });
        return;
      }

      const sendToLecturer = async (record, score, rating, comments, studentEmail) => {
        const res = await fetch('/api/evaluations/sync', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: record.studentName,
            studentNumber: record.studentCode,
            studentEmail,
            companyName: record.company || 'Doanh nghiệp',
            startsOn: record.startDate,
            endsOn: record.endDate,
            completed: true,
            score,
            comments
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Không thể gửi điểm về Giảng viên. Vui lòng đăng nhập tài khoản Doanh nghiệp.');
        const current = readInternTracking();
        const nextList = current.map(item => item.id === record.id
          ? {
            ...item,
            serverId: data.internship?.id || item.serverId,
            studentEmail: studentEmail || item.studentEmail,
            progress: 100,
            employerScore: score,
            employerRating: rating || item.employerRating,
            employerComment: comments,
            sentToLecturer: true,
            sentToLecturerAt: new Date().toISOString()
          }
          : item);
        write(empTrackingKey, nextList);
        renderEmployerInterns();
        const lecturerName = data.internship?.lecturerName ? ` (${data.internship.lecturerName})` : '';
        addNotification('Doanh nghiệp đã gửi đánh giá về Giảng viên', `${record.studentName}: ${score}/10`);
        toast(`Đã gửi điểm Doanh nghiệp (${score}/10) về Giảng viên hướng dẫn${lecturerName}!`);
      };

      const sendLecBtn = event.target.closest('[data-emp-send-lecturer]');
      if (sendLecBtn) {
        const list = readInternTracking();
        const record = list.find(item => item.id === sendLecBtn.dataset.empSendLecturer);
        if (!record || record.employerScore == null || record.employerScore === '') return;
        const origHtml = sendLecBtn.innerHTML;
        sendLecBtn.disabled = true;
        sendLecBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang gửi...';
        sendToLecturer(
          record,
          Number(record.employerScore),
          record.employerRating || '',
          record.employerComment || '',
          resolveStudentEmail(record)
        ).catch(err => toast(err.message, 'error'))
          .finally(() => {
            sendLecBtn.disabled = false;
            sendLecBtn.innerHTML = origHtml;
          });
        return;
      }

      const evalBtn = event.target.closest('[data-emp-intern-eval]');
      if (evalBtn) {
        const list = readInternTracking();
        const record = list.find(item => item.id === evalBtn.dataset.empInternEval);
        if (!record) return;
        openForm(`Chấm điểm & Gửi về Giảng viên: ${record.studentName}`, [
          { name: 'studentEmail', label: 'Email sinh viên', type: 'email', required: false, value: record.studentEmail || 'hongdiemng12@gmail.com' },
          { name: 'score', label: 'Điểm đánh giá của Doanh nghiệp (0-10)', type: 'number', value: record.employerScore ?? '' },
          {
            name: 'rating',
            label: 'Xếp loại',
            type: 'select',
            value: record.employerRating || 'Giỏi',
            options: [
              { value: 'Xuất sắc', label: 'Xuất sắc' },
              { value: 'Giỏi', label: 'Giỏi' },
              { value: 'Khá', label: 'Khá' },
              { value: 'Trung bình', label: 'Trung bình' },
              { value: 'Cần cố gắng', label: 'Cần cố gắng' }
            ]
          },
          { name: 'comment', label: 'Nhận xét của doanh nghiệp (gửi về Giảng viên)', type: 'textarea', required: false, value: record.employerComment || '' }
        ], async values => {
          const score = Math.max(0, Math.min(10, Number(values.score)));
          if (!Number.isFinite(score)) {
            toast('Điểm đánh giá không hợp lệ (0-10).', 'error');
            return;
          }
          const studentEmail = (values.studentEmail || '').trim();
          const comments = (values.comment || '').trim();
          try {
            await sendToLecturer(record, score, values.rating, comments, studentEmail);
          } catch (err) {
            const updated = list.map(item => item.id === record.id
              ? { ...item, studentEmail, progress: 100, employerScore: score, employerRating: values.rating, employerComment: comments }
              : item);
            write(empTrackingKey, updated);
            renderEmployerInterns();
            toast(err.message, 'error');
          }
        });
      }
    });
    $('#employerExportApplicants')?.addEventListener('click', () => {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast('Trình duyệt đã chặn cửa sổ xuất PDF. Hãy cho phép cửa sổ bật lên rồi thử lại.');
        return;
      }
      const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      const rows = employerApplications.map(app => `<tr>
        <td>${escape(app.TenUngVien || 'Ứng viên')}</td>
        <td>${escape(app.TieuDe || '')}</td>
        <td>${escape(app.TenDoanhNghiep || '')}</td>
        <td>${escape(app.CV || 'CV trong hồ sơ')}</td>
        <td>${escape(TRANG_THAI_DON[app.TrangThai]?.label || app.TrangThai || '')}</td>
        <td>${escape(app.LichPhongVan || '')}</td>
      </tr>`).join('');
      printWindow.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8">
        <title>Danh sách ứng viên</title><style>
          body{font:13px Arial,sans-serif;color:#172b4d;padding:24px}h1{font-size:21px;margin:0 0 8px}
          p{color:#52627a;margin:0 0 18px}table{border-collapse:collapse;width:100%}
          th,td{border:1px solid #d7dee8;padding:8px;text-align:left;overflow-wrap:anywhere}
          th{background:#edf3f8}tr{break-inside:avoid}@page{size:A4 landscape;margin:12mm}
        </style></head><body><h1>Danh sách ứng viên</h1>
        <p>Tổng số: ${employerApplications.length} ứng viên · Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}</p>
        <table><thead><tr><th>Ứng viên</th><th>Vị trí</th><th>Doanh nghiệp</th><th>CV</th><th>Trạng thái</th><th>Lịch phỏng vấn</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="6">Chưa có ứng viên.</td></tr>'}</tbody></table>
        <script>window.addEventListener('load',()=>setTimeout(()=>window.print(),200));</script>
        </body></html>`);
      printWindow.document.close();
    });
  }

  function initAdminDashboard() {
    if (!location.pathname.endsWith('/admin.html')) return;
    const moderationTable = $('#adminModerationTable');
    const userTable = $('#adminUserTable');
    const applicationTable = $('#adminApplicationTable');
    if (!moderationTable || !userTable || !applicationTable) return;
    const adminViewIds = ['adminDashboard', 'adminModeration', 'adminAccounts', 'adminApplications'];
    const activateAdminView = (viewId, updateHash = false) => {
      const targetId = adminViewIds.includes(viewId) ? viewId : 'adminDashboard';
      adminViewIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.hidden = id !== targetId;
      });
      $$('.admin-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.adminView === targetId);
      });
      if (updateHash) {
        history.replaceState(null, '', `${location.pathname}${location.search}#${targetId}`);
      }
    };
    $$('.admin-tab').forEach(tab => {
      tab.addEventListener('click', () => activateAdminView(tab.dataset.adminView, true));
    });
    const syncAdminViewFromHash = () => {
      const hashId = location.hash.slice(1);
      activateAdminView(adminViewIds.includes(hashId) ? hashId : 'adminDashboard', false);
    };
    window.addEventListener('hashchange', syncAdminViewFromHash);
    syncAdminViewFromHash();

    let users = read(PORTAL_KEYS.users, []);
    let applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
    const syncApplicationsFromApi = async () => {
      try {
        const result = await apiRequest('/api/employer/applications');
        if (Array.isArray(result.applications) && result.applications.length) {
          const localApps = read(PORTAL_KEYS.applications, []);
          const byId = new Map();
          localApps.forEach(a => byId.set(String(a.MaDon), a));
          result.applications.forEach(a => byId.set(String(a.MaDon), a));
          applications = Array.from(byId.values());
          write(PORTAL_KEYS.applications, applications);
          render();
        }
      } catch {
        // Fallback to localStorage data
      }
    };
    const renderStats = () => {
      users = read(PORTAL_KEYS.users, []);
      applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      const counts = {
        students: users.filter(user => user.role === 'student').length,
        companies: new Set([
          ...DOANH_NGHIEP.map(company => company.TenDoanhNghiep.toLowerCase()),
          ...users.filter(user => user.role === 'employer').map(user => String(user.name || user.email).toLowerCase())
        ]).size,
        jobs: jobs().filter(job => job.TrangThai === 'DANG_TUYEN').length,
        applications: applications.length
      };
      Object.entries(counts).forEach(([key, value]) => {
        const element = $(`[data-admin-stat="${key}"]`);
        if (element) element.textContent = value.toLocaleString('vi-VN');
      });
    };
    const renderModeration = () => {
      const allJobsList = jobs();
      const pending = allJobsList.filter(job => job.TrangThai === 'CHO_DUYET');
      const pendingCount = $('#adminPendingCount');
      if (pendingCount) pendingCount.textContent = `${pending.length} chờ duyệt`;
      moderationTable.innerHTML = pending.length ? pending.map(job => `<tr>
        <td>Tin tuyển dụng</td><td>${escapeHtml(job.TieuDe)} · ${escapeHtml(job.TenDoanhNghiep)}</td>
        <td><span class="badge-status cho-duyet">Chờ duyệt</span></td>
        <td><button class="btn btn-primary" data-admin-approve="${job.MaTin}">Duyệt</button>
          <button class="btn btn-outline" data-admin-reject="${job.MaTin}">Từ chối</button></td></tr>`).join('') :
        '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:20px;">Không có tin tuyển dụng chờ duyệt.</td></tr>';
    };
    const renderUsers = () => {
      users = read(PORTAL_KEYS.users, []);
      const query = ($('#adminUserSearch')?.value || '').trim().toLowerCase();
      const filtered = users.filter(account => `${account.name || ''} ${account.email || ''} ${account.role || ''}`.toLowerCase().includes(query));
      const count = $('#adminUserCount');
      if (count) count.textContent = `${filtered.length} / ${users.length} tài khoản`;
      userTable.innerHTML = filtered.length ? filtered.map(account => {
        const currentUser = (() => {
          try { return JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { return null; }
        })();
        const isSelf = currentUser?.email === account.email;
        const fixedAdmin = account.role === 'admin' && account.email === 'admin@gmail.com';
        return `<tr>
          <td><strong>${escapeHtml(account.name || 'Người dùng')}</strong></td><td>${escapeHtml(account.email)}</td>
          <td>${escapeHtml({ student: 'Sinh viên', employer: 'Doanh nghiệp', lecturer: 'Giảng viên', admin: 'Admin' }[account.role] || account.role)}</td>
          <td>${account.disabled ? '<span class="badge-status khong-dat">Đã khóa</span>' : '<span class="badge-status dat">Đang hoạt động</span>'}</td>
          <td>${isSelf || fixedAdmin ? '<span>Không thể khóa</span>' : `<button class="btn btn-outline" data-admin-toggle-user="${escapeHtml(account.email)}">${account.disabled ? 'Mở khóa' : 'Khóa tài khoản'}</button>`}</td>
        </tr>`;
      }).join('') : '<tr><td colspan="5">Không tìm thấy tài khoản.</td></tr>';
    };
    const renderApplications = () => {
      applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      const status = $('#adminApplicationStatus')?.value || 'ALL';
      const filtered = status === 'ALL' ? applications : applications.filter(item => item.TrangThai === status);
      applicationTable.innerHTML = filtered.length ? filtered.map(item => `<tr>
        <td>${escapeHtml(item.TenUngVien || 'Sinh viên')}</td><td>${escapeHtml(item.TieuDe)}</td><td>${escapeHtml(item.TenDoanhNghiep)}</td>
        <td>${item.Diem == null ? 'Chưa chấm' : `${escapeHtml(item.Diem)}/100`}</td><td>${renderStatusBadge(item.TrangThai)}</td>
      </tr>`).join('') : '<tr><td colspan="5">Không có đơn ứng tuyển phù hợp.</td></tr>';
    };
    const render = () => { renderStats(); renderModeration(); renderUsers(); renderApplications(); };
    render();
    syncApplicationsFromApi();
    $('#adminUserSearch')?.addEventListener('input', renderUsers);
    $('#adminApplicationStatus')?.addEventListener('change', renderApplications);
    moderationTable.addEventListener('click', event => {
      const approve = event.target.closest('[data-admin-approve]');
      const reject = event.target.closest('[data-admin-reject]');
      const action = approve || reject;
      if (!action) return;
      const status = approve ? 'DANG_TUYEN' : 'TU_CHOI';
      const id = Number(approve?.dataset.adminApprove || reject?.dataset.adminReject);
      const customJobs = read(PORTAL_KEYS.jobs, []);
      const job = customJobs.find(item => item.MaTin === id);
      const updated = customJobs.map(item => item.MaTin === id ? { ...item, TrangThai: status } : item);
      write(PORTAL_KEYS.jobs, updated);
      addNotification(approve ? 'Tin tuyển dụng đã được duyệt' : 'Tin tuyển dụng bị từ chối', job?.TieuDe || '');
      toast(approve ? 'Đã duyệt tin tuyển dụng.' : 'Đã từ chối tin tuyển dụng.');
      render();
    });
    userTable.addEventListener('click', event => {
      const button = event.target.closest('[data-admin-toggle-user]');
      if (!button) return;
      const email = button.dataset.adminToggleUser;
      const updated = users.map(account => account.email === email ? { ...account, disabled: !account.disabled } : account);
      write(PORTAL_KEYS.users, updated);
      toast(updated.find(account => account.email === email)?.disabled ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.');
      renderUsers();
    });
    $('#adminExportUsers')?.addEventListener('click', () => {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast('Trình duyệt đã chặn cửa sổ xuất PDF. Hãy cho phép cửa sổ bật lên rồi thử lại.');
        return;
      }
      const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      const roleNames = { student: 'Sinh viên', employer: 'Doanh nghiệp', lecturer: 'Giảng viên', admin: 'Admin' };
      const rows = users.map(account => `<tr>
        <td>${escape(account.name || '')}</td>
        <td>${escape(account.email || '')}</td>
        <td>${escape(roleNames[account.role] || account.role || '')}</td>
        <td>${account.disabled ? 'Đã khóa' : 'Đang hoạt động'}</td>
      </tr>`).join('');
      printWindow.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8">
        <title>Danh sách tài khoản người dùng</title><style>
          body{font:14px Arial,sans-serif;color:#172b4d;padding:28px}h1{font-size:22px;margin:0 0 8px}
          p{color:#52627a;margin:0 0 18px}table{border-collapse:collapse;width:100%}
          th,td{border:1px solid #d7dee8;padding:9px 10px;text-align:left;overflow-wrap:anywhere}
          th{background:#edf3f8}tr{break-inside:avoid}@page{size:A4 portrait;margin:14mm}
        </style></head><body><h1>Danh sách tài khoản người dùng</h1>
        <p>Tổng số: ${users.length} tài khoản · Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}</p>
        <table><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4">Chưa có tài khoản.</td></tr>'}</tbody></table>
        <script>window.addEventListener('load',()=>setTimeout(()=>window.print(),200));</script>
        </body></html>`);
      printWindow.document.close();
    });
  }

  function initCompanyDirectory() {
    const container = $('#company-list');
    if (!container) return;
    const customJobs = read(PORTAL_KEYS.jobs, []).filter(job => job.TrangThai === 'DANG_TUYEN');
    const companies = [...new Map(customJobs.map(job => [job.MaDoanhNghiep, job])).values()];
    companies.forEach(job => {
      const card = document.createElement('article');
      card.className = 'company-card';
      card.innerHTML = `<img src="${escapeHtml(job.LinkLogo)}" class="company-logo" alt="">
        <h3>${escapeHtml(job.TenDoanhNghiep)}</h3><p><i class="fas fa-map-marker-alt"></i> ${escapeHtml(job.TenTinhThanh)}</p>
        <p class="so-tin">${customJobs.filter(item => item.MaDoanhNghiep === job.MaDoanhNghiep).length} tin đang tuyển</p>
        <div style="display:grid;gap:8px;margin-top:12px;">
          <a href="viec-lam.html?company=${job.MaDoanhNghiep}" class="btn btn-outline" style="width:100%;justify-content:center;">Xem việc làm</a>
          ${job.LinkFanpage ? `<a href="${escapeHtml(job.LinkFanpage)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="width:100%;justify-content:center;"><i class="fab fa-facebook"></i> Fanpage công ty</a>` : ''}
        </div>`;
      container.append(card);
    });
  }

  function initProfile() {
    const grid = $('.profile-grid');
    if (!grid) return;
    const cards = $$('.profile-card', grid);
    const getActiveProfileKey = () => {
      try {
        const user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null');
        if (typeof user?.email === 'string' && user.email.trim()) {
          return `${PORTAL_KEYS.profile}.${encodeURIComponent(user.email.trim().toLowerCase())}`;
        }
      } catch { /* Use the shared profile key when no valid session is available. */ }
      return PORTAL_KEYS.profile;
    };
    const profileKey = getActiveProfileKey();
    const isProfileRecord = value => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0;
    const hasPersonalDetails = record => {
      const info = record?.['Thông tin cá nhân'];
      if (!info || typeof info !== 'object') return false;
      return Boolean(info.fullName || info.mssv || info.email || info.field0 || info.field1 || info.field2 || info.field3 || info.field4 || info.field5);
    };
    const getProfileScore = record => {
      if (!isProfileRecord(record)) return -1;
      const ts = Number(record._updatedAt || 0);
      if (Number.isFinite(ts) && ts > 0) return ts;
      return hasPersonalDetails(record) ? 2 : 1;
    };

    const activeUser = (() => {
      try {
        return JSON.parse(localStorage.getItem('HUTECH IT_user') || sessionStorage.getItem('HUTECH IT_user') || 'null');
      } catch {
        return null;
      }
    })();

    const savedForUser = read(profileKey, null);
    let state = isProfileRecord(savedForUser) ? { ...savedForUser } : {};

    const saveProfileState = () => {
      const currentKey = getActiveProfileKey();
      state._updatedAt = Date.now();
      write(currentKey, state);
    };

    const updateAvatar = (card, fullName) => {
      const img = $('.profile-avatar', card);
      if (img && fullName && fullName.trim()) {
        img.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName.trim())}&background=00b14f&color=fff&size=100`;
      }
    };

    const renderItems = (list, items) => {
      if (list.classList.contains('skill-tags')) {
        list.innerHTML = items.map(line => `<span class="skill-tag">${escapeHtml(line)}</span>`).join('');
      } else if (list.classList.contains('project-list')) {
        list.innerHTML = items.map(line => `<div class="project-item"><h4>${escapeHtml(line)}</h4></div>`).join('');
      } else {
        list.innerHTML = items.map(line => `<li>${escapeHtml(line)}</li>`).join('');
      }
    };
    cards.forEach(card => {
      const heading = $('.card-header h3', card)?.textContent.replace(/^[^\p{L}]*/u, '').trim();
      const button = $('.btn-sm-edit', card);
      if (!button) return;
      button.addEventListener('click', () => {
        if (heading === 'Thông tin cá nhân' || heading === 'Nguyện vọng thực tập') {
          const rows = $$('.info-row', card);
          const fields = rows.map((row, index) => ({
            name: `field${index}`, label: $('span', row)?.textContent || `Thông tin ${index + 1}`,
            value: $('strong', row)?.textContent.trim() || ''
          }));
          if (heading === 'Thông tin cá nhân') {
            fields.unshift({ name: 'fullName', label: 'Họ và tên', value: $('.profile-avatar-row h2', card)?.textContent.trim() || '' });
            fields.splice(1, 0, {
              name: 'mssv', label: 'MSSV',
              value: ($('.profile-avatar-row .mssv', card)?.textContent || '').replace(/^MSSV:\s*/i, '').trim()
            });
            fields.splice(2, 0, {
              name: 'email', label: 'Email',
              value: $('.profile-avatar-row .email', card)?.textContent.trim().split(/\s+/).pop() || ''
            });
          }
          openForm('Chỉnh sửa ' + heading.toLowerCase(), fields, values => {
            const name = values.fullName;
            if (name) {
              $('.profile-avatar-row h2', card).textContent = name;
              updateAvatar(card, name);
            }
            if (values.mssv && $('.profile-avatar-row .mssv', card)) {
              $('.profile-avatar-row .mssv', card).textContent = `MSSV: ${values.mssv.trim()}`;
            }
            if (values.email) $('.profile-avatar-row .email', card).innerHTML = `<i class="fas fa-envelope"></i> ${escapeHtml(values.email)}`;
            rows.forEach((row, index) => { $('strong', row).textContent = values[`field${index}`]; });
            state[heading] = values;
            saveProfileState();
            if (heading === 'Thông tin cá nhân') {
              const addrRowIndex = rows.findIndex(r => /địa chỉ/i.test($('span', r)?.textContent || ''));
              const newAddr = addrRowIndex >= 0 ? String(values[`field${addrRowIndex}`] || '').trim() : '';
              const gpsInput = $('#studentAddressInput');
              const geocodeBtn = $('#btnGeocodeAddress');
              if (newAddr && newAddr !== 'Chưa cập nhật' && gpsInput) {
                gpsInput.value = newAddr;
                if (geocodeBtn) geocodeBtn.click();
              }
            }
            toast('Đã lưu hồ sơ.');
          });
          return;
        }
        const list = $('.skill-tags, .project-list, .simple-list', card);
        const original = list ? [...list.children].map(item => item.innerText.replace(/\s+/g, ' ').trim()).join('\n') : '';
        openForm('Cập nhật ' + (heading || 'thông tin'), [{
          name: 'items', label: 'Mỗi nội dung một dòng', type: 'textarea', value: original, required: false
        }], values => {
          const lines = values.items.split('\n').map(line => line.trim()).filter(Boolean);
          if (list) renderItems(list, lines);
          state[heading || 'other'] = lines;
          saveProfileState();
          toast('Đã cập nhật hồ sơ.');
        });
      });
    });
    const applyUserToProfileCards = (userObj) => {
      cards.forEach(card => {
        const heading = $('.card-header h3', card)?.textContent.replace(/^[^\p{L}]*/u, '').trim();
        const saved = state[heading];
        if (heading === 'Thông tin cá nhân') {
          const displayName = saved?.fullName || userObj?.name || 'Sinh viên';
          const displayMssv = saved?.mssv || userObj?.studentNumber || userObj?.student_number || 'Chưa cập nhật';
          const displayEmail = saved?.email || userObj?.email || 'Chưa cập nhật';
          const nameEl = $('.profile-avatar-row h2', card);
          const mssvEl = $('.profile-avatar-row .mssv', card);
          const emailEl = $('.profile-avatar-row .email', card);
          if (nameEl) nameEl.textContent = displayName;
          updateAvatar(card, displayName);
          if (mssvEl) mssvEl.textContent = `MSSV: ${displayMssv}`;
          if (emailEl) emailEl.innerHTML = `<i class="fas fa-envelope"></i> ${escapeHtml(displayEmail)}`;
          $$('.info-row', card).forEach((row, index) => {
            const val = saved?.[`field${index}`];
            $('strong', row).textContent = val && val.trim() ? val : 'Chưa cập nhật';
          });
        } else if (heading === 'Nguyện vọng thực tập') {
          $$('.info-row', card).forEach((row, index) => {
            const val = saved?.[`field${index}`];
            if (val && val.trim()) {
              $('strong', row).textContent = val;
            } else if (!saved) {
              $('strong', row).textContent = 'Chưa cập nhật';
            }
          });
        } else if (Array.isArray(saved)) {
          const list = $('.skill-tags, .project-list, .simple-list', card);
          if (list) renderItems(list, saved);
        }
      });
    };

    applyUserToProfileCards(activeUser);
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data?.user) {
          const serverKey = data.user.email
            ? `${PORTAL_KEYS.profile}.${encodeURIComponent(String(data.user.email).trim().toLowerCase())}`
            : profileKey;
          const serverSaved = read(serverKey, null);
          if (isProfileRecord(serverSaved)) state = { ...serverSaved };
          applyUserToProfileCards(data.user);
        }
      })
      .catch(() => {});
  }

  function initCVs() {
    const grid = $('.cv-grid');
    if (!grid) return;
    const SAMPLE_CV_TEMPLATES = [
      {
        templateId: 'frontend-intern',
        name: 'CV Frontend Developer Intern (Mẫu chuẩn ATS)',
        type: 'PDF',
        role: 'Frontend Developer Intern',
        tag: 'Frontend / Web',
        summary: 'Sinh viên năm cuối Kỹ thuật phần mềm có nền tảng vững về ReactJS, TypeScript, Tailwind CSS và tối ưu hiệu năng giao diện web.',
        fullName: 'Nguyễn Minh Quân',
        email: 'minhquan.fe@hutech.edu.vn',
        phone: '0912 345 678',
        location: 'Quận Bình Thạnh, TP. Hồ Chí Minh',
        github: 'github.com/minhquan-dev',
        gpa: '3.52',
        major: 'Kỹ thuật phần mềm (2022 – 2026)',
        skills: ['JavaScript', 'TypeScript', 'ReactJS', 'Next.js', 'HTML/CSS', 'Tailwind CSS', 'Redux', 'REST API', 'Git', 'Figma'],
        projects: [
          {
            title: 'Cổng tuyển dụng thực tập sinh IT (ANDIEM Intern)',
            role: 'Frontend Lead (Nhóm 3 người)',
            tech: 'ReactJS, TypeScript, Tailwind CSS, REST API',
            desc: 'Xây dựng giao diện tìm kiếm việc làm, bộ lọc thông minh, bản đồ GPS vệ tinh và quản lý hồ sơ. Tối ưu Lighthouse Performance đạt 94/100.'
          },
          {
            title: 'Hệ thống thương mại điện tử TechStore',
            role: 'Frontend Developer',
            tech: 'Next.js, Redux Toolkit, Stripe API',
            desc: 'Phát triển giỏ hàng realtime, tìm kiếm gợi ý tức thì và giao diện responsive trên mobile, giảm 30% thời gian tải trang.'
          }
        ],
        experience: [
          'Cộng tác viên Frontend · CLB IT HUTECH (03/2025 – 08/2025): Xây dựng landing page sự kiện với 2.500+ lượt truy cập.'
        ],
        certificates: ['TOEIC 780 (IIG Vietnam, 2025)', 'Meta Front-End Developer Certificate (Coursera, 2025)']
      },
      {
        templateId: 'backend-intern',
        name: 'CV Backend Developer Intern (Node.js / Java)',
        type: 'PDF',
        role: 'Backend Developer Intern',
        tag: 'Backend / API',
        summary: 'Sinh viên CNTT định hướng Backend, có kinh nghiệm thiết kế RESTful API, tối ưu truy vấn SQL, xác thực JWT và triển khai Docker.',
        fullName: 'Trần Hoàng Nam',
        email: 'hoangnam.be@hutech.edu.vn',
        phone: '0938 222 456',
        location: 'TP. Thủ Đức, TP. Hồ Chí Minh',
        github: 'github.com/hoangnam-backend',
        gpa: '3.40',
        major: 'Công nghệ thông tin (2022 – 2026)',
        skills: ['Node.js', 'Express', 'Java', 'Spring Boot', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'REST API', 'Git'],
        projects: [
          {
            title: 'Hệ thống API Đặt lịch khám bệnh trực tuyến',
            role: 'Backend Developer',
            tech: 'Node.js, Express, PostgreSQL, Redis, Docker',
            desc: 'Thiết kế 35+ REST API chuẩn OpenAPI, phân quyền RBAC + JWT, caching Redis giúp giảm 45% thời gian phản hồi truy vấn lịch trống.'
          },
          {
            title: 'Microservice Quản lý kho & Đơn hàng',
            role: 'Backend Developer',
            tech: 'Java Spring Boot, MySQL, RabbitMQ',
            desc: 'Xây dựng dịch vụ xử lý đơn hàng bất đồng bộ, viết 60+ unit test với JUnit đạt độ phủ 82%.'
          }
        ],
        experience: [
          'Trợ giảng môn Cơ sở dữ liệu · Khoa CNTT HUTECH (09/2024 – 05/2025): Hướng dẫn 40+ sinh viên thiết kế ERD và tối ưu SQL.'
        ],
        certificates: ['TOEIC 720 (IIG, 2025)', 'AWS Cloud Practitioner Essentials (2025)']
      },
      {
        templateId: 'fullstack-intern',
        name: 'CV Fullstack Developer Intern (MERN / Next.js)',
        type: 'ONLINE',
        role: 'Fullstack Developer Intern',
        tag: 'Fullstack',
        summary: 'Sinh viên có khả năng phát triển trọn vẹn từ giao diện React/Next.js đến API Node.js/NestJS và cơ sở dữ liệu MongoDB/SQL.',
        fullName: 'Lê Thảo Vy',
        email: 'thaovy.fs@hutech.edu.vn',
        phone: '0909 876 543',
        location: 'Quận 3, TP. Hồ Chí Minh',
        github: 'github.com/thaovy-fullstack',
        gpa: '3.65',
        major: 'Hệ thống thông tin quản lý (2022 – 2026)',
        skills: ['JavaScript', 'TypeScript', 'ReactJS', 'Node.js', 'NestJS', 'MongoDB', 'SQL', 'Docker', 'CI/CD', 'Git'],
        projects: [
          {
            title: 'Nền tảng Quản lý dự án & Kanban nhóm (TaskFlow)',
            role: 'Fullstack Developer (Dự án cá nhân)',
            tech: 'Next.js, NestJS, PostgreSQL, Socket.io',
            desc: 'Hỗ trợ kéo thả công việc realtime, thông báo tức thì và xuất báo cáo tiến độ PDF. Triển khai CI/CD tự động trên GitHub Actions.'
          },
          {
            title: 'Website Quản lý thư viện thông minh',
            role: 'Fullstack Developer',
            tech: 'ReactJS, Node.js, MongoDB, JWT',
            desc: 'Xây dựng module mượn/trả sách, quét mã QR và dashboard thống kê trực quan.'
          }
        ],
        experience: [
          'Freelancer Web Developer (06/2025 – 10/2025): Hoàn thành 3 website giới thiệu doanh nghiệp và hệ thống đặt lịch.'
        ],
        certificates: ['IELTS 6.5 (2025)', 'Full-Stack Web Development (freeCodeCamp, 2024)']
      },
      {
        templateId: 'mobile-intern',
        name: 'CV Mobile Developer Intern (Flutter / React Native)',
        type: 'PDF',
        role: 'Mobile Developer Intern',
        tag: 'Mobile App',
        summary: 'Đam mê phát triển ứng dụng di động đa nền tảng với Flutter và React Native, chú trọng trải nghiệm mượt mà và Clean Architecture.',
        fullName: 'Phạm Gia Huy',
        email: 'giahuy.mobile@hutech.edu.vn',
        phone: '0977 111 222',
        location: 'Quận Gò Vấp, TP. Hồ Chí Minh',
        github: 'github.com/giahuy-flutter',
        gpa: '3.35',
        major: 'Kỹ thuật phần mềm (2022 – 2026)',
        skills: ['Flutter', 'Dart', 'React Native', 'Firebase', 'REST API', 'Provider/Bloc', 'SQLite', 'Git', 'UI/UX'],
        projects: [
          {
            title: 'Ứng dụng Đặt đồ ăn & Theo dõi giao hàng (FoodNow)',
            role: 'Mobile Developer',
            tech: 'Flutter, Bloc, Firebase Auth, Google Maps API',
            desc: 'Tích hợp bản đồ theo dõi shipper realtime, giỏ hàng offline và thông báo đẩy FCM.'
          },
          {
            title: 'App Quản lý chi tiêu cá nhân SmartBudget',
            role: 'Mobile Developer',
            tech: 'React Native, TypeScript, SQLite',
            desc: 'Biểu đồ thống kê chi tiêu theo danh mục, xuất file Excel và đồng bộ đám mây.'
          }
        ],
        experience: [
          'Thành viên nhóm Mobile Lab · HUTECH (2024 – 2025): Tham gia cuộc thi Hackathon sinh viên đạt giải Khuyến khích.'
        ],
        certificates: ['TOEIC 680 (2025)', 'Flutter & Dart Complete Guide (Udemy, 2024)']
      },
      {
        templateId: 'qa-tester-intern',
        name: 'CV QA / Tester Intern (Manual & Automation)',
        type: 'PDF',
        role: 'QA / Tester Intern',
        tag: 'QA / Testing',
        summary: 'Cẩn thận, tư duy phản biện tốt, thành thạo viết Test Plan, Test Case, kiểm thử API bằng Postman và Automation với Selenium/Playwright.',
        fullName: 'Võ Ngọc Hân',
        email: 'ngochan.qa@hutech.edu.vn',
        phone: '0966 333 888',
        location: 'Quận Tân Bình, TP. Hồ Chí Minh',
        github: 'github.com/ngochan-qa',
        gpa: '3.48',
        major: 'Công nghệ thông tin (2022 – 2026)',
        skills: ['Manual Testing', 'Test Case', 'Postman', 'SQL', 'Selenium', 'Playwright', 'Jira', 'API Testing', 'Agile/Scrum', 'Git'],
        projects: [
          {
            title: 'Kiểm thử toàn diện Website Thương mại điện tử',
            role: 'QA Engineer (Đồ án chuyên ngành)',
            tech: 'Jira, Postman, Playwright, SQL',
            desc: 'Viết 180+ Test Cases (Functional, UI, Regression), phát hiện 42 bug (8 critical) và tự động hóa 25 kịch bản Smoke Test.'
          }
        ],
        experience: [
          'Cộng tác viên kiểm thử phần mềm · Dự án nội bộ khoa CNTT (04/2025 – 09/2025).'
        ],
        certificates: ['ISTQB Foundation Level (Đang ôn thi)', 'TOEIC 750 (2025)']
      },
      {
        templateId: 'data-ai-intern',
        name: 'CV Data / AI Intern (Python, SQL, Machine Learning)',
        type: 'PDF',
        role: 'Data / AI Intern',
        tag: 'Data / AI',
        summary: 'Sinh viên Khoa học dữ liệu có nền tảng tốt về Python, SQL, trực quan hóa Power BI và xây dựng mô hình Machine Learning / NLP.',
        fullName: 'Đặng Quốc Bảo',
        email: 'quocbao.ai@hutech.edu.vn',
        phone: '0944 555 777',
        location: 'Quận 7, TP. Hồ Chí Minh',
        github: 'github.com/quocbao-ai',
        gpa: '3.72',
        major: 'Khoa học dữ liệu & Trí tuệ nhân tạo (2022 – 2026)',
        skills: ['Python', 'SQL', 'Pandas', 'Scikit-learn', 'TensorFlow', 'Power BI', 'NLP', 'FastAPI', 'Git', 'Statistics'],
        projects: [
          {
            title: 'Hệ thống Gợi ý việc làm IT bằng NLP & Cosine Similarity',
            role: 'AI Developer',
            tech: 'Python, Scikit-learn, FastAPI, PostgreSQL',
            desc: 'Xây dựng pipeline trích xuất kỹ năng từ CV và gợi ý việc làm phù hợp với độ chính xác Top-5 đạt 88%.'
          },
          {
            title: 'Dashboard Phân tích hành vi khách hàng bán lẻ',
            role: 'Data Analyst',
            tech: 'SQL, Python, Power BI',
            desc: 'Phân khúc khách hàng theo mô hình RFM trên 120.000 dòng dữ liệu giao dịch.'
          }
        ],
        experience: [
          'Nghiên cứu khoa học sinh viên HUTECH (2025): Đề tài ứng dụng LLM hỗ trợ phân tích hồ sơ tuyển dụng.'
        ],
        certificates: ['IELTS 7.0 (2025)', 'Google Data Analytics Professional Certificate (2024)']
      }
    ];
    window.SAMPLE_CV_TEMPLATES = SAMPLE_CV_TEMPLATES;

    let cvsKey = getActiveCvsKey();
    let cvs = cvsKey ? read(cvsKey, []) : [];
    if (!Array.isArray(cvs)) cvs = [];
    const saveCvs = () => {
      if (!cvsKey) return;
      try { write(cvsKey, cvs); } catch { /* ignore quota error */ }
    };
    const upload = document.createElement('input');
    upload.type = 'file';
    upload.accept = '.pdf,.doc,.docx';
    upload.hidden = true;
    document.body.append(upload);
    const renderSampleCV = cv => {
      const tpl = cv.sampleData || (/frontend/i.test(cv.name) ? SAMPLE_CV_TEMPLATES[0] : SAMPLE_CV_TEMPLATES[2]);
      const skillsText = Array.isArray(tpl.skills) ? tpl.skills.join(' · ') : String(tpl.skills || '');
      const projectsHtml = (tpl.projects || []).map(p => `
        <div style="margin-bottom:12px;">
          <h3 style="margin:0 0 2px;">${escapeHtml(p.title)}</h3>
          <p style="margin:0 0 4px;font-size:13px;color:#047857;"><strong>${escapeHtml(p.role)}</strong> · Công nghệ: ${escapeHtml(p.tech)}</p>
          <p style="margin:0;">${escapeHtml(p.desc)}</p>
        </div>
      `).join('');
      const expHtml = (tpl.experience || []).map(e => `<p>• ${escapeHtml(e)}</p>`).join('');
      const certHtml = (tpl.certificates || []).map(c => `<p>• ${escapeHtml(c)}</p>`).join('');
      return `<article class="cv-preview-page">
        <header class="cv-preview-header">
          <div><h1>${escapeHtml(tpl.fullName)}</h1><p>${escapeHtml(tpl.role)} · Sinh viên Công nghệ thông tin</p></div>
          <span>CV MẪU</span>
        </header>
        <section><h2>Thông tin liên hệ</h2><p>Email: ${escapeHtml(tpl.email)} · Điện thoại: ${escapeHtml(tpl.phone)}</p><p>${escapeHtml(tpl.location)} · ${escapeHtml(tpl.github)}</p></section>
        <section><h2>Mục tiêu nghề nghiệp</h2><p>${escapeHtml(tpl.summary)}</p></section>
        <section><h2>Học vấn</h2><h3>Đại học Công nghệ TP. Hồ Chí Minh (HUTECH)</h3><p>${escapeHtml(tpl.major)}</p><p>GPA: ${escapeHtml(tpl.gpa)} / 4.0</p></section>
        <section><h2>Kỹ năng chuyên môn</h2><p>${escapeHtml(skillsText)}</p></section>
        <section><h2>Dự án tiêu biểu</h2>${projectsHtml}</section>
        <section><h2>Kinh nghiệm & Hoạt động</h2>${expHtml}</section>
        <section><h2>Chứng chỉ</h2>${certHtml}</section>
        <footer>Mẫu CV chuẩn ATS dành cho sinh viên thực tập IT · ANDIEM Intern.</footer>
      </article>`;
    };
    const extractDocxText = async dataUrl => {
      const match = /^data:[^;,]+;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
      if (!match) throw new Error('Tệp DOCX không có định dạng dữ liệu hợp lệ.');
      const bytes = Uint8Array.from(atob(match[1]), char => char.charCodeAt(0));
      const view = new DataView(bytes.buffer);
      let endRecord = -1;
      for (let offset = bytes.length - 22; offset >= Math.max(0, bytes.length - 65557); offset--) {
        if (view.getUint32(offset, true) === 0x06054b50) { endRecord = offset; break; }
      }
      if (endRecord < 0) throw new Error('Không đọc được cấu trúc tệp DOCX.');
      const entryCount = view.getUint16(endRecord + 10, true);
      const directoryOffset = view.getUint32(endRecord + 16, true);
      let documentBytes = null;
      for (let index = 0, offset = directoryOffset; index < entryCount; index++) {
        if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('Tệp DOCX bị lỗi cấu trúc.');
        const method = view.getUint16(offset + 10, true);
        const compressedSize = view.getUint32(offset + 20, true);
        const nameLength = view.getUint16(offset + 28, true);
        const extraLength = view.getUint16(offset + 30, true);
        const commentLength = view.getUint16(offset + 32, true);
        const localOffset = view.getUint32(offset + 42, true);
        const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
        if (name === 'word/document.xml') {
          if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('Không đọc được nội dung DOCX.');
          const localNameLength = view.getUint16(localOffset + 26, true);
          const localExtraLength = view.getUint16(localOffset + 28, true);
          const contentOffset = localOffset + 30 + localNameLength + localExtraLength;
          const compressed = bytes.slice(contentOffset, contentOffset + compressedSize);
          if (method === 0) documentBytes = compressed;
          else if (method === 8 && typeof DecompressionStream !== 'undefined') {
            const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
            documentBytes = new Uint8Array(await new Response(stream).arrayBuffer());
          } else {
            throw new Error('Trình duyệt chưa hỗ trợ giải nén tệp DOCX. Hãy tải tệp xuống để xem.');
          }
          break;
        }
        offset += 46 + nameLength + extraLength + commentLength;
      }
      if (!documentBytes) throw new Error('Không tìm thấy nội dung văn bản trong tệp DOCX.');
      const xml = new DOMParser().parseFromString(new TextDecoder().decode(documentBytes), 'application/xml');
      if (xml.querySelector('parsererror')) throw new Error('Không thể đọc nội dung văn bản trong tệp DOCX.');
      return [...xml.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'p')]
        .map(paragraph => [...paragraph.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 't')]
          .map(text => text.textContent).join(''))
        .filter(text => text.trim());
    };
    const openCVPreview = async cv => {
      $('.cv-preview-modal')?.remove();
      const overlay = document.createElement('div');
      overlay.className = 'cv-preview-modal';
      overlay.innerHTML = `<section class="cv-preview-dialog" role="dialog" aria-modal="true" aria-label="Xem ${escapeHtml(cv.name)}" tabindex="-1">
        <header class="cv-preview-toolbar"><strong>${escapeHtml(cv.name)}</strong>
          <div><button class="btn btn-outline" type="button" data-print><i class="fas fa-print"></i> In CV</button>
            <button class="cv-preview-close" type="button" aria-label="Đóng">&times;</button></div>
        </header><div class="cv-preview-content" data-preview-content></div></section>`;
      document.body.append(overlay);
      const close = () => overlay.remove();
      $('.cv-preview-close', overlay).addEventListener('click', close);
      overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
      overlay.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
      $('[data-print]', overlay).addEventListener('click', () => {
        const frame = $('iframe', overlay);
        if (frame) {
          frame.contentWindow?.print();
          return;
        }
        const page = $('.cv-preview-page', overlay);
        if (!page) {
          toast('Chưa có nội dung CV để in.', 'error');
          return;
        }
        const printFrame = document.createElement('iframe');
        printFrame.setAttribute('aria-hidden', 'true');
        printFrame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
        printFrame.srcdoc = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${escapeHtml(cv.name)}</title>
          <style>body{margin:0;padding:24px;font:14px/1.6 Arial,sans-serif;color:#27334e}
          .cv-preview-page{max-width:760px;margin:auto;padding:32px;background:#fff}
          .cv-preview-header{display:flex;justify-content:space-between;border-bottom:3px solid #5b55df;padding-bottom:18px}
          .cv-preview-header h1{font-size:28px;margin:0 0 6px}.cv-preview-header p,.cv-preview-page section p{margin:4px 0;color:#52617d}
          .cv-preview-page section{margin-top:20px}.cv-preview-page section h2{font-size:14px;color:#5146ce;border-bottom:1px solid #ddd;padding-bottom:5px}
          .cv-preview-docx{white-space:pre-wrap}.cv-preview-docx p{margin:0 0 10px}
          @page{size:A4;margin:16mm}@media print{body{padding:0}}</style></head><body>${page.outerHTML}</body></html>`;
        printFrame.onload = () => {
          printFrame.contentWindow?.focus();
          printFrame.contentWindow?.print();
          printFrame.contentWindow?.addEventListener('afterprint', () => printFrame.remove(), { once: true });
        };
        document.body.append(printFrame);
      });
      const content = $('.cv-preview-content', overlay);
      if (cv.type === 'PDF' && /^data:application\/pdf;base64,/i.test(cv.data || '')) {
        content.innerHTML = `<iframe class="cv-preview-pdf" title="Nội dung CV ${escapeHtml(cv.name)}" src="${cv.data}"></iframe>`;
      } else if (cv.type === 'DOCX' && cv.data) {
        content.innerHTML = '<p class="cv-preview-loading">Đang mở nội dung CV...</p>';
        try {
          const paragraphs = await extractDocxText(cv.data);
          const page = document.createElement('article');
          page.className = 'cv-preview-page cv-preview-docx';
          paragraphs.forEach(text => {
            const paragraph = document.createElement('p');
            paragraph.textContent = text;
            page.append(paragraph);
          });
          content.replaceChildren(page);
        } catch (error) {
          const message = document.createElement('div');
          message.className = 'cv-preview-error';
          message.setAttribute('role', 'alert');
          message.textContent = error.message;
          if (/^data:[^;,]+;base64,/i.test(cv.data)) {
            const download = document.createElement('a');
            download.href = cv.data;
            download.download = `${cv.name}.docx`;
            download.textContent = 'Tải CV xuống';
            message.append(download);
          }
          content.replaceChildren(message);
        }
      } else if (cv.type === 'PDF' || cv.type === 'ONLINE') {
        content.innerHTML = renderSampleCV(cv);
      } else {
        const message = document.createElement('div');
        message.className = 'cv-preview-error';
        message.textContent = `Định dạng ${cv.type} chưa hỗ trợ xem trực tiếp trong trình duyệt.`;
        if (/^data:[^;,]+;base64,/i.test(cv.data || '')) {
          const download = document.createElement('a');
          download.href = cv.data;
          download.download = `${cv.name}.${cv.type.toLowerCase()}`;
          download.textContent = 'Tải CV xuống';
          message.append(download);
        }
        content.replaceChildren(message);
      }
      $('.cv-preview-dialog', overlay).focus();
    };
    const getCvIconInfo = type => {
      const t = String(type || '').toUpperCase();
      if (t === 'ONLINE') return { cls: 'online', icon: 'fa-globe' };
      if (t === 'DOCX' || t === 'DOC') return { cls: 'docx', icon: 'fa-file-word' };
      return { cls: '', icon: 'fa-file-pdf' };
    };
    const render = () => {
      grid.innerHTML = cvs.map(cv => {
        const iconInfo = getCvIconInfo(cv.type);
        return `<article class="cv-card ${cv.default ? 'default' : ''}" data-cv-id="${cv.id}">
        <div class="cv-icon ${iconInfo.cls}"><i class="fas ${iconInfo.icon}"></i></div>
        <h3>${escapeHtml(cv.name)}</h3><p class="cv-meta">${escapeHtml(cv.type)} · ${escapeHtml(cv.date)}</p>
        ${cv.default ? '<span class="badge-default">Mặc định</span>' : ''}
        <div class="cv-actions">
          <button class="btn btn-outline btn-cv-sm" data-cv-action="view" title="Xem CV"><i class="fas fa-eye"></i> Xem</button>
          <button class="btn btn-outline btn-cv-sm btn-cv-ai" data-cv-action="analyze" title="Phân tích AI"><i class="fas fa-wand-magic-sparkles"></i> AI</button>
          ${cv.data ? '<button class="btn btn-outline btn-cv-sm" data-cv-action="download" title="Tải xuống"><i class="fas fa-download"></i></button>' : ''}
          ${!cv.default ? '<button class="btn btn-outline btn-cv-sm" data-cv-action="default" title="Đặt làm CV mặc định"><i class="fas fa-star"></i> Mặc định</button>' : ''}
          <button class="btn btn-outline btn-cv-sm btn-cv-del" data-cv-action="delete" title="Xóa"><i class="fas fa-trash"></i></button>
        </div></article>`;
      }).join('') +
        '<button class="cv-card add-new" type="button" data-cv-upload><i class="fas fa-plus-circle"></i><span>Thêm CV mới</span><small style="margin-top:4px;font-size:12px;">Hỗ trợ PDF, DOC, DOCX</small></button>';
      saveCvs();
      window.dispatchEvent(new CustomEvent('hutech:cvs-updated', { detail: cvs }));
    };

    // Kho CV ví dụ chuẩn IT
    let sampleSection = $('#sampleCvLibrary');
    if (!sampleSection && grid.parentElement) {
      sampleSection = document.createElement('section');
      sampleSection.id = 'sampleCvLibrary';
      sampleSection.className = 'sample-cv-section';
      sampleSection.innerHTML = `
        <div class="sample-cv-head">
          <div>
            <span class="ai-pill"><i class="fas fa-file-lines"></i> Kho CV Ví Dụ Chuẩn ATS</span>
            <h2>CV mẫu theo chuyên ngành IT</h2>
            <p>Tham khảo cấu trúc chuẩn hoặc thêm nhanh vào danh sách CV của bạn để dùng thử tính năng chấm điểm AI.</p>
          </div>
        </div>
        <div class="sample-cv-grid">
          ${SAMPLE_CV_TEMPLATES.map(tpl => `
            <article class="sample-cv-card" data-template-id="${escapeHtml(tpl.templateId)}">
              <div class="sample-cv-top">
                <span class="sample-cv-tag">${escapeHtml(tpl.tag)}</span>
                <span class="sample-cv-gpa">GPA ${escapeHtml(tpl.gpa)}</span>
              </div>
              <h3>${escapeHtml(tpl.name)}</h3>
              <p class="sample-cv-summary">${escapeHtml(tpl.summary)}</p>
              <div class="sample-cv-skills">
                ${tpl.skills.slice(0, 5).map(s => `<span>${escapeHtml(s)}</span>`).join('')}
                ${tpl.skills.length > 5 ? `<span>+${tpl.skills.length - 5}</span>` : ''}
              </div>
              <div class="sample-cv-actions">
                <button type="button" class="btn btn-outline btn-cv-sm" data-sample-action="preview"><i class="fas fa-eye"></i> Xem mẫu</button>
                <button type="button" class="btn btn-primary btn-cv-sm" data-sample-action="add"><i class="fas fa-plus"></i> Thêm vào CV của tôi</button>
              </div>
            </article>
          `).join('')}
        </div>
      `;
      grid.parentElement.append(sampleSection);
      sampleSection.addEventListener('click', event => {
        const btn = event.target.closest('[data-sample-action]');
        if (!btn) return;
        const card = btn.closest('[data-template-id]');
        const tpl = SAMPLE_CV_TEMPLATES.find(t => t.templateId === card?.dataset.templateId);
        if (!tpl) return;
        if (btn.dataset.sampleAction === 'preview') {
          openCVPreview({ name: tpl.name, type: tpl.type, sampleData: tpl });
          return;
        }
        if (btn.dataset.sampleAction === 'add') {
          const newCv = {
            id: Date.now(),
            name: tpl.name,
            type: tpl.type,
            date: new Date().toLocaleDateString('vi-VN'),
            default: cvs.length === 0,
            data: '',
            sampleData: tpl
          };
          cvs.unshift(newCv);
          render();
          toast(`Đã thêm "${tpl.name}" vào danh sách CV của bạn.`);
        }
      });
    }

    window.HutechCV = {
      getCVs: () => cvs,
      extractDocxText,
      openCVPreview
    };

    const uploadTrigger = $('#btnUploadCv') || $('.page-header .btn-primary');
    uploadTrigger?.addEventListener('click', () => upload.click());
    upload.addEventListener('change', () => {
      const file = upload.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        cvs.unshift({ id: Date.now(), name: file.name.replace(/\.[^.]+$/, ''), type: file.name.split('.').pop().toUpperCase(), date: new Date().toLocaleDateString('vi-VN'), default: cvs.length === 0, data: reader.result });
        render();
        toast('Đã tải CV lên.');
      };
      reader.readAsDataURL(file);
      upload.value = '';
    });
    grid.addEventListener('click', event => {
      if (event.target.closest('[data-cv-upload]')) { upload.click(); return; }
      const action = event.target.closest('[data-cv-action]');
      if (!action) return;
      const cv = cvs.find(item => String(item.id) === action.closest('[data-cv-id]').dataset.cvId);
      if (!cv) return;
      if (action.dataset.cvAction === 'delete') {
        if (!confirm(`Xóa CV "${cv.name}"?`)) return;
        cvs = cvs.filter(item => item.id !== cv.id);
        if (!cvs.some(item => item.default) && cvs[0]) cvs[0].default = true;
      } else if (action.dataset.cvAction === 'default') {
        cvs.forEach(item => { item.default = item.id === cv.id; });
      } else if (action.dataset.cvAction === 'download' && cv.data) {
        const link = document.createElement('a'); link.href = cv.data; link.download = cv.name; link.click(); return;
      } else if (action.dataset.cvAction === 'view') {
        openCVPreview(cv);
        return;
      } else if (action.dataset.cvAction === 'analyze') {
        window.dispatchEvent(new CustomEvent('hutech:analyze-cv', { detail: { cvId: cv.id } }));
        return;
      }
      render();
    });
    render();
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!data?.user) return;
        try { localStorage.setItem('HUTECH IT_user', JSON.stringify(data.user)); } catch {}
        const freshKey = getActiveCvsKey(data.user);
        if (freshKey && freshKey !== cvsKey) {
          cvsKey = freshKey;
          const freshList = read(cvsKey, []);
          cvs = Array.isArray(freshList) ? freshList : [];
          render();
        }
      })
      .catch(() => {});
  }

  function initNotifications() {
    const container = $('#tb-list');
    if (!container) return;
    const icons = { DOI_TRANG_THAI: 'fa-sync-alt', PHONG_VAN: 'fa-calendar-check', TIN_SAP_HET_HAN: 'fa-exclamation-triangle', DON_MOI: 'fa-file-alt', THONG_BAO_GIANG_VIEN: 'fa-bullhorn' };
    const publicItems = read(PORTAL_KEYS.publicAnnouncements, []).map(item => ({
      MaThongBao: item.id,
      Loai: 'THONG_BAO_GIANG_VIEN',
      TieuDe: item.title,
      NoiDung: item.message,
      DaDoc: Boolean(item.readByStudent),
      NgayTao: item.at
    }));
    let items = [...publicItems, ...read(PORTAL_KEYS.notifications, THONG_BAO)]
      .filter((item, index, list) => list.findIndex(candidate => String(candidate.MaThongBao) === String(item.MaThongBao)) === index);
    const render = () => {
      const unreadCount = items.filter(item => !item.DaDoc).length;
      $$('.icon-btn .badge').forEach(badge => {
        badge.textContent = unreadCount;
        badge.hidden = unreadCount === 0;
      });
      container.innerHTML = `<button class="btn btn-outline" id="markAllRead">Đánh dấu tất cả đã đọc</button>` + (items.length ? items.map(item => `
        <button class="tb-item ${item.DaDoc ? '' : 'unread'}" data-notification="${item.MaThongBao}">
          <span class="tb-icon"><i class="fas ${icons[item.Loai] || 'fa-bell'}"></i></span>
          <span class="tb-content"><strong>${escapeHtml(item.TieuDe)}</strong><span>${escapeHtml(item.NoiDung)}</span><small>${escapeHtml(item.NgayTao)}</small></span>
          ${!item.DaDoc ? '<span class="dot"></span>' : ''}</button>`).join('') : '<p>Bạn chưa có thông báo nào.</p>');
    };
    container.addEventListener('click', event => {
      if (event.target.closest('#markAllRead')) items = items.map(item => ({ ...item, DaDoc: true }));
      else {
        const item = event.target.closest('[data-notification]');
        if (!item) return;
        items = items.map(note => String(note.MaThongBao) === item.dataset.notification ? { ...note, DaDoc: true } : note);
      }
      write(PORTAL_KEYS.notifications, items);
      render();
    });
    render();
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!data?.user) return;
        try { localStorage.setItem('HUTECH IT_user', JSON.stringify(data.user)); } catch {}
        const freshKey = getActiveCvsKey(data.user);
        if (freshKey && freshKey !== cvsKey) {
          cvsKey = freshKey;
          const freshList = read(cvsKey, []);
          cvs = Array.isArray(freshList) ? freshList : [];
          render();
        }
      })
      .catch(() => {});
  }

  function initChat() {
    const box = $('.chat-box');
    const transcript = $('#chat-messages');
    const input = $('.chat-input-wrap input');
    const form = $('.chat-input-wrap');
    const suggestions = $('#chat-suggestions');
    if (!box || !transcript || !input || !form) return;

    let user = null;
    try { user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { user = null; }
    const role = ['student', 'employer', 'admin', 'lecturer'].includes(user?.role) ? user.role : 'guest';
    const storedUsers = read(PORTAL_KEYS.users, []);
    const users = Array.isArray(storedUsers) ? storedUsers : [];
    const normalizeEmail = value => String(value || '').trim().toLowerCase();
    const mergeContacts = entries => {
      const byIdentity = new Map();
      entries.forEach(contact => {
        const email = normalizeEmail(contact.email);
        const applicationIds = contact.applicationIds || (contact.applicationId ? [String(contact.applicationId)] : []);
        const identity = email || (applicationIds.length ? `application:${applicationIds[0]}` : '');
        if (!identity) return;
        const existing = byIdentity.get(identity);
        if (existing) {
          existing.applicationIds = [...new Set([...existing.applicationIds, ...applicationIds])];
          existing.applicationTitles = [...new Set([...existing.applicationTitles, ...(contact.applicationTitles || [])])];
          return;
        }
        byIdentity.set(identity, {
          ...contact,
          email,
          applicationIds: [...new Set(applicationIds)],
          applicationTitles: [...new Set(contact.applicationTitles || [])]
        });
      });
      return [...byIdentity.values()];
    };
    let contacts = [];
    if (role === 'employer') {
      const applicants = read(PORTAL_KEYS.applications, DON_UNG_TUYEN)
        .filter(application => application.MaDon != null && (application.TenUngVien || application.EmailUngVien))
        .map(application => ({
          role: 'student',
          name: application.TenUngVien || application.EmailUngVien,
          email: application.EmailUngVien,
          applicationIds: [String(application.MaDon)],
          applicationTitles: application.TieuDe ? [application.TieuDe] : []
        }));
      contacts = mergeContacts([
        ...users.filter(account => account.role === 'student' && normalizeEmail(account.email) !== normalizeEmail(user?.email)),
        ...applicants
      ]);
    } else if (role === 'student') {
      contacts = mergeContacts(users.filter(account => account.role === 'employer'));
    } else if (role === 'admin') {
      contacts = mergeContacts(users.filter(account => ['student', 'employer', 'lecturer'].includes(account.role)));
    } else if (role === 'lecturer') {
      contacts = mergeContacts(users.filter(account => ['student', 'employer'].includes(account.role)));
    }

    const userName = typeof user?.name === 'string' && user.name.trim() ? user.name.trim() : (role === 'employer' ? 'Doanh nghiệp' : role === 'admin' ? 'Quản trị viên' : 'Sinh viên');
    const roleLabel = { student: 'Sinh viên', employer: 'Doanh nghiệp', admin: 'Quản trị viên', lecturer: 'Giảng viên', guest: 'Khách' }[role];
    let activeContact = null;
    let contactError = '';
    const encode = value => encodeURIComponent(String(value || '').trim().toLowerCase());
    const contactIdentity = contact => normalizeEmail(contact?.email)
      || `application:${contact?.applicationIds?.[0] || contact?.applicationId || contact?.name || 'unknown'}`;
    const conversationKey = contact => {
      const emails = [normalizeEmail(user?.email || userName), contactIdentity(contact)].sort();
      return `${PORTAL_KEYS.messages}.conversation.${encode(emails[0])}.${encode(emails[1])}`;
    };
    const contactName = contact => contact?.role === 'employer'
      ? 'Doanh nghiệp'
      : contact?.name || contact?.fullName || contact?.email || (role === 'employer' ? 'Sinh viên' : role === 'lecturer' ? 'Sinh viên / doanh nghiệp' : 'Doanh nghiệp');
    const messagesForContact = contact => read(conversationKey(contact), []);
    const persistMessage = (contact, message) => {
      const conversation = messagesForContact(contact);
      conversation.push(message);
      write(conversationKey(contact), conversation);
      return conversation;
    };

    const nameElement = $('#chat-contact-name');
    const statusElement = $('#chat-status');
    const description = $('#chat-role-description');
    $('#chat-role-label').textContent = role === 'employer'
      ? 'Hội thoại với sinh viên'
      : role === 'student'
        ? 'Hội thoại với doanh nghiệp'
        : `Hội thoại dành cho ${roleLabel.toLowerCase()}`;
    if (description) {
      description.textContent = role === 'employer'
        ? 'Trả lời tin nhắn từ khách hàng và sinh viên quan tâm đến tin tuyển dụng của bạn.'
        : role === 'student'
          ? 'Nhắn tin trao đổi với doanh nghiệp về cơ hội thực tập và hồ sơ ứng tuyển.'
          : role === 'admin'
            ? 'Theo dõi và hỗ trợ các cuộc trao đổi giữa sinh viên với doanh nghiệp.'
            : role === 'lecturer'
              ? 'Theo dõi tiến trình thực tập và trao đổi với sinh viên, doanh nghiệp.'
            : 'Trao đổi với bộ phận hỗ trợ ANDIEM Intern.';
    }

    const render = () => {
      const messages = activeContact ? messagesForContact(activeContact) : [];
      transcript.replaceChildren();
      if (!activeContact) {
        const empty = document.createElement('p');
        empty.className = 'chat-empty';
        empty.textContent = contactError || (role === 'employer'
          ? 'Chưa có khách hàng hoặc sinh viên nào nhắn tin. Khi có hội thoại, bạn có thể chọn người liên hệ tại đây.'
          : 'Chưa có cuộc trò chuyện nào. Hãy chọn người liên hệ để bắt đầu.');
        transcript.append(empty);
      } else if (!messages.length) {
        const empty = document.createElement('p');
        empty.className = 'chat-empty';
        empty.textContent = `Bắt đầu cuộc trò chuyện với ${contactName(activeContact)}.`;
        transcript.append(empty);
      } else {
        messages.forEach(message => {
          const ownMessage = message.senderEmail
            ? String(message.senderEmail).toLowerCase() === String(user?.email || '').toLowerCase()
            : message.from === 'user';
          const bubble = document.createElement('article');
          bubble.className = `chat-message ${ownMessage ? 'user' : 'support'}`;
          const author = document.createElement('span');
          author.className = 'chat-message-author';
          author.textContent = ownMessage
            ? role === 'employer' ? roleLabel : userName
            : message.senderRole === 'employer' || activeContact.role === 'employer'
              ? 'Doanh nghiệp'
              : message.senderName || contactName(activeContact);
          const content = document.createElement('span');
          content.textContent = message.text || '';
          const time = document.createElement('time');
          time.className = 'chat-message-time';
          const timestamp = message.at || Date.now();
          time.dateTime = new Date(timestamp).toISOString();
          time.textContent = new Date(timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
          bubble.append(author, content, time);
          transcript.append(bubble);
        });
      }
      transcript.scrollTop = transcript.scrollHeight;
      input.disabled = !activeContact;
      form.querySelector('button[type="submit"]').disabled = !activeContact;
      input.placeholder = activeContact ? `Nhắn tin với ${contactName(activeContact)}...` : 'Nhập tin nhắn...';
    };

    const openConversation = contact => {
      activeContact = contact;
      nameElement.textContent = contactName(contact);
      const context = role === 'employer' && contact.applicationTitles?.length
        ? contact.applicationTitles.length === 1
          ? `Ứng viên · ${contact.applicationTitles[0]}`
          : `Ứng viên · ${contact.applicationTitles.length} đơn ứng tuyển`
        : role === 'employer' && contact.role === 'student'
          ? 'Hội thoại với sinh viên'
          : `Hội thoại với ${contact.role === 'student' ? 'sinh viên' : contact.role === 'employer' ? 'doanh nghiệp' : roleLabel.toLowerCase()}`;
      $('#chat-role-label').textContent = context;
      statusElement.innerHTML = '<i class="fas fa-circle"></i> Hội thoại riêng';
      render();
    };

    if (role === 'employer' || role === 'student' || role === 'admin' || role === 'lecturer') {
      if (contacts.length) {
        const inbox = document.createElement('div');
        inbox.className = 'chat-inbox';
        inbox.setAttribute('aria-label', 'Danh sách hội thoại');
        inbox.innerHTML = contacts.map((contact, index) => `
          <button type="button" class="chat-inbox-item ${index === 0 ? 'active' : ''}" data-chat-contact="${index}">
            <i class="fas ${contact.role === 'student' ? 'fa-user-graduate' : contact.role === 'employer' ? 'fa-building' : 'fa-user'}"></i>
            <span><strong>${escapeHtml(contactName(contact))}</strong><small>${escapeHtml(contact.email || contact.applicationTitles[0] || 'Ứng viên')}</small></span>
          </button>`).join('');
        $('.chat-box').insertBefore(inbox, transcript);
        inbox.addEventListener('click', event => {
          const button = event.target.closest('[data-chat-contact]');
          if (!button) return;
          inbox.querySelectorAll('.chat-inbox-item').forEach(item => item.classList.remove('active'));
          button.classList.add('active');
          openConversation(contacts[Number(button.dataset.chatContact)]);
        });
        const requestedEmail = normalizeEmail(getQueryParam('email'));
        const requestedApplicationId = String(getQueryParam('applicationId') || '');
        const requestedName = String(getQueryParam('contact') || '').trim().toLocaleLowerCase('vi-VN');
        let initialIndex = requestedApplicationId
          ? contacts.findIndex(contact => contact.applicationIds.includes(requestedApplicationId))
          : -1;
        if (initialIndex < 0 && requestedEmail) {
          initialIndex = contacts.findIndex(contact => normalizeEmail(contact.email) === requestedEmail);
        }
        if (initialIndex < 0 && requestedName) {
          const matchingContacts = contacts
            .map((contact, index) => ({ contact, index }))
            .filter(({ contact }) => contactName(contact).trim().toLocaleLowerCase('vi-VN') === requestedName);
          if (matchingContacts.length === 1) initialIndex = matchingContacts[0].index;
        }
        const hasRequestedContact = Boolean(requestedApplicationId || requestedEmail || requestedName);
        if (initialIndex < 0 && hasRequestedContact) {
          contactError = 'Không tìm thấy đúng ứng viên được yêu cầu. Hãy quay lại danh sách ứng viên và mở lại cuộc trò chuyện.';
          nameElement.textContent = 'Không tìm thấy ứng viên';
          $('#chat-role-label').textContent = 'Không có hội thoại';
          statusElement.innerHTML = '<i class="fas fa-circle"></i> Chưa có hội thoại';
          inbox.querySelectorAll('.chat-inbox-item').forEach(item => item.classList.remove('active'));
          render();
        } else {
          if (initialIndex < 0) initialIndex = 0;
          inbox.querySelectorAll('.chat-inbox-item').forEach((item, index) => item.classList.toggle('active', index === initialIndex));
          openConversation(contacts[initialIndex]);
        }
      } else {
        nameElement.textContent = role === 'employer' ? 'Chưa có sinh viên nhắn tin' : 'Chưa có người liên hệ';
        statusElement.innerHTML = '<i class="fas fa-circle"></i> Chưa có hội thoại';
        render();
      }
    } else {
      activeContact = { role: 'support', name: 'Hỗ trợ HUTECH', email: 'support@hutechintern.vn' };
      nameElement.textContent = activeContact.name;
      statusElement.innerHTML = '<i class="fas fa-circle"></i> Hỗ trợ khách hàng';
      render();
    }

    if (suggestions) suggestions.hidden = role === 'employer' || role === 'admin';
    window.addEventListener('storage', event => {
      if (event.key?.startsWith(PORTAL_KEYS.messages) || event.key === PORTAL_KEYS.users) render();
    });
    setInterval(render, 1000);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text || !activeContact) return;
      const message = {
        senderEmail: String(user?.email || '').toLowerCase(),
        senderName: userName,
        senderRole: role,
        text,
        at: Date.now()
      };
      const conversation = persistMessage(activeContact, message);
      input.value = '';
      if (role === 'student' || role === 'employer') {
        addNotification(
          role === 'student' ? 'Tin nhắn mới gửi doanh nghiệp' : 'Tin nhắn mới từ sinh viên',
          text,
          'TIN_NHAN'
        );
      }
      render();
      if (activeContact.role === 'support') {
        const autoReply = role === 'guest'
            ? 'Cảm ơn bạn đã liên hệ ANDIEM Intern. Vui lòng đăng nhập để bắt đầu hội thoại với đúng vai trò tài khoản.'
            : 'Tin nhắn của bạn đã được ghi nhận. Bộ phận hỗ trợ sẽ phản hồi sớm.';
        conversation.push({ senderEmail: activeContact.email, senderName: activeContact.name, senderRole: 'support', text: autoReply, at: Date.now() });
        write(conversationKey(activeContact), conversation);
        render();
      }
    });
    if (suggestions) {
      suggestions.addEventListener('click', event => {
        const button = event.target.closest('.chat-suggestion');
        if (!button) return;
        input.value = button.textContent;
        form.requestSubmit();
      });
    }
  }

  function initHeader() {
    let user;
    try { user = JSON.parse(localStorage.getItem('HUTECH IT_user')); } catch { user = null; }
    if (!user) return;
    const displayName = ['employer', 'lecturer'].includes(user.role)
      ? user.role === 'employer' ? 'Doanh nghiệp' : 'Giảng viên'
      : user.name;
    $$('.user-name').forEach(name => { if (displayName) name.textContent = displayName; });
    $$('.avatar').forEach(avatar => {
      if (user.name) avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=00b14f&color=fff`;
    });
  }

  function requireAccountAccess() {
    const page = location.pathname.split('/').pop();
    const requiredRole = page === 'hutech-it-pro.html'
      ? 'lecturer'
      : page === 'doanh-nghiep.html' || page === 'dang-tin.html' ? 'employer'
        : page === 'admin.html' ? 'admin' : null;
    if (!requiredRole) return true;

    let user;
    try { user = JSON.parse(localStorage.getItem('HUTECH IT_user')); } catch { user = null; }
    const accounts = read(PORTAL_KEYS.users, []);
    const hasMatchingAccount = user?.role === requiredRole
      && typeof user.email === 'string'
      && Array.isArray(accounts)
      && accounts.some(account => account.role === requiredRole
        && account.email === user.email
        && !account.disabled
        && typeof account.passwordHash === 'string'
        && account.passwordHash.length > 0);

    if (hasMatchingAccount) return true;
    window.location.replace(`../index.html?portal=${requiredRole}&next=${encodeURIComponent(page)}`);
    return false;
  }

  function initLecturerAccount() {
    if (!location.pathname.endsWith('/hutech-it-pro.html')) return;
    let user;
    try { user = JSON.parse(localStorage.getItem('HUTECH IT_user')); } catch { user = null; }
    const lecturerNameEl = $('#lecturerAccountName');
    if (lecturerNameEl) lecturerNameEl.textContent = 'Giảng viên';
    $('#lecturerAccountEmail').textContent = user.email;
    $('#lecturerLogout').addEventListener('click', () => {
      localStorage.removeItem('HUTECH IT_user');
      window.location.replace('../index.html');
    });

    const reportKey = 'hutech.lecturerReports';
    const noticeKey = 'hutech.lecturerNotices';
    const applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
    const registeredStudents = read(PORTAL_KEYS.users, []).filter(account => account.role === 'student');
    const students = registeredStudents
      .filter(account => typeof account.email === 'string' && account.email.trim())
      .map(account => {
        const Email = account.email.trim().toLowerCase();
        const Profile = read(`${PORTAL_KEYS.profile}.${encodeURIComponent(Email)}`, {});
        const personal = Profile?.['Thông tin cá nhân'] || {};
        const gpaValue = account.GPA ?? account.gpa ?? personal.field3;
        const gpaMatch = String(gpaValue ?? '').match(/^\s*(\d+(?:[.,]\d+)?)/);
        const gpa = gpaMatch ? Number(gpaMatch[1].replace(',', '.')) : null;
        const progressRaw = account.TienDo ?? account.internshipProgress;
        const progressValue = progressRaw == null || progressRaw === '' ? null : Number(progressRaw);
        return {
          MaSV: account.studentNumber || account.student_number || '',
          Ten: personal.fullName || account.name || 'Sinh viên',
          Email,
          Nganh: account.Nganh || account.major || personal.field2 || 'Chưa cập nhật',
          GPA: Number.isFinite(gpa) ? gpa : null,
          TienDo: progressValue != null && Number.isFinite(progressValue) ? progressValue : null,
          TrangThai: account.TrangThai || account.internshipStatus || '',
          Profile: Profile && typeof Profile === 'object' && !Array.isArray(Profile) ? Profile : {}
        };
      });
    const legacyDemoStudents = new Set(['nguyễn văn a', 'trần thị b', 'lê minh c']);
    const savedReportsRaw = read(reportKey, []);
    const customReports = Array.isArray(savedReportsRaw)
      ? savedReportsRaw.filter(r => r && !legacyDemoStudents.has(String(r.student || '').trim().toLowerCase()))
      : [];
    const realTracking = read('hutech.lecturerInternshipTracking', []);
    const syncedFromTracking = (Array.isArray(realTracking) ? realTracking : []).map(item => {
      const scoreVal = item.lecturerScore != null ? Number(item.lecturerScore) : (item.employerScore != null ? Number(item.employerScore) : null);
      const hasScore = Number.isFinite(scoreVal);
      return {
        id: `trk-rep-${item.id || item.studentCode || item.studentName}`,
        student: item.studentName || 'Sinh viên',
        email: item.studentEmail || '',
        title: `Báo cáo thực tập · ${item.position || 'Thực tập sinh'} (${item.company || 'Doanh nghiệp'})`,
        due: item.endDate || new Date().toISOString().slice(0, 10),
        status: hasScore ? 'DA_DUYET' : 'CHO_DUYET',
        score: hasScore ? scoreVal : null,
        comment: item.lecturerComment || item.employerComment || ''
      };
    });
    const mergedReportMap = new Map();
    syncedFromTracking.forEach(r => mergedReportMap.set(String(r.id), r));
    customReports.forEach(r => mergedReportMap.set(String(r.id), r));
    let reports = Array.from(mergedReportMap.values());
    write(reportKey, reports);
    let notices = read(noticeKey, []);
    const scoreValues = applications.map(item => Number(item.Diem)).filter(Number.isFinite);
    const averageScore = scoreValues.length ? Math.round(scoreValues.reduce((sum, score) => sum + score, 0) / scoreValues.length) : 0;
    const sets = {
      studentCount: students.length,
      applicationCount: applications.length,
      interviewCount: applications.filter(item => item.TrangThai === 'PHONG_VAN').length,
      completedCount: applications.filter(item => item.TrangThai === 'DAT').length,
      averageScore,
      pendingReports: reports.filter(report => report.status === 'CHO_DUYET').length
    };
    Object.entries(sets).forEach(([key, value]) => {
      const element = $(`[data-lecturer-stat="${key}"]`);
      if (element) element.textContent = value;
    });

    const lecturerViews = {
      lecturerOverview: 'overview',
      lecturerStudents: 'students',
      lecturerInternships: 'internships',
      lecturerWeeklyReports: 'weekly',
      lecturerReports: 'reports'
    };
    const activateLecturerView = (viewId, updateLocation = false) => {
      const view = lecturerViews[viewId] ? document.getElementById(viewId) : null;
      if (!view) return;
      $$('.lecturer-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.lecturerView === lecturerViews[viewId]);
      });
      Object.keys(lecturerViews).forEach(id => {
        document.getElementById(id).hidden = id !== viewId;
      });
      if (updateLocation) {
        history.replaceState(null, '', `${location.pathname}${location.search}#${viewId}`);
        if (typeof updateRoleNavigationActive === 'function') updateRoleNavigationActive();
      }
    };
    const activateLecturerViewFromHash = () => {
      const requestedView = location.hash.slice(1);
      const viewId = lecturerViews[requestedView] ? requestedView : 'lecturerOverview';
      activateLecturerView(viewId);
      if (requestedView && viewId === requestedView) {
        requestAnimationFrame(() => document.getElementById(viewId).scrollIntoView({ block: 'start' }));
      }
    };
    $$('.lecturer-tab').forEach(tab => tab.addEventListener('click', () => {
      const viewId = Object.keys(lecturerViews).find(id => lecturerViews[id] === tab.dataset.lecturerView);
      if (viewId) activateLecturerView(viewId, true);
    }));
    window.addEventListener('hashchange', activateLecturerViewFromHash);
    activateLecturerViewFromHash();

    const refreshLecturerStats = () => {
      const scoreValuesNow = applications.map(item => Number(item.Diem)).filter(Number.isFinite);
      const avgNow = scoreValuesNow.length ? Math.round(scoreValuesNow.reduce((sum, score) => sum + score, 0) / scoreValuesNow.length) : 0;
      const updatedStats = {
        studentCount: Math.max(students.length, trackingList ? trackingList.length : 0),
        applicationCount: applications.length,
        interviewCount: applications.filter(item => item.TrangThai === 'PHONG_VAN').length,
        completedCount: applications.filter(item => item.TrangThai === 'DAT').length,
        averageScore: avgNow,
        pendingReports: reports.filter(report => report.status === 'CHO_DUYET' || report.status === 'CHINH_SUA').length
      };
      Object.entries(updatedStats).forEach(([key, value]) => {
        const element = $(`[data-lecturer-stat="${key}"]`);
        if (element) element.textContent = value;
      });
    };

    const progressChart = $('#lecturerProgressChart');
    const renderLecturerProgressChart = () => {
      if (!progressChart) return;
      const list = Array.isArray(trackingList) ? trackingList : [];
      if (list.length) {
        const total = list.length;
        const rows = [
          { label: 'Hoàn thành (100%)', count: list.filter(item => Number(item.progress) >= 100).length },
          { label: 'Đang thực tập', count: list.filter(item => Number(item.progress) >= 40 && Number(item.progress) < 100).length },
          { label: 'Cần theo dõi (<40%)', count: list.filter(item => Number(item.progress) < 40).length }
        ];
        progressChart.innerHTML = rows.map(item => {
          const value = Math.round((item.count / total) * 100);
          return `<div class="progress-row"><span>${item.label}</span><div class="progress-track"><span style="width:${value}%"></span></div><strong>${value}%</strong></div>`;
        }).join('');
        return;
      }
      const studentsWithStatus = students.filter(student => ['Dat', 'DangThucTap', 'DangUngTuyen'].includes(student.TrangThai));
      progressChart.innerHTML = studentsWithStatus.length ? [
        { label: 'Đạt thực tập', status: 'Dat' },
        { label: 'Đang thực tập', status: 'DangThucTap' },
        { label: 'Đang ứng tuyển', status: 'DangUngTuyen' }
      ].map(item => {
        const value = Math.round(studentsWithStatus.filter(student => student.TrangThai === item.status).length / studentsWithStatus.length * 100);
        return `<div class="progress-row"><span>${item.label}</span><div class="progress-track"><span style="width:${value}%"></span></div><strong>${value}%</strong></div>`;
      }).join('') : '<p style="margin:0;color:#64748b;">Chưa có dữ liệu tiến độ thực tập.</p>';
    };

    const chatSelect = $('#lecturerStudentChatSelect');
    const chatPeerInfo = $('#lecturerChatPeerInfo');
    const chatMessages = $('#lecturerStudentChatMessages');
    const chatForm = $('#lecturerStudentChatForm');
    const chatInput = $('#lecturerStudentChatInput');
    const chatClearBtn = $('#lecturerChatClearBtn');
    const chatAlsoGmail = $('#lecturerChatAlsoGmail');

    const getChatStudents = () => {
      const map = new Map();
      const tracking = read('hutech.lecturerInternshipTracking', []);
      students.forEach(s => {
        const email = String(s.Email || '').trim().toLowerCase();
        const code = String(s.MaSV || '').trim();
        const id = email || code || s.Ten;
        if (id && !map.has(id)) {
          map.set(id, { id, Ten: s.Ten, MaSV: code, Email: email, Company: '' });
        }
      });
      if (Array.isArray(tracking)) {
        tracking.forEach(t => {
          const email = resolveStudentEmail(t);
          const code = String(t.studentCode || '').trim();
          const id = email || code || t.studentName;
          if (!id) return;
          if (map.has(id)) {
            const cur = map.get(id);
            if (!cur.Company && t.company) cur.Company = t.company;
            if (!cur.MaSV && code) cur.MaSV = code;
          } else {
            map.set(id, { id, Ten: t.studentName || 'Sinh viên', MaSV: code, Email: email, Company: t.company || '' });
          }
        });
      }
      return [...map.values()];
    };

    let chatStudents = getChatStudents();
    const populateChatSelect = () => {
      chatStudents = getChatStudents();
      if (!chatSelect) return;
      const currentVal = chatSelect.value;
      chatSelect.innerHTML = chatStudents.length ? chatStudents.map(student =>
        `<option value="${escapeHtml(student.id)}">${escapeHtml(student.Ten)}${student.MaSV ? ` - ${escapeHtml(student.MaSV)}` : ''}${student.Company ? ` (${escapeHtml(student.Company)})` : ''}</option>`
      ).join('') : '<option value="">Chưa có sinh viên</option>';
      if (chatStudents.some(s => s.id === currentVal)) chatSelect.value = currentVal;
      chatSelect.disabled = !chatStudents.length;
      if (chatInput) chatInput.disabled = !chatStudents.length;
      const sendButton = chatForm?.querySelector('button[type="submit"]');
      if (sendButton) sendButton.disabled = !chatStudents.length;
    };
    populateChatSelect();

    const lecturerChatKey = studentId => `hutech.lecturerChat.${studentId}`;
    const getInitials = name => String(name || 'SV').trim().split(/\s+/).slice(-2).map(w => w[0] || '').join('').toUpperCase() || 'SV';

    const renderLecturerChat = () => {
      if (!chatSelect || !chatMessages) return;
      const student = chatStudents.find(item => item.id === chatSelect.value);
      if (!student) {
        if (chatPeerInfo) chatPeerInfo.innerHTML = '<span style="color:#64748b;">Chưa có sinh viên nào để trò chuyện.</span>';
        chatMessages.innerHTML = '<p style="margin:auto;color:#64748b;text-align:center;font-size:13px;">Chưa có tài khoản sinh viên được liên kết.</p>';
        return;
      }
      if (chatPeerInfo) {
        chatPeerInfo.innerHTML = `
          <span class="lecturer-chat-avatar">${escapeHtml(getInitials(student.Ten))}</span>
          <div>
            <strong>${escapeHtml(student.Ten)}${student.MaSV ? ` · ${escapeHtml(student.MaSV)}` : ''}</strong>
            <span>${escapeHtml(student.Email)}${student.Company ? ` · ${escapeHtml(student.Company)}` : ''}</span>
          </div>
        `;
      }
      const messages = read(lecturerChatKey(student.MaSV || student.Email), []);
      chatMessages.innerHTML = messages.length ? messages.map(message => `
        <article class="lecturer-chat-message ${message.from === 'lecturer' ? 'user' : 'student'}">
          ${escapeHtml(message.text)}
          <small>${escapeHtml(message.at || '')}</small>
        </article>`).join('') : '<p style="margin:auto;color:#64748b;text-align:center;font-size:13px;">Bắt đầu cuộc trò chuyện hoặc chọn mẫu tin nhắn nhanh bên dưới.</p>';
      chatMessages.scrollTop = chatMessages.scrollHeight;
    };
    renderLecturerChat();

    const sendLecturerChatMessage = async text => {
      const clean = String(text || '').trim();
      const student = chatStudents.find(item => item.id === chatSelect?.value);
      if (!clean || !student) return;
      const key = lecturerChatKey(student.MaSV || student.Email);
      const messages = read(key, []);
      messages.push({
        from: 'lecturer',
        text: clean,
        at: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
      write(key, messages);
      if (chatInput) chatInput.value = '';
      renderLecturerChat();
      addNotification(`Tin nhắn mới cho ${student.Ten}`, clean, 'TIN_NHAN_GIANG_VIEN');
      if (chatAlsoGmail?.checked && student.Email) {
        await sendStudentGmailNotification({
          to: student.Email,
          studentName: student.Ten,
          company: 'Giảng viên hướng dẫn HUTECH',
          position: 'Tin nhắn trao đổi thực tập',
          type: 'PROGRESS',
          note: clean
        });
      }
    };

    chatSelect?.addEventListener('change', renderLecturerChat);
    chatForm?.addEventListener('submit', event => {
      event.preventDefault();
      sendLecturerChatMessage(chatInput?.value);
    });
    $$('[data-chat-template]').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chatInput) {
          chatInput.value = chip.dataset.chatTemplate;
          chatInput.focus();
        }
      });
    });
    chatClearBtn?.addEventListener('click', () => {
      const student = chatStudents.find(item => item.id === chatSelect?.value);
      if (!student) return;
      if (confirm(`Xóa lịch sử trò chuyện với ${student.Ten}?`)) {
        write(lecturerChatKey(student.MaSV || student.Email), []);
        renderLecturerChat();
        toast('Đã xóa lịch sử trò chuyện.');
      }
    });

    const renderStudents = (search = '') => {
      const table = $('#lecturerStudentTable');
      if (!table) return;
      const keyword = search.trim().toLowerCase();
      const filtered = students.filter(student => [student.MaSV, student.Ten, student.Nganh, student.Email].join(' ').toLowerCase().includes(keyword));
      table.innerHTML = filtered.length ? filtered.map(student => `<tr>
        <td><strong>${escapeHtml(student.Ten)}</strong><small>${escapeHtml(student.Email)}</small></td><td>${escapeHtml(student.MaSV || 'Chưa cập nhật')}</td><td>${escapeHtml(student.Nganh)}</td>
        <td>${student.GPA != null ? `${student.GPA.toFixed(2)} / 4.00` : 'Chưa cập nhật'}</td>
        <td>${student.TienDo != null ? `${student.TienDo}%` : 'Chưa cập nhật'}</td>
        <td><button class="btn btn-outline" data-student-detail="${escapeHtml(student.Email)}">Chi tiết</button></td>
      </tr>`).join('') : `<tr><td colspan="6">${students.length ? 'Không tìm thấy sinh viên phù hợp.' : 'Chưa có tài khoản sinh viên để theo dõi.'}</td></tr>`;
    };
    renderStudents();
    $('#lecturerStudentSearch')?.addEventListener('input', event => renderStudents(event.target.value));

    const trackingKey = 'hutech.lecturerInternshipTracking';
    const defaultTrackingList = [
      {
        id: 'trk-1',
        studentName: 'Trần Minh Anh',
        studentCode: '2180601024',
        company: 'FPT Software',
        position: 'Thực tập sinh Frontend ReactJS',
        startDate: '2026-10-01',
        endDate: '2026-12-31',
        progress: 75,
        note: 'Hoàn thành module giao diện dashboard, đang tối ưu API.'
      },
      {
        id: 'trk-2',
        studentName: 'Nguyễn Bảo Ngọc',
        studentCode: '2180602158',
        company: 'VNG Corporation',
        position: 'Intern Backend Java / Spring Boot',
        startDate: '2026-09-15',
        endDate: '2026-12-15',
        progress: 100,
        note: 'Đã hoàn tất báo cáo tổng kết và được doanh nghiệp đánh giá tốt.'
      },
      {
        id: 'trk-3',
        studentName: 'Lê Hoàng Nam',
        studentCode: '2180603312',
        company: 'Shopee Vietnam',
        position: 'Data Intern - Phân tích dữ liệu',
        startDate: '2026-10-10',
        endDate: '2027-01-10',
        progress: 55,
        note: 'Đang xây dựng báo cáo Power BI tuần 6.'
      },
      {
        id: 'trk-4',
        studentName: 'Phạm Gia Hân',
        studentCode: '2180604489',
        company: 'KMS Technology',
        position: 'QA Automation Intern',
        startDate: '2026-11-01',
        endDate: '2027-01-31',
        progress: 35,
        note: 'Cần đẩy nhanh tiến độ viết test script Selenium.'
      },
      {
        id: 'trk-5',
        studentName: 'Võ Quốc Huy',
        studentCode: '2180605120',
        studentEmail: 'voquochuy.2180605120@gmail.com',
        company: 'Viettel Solutions',
        position: 'Thực tập sinh An ninh mạng (SOC)',
        startDate: '2026-11-15',
        endDate: '2027-02-15',
        progress: 65,
        note: 'Tham gia trực giám sát log hệ thống theo ca.'
      },
      {
        id: 'trk-6',
        studentName: 'Đặng Thảo Vy',
        studentCode: '2180606214',
        studentEmail: 'dangthaovy.2180606214@gmail.com',
        company: 'Bosch Global Software',
        position: 'Embedded C/C++ Intern',
        startDate: '2026-09-20',
        endDate: '2026-12-20',
        progress: 100,
        note: 'Hoàn thành kiểm thử firmware ECU và nộp tài liệu kỹ thuật.',
        employerScore: 9.1,
        employerRating: 'Xuất sắc',
        employerComment: 'Tư duy hệ thống tốt, tuân thủ nghiêm quy trình an toàn phần mềm.'
      },
      {
        id: 'trk-7',
        studentName: 'Huỳnh Tấn Phát',
        studentCode: '2180607341',
        studentEmail: 'huynhtanphat.2180607341@gmail.com',
        company: 'NashTech Vietnam',
        position: 'Fullstack .NET / Angular Intern',
        startDate: '2026-10-05',
        endDate: '2027-01-05',
        progress: 80,
        note: 'Đã triển khai xong REST API quản lý đơn hàng và unit test.'
      },
      {
        id: 'trk-8',
        studentName: 'Bùi Khánh Linh',
        studentCode: '2180608452',
        studentEmail: 'buikhanhlinh.2180608452@gmail.com',
        company: 'MISA JSC',
        position: 'Business Analyst (BA) Intern',
        startDate: '2026-09-10',
        endDate: '2026-12-10',
        progress: 100,
        note: 'Hoàn thiện tài liệu SRS và wireframe cho phân hệ kế toán.',
        employerScore: 8.6,
        employerRating: 'Giỏi',
        employerComment: 'Giao tiếp tốt với stakeholder, tài liệu phân tích rõ ràng.'
      },
      {
        id: 'trk-9',
        studentName: 'Ngô Đức Anh',
        studentCode: '2180609518',
        studentEmail: 'ngoducanh.2180609518@gmail.com',
        company: 'Samsung R&D Vietnam',
        position: 'AI / Computer Vision Intern',
        startDate: '2026-10-15',
        endDate: '2027-01-15',
        progress: 70,
        note: 'Đang tối ưu mô hình nhận diện vật thể YOLOv8 trên thiết bị biên.'
      },
      {
        id: 'trk-10',
        studentName: 'Đỗ Ngọc Trâm',
        studentCode: '2280601105',
        studentEmail: 'dongoctram.2280601105@gmail.com',
        company: 'CMC Global',
        position: 'Cloud & DevOps Intern (AWS)',
        startDate: '2026-09-01',
        endDate: '2026-12-01',
        progress: 100,
        note: 'Thiết lập pipeline CI/CD GitHub Actions và Docker thành công.',
        employerScore: 9.0,
        employerRating: 'Xuất sắc',
        employerComment: 'Nắm bắt nhanh kiến trúc Cloud, chủ động xử lý sự cố triển khai.'
      },
      {
        id: 'trk-11',
        studentName: 'Trương Minh Quân',
        studentCode: '2280602234',
        studentEmail: 'truongminhquan.2280602234@gmail.com',
        company: 'Tiki Corporation',
        position: 'Mobile Flutter Intern',
        startDate: '2026-10-20',
        endDate: '2027-01-20',
        progress: 60,
        note: 'Hoàn thiện màn hình giỏ hàng và tích hợp thanh toán QR.'
      },
      {
        id: 'trk-12',
        studentName: 'Phan Thanh Tú',
        studentCode: '2280603367',
        studentEmail: 'phanthanhtu.2280603367@gmail.com',
        company: 'Gameloft Vietnam',
        position: 'Game Developer Intern (Unity C#)',
        startDate: '2026-11-05',
        endDate: '2027-02-05',
        progress: 45,
        note: 'Đang phát triển hệ thống nhiệm vụ ngày và tối ưu FPS trên Android.'
      },
      {
        id: 'trk-13',
        studentName: 'Lý Nhật Minh',
        studentCode: '2280604490',
        studentEmail: 'lynhatminh.2280604490@gmail.com',
        company: 'SotaTek',
        position: 'Backend Node.js / TypeScript Intern',
        startDate: '2026-09-25',
        endDate: '2026-12-25',
        progress: 100,
        note: 'Hoàn thành microservice xác thực JWT và tài liệu Swagger.',
        employerScore: 8.5,
        employerRating: 'Giỏi',
        employerComment: 'Code rõ ràng, chịu khó tiếp thu góp ý từ mentor.'
      },
      {
        id: 'trk-14',
        studentName: 'Vũ Thị Mai Phương',
        studentCode: '2280605512',
        studentEmail: 'vuthimaiphuong.2280605512@gmail.com',
        company: 'Lazada Tech Hub',
        position: 'UI/UX Product Design Intern',
        startDate: '2026-10-12',
        endDate: '2027-01-12',
        progress: 85,
        note: 'Hoàn thiện Design System Figma và kiểm thử usability với 12 người dùng.'
      },
      {
        id: 'trk-15',
        studentName: 'Nguyễn Hoàng Phúc',
        studentCode: '2280606678',
        studentEmail: 'nguyenhoangphuc.2280606678@gmail.com',
        company: 'VinBigData',
        position: 'Data Engineering Intern (Spark/SQL)',
        startDate: '2026-11-10',
        endDate: '2027-02-10',
        progress: 30,
        note: 'Đang làm quen pipeline ETL và tối ưu truy vấn BigQuery.'
      }
    ];
    let trackingList = read(trackingKey, null);
    if (!Array.isArray(trackingList) || !trackingList.length) {
      trackingList = [...defaultTrackingList];
      write(trackingKey, trackingList);
      write('hutech.internSeedV2', true);
    } else if (!read('hutech.internSeedV2', false)) {
      const existingIds = new Set(trackingList.map(item => item.id));
      const existingCodes = new Set(trackingList.map(item => String(item.studentCode || '').toLowerCase()));
      defaultTrackingList.forEach(seed => {
        if (!existingIds.has(seed.id) && !existingCodes.has(String(seed.studentCode || '').toLowerCase())) {
          trackingList.push(seed);
        }
      });
      write(trackingKey, trackingList);
      write('hutech.internSeedV2', true);
    }

    const formatVnDate = isoDate => {
      if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return 'Chưa cập nhật';
      const [y, m, d] = isoDate.split('-');
      return `${d}/${m}/${y}`;
    };
    const getMonthKey = isoDate => (isoDate && /^\d{4}-\d{2}/.test(isoDate) ? isoDate.slice(0, 7) : '');
    const formatMonthLabel = monthKey => {
      if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return 'Chưa rõ tháng';
      const [y, m] = monthKey.split('-');
      return `Tháng ${m}/${y}`;
    };
    const getTrackingBadge = progress => {
      const val = Number(progress) || 0;
      if (val >= 100) return { label: 'Hoàn thành', cls: 'is-done' };
      if (val < 40) return { label: 'Cần theo dõi', cls: 'is-warning' };
      return { label: 'Đang thực tập', cls: 'is-active' };
    };

    const trackingSearchEl = $('#lecturerTrackingSearch');
    const trackingMonthEl = $('#lecturerTrackingMonth');
    const trackingCompanyEl = $('#lecturerTrackingCompany');
    const trackingTableEl = $('#lecturerTrackingTable');

    const syncTrackingFilters = () => {
      if (trackingMonthEl) {
        const currentMonth = trackingMonthEl.value;
        const months = [...new Set(trackingList.map(item => getMonthKey(item.startDate)).filter(Boolean))].sort();
        trackingMonthEl.innerHTML = '<option value="">Tất cả tháng thực tập</option>' +
          months.map(m => `<option value="${escapeHtml(m)}">${escapeHtml(formatMonthLabel(m))}</option>`).join('');
        if (months.includes(currentMonth)) trackingMonthEl.value = currentMonth;
      }
      if (trackingCompanyEl) {
        const currentCompany = trackingCompanyEl.value;
        const companies = [...new Set(trackingList.map(item => item.company).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
        trackingCompanyEl.innerHTML = '<option value="">Tất cả công ty</option>' +
          companies.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
        if (companies.includes(currentCompany)) trackingCompanyEl.value = currentCompany;
      }
    };

    const renderTrackingTable = () => {
      if (!trackingTableEl) return;
      const keyword = (trackingSearchEl?.value || '').trim().toLowerCase();
      const monthFilter = trackingMonthEl?.value || '';
      const companyFilter = trackingCompanyEl?.value || '';

      const filtered = trackingList.filter(item => {
        const matchKeyword = !keyword || [item.studentName, item.studentCode, item.company, item.position, item.note]
          .join(' ').toLowerCase().includes(keyword);
        const matchMonth = !monthFilter || getMonthKey(item.startDate) === monthFilter || getMonthKey(item.endDate) === monthFilter;
        const matchCompany = !companyFilter || item.company === companyFilter;
        return matchKeyword && matchMonth && matchCompany;
      });

      trackingTableEl.innerHTML = filtered.length ? filtered.map(item => {
        const pct = Math.max(0, Math.min(100, Number(item.progress) || 0));
        const badge = getTrackingBadge(pct);
        const monthLabel = formatMonthLabel(getMonthKey(item.startDate));
        const empEval = item.employerScore != null && item.employerScore !== ''
          ? `<strong>DN: ${escapeHtml(item.employerScore)}/10</strong>${item.employerRating ? ` (${escapeHtml(item.employerRating)})` : ''}`
          : '<small>DN: Chưa đánh giá</small>';
        const lecEval = item.lecturerScore != null && item.lecturerScore !== ''
          ? `<small>GV: <strong>${escapeHtml(item.lecturerScore)}/10</strong>${item.lecturerComment ? ` · ${escapeHtml(item.lecturerComment)}` : ''}</small>`
          : '<small>GV: Chưa chấm</small>';
        const emailText = resolveStudentEmail(item);
        return `<tr>
          <td>
            <strong>${escapeHtml(item.studentName)}</strong>
            <small>MSSV: ${escapeHtml(item.studentCode || 'Chưa cập nhật')}</small>
            <small style="color:#0369a1;word-break:break-all;"><i class="far fa-envelope"></i> ${escapeHtml(emailText)}</small>
          </td>
          <td>
            <strong>${escapeHtml(item.company)}</strong>
            <small>${escapeHtml(item.position || 'Thực tập sinh CNTT')}</small>
          </td>
          <td>
            <div>${escapeHtml(formatVnDate(item.startDate))} &rarr; ${escapeHtml(formatVnDate(item.endDate))}</div>
            <span class="tracking-date-badge"><i class="far fa-calendar-alt"></i> ${escapeHtml(monthLabel)}</span>
          </td>
          <td class="tracking-progress-cell">
            <div class="tracking-progress-head">
              <strong>${pct}%</strong>
              <span class="tracking-pill ${badge.cls}">${badge.label}</span>
            </div>
            <div class="progress-track"><span style="width:${pct}%"></span></div>
            ${item.note ? `<small>${escapeHtml(item.note)}</small>` : ''}
          </td>
          <td>
            ${empEval}
            ${item.employerComment ? `<small>${escapeHtml(item.employerComment)}</small>` : ''}
            ${lecEval}
          </td>
          <td>
            <button type="button" class="btn btn-outline" data-tracking-edit="${escapeHtml(item.id)}"><i class="fas fa-pen"></i> Cập nhật</button>
            <button type="button" class="btn btn-outline" data-tracking-grade="${escapeHtml(item.id)}"><i class="fas fa-star"></i> Chấm điểm SV</button>
            <button type="button" class="btn btn-primary" data-tracking-issue-qr="${escapeHtml(item.id)}"><i class="fas fa-qrcode"></i> Tạo QR & Gửi SV</button>
            <button type="button" class="btn btn-outline" data-tracking-delete="${escapeHtml(item.id)}" aria-label="Xóa"><i class="fas fa-trash"></i></button>
          </td>
        </tr>`;
      }).join('') : '<tr><td colspan="6">Không tìm thấy sinh viên thực tập phù hợp với bộ lọc.</td></tr>';
      renderLecturerProgressChart();
      refreshLecturerStats();
    };

    const openTrackingModal = (existing = null) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'tracking-modal-backdrop';
      backdrop.innerHTML = `
        <div class="tracking-modal" role="dialog" aria-modal="true" aria-labelledby="trackingModalTitle">
          <h3 id="trackingModalTitle">${existing ? 'Cập nhật tiến độ thực tập' : 'Thêm sinh viên thực tập'}</h3>
          <form id="trackingModalForm">
            <div class="tracking-modal-grid">
              <div class="tracking-modal-field">
                <label for="trkName">Họ tên sinh viên</label>
                <input id="trkName" class="form-control" type="text" required value="${escapeHtml(existing?.studentName || '')}" placeholder="VD: Nguyễn Văn A">
              </div>
              <div class="tracking-modal-field">
                <label for="trkCode">MSSV</label>
                <input id="trkCode" class="form-control" type="text" required value="${escapeHtml(existing?.studentCode || '')}" placeholder="VD: 2180601234">
              </div>
            </div>
            <div class="tracking-modal-grid">
              <div class="tracking-modal-field">
                <label for="trkCompany">Công ty thực tập</label>
                <input id="trkCompany" class="form-control" type="text" required value="${escapeHtml(existing?.company || '')}" placeholder="VD: FPT Software">
              </div>
              <div class="tracking-modal-field">
                <label for="trkPosition">Vị trí thực tập</label>
                <input id="trkPosition" class="form-control" type="text" value="${escapeHtml(existing?.position || '')}" placeholder="VD: Frontend ReactJS Intern">
              </div>
            </div>
            <div class="tracking-modal-grid">
              <div class="tracking-modal-field">
                <label for="trkStart">Ngày bắt đầu</label>
                <input id="trkStart" class="form-control" type="date" required value="${escapeHtml(existing?.startDate || '2026-10-01')}">
              </div>
              <div class="tracking-modal-field">
                <label for="trkEnd">Ngày kết thúc</label>
                <input id="trkEnd" class="form-control" type="date" required value="${escapeHtml(existing?.endDate || '2026-12-31')}">
              </div>
            </div>
            <div class="tracking-modal-field">
              <label for="trkProgress">Tiến độ hoàn thành: <strong id="trkProgressVal">${existing ? Number(existing.progress) || 0 : 20}%</strong></label>
              <input id="trkProgress" type="range" min="0" max="100" step="5" value="${existing ? Number(existing.progress) || 0 : 20}">
            </div>
            <div class="tracking-modal-field">
              <label for="trkNote">Ghi chú theo dõi của giảng viên</label>
              <input id="trkNote" class="form-control" type="text" value="${escapeHtml(existing?.note || '')}" placeholder="Nhận xét tiến độ, tuần báo cáo...">
            </div>
            <div class="tracking-modal-actions">
              <button type="button" class="btn btn-outline" id="trkCancelBtn">Hủy</button>
              <button type="submit" class="btn btn-primary">${existing ? 'Lưu cập nhật' : 'Thêm vào danh sách'}</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(backdrop);

      const closeModal = () => backdrop.remove();
      backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
      backdrop.querySelector('#trkCancelBtn')?.addEventListener('click', closeModal);
      const rangeInput = backdrop.querySelector('#trkProgress');
      const rangeVal = backdrop.querySelector('#trkProgressVal');
      rangeInput?.addEventListener('input', () => {
        if (rangeVal) rangeVal.textContent = `${rangeInput.value}%`;
      });

      backdrop.querySelector('#trackingModalForm')?.addEventListener('submit', e => {
        e.preventDefault();
        const payload = {
          id: existing?.id || `trk-${Date.now()}`,
          studentName: backdrop.querySelector('#trkName').value.trim(),
          studentCode: backdrop.querySelector('#trkCode').value.trim(),
          company: backdrop.querySelector('#trkCompany').value.trim(),
          position: backdrop.querySelector('#trkPosition').value.trim() || 'Thực tập sinh CNTT',
          startDate: backdrop.querySelector('#trkStart').value,
          endDate: backdrop.querySelector('#trkEnd').value,
          progress: Number(rangeInput.value) || 0,
          note: backdrop.querySelector('#trkNote').value.trim()
        };
        if (existing) {
          trackingList = trackingList.map(item => (item.id === existing.id ? payload : item));
        } else {
          trackingList = [payload, ...trackingList];
        }
        write(trackingKey, trackingList);
        syncTrackingFilters();
        renderTrackingTable();
        closeModal();
      });
    };

    syncTrackingFilters();
    renderTrackingTable();
    fetch('/api/lecturer/certificates', { credentials: 'same-origin' })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!Array.isArray(data?.internships) || !data.internships.length) return;
        let changed = false;
        let empReceivedCount = 0;
        const merged = [...trackingList];
        data.internships.forEach(srv => {
          const empEv = srv.evaluations?.employer;
          const lecEv = srv.evaluations?.lecturer;
          const hasActiveCert = (srv.certificates || []).some(c => c.status === 'HIEU_LUC');
          if (empEv && !hasActiveCert) empReceivedCount++;
          const idx = merged.findIndex(item =>
            (item.serverId && item.serverId === srv.id)
            || (item.studentCode && srv.studentNumber && String(item.studentCode).toLowerCase() === String(srv.studentNumber).toLowerCase())
            || (item.studentEmail && srv.studentEmail && String(item.studentEmail).toLowerCase() === String(srv.studentEmail).toLowerCase())
          );
          if (idx >= 0) {
            merged[idx] = {
              ...merged[idx],
              serverId: srv.id,
              studentEmail: srv.studentEmail || merged[idx].studentEmail,
              ...(srv.status === 'HOAN_THANH' ? { progress: 100 } : {}),
              ...(empEv ? { employerScore: empEv.score, employerComment: empEv.comments || merged[idx].employerComment, sentToLecturer: true } : {}),
              ...(lecEv ? { lecturerScore: lecEv.score, lecturerComment: lecEv.comments || merged[idx].lecturerComment } : {})
            };
            changed = true;
          } else {
            merged.unshift({
              id: `srv-${srv.id}`,
              serverId: srv.id,
              studentName: srv.studentName,
              studentCode: srv.studentNumber || '',
              studentEmail: srv.studentEmail || '',
              company: srv.companyName,
              position: 'Thực tập sinh CNTT',
              startDate: srv.startsOn,
              endDate: srv.endsOn,
              progress: srv.status === 'HOAN_THANH' ? 100 : (srv.latestProgress ?? 50),
              note: '',
              ...(empEv ? { employerScore: empEv.score, employerComment: empEv.comments || '', sentToLecturer: true } : {}),
              ...(lecEv ? { lecturerScore: lecEv.score, lecturerComment: lecEv.comments || '' } : {})
            });
            changed = true;
          }
        });
        if (changed) {
          trackingList = merged;
          write(trackingKey, trackingList);
          syncTrackingFilters();
          renderTrackingTable();
        }
        if (empReceivedCount > 0) {
          const panel = $('#lecturerTrackingPanel');
          if (panel && !$('#lecturerEmpAlertBanner')) {
            const banner = document.createElement('div');
            banner.id = 'lecturerEmpAlertBanner';
            banner.style.cssText = 'margin:0 0 14px;padding:12px 16px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:13.5px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;';
            banner.innerHTML = `<span><i class="fas fa-bell"></i> <strong>Doanh nghiệp đã gửi điểm đánh giá</strong> cho <strong>${empReceivedCount}</strong> sinh viên. Vui lòng chấm điểm SV và bấm <strong>Tạo QR & Gửi SV</strong>.</span>`;
            panel.prepend(banner);
          }
        }
      })
      .catch(() => {});
    trackingSearchEl?.addEventListener('input', renderTrackingTable);
    trackingMonthEl?.addEventListener('change', renderTrackingTable);
    trackingCompanyEl?.addEventListener('change', renderTrackingTable);
    $('#lecturerAddTrackingBtn')?.addEventListener('click', () => openTrackingModal(null));
    trackingTableEl?.addEventListener('click', event => {
      const editBtn = event.target.closest('[data-tracking-edit]');
      if (editBtn) {
        const record = trackingList.find(item => item.id === editBtn.dataset.trackingEdit);
        if (record) openTrackingModal(record);
        return;
      }
      const gradeBtn = event.target.closest('[data-tracking-grade]');
      if (gradeBtn) {
        const record = trackingList.find(item => item.id === gradeBtn.dataset.trackingGrade);
        if (!record) return;
        openForm(`Đánh giá giảng viên: ${record.studentName}`, [
          { name: 'score', label: 'Điểm giảng viên (0-10)', type: 'number', value: record.lecturerScore ?? '' },
          { name: 'comment', label: 'Nhận xét đánh giá của giảng viên', type: 'textarea', required: false, value: record.lecturerComment || '' }
        ], async values => {
          const score = Math.max(0, Math.min(10, Number(values.score)));
          if (!Number.isFinite(score)) {
            toast('Điểm không hợp lệ (0-10).', 'error');
            return;
          }
          const comments = (values.comment || '').trim();
          trackingList = trackingList.map(item => item.id === record.id
            ? { ...item, lecturerScore: score, lecturerComment: comments }
            : item);
          write(trackingKey, trackingList);
          renderTrackingTable();
          try {
            await fetch('/api/evaluations/sync', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                studentName: record.studentName,
                studentNumber: record.studentCode,
                studentEmail: resolveStudentEmail(record),
                companyName: record.company || 'Doanh nghiệp',
                startsOn: record.startDate,
                endsOn: record.endDate,
                completed: Number(record.progress) >= 100,
                score,
                comments
              })
            });
          } catch { /* ignore */ }
          addNotification('Giảng viên đã đánh giá thực tập', `${record.studentName}: ${score}/10`);
          toast(`Đã lưu đánh giá Giảng viên (${score}/10) cho ${record.studentName}. Vào tab "Quản lý thực tập" để tạo mã QR & gửi sinh viên.`);
        });
        return;
      }
      const qrIssueBtn = event.target.closest('[data-tracking-issue-qr]');
      if (qrIssueBtn) {
        const record = trackingList.find(item => item.id === qrIssueBtn.dataset.trackingIssueQr);
        if (!record) return;
        const hasEmp = record.employerScore != null && record.employerScore !== '';
        const hasLec = record.lecturerScore != null && record.lecturerScore !== '';
        if (!hasEmp) {
          toast('Cần có điểm đánh giá của Doanh nghiệp trước khi tạo mã QR.', 'error');
          return;
        }
        if (!hasLec) {
          toast('Vui lòng bấm "Chấm điểm SV" để nhập điểm Giảng viên trước khi tạo mã QR.', 'error');
          return;
        }
        const origHtml = qrIssueBtn.innerHTML;
        qrIssueBtn.disabled = true;
        qrIssueBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tạo QR...';
        fetch('/api/lecturer/issue-qr', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: record.studentName,
            studentNumber: record.studentCode,
            studentEmail: resolveStudentEmail(record),
            companyName: record.company || 'Doanh nghiệp',
            startsOn: record.startDate,
            endsOn: record.endDate,
            employerScore: Number(record.employerScore),
            employerComment: record.employerComment || '',
            lecturerScore: Number(record.lecturerScore),
            lecturerComment: record.lecturerComment || ''
          })
        })
          .then(async res => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Không thể tạo mã QR.');
            return data;
          })
          .then(async data => {
            trackingList = trackingList.map(item => item.id === record.id ? { ...item, progress: 100 } : item);
            write(trackingKey, trackingList);
            renderTrackingTable();
            $('#lecturerQrRefresh')?.click();
            toast(`Đã tạo mã QR (${data.certificate.serialNumber}) và gửi trực tiếp về tài khoản sinh viên ${record.studentName}!`);
            if (data.certificate?.id && typeof window.openInternshipQrModal === 'function') {
              await window.openInternshipQrModal(data.certificate.id);
            }
          })
          .catch(err => toast(err.message, 'error'))
          .finally(() => {
            qrIssueBtn.disabled = false;
            qrIssueBtn.innerHTML = origHtml;
          });
        return;
      }
      const delBtn = event.target.closest('[data-tracking-delete]');
      if (delBtn) {
        const record = trackingList.find(item => item.id === delBtn.dataset.trackingDelete);
        if (record && confirm(`Xóa "${record.studentName}" khỏi danh sách theo dõi thực tập?`)) {
          trackingList = trackingList.filter(item => item.id !== record.id);
          write(trackingKey, trackingList);
          syncTrackingFilters();
          renderTrackingTable();
        }
      }
    });

    const table = $('#lecturerApplicationTable');
    const renderApplications = () => {
      const mergedInterns = [];
      const seenKeys = new Set();
      (Array.isArray(trackingList) ? trackingList : []).forEach(item => {
        const name = String(item.studentName || '').trim();
        const company = String(item.company || '').trim();
        const key = `${name.toLowerCase()}|${company.toLowerCase()}`;
        if (!name || seenKeys.has(key)) return;
        seenKeys.add(key);
        const progress = Math.min(100, Math.max(0, Number(item.progress) || 0));
        mergedInterns.push({
          studentName: name,
          studentCode: item.studentCode || '',
          company: company || 'Doanh nghiệp',
          position: item.position || 'Thực tập sinh CNTT',
          period: item.startDate && item.endDate ? `${formatDate(item.startDate)} – ${formatDate(item.endDate)}` : 'Đang cập nhật',
          progress,
          done: progress >= 100
        });
      });
      applications.filter(app => app.TrangThai === 'DAT').forEach(app => {
        const name = String(app.TenUngVien || '').trim();
        const company = String(app.TenDoanhNghiep || '').trim();
        const key = `${name.toLowerCase()}|${company.toLowerCase()}`;
        if (!name || seenKeys.has(key)) return;
        seenKeys.add(key);
        mergedInterns.push({
          studentName: name,
          studentCode: app.MaSV || '',
          company: company || 'Doanh nghiệp',
          position: app.TieuDe || 'Thực tập sinh CNTT',
          period: app.NgayNop ? `Từ ${formatDate(app.NgayNop)}` : 'Đang cập nhật',
          progress: 0,
          done: false
        });
      });

      table.innerHTML = mergedInterns.length ? mergedInterns.map(item => `<tr>
        <td><strong>${escapeHtml(item.studentName)}</strong>${item.studentCode ? `<small>MSSV: ${escapeHtml(item.studentCode)}</small>` : ''}</td>
        <td>${escapeHtml(item.company)}</td>
        <td>${escapeHtml(item.position)}</td>
        <td>${escapeHtml(item.period)}</td>
        <td>${item.progress}%</td>
        <td><span class="status-badge ${item.done ? 'status-dat' : 'status-phong_van'}">${item.done ? 'Đã hoàn thành' : 'Đang thực tập'}</span></td>
      </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:24px;">Chưa có sinh viên đang hoặc đã thực tập tại doanh nghiệp.</td></tr>';
    };
    if (table) renderApplications();

    const renderReports = () => {
      const container = $('#lecturerReportList');
      if (!container) return;
      const kw = ($('#lecturerReportSearch')?.value || '').trim().toLowerCase();
      const statusFilter = $('#lecturerReportStatus')?.value || 'ALL';
      const visibleReports = reports.filter(report => {
        const matchKw = !kw || [report.title, report.student, report.comment, report.email].join(' ').toLowerCase().includes(kw);
        const matchStatus = statusFilter === 'ALL' || report.status === statusFilter;
        return matchKw && matchStatus;
      });
      container.innerHTML = visibleReports.length ? visibleReports.map(report => {
        const cardCls = report.status === 'DA_DUYET' ? 'is-approved' : report.status === 'CHINH_SUA' ? 'is-revision' : 'is-pending';
        const statusText = report.status === 'DA_DUYET'
          ? 'Đã duyệt'
          : report.status === 'CHINH_SUA'
            ? 'Yêu cầu chỉnh sửa'
            : 'Chờ duyệt';
        const scoreBadge = report.score != null
          ? `<span class="report-score-pill"><i class="fas fa-star"></i> ${escapeHtml(report.score)}/10</span>`
          : '';
        const actionsHtml = report.status === 'DA_DUYET'
          ? `<div class="report-item-actions">${scoreBadge}<button type="button" class="btn btn-outline" data-review-report="${report.id}" data-review-status="DA_DUYET"><i class="fas fa-pen"></i> Sửa điểm</button><button type="button" class="btn btn-outline" data-email-report="${report.id}"><i class="fas fa-paper-plane"></i> Gửi Gmail</button></div>`
          : `<div class="report-item-actions">${report.status === 'CHINH_SUA' ? '<span class="badge-status phong-van">Cần sửa</span>' : ''}<button type="button" class="btn btn-primary" data-review-report="${report.id}" data-review-status="DA_DUYET"><i class="fas fa-check"></i> Chấm điểm</button>${report.status !== 'CHINH_SUA' ? `<button type="button" class="btn btn-outline" data-review-report="${report.id}" data-review-status="CHINH_SUA">Yêu cầu sửa</button>` : ''}<button type="button" class="btn btn-outline" data-email-report="${report.id}" aria-label="Gửi Gmail"><i class="fas fa-paper-plane"></i></button></div>`;
        return `<article class="report-item ${cardCls}">
          <div>
            <strong>${escapeHtml(report.title)}</strong><span> · ${escapeHtml(report.student)}</span>
            <small><i class="far fa-calendar"></i> Hạn: ${formatDate(report.due)} · ${statusText}</small>
            ${report.comment ? `<small><i class="far fa-comment-dots"></i> Nhận xét: ${escapeHtml(report.comment)}</small>` : ''}
          </div>
          ${actionsHtml}
        </article>`;
      }).join('') : '<p style="color:#64748b;font-size:13px;">Không có báo cáo nào phù hợp.</p>';
      refreshLecturerStats();
    };
    renderReports();
    const weeklyTableEl = $('#lecturerWeeklyTable');
    if (weeklyTableEl) {
      const weeklyKey = 'hutech.weeklyProgressReports';
      const defaultWeekly = [
        {
          id: 'wk-1',
          studentName: students[0]?.name || 'Nguyễn Thị Hồng Diễm',
          studentCode: students[0]?.studentNumber || '2380600284',
          company: trackingList[0]?.company || 'One Mount Group',
          week: 1,
          progress: 20,
          tasks: 'Làm quen môi trường thực tập, cài đặt công cụ SQL Server & Power BI, tìm hiểu cấu trúc dữ liệu.',
          issues: 'Chưa có quyền truy cập đầy đủ bảng dữ liệu staging.',
          submittedAt: new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
          status: 'DA_DUYET',
          lecturerComment: 'Khởi đầu tốt, em chủ động liên hệ mentor để cấp quyền sớm nhé.'
        },
        {
          id: 'wk-2',
          studentName: students[0]?.name || 'Nguyễn Thị Hồng Diễm',
          studentCode: students[0]?.studentNumber || '2380600284',
          company: trackingList[0]?.company || 'One Mount Group',
          week: 2,
          progress: 40,
          tasks: 'Viết truy vấn SQL tổng hợp doanh thu theo tuần và dựng 3 biểu đồ KPI trên Power BI.',
          issues: 'Cần tối ưu thời gian chạy truy vấn với bảng lớn.',
          submittedAt: new Date().toISOString().slice(0, 10),
          status: 'CHO_DUYET',
          lecturerComment: ''
        }
      ];
      let weeklyReports = read(weeklyKey, null);
      if (!Array.isArray(weeklyReports)) {
        weeklyReports = defaultWeekly;
        write(weeklyKey, weeklyReports);
      }

      const weeklyStatusBadge = status => {
        if (status === 'DA_DUYET') return '<span class="status-badge status-dat">Đã duyệt</span>';
        if (status === 'CAN_BO_SUNG') return '<span class="status-badge status-khong_dat">Cần bổ sung</span>';
        return '<span class="status-badge status-da_nop">Chờ duyệt</span>';
      };

      const renderWeeklyReports = () => {
        const kw = ($('#weeklyReportSearch')?.value || '').trim().toLowerCase();
        const weekFilter = $('#weeklyWeekFilter')?.value || 'ALL';
        const statusFilter = $('#weeklyStatusFilter')?.value || 'ALL';
        const filtered = weeklyReports.filter(item => {
          const matchWeek = weekFilter === 'ALL' || String(item.week) === String(weekFilter);
          const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
          const matchKw = !kw || [item.studentName, item.studentCode, item.company, item.tasks, item.issues, item.lecturerComment]
            .some(v => String(v || '').toLowerCase().includes(kw));
          return matchWeek && matchStatus && matchKw;
        });

        weeklyTableEl.innerHTML = filtered.length ? filtered.map(item => `
          <tr>
            <td>
              <strong>${escapeHtml(item.studentName)}</strong>
              <small>MSSV: ${escapeHtml(item.studentCode || 'Chưa cập nhật')} · ${escapeHtml(item.company || 'Doanh nghiệp')}</small>
            </td>
            <td>
              <strong>Tuần ${escapeHtml(item.week)}</strong>
              <small>Nộp ${formatDate(item.submittedAt)}</small>
            </td>
            <td style="max-width:300px;">
              <div>${escapeHtml(item.tasks)}</div>
              ${item.issues ? `<small style="color:#b45309;"><i class="fas fa-triangle-exclamation"></i> Khó khăn: ${escapeHtml(item.issues)}</small>` : ''}
            </td>
            <td>
              <div style="min-width:90px;">
                <strong>${Number(item.progress) || 0}%</strong>
                <div style="height:6px;background:#e2e8f0;border-radius:999px;margin-top:4px;overflow:hidden;">
                  <div style="height:100%;width:${Math.min(100, Math.max(0, Number(item.progress) || 0))}%;background:#10b981;"></div>
                </div>
              </div>
            </td>
            <td style="max-width:220px;">
              ${weeklyStatusBadge(item.status)}
              ${item.lecturerComment ? `<small>${escapeHtml(item.lecturerComment)}</small>` : '<small>Chưa có nhận xét GV</small>'}
            </td>
            <td>
              ${item.status !== 'DA_DUYET' ? `<button type="button" class="btn btn-primary btn-sm" data-weekly-approve="${escapeHtml(item.id)}"><i class="fas fa-check"></i> Duyệt</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" data-weekly-comment="${escapeHtml(item.id)}"><i class="fas fa-comment-dots"></i> Nhận xét</button>
              <button type="button" class="btn btn-outline btn-sm" data-weekly-delete="${escapeHtml(item.id)}" aria-label="Xóa"><i class="fas fa-trash"></i></button>
            </td>
          </tr>
        `).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:24px;">Chưa có báo cáo tiến độ tuần nào phù hợp bộ lọc.</td></tr>';
      };

      renderWeeklyReports();
      $('#weeklyReportSearch')?.addEventListener('input', renderWeeklyReports);
      $('#weeklyWeekFilter')?.addEventListener('change', renderWeeklyReports);
      $('#weeklyStatusFilter')?.addEventListener('change', renderWeeklyReports);

      $('#weeklyAddReportBtn')?.addEventListener('click', () => {
        const studentOpts = students.length
          ? students.map(s => ({ value: `${s.name}||${s.studentNumber || ''}`, label: `${s.name}${s.studentNumber ? ` (${s.studentNumber})` : ''}` }))
          : [{ value: 'Nguyễn Thị Hồng Diễm||2380600284', label: 'Nguyễn Thị Hồng Diễm (2380600284)' }];
        openForm('Thêm báo cáo tiến độ tuần của sinh viên', [
          { name: 'student', label: 'Chọn sinh viên', type: 'select', options: studentOpts },
          { name: 'company', label: 'Đơn vị thực tập', type: 'text', value: trackingList[0]?.company || 'Doanh nghiệp thực tập' },
          { name: 'week', label: 'Tuần báo cáo (1 – 12)', type: 'number', value: '1' },
          { name: 'progress', label: 'Tiến độ hoàn thành (%)', type: 'number', value: '25' },
          { name: 'tasks', label: 'Công việc đã thực hiện trong tuần', type: 'textarea', value: '' },
          { name: 'issues', label: 'Khó khăn / Đề xuất hỗ trợ (không bắt buộc)', type: 'textarea', required: false, value: '' }
        ], values => {
          const [studentName, studentCode] = String(values.student || '').split('||');
          const weekNum = Math.max(1, Math.min(12, Number(values.week) || 1));
          const progressNum = Math.max(0, Math.min(100, Number(values.progress) || 0));
          weeklyReports = [{
            id: `wk-${Date.now()}`,
            studentName: studentName || 'Sinh viên',
            studentCode: studentCode || 'Chưa cập nhật',
            company: (values.company || '').trim() || 'Doanh nghiệp thực tập',
            week: weekNum,
            progress: progressNum,
            tasks: (values.tasks || '').trim(),
            issues: (values.issues || '').trim(),
            submittedAt: new Date().toISOString().slice(0, 10),
            status: 'CHO_DUYET',
            lecturerComment: ''
          }, ...weeklyReports];
          write(weeklyKey, weeklyReports);
          renderWeeklyReports();
          toast(`Đã thêm báo cáo Tuần ${weekNum} cho ${studentName || 'sinh viên'}.`);
        });
      });

      weeklyTableEl.addEventListener('click', event => {
        const approveBtn = event.target.closest('[data-weekly-approve]');
        const commentBtn = event.target.closest('[data-weekly-comment]');
        const deleteBtn = event.target.closest('[data-weekly-delete]');

        if (approveBtn) {
          const id = approveBtn.dataset.weeklyApprove;
          weeklyReports = weeklyReports.map(r => r.id === id ? { ...r, status: 'DA_DUYET', lecturerComment: r.lecturerComment || 'Đã duyệt báo cáo tiến độ tuần.' } : r);
          write(weeklyKey, weeklyReports);
          renderWeeklyReports();
          toast('Đã duyệt báo cáo tiến độ tuần.');
          return;
        }

        if (commentBtn) {
          const id = commentBtn.dataset.weeklyComment;
          const target = weeklyReports.find(r => r.id === id);
          if (!target) return;
          openForm(`Nhận xét báo cáo Tuần ${target.week} · ${target.studentName}`, [
            {
              name: 'status',
              label: 'Trạng thái duyệt',
              type: 'select',
              value: target.status,
              options: [
                { value: 'DA_DUYET', label: 'Đã duyệt' },
                { value: 'CAN_BO_SUNG', label: 'Yêu cầu bổ sung' },
                { value: 'CHO_DUYET', label: 'Chờ duyệt' }
              ]
            },
            { name: 'lecturerComment', label: 'Nhận xét của Giảng viên', type: 'textarea', value: target.lecturerComment || '' }
          ], values => {
            weeklyReports = weeklyReports.map(r => r.id === id
              ? { ...r, status: values.status || r.status, lecturerComment: (values.lecturerComment || '').trim() }
              : r);
            write(weeklyKey, weeklyReports);
            renderWeeklyReports();
            toast(`Đã lưu nhận xét Tuần ${target.week} cho ${target.studentName}.`);
          });
          return;
        }

        if (deleteBtn) {
          const id = deleteBtn.dataset.weeklyDelete;
          weeklyReports = weeklyReports.filter(r => r.id !== id);
          write(weeklyKey, weeklyReports);
          renderWeeklyReports();
          toast('Đã xóa báo cáo tuần.');
        }
      });
    }

    $('#lecturerReportSearch')?.addEventListener('input', renderReports);
    $('#lecturerReportStatus')?.addEventListener('change', renderReports);

    const openCreateReportModal = () => {
      openForm('Tạo đợt báo cáo thực tập mới', [
        { name: 'title', label: 'Tên báo cáo', type: 'text', value: '', placeholder: 'VD: Báo cáo tiến độ tuần 1' },
        { name: 'student', label: 'Sinh viên thực hiện', type: 'text', value: '', placeholder: 'Nhập họ tên sinh viên' },
        { name: 'email', label: 'Gmail sinh viên', type: 'email', required: false, value: '', placeholder: 'Nhập địa chỉ Gmail sinh viên' },
        { name: 'due', label: 'Hạn nộp', type: 'date', value: '2026-12-30' }
      ], values => {
        const newReport = {
          id: Date.now(),
          title: values.title.trim(),
          student: values.student.trim(),
          email: (values.email || '').trim(),
          due: values.due || new Date().toISOString().slice(0, 10),
          status: 'CHO_DUYET',
          score: null,
          comment: ''
        };
        reports = [newReport, ...reports];
        write(reportKey, reports);
        renderReports();
        activateLecturerView('lecturerReports', true);
        toast(`Đã tạo báo cáo "${newReport.title}" cho ${newReport.student}.`);
      });
    };
    $('#lecturerCreateReportBtn')?.addEventListener('click', openCreateReportModal);
    $('#lecturerHeroCreateReport')?.addEventListener('click', openCreateReportModal);

    $('#lecturerStudentTable')?.addEventListener('click', event => {
      const button = event.target.closest('[data-student-detail]');
      if (!button) return;
      const student = students.find(item => item.Email === button.dataset.studentDetail);
      if (!student) return;
      const studentEmail = String(student.Email || '').trim().toLowerCase();
      const studentApplications = applications
        .filter(application => String(application.EmailUngVien || '').trim().toLowerCase() === studentEmail)
        .sort((left, right) => String(right.NgayNop || '').localeCompare(String(left.NgayNop || '')));
      const internshipStatuses = {
        Dat: { label: 'Đã đạt thực tập', className: 'is-complete' },
        DangThucTap: { label: 'Đang thực tập', className: 'is-active' },
        DangUngTuyen: { label: 'Đang ứng tuyển', className: 'is-pending' }
      };
      const internshipStatus = internshipStatuses[student.TrangThai] || { label: 'Chưa cập nhật', className: '' };
      const profile = student.Profile;
      const personal = profile['Thông tin cá nhân'] || {};
      const profileDetails = [
        { label: 'MSSV', value: student.MaSV || 'Chưa cập nhật' },
        { label: 'Email tài khoản', value: student.Email },
        { label: 'Ngành', value: student.Nganh },
        { label: 'GPA', value: student.GPA != null ? `${student.GPA.toFixed(2)} / 4.00` : 'Chưa cập nhật' },
        ...(student.TienDo != null
          ? [{ label: 'Tiến độ thực tập', type: 'progress', progress: student.TienDo, value: `${student.TienDo}%`, wide: true }]
          : [{ label: 'Tiến độ thực tập', value: 'Chưa cập nhật', wide: true }]),
        { label: 'Trạng thái', type: 'status', statusClass: internshipStatus.className, value: internshipStatus.label },
        { label: 'Đơn ứng tuyển', value: `${studentApplications.length} đơn` }
      ];
      const addProfileDetail = (label, value, wide = false) => {
        if (typeof value !== 'string' || !value.trim()) return;
        profileDetails.push({ label, value, wide });
      };
      addProfileDetail('Lớp', personal.field0);
      addProfileDetail('Khóa', personal.field1);
      addProfileDetail('Vị trí mong muốn', profile['Nguyện vọng thực tập']?.field0);
      addProfileDetail('Lĩnh vực mong muốn', profile['Nguyện vọng thực tập']?.field1);
      addProfileDetail('Địa điểm mong muốn', profile['Nguyện vọng thực tập']?.field2);
      addProfileDetail('Thời gian thực tập mong muốn', profile['Nguyện vọng thực tập']?.field3);
      ['Kỹ năng', 'Kinh nghiệm', 'Dự án', 'Chứng chỉ'].forEach(label => {
        const items = profile[label];
        if (Array.isArray(items) && items.length) addProfileDetail(label, items.join(', '), true);
      });
      profileDetails.push({ type: 'applications', applications: studentApplications });
      showInfo(student.Ten, profileDetails, 'student-profile');
    });

    table?.addEventListener('click', event => {
      const button = event.target.closest('[data-lecturer-application-status]');
      if (!button) return;
      const targetApp = applications.find(item => String(item.MaDon) === button.dataset.lecturerApplicationStatus);
      const updated = applications.map(item => String(item.MaDon) === button.dataset.lecturerApplicationStatus
        ? { ...item, TrangThai: button.dataset.nextStatus }
        : item);
      write(PORTAL_KEYS.applications, updated);
      applications.splice(0, applications.length, ...updated);
      if (button.dataset.nextStatus === 'DAT' && targetApp) {
        const exists = trackingList.some(t => t.studentName.toLowerCase() === String(targetApp.TenUngVien || '').toLowerCase() && t.company.toLowerCase() === String(targetApp.TenDoanhNghiep || '').toLowerCase());
        if (!exists) {
          const today = new Date().toISOString().slice(0, 10);
          const end = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
          trackingList = [{
            id: `trk-${Date.now()}`,
            studentName: targetApp.TenUngVien || 'Sinh viên',
            studentCode: targetApp.MaSV || 'Đang cập nhật',
            company: targetApp.TenDoanhNghiep || 'Doanh nghiệp',
            position: targetApp.TieuDe || 'Thực tập sinh CNTT',
            startDate: today,
            endDate: end,
            progress: 10,
            note: 'Vừa được giảng viên phê duyệt thực tập.'
          }, ...trackingList];
          write(trackingKey, trackingList);
          syncTrackingFilters();
          renderTrackingTable();
        }
      }
      addNotification('Giảng viên đã cập nhật đơn thực tập', targetApp?.TieuDe || 'Đơn ứng tuyển');
      renderApplications();
      refreshLecturerStats();
      toast(button.dataset.nextStatus === 'DAT' ? 'Đã phê duyệt thực tập và thêm vào danh sách theo dõi.' : 'Đã yêu cầu xem xét lại.');
    });

    $('#lecturerReportList')?.addEventListener('click', event => {
      const emailBtn = event.target.closest('[data-email-report]');
      if (emailBtn) {
        const report = reports.find(item => String(item.id) === emailBtn.dataset.emailReport);
        if (!report) return;
        const recipient = report.email || resolveStudentEmail({ studentName: report.student });
        const origHtml = emailBtn.innerHTML;
        emailBtn.disabled = true;
        emailBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        sendStudentGmailNotification({
          to: recipient,
          studentName: report.student,
          company: 'Giảng viên hướng dẫn HUTECH',
          position: report.title,
          type: report.score != null ? 'EVALUATION' : 'PROGRESS',
          score: report.score,
          rating: report.status === 'DA_DUYET' ? 'Đã duyệt' : report.status === 'CHINH_SUA' ? 'Yêu cầu chỉnh sửa' : 'Chờ duyệt',
          note: report.comment || `Hạn nộp báo cáo: ${formatDate(report.due)}`
        }).finally(() => {
          emailBtn.disabled = false;
          emailBtn.innerHTML = origHtml;
        });
        return;
      }
      const button = event.target.closest('[data-review-report]');
      if (!button) return;
      const report = reports.find(item => String(item.id) === button.dataset.reviewReport);
      if (!report) return;
      if (button.dataset.reviewStatus === 'CHINH_SUA') {
        report.status = 'CHINH_SUA';
        write(reportKey, reports);
        renderReports();
        toast('Đã yêu cầu sinh viên chỉnh sửa báo cáo.', 'info');
        return;
      }
      openForm(`Chấm điểm: ${report.title}`, [
        { name: 'score', label: 'Điểm (0-10)', type: 'number', value: report.score || '' },
        { name: 'comment', label: 'Nhận xét', type: 'textarea', required: false, value: '' }
      ], values => {
        const score = Math.max(0, Math.min(10, Number(values.score)));
        if (!Number.isFinite(score)) {
          toast('Điểm không hợp lệ.', 'error');
          return;
        }
        report.status = 'DA_DUYET';
        report.score = score;
        report.comment = values.comment;
        write(reportKey, reports);
        renderReports();
        addNotification('Báo cáo thực tập đã được chấm điểm', `${report.title}: ${score}/10`);
        toast(`Đã duyệt báo cáo và chấm ${score}/10.`);
      });
    });

    const renderPublicAnnouncements = () => {
      const container = $('#lecturerPublicAnnouncements');
      if (!container) return;
      const announcements = read(PORTAL_KEYS.publicAnnouncements, []);
      container.innerHTML = announcements.length ? announcements.map(item => `
        <article class="public-announcement-item">
          <div>
            <strong><span class="public-announcement-label">CHUNG</span>${escapeHtml(item.title)}</strong>
            <p style="margin:4px 0 0;font-size:13.5px;color:#1e293b;">${escapeHtml(item.message)}</p>
            <small>Đăng ngày ${escapeHtml(formatDate(item.at))} · Gửi tới toàn bộ sinh viên</small>
          </div>
          <button type="button" class="btn btn-outline" data-delete-announcement="${item.id}" aria-label="Xóa thông báo" style="padding:6px 9px;font-size:12px;"><i class="fas fa-trash"></i></button>
        </article>`).join('') : '<p style="color:#64748b;font-size:13px;">Chưa có thông báo chung.</p>';
    };
    renderPublicAnnouncements();
    $('#lecturerPublicAnnouncements')?.addEventListener('click', event => {
      const delBtn = event.target.closest('[data-delete-announcement]');
      if (!delBtn) return;
      const announcements = read(PORTAL_KEYS.publicAnnouncements, []).filter(item => String(item.id) !== delBtn.dataset.deleteAnnouncement);
      write(PORTAL_KEYS.publicAnnouncements, announcements);
      renderPublicAnnouncements();
      toast('Đã xóa thông báo chung.');
    });

    $('#lecturerSendNotice')?.addEventListener('click', () => {
      openForm('Đăng thông báo chung cho toàn bộ sinh viên', [
        { name: 'title', label: 'Tiêu đề', type: 'text' },
        { name: 'message', label: 'Nội dung', type: 'textarea' }
      ], values => {
        const publicAnnouncements = read(PORTAL_KEYS.publicAnnouncements, []);
        const announcement = {
          id: Date.now(),
          title: values.title,
          message: values.message,
          at: new Date().toISOString().slice(0, 10),
          audience: 'ALL_STUDENTS'
        };
        write(PORTAL_KEYS.publicAnnouncements, [announcement, ...publicAnnouncements]);
        addNotification(values.title, values.message, 'THONG_BAO_GIANG_VIEN');
        renderPublicAnnouncements();
        toast('Đã đăng thông báo chung cho tất cả sinh viên.');
      });
    });

    const exportLecturerReportsCsv = () => {
      const header = ['Báo cáo', 'Sinh viên', 'Hạn nộp', 'Trạng thái', 'Điểm', 'Nhận xét'];
      const rows = reports.map(r => [
        r.title,
        r.student,
        formatDate(r.due),
        r.status === 'DA_DUYET' ? 'Đã duyệt' : r.status === 'CHINH_SUA' ? 'Cần chỉnh sửa' : 'Chờ duyệt',
        r.score != null ? `${r.score}/10` : '',
        r.comment || ''
      ]);
      const csv = [header, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bang-diem-bao-cao-thuc-tap.csv';
      link.click();
      URL.revokeObjectURL(url);
      toast('Đã xuất bảng điểm báo cáo CSV.');
    };
    $('#lecturerExportReportsCsv')?.addEventListener('click', exportLecturerReportsCsv);
    $('#lecturerHeroExport')?.addEventListener('click', exportLecturerReportsCsv);

    $('#lecturerExportCsv')?.addEventListener('click', () => {
      const header = ['Sinh viên', 'Vị trí', 'Doanh nghiệp', 'Điểm AI', 'Trạng thái'];
      const rows = applications.map(item => [item.TenUngVien || 'Nguyễn Văn A', item.TieuDe, item.TenDoanhNghiep, item.Diem ?? '', TRANG_THAI_DON[item.TrangThai]?.label || item.TrangThai]);
      const csv = [header, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'danh-sach-thuc-tap.csv';
      link.click();
      URL.revokeObjectURL(url);
      toast('Đã xuất danh sách thực tập.');
    });
  }

  function init() {
    if (!requireAccountAccess()) return;

    document.documentElement.insertAdjacentHTML('beforeend', `<style>
      .portal-modal{position:fixed;inset:0;z-index:1000;background:#0f172a88;display:grid;place-items:center;padding:16px}
      .portal-dialog{position:relative;background:#fff;width:min(560px,100%);max-height:90vh;overflow:auto;padding:24px;border-radius:16px;box-shadow:0 24px 72px #0f172a33}
      .portal-dialog h2{font-size:20px;margin:0 32px 18px 0}.portal-fields{display:grid;gap:14px}.portal-field{display:grid;gap:6px;font-size:14px;font-weight:600}
      .portal-dialog-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}.portal-close{position:absolute;right:14px;top:10px;border:0;background:none;font-size:28px;cursor:pointer;color:#64748b}
      .application-detail-dialog{width:min(660px,100%);max-height:90vh;padding:0;border:1px solid #e2e8f0;border-radius:22px;overflow:auto}
      .application-detail-header{display:flex;align-items:center;gap:15px;padding:24px 66px 22px 24px;background:linear-gradient(135deg,#ecfdf5,#f0fdfa);border-bottom:1px solid #d1fae5}
      .application-detail-icon{display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;border-radius:15px;background:#d1fae5;color:#047857;font-size:19px}
      .application-detail-kicker{display:block;color:#047857;font-size:10px;font-weight:800;letter-spacing:.12em}
      .application-detail-header h2{margin:3px 0 0;font-size:21px;line-height:1.35;color:#0f172a}
      .application-detail-dialog .portal-close{top:18px;right:18px;width:36px;height:36px;border-radius:50%;background:#fff;font-size:23px;line-height:1;box-shadow:0 2px 8px #0f172a12}
      .application-detail-dialog .portal-close:hover{background:#dcfce7;color:#047857}
      .application-detail-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:22px 24px}
      .application-detail-item{display:grid;align-content:start;gap:8px;min-width:0;padding:14px 15px;border:1px solid #e8edf2;border-radius:14px;background:#f8fafc}
      .application-detail-item--wide{grid-column:1/-1}
      .application-detail-label{color:#64748b;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
      .application-detail-value{min-width:0;color:#1e293b;font-size:14px;font-weight:600;line-height:1.5;overflow-wrap:anywhere}
      .application-detail-value .badge-status{display:inline-flex}
      .application-detail-download{display:flex;align-items:center;gap:12px;min-width:0;padding:12px;border:1px solid #d1fae5;border-radius:12px;background:#fff;color:#047857;text-decoration:none;transition:background .2s,border-color .2s}
      .application-detail-download:hover{border-color:#6ee7b7;background:#f0fdf4}
      .application-detail-download>i:first-child{display:grid;place-items:center;flex:0 0 38px;width:38px;height:38px;border-radius:11px;background:#dcfce7;font-size:17px}
      .application-detail-download>i:last-child{margin-left:auto}
      .application-detail-download span{display:grid;gap:2px;min-width:0}
      .application-detail-download strong{overflow-wrap:anywhere}
      .application-detail-download small{color:#64748b;font-size:11px;font-weight:500}
      .application-detail-dialog .portal-dialog-actions{margin:0;padding:16px 24px 22px;border-top:1px solid #f1f5f9}
      .application-detail-dialog .portal-dialog-actions .btn{min-width:112px;min-height:44px;border-radius:12px}
      .student-profile-dialog{width:min(720px,100%);padding:0;border:1px solid #e2e8f0;border-radius:22px;overflow:auto}
      .student-profile-header{display:flex;align-items:center;gap:15px;padding:24px 66px 22px 24px;background:linear-gradient(135deg,#ecfdf5,#f0fdfa);border-bottom:1px solid #d1fae5}
      .student-profile-icon{display:grid;place-items:center;flex:0 0 50px;width:50px;height:50px;border-radius:16px;background:#d1fae5;color:#047857;font-size:20px}
      .student-profile-kicker{display:block;color:#047857;font-size:10px;font-weight:800;letter-spacing:.12em}
      .student-profile-header h2{margin:3px 0 2px;color:#0f172a;font-size:22px;line-height:1.35}
      .student-profile-header p{margin:0;color:#64748b;font-size:13px}
      .student-profile-dialog .portal-close{top:18px;right:18px;width:36px;height:36px;border-radius:50%;background:#fff;font-size:23px;line-height:1;box-shadow:0 2px 8px #0f172a12}
      .student-profile-dialog .portal-close:hover{background:#dcfce7;color:#047857}
      .student-profile-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:22px 24px}
      .student-profile-item{display:grid;align-content:start;gap:8px;min-width:0;padding:14px 15px;border:1px solid #e8edf2;border-radius:14px;background:#f8fafc}
      .student-profile-item--wide{grid-column:1/-1}
      .student-profile-label{color:#64748b;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
      .student-profile-value{min-width:0;color:#1e293b;font-size:14px;font-weight:600;line-height:1.5;overflow-wrap:anywhere}
      .student-profile-progress{display:flex;align-items:center;gap:12px}
      .student-profile-progress>div{height:9px;flex:1;overflow:hidden;border-radius:999px;background:#e2e8f0}
      .student-profile-progress>div span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#00a86b,#34d399)}
      .student-profile-progress strong{min-width:38px;color:#047857;text-align:right}
      .student-profile-status{display:inline-flex;align-items:center;width:max-content;max-width:100%;padding:5px 10px;border-radius:999px;background:#eef2f6;color:#475569;font-size:12px;font-weight:700}
      .student-profile-status.is-complete{background:#dcfce7;color:#166534}
      .student-profile-status.is-active{background:#dbeafe;color:#1d4ed8}
      .student-profile-status.is-pending{background:#fef3c7;color:#92400e}
      .student-profile-applications{display:grid;grid-column:1/-1;gap:12px}
      .student-profile-applications h3{margin:0;color:#1e293b;font-size:15px}
      .student-profile-empty{margin:0;padding:14px;border:1px dashed #cbd5e1;border-radius:12px;color:#64748b;font-size:13px}
      .student-application-card{display:grid;gap:12px;padding:15px;border:1px solid #dbe3eb;border-radius:14px;background:#fff}
      .student-application-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
      .student-application-header h4{margin:0 0 4px;color:#1e293b;font-size:14px}
      .student-application-header p{margin:0;color:#64748b;font-size:12px}
      .student-application-card dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}
      .student-application-card dl div{min-width:0}
      .student-application-card dt{color:#64748b;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
      .student-application-card dd{margin:3px 0 0;color:#334155;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
      .student-profile-dialog .portal-fields>p{margin:0}
      .student-profile-dialog .portal-dialog-actions{margin:0;padding:16px 24px 22px;border-top:1px solid #f1f5f9}
      .student-profile-dialog .portal-dialog-actions .btn{min-width:112px;min-height:44px;border-radius:12px}
      .application-withdraw-dialog{width:min(460px,100%);padding:26px;border:1px solid #e2e8f0;border-radius:20px}
      .application-withdraw-dialog .portal-close{top:14px;right:14px;width:34px;height:34px;border-radius:50%;background:#f1f5f9;font-size:22px;line-height:1}
      .application-withdraw-icon{display:grid;width:48px;height:48px;margin-bottom:16px;place-items:center;border-radius:15px;background:#fff7ed;color:#ea580c;font-size:19px}
      .application-withdraw-dialog h2{margin:0 40px 8px 0;color:#0f172a;font-size:21px}
      .application-withdraw-dialog p{margin:0 0 16px;color:#64748b;font-size:14px;line-height:1.55}
      .application-withdraw-summary{display:grid;gap:4px;padding:13px 15px;border:1px solid #e8edf2;border-radius:12px;background:#f8fafc}
      .application-withdraw-summary strong{color:#1e293b;font-size:14px}
      .application-withdraw-summary span{color:#64748b;font-size:12px}
      .application-withdraw-dialog .portal-dialog-actions{margin-top:20px}
      .application-withdraw-dialog .portal-dialog-actions .btn{min-height:44px;border-radius:11px}
      .application-withdraw-dialog .btn-danger{background:#dc2626;color:#fff}
      .application-withdraw-dialog .btn-danger:hover{background:#b91c1c}
      .application-withdraw-dialog .btn:disabled{opacity:.7;cursor:wait;transform:none}
      .portal-dialog--application{width:min(600px,100%);padding:0;border:1px solid #e2e8f0;border-radius:20px;overflow:auto}
      .portal-dialog-heading{display:flex;align-items:center;gap:14px;padding:23px 64px 20px 24px;background:linear-gradient(135deg,#ecfdf5,#f0fdfa);border-bottom:1px solid #d1fae5}
      .portal-dialog--application .portal-dialog-heading h2{margin:2px 0 0;font-size:21px;line-height:1.35;color:#0f172a}
      .portal-dialog-icon{display:grid;place-items:center;flex:0 0 46px;width:46px;height:46px;border-radius:15px;background:#d1fae5;color:#047857;font-size:18px}
      .portal-dialog-kicker{display:block;color:#047857;font-size:10px;font-weight:800;letter-spacing:.12em}
      .portal-dialog--application .portal-close{top:18px;right:18px;width:34px;height:34px;border-radius:50%;background:#fff;color:#64748b;font-size:23px;line-height:1;box-shadow:0 2px 8px #0f172a12}
      .portal-dialog--application .portal-close:hover{background:#dcfce7;color:#047857}
      .portal-dialog--application .portal-fields{gap:17px;padding:22px 24px 0}
      .portal-dialog--application .portal-field{gap:8px;color:#334155}
      .portal-dialog--application .form-control{box-sizing:border-box;border-color:#dbe3eb;border-radius:12px}
      .portal-dialog--application input[type="file"]{min-height:48px;padding:7px 9px;background:#f8fafc}
      .portal-dialog--application input[type="file"]::file-selector-button{margin-right:12px;padding:8px 12px;border:0;border-radius:8px;background:#e2e8f0;color:#334155;font:inherit;font-weight:700;cursor:pointer}
      .portal-dialog--application input[type="file"]::file-selector-button:hover{background:#d1fae5;color:#047857}
      .portal-dialog--application textarea.form-control{min-height:112px;resize:vertical}
      .portal-field-hint{color:#64748b;font-size:12px;font-weight:400}
      .portal-dialog--application .portal-dialog-actions{margin-top:22px;padding:16px 24px 22px;border-top:1px solid #f1f5f9}
      .portal-dialog--application .portal-dialog-actions .btn{min-width:104px;min-height:44px;border-radius:12px}
      .portal-dialog--application .portal-dialog-actions .btn:disabled{opacity:.7;cursor:wait;transform:none}
      @media(max-width:540px){.application-detail-dialog{border-radius:17px}.application-detail-header{gap:12px;padding:20px 56px 18px 18px}.application-detail-header h2{font-size:18px}.application-detail-icon{flex-basis:42px;width:42px;height:42px;font-size:17px}.application-detail-fields{grid-template-columns:minmax(0,1fr);padding:16px 18px}.application-detail-item--wide{grid-column:auto}.application-detail-dialog .portal-dialog-actions{padding:14px 18px 18px}.student-profile-dialog{border-radius:17px}.student-profile-header{gap:12px;padding:20px 56px 18px 18px}.student-profile-header h2{font-size:19px}.student-profile-icon{flex-basis:42px;width:42px;height:42px;font-size:17px}.student-profile-fields{grid-template-columns:minmax(0,1fr);padding:16px 18px}.student-profile-item--wide{grid-column:auto}.student-application-card dl{grid-template-columns:minmax(0,1fr)}.student-profile-dialog .portal-dialog-actions{padding:14px 18px 18px}.application-withdraw-dialog{padding:22px 18px;border-radius:17px}.application-withdraw-dialog .portal-dialog-actions{flex-wrap:wrap}.application-withdraw-dialog .portal-dialog-actions .btn{flex:1}}
      @media(max-width:520px){.portal-modal{padding:12px}.portal-dialog--application{border-radius:16px}.portal-dialog-heading{padding:20px 56px 18px 18px}.portal-dialog--application .portal-dialog-heading h2{font-size:18px}.portal-dialog--application .portal-fields{padding:18px 18px 0}.portal-dialog--application .portal-dialog-actions{padding:14px 18px 18px}}
      .portal-toast{position:fixed;z-index:1100;right:20px;bottom:20px;background:#166534;color:#fff;padding:12px 18px;border-radius:8px;box-shadow:0 8px 24px #0002}.portal-toast.error{background:#b91c1c}.portal-toast.info{background:#1e3a5f}
      .tb-item{width:100%;text-align:left;cursor:pointer;color:inherit}.tb-content{display:grid;gap:3px;flex:1}.tb-content strong{font-size:15px}.tb-content span{font-size:14px;color:#64748b}.tb-content small{font-size:12px;color:#94a3b8}
      .empty-state{grid-column:1/-1;text-align:center;padding:40px 20px;color:#64748b}.empty-state h3{margin:10px 0}.don-right .btn{padding:6px 12px;font-size:13px}
      .ai-review-dialog{width:min(860px,100%);max-height:90vh;padding:0;border:1px solid #e2e8f0;border-radius:22px;overflow:auto}
      .ai-review-header{display:flex;align-items:center;gap:15px;padding:24px 66px 22px 24px;background:linear-gradient(135deg,#eef2ff,#f5f3ff);border-bottom:1px solid #e0e7ff}
      .ai-review-icon{display:grid;place-items:center;flex:0 0 50px;width:50px;height:50px;border-radius:16px;background:#e0e7ff;color:#5146ce;font-size:20px}
      .ai-review-kicker{display:block;color:#5146ce;font-size:10px;font-weight:800;letter-spacing:.12em}
      .ai-review-header h2{margin:3px 0 2px;color:#0f172a;font-size:21px}
      .ai-review-header p{margin:0;color:#64748b;font-size:13px}
      .ai-review-dialog>.portal-close{top:18px;right:18px;width:36px;height:36px;border-radius:50%;background:#fff;font-size:23px;line-height:1;box-shadow:0 2px 8px #0f172a12}
      .ai-review-dialog>.portal-close:hover{background:#e0e7ff;color:#5146ce}
      .ai-review-body{padding:18px 22px 2px}
      .ai-disclaimer{display:flex;align-items:flex-start;gap:9px;margin:0 0 16px;padding:12px 14px;border:1px solid #e0e7ff;border-radius:12px;background:#f8faff;color:#475569;font-size:12px;line-height:1.55}
      .ai-disclaimer i{margin-top:2px;color:#6366f1}
      .ai-candidate-list{display:grid;gap:14px}
      .ai-candidate{display:grid;gap:14px;padding:18px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;box-shadow:0 6px 18px rgba(15,23,42,.04)}
      .ai-candidate-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px}
      .ai-candidate-identity{display:grid;gap:4px;min-width:0}
      .ai-candidate-kicker{color:#64748b;font-size:10px;font-weight:800;letter-spacing:.1em}
      .ai-candidate-identity strong{color:#172b4d;font-size:16px}
      .ai-candidate-identity span:last-child{overflow-wrap:anywhere;color:#64748b;font-size:12px}
      .ai-score-panel{display:flex;align-items:center;gap:10px;flex-shrink:0}
      .ai-score{display:flex;align-items:baseline;justify-content:center;min-width:76px;padding:9px;border-radius:12px;font-size:23px;font-weight:800}
      .ai-score small{margin-left:2px;font-size:10px}
      .ai-score-high{background:#dcfce7;color:#166534}.ai-score-medium{background:#fef3c7;color:#92400e}.ai-score-low{background:#fee2e2;color:#991b1b}
      .ai-score-panel>span{color:#475569;font-size:12px;font-weight:700}
      .ai-candidate-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
      .ai-candidate-meta>span{display:inline-flex;align-items:center;gap:6px;padding:6px 9px;border-radius:999px;background:#f8fafc;color:#475569;font-size:11px}
      .ai-candidate-meta>span i{color:#64748b}
      .ai-candidate-meta .badge-status{padding:5px 9px}
      .ai-summary{margin:0;color:#344054;font-size:13px;line-height:1.55}
      .ai-score-breakdown{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
      .ai-score-breakdown>div{display:grid;gap:4px;padding:10px 12px;border:1px solid #edf1f5;border-radius:11px;background:#f8fafc}
      .ai-score-breakdown span{color:#64748b;font-size:10px;font-weight:700}
      .ai-score-breakdown strong{color:#172b4d;font-size:15px}
      .ai-score-breakdown small{margin-left:2px;color:#98a2b3;font-size:10px}
      .ai-skill-analysis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .ai-skill-analysis>div{min-width:0;padding:12px;border-radius:12px;background:#f8fafc}
      .ai-skill-analysis strong{display:flex;align-items:center;gap:6px;color:#344054;font-size:11px}
      .ai-skill-analysis>div:first-child strong i{color:#039855}.ai-skill-analysis>div:last-child strong i{color:#d97706}
      .ai-skill-analysis p{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0 0}
      .ai-skill-analysis p span{padding:4px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-size:10px;font-weight:700}
      .ai-skill-analysis>div:last-child p span{background:#fff7ed;color:#c2410c}
      .ai-skill-analysis em{color:#64748b;font-size:11px;font-style:normal}
      .ai-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding-top:12px;border-top:1px solid #f1f5f9}
      .ai-actions .btn{min-height:38px;padding:7px 12px;border-radius:10px;font-size:12px}
      .ai-reject{color:#b91c1c}
      .ai-empty-state{display:grid;justify-items:center;gap:8px;padding:32px 16px;border:1px dashed #cbd5e1;border-radius:14px;color:#64748b}
      .ai-empty-state i{color:#818cf8;font-size:24px}.ai-empty-state strong{color:#344054}
      .ai-review-footer{margin:0;padding:16px 22px 20px;border-top:1px solid #f1f5f9}
      .ai-review-footer .btn{min-width:112px;min-height:42px;border-radius:11px}
      @media(max-width:600px){.ai-review-dialog{border-radius:17px}.ai-review-header{gap:12px;padding:20px 56px 18px 18px}.ai-review-icon{flex-basis:42px;width:42px;height:42px;font-size:17px}.ai-review-header h2{font-size:18px}.ai-review-body{padding:14px 14px 2px}.ai-candidate{padding:14px}.ai-score-breakdown{grid-template-columns:repeat(2,minmax(0,1fr))}.ai-skill-analysis{grid-template-columns:1fr}.ai-actions .btn{flex:1}.ai-review-footer{padding:14px 14px 18px}}
    </style>`);
    try {
      const legacyApps = read(PORTAL_KEYS.applications, null);
      if (Array.isArray(legacyApps) && legacyApps.some(item => item?.CVFileData)) {
        write(PORTAL_KEYS.applications, legacyApps.map(item => ({ ...item, CVFileData: null })));
      }
      const legacyCVs = read(PORTAL_KEYS.cvs, null);
      if (Array.isArray(legacyCVs) && legacyCVs.some(cv => cv?.data)) {
        write(PORTAL_KEYS.cvs, legacyCVs.map(cv => ({ ...cv, data: '' })));
      }
    } catch { /* Ignore cleanup errors on restricted storage. */ }
    initHeader();
    initLecturerAccount();
    renderSavedJobs();
    initApplications();
    initJobApplication();
    initPosting();
    initEmployerDashboard();
    initAdminDashboard();
    initCompanyDirectory();
    initProfile();
    initCVs();
    initNotifications();
    initChat();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
