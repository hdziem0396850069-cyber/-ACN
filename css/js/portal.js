(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const read = (key, fallback) => readPortalValue(key, fallback);
  const write = (key, value) => writePortalValue(key, value);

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
    const fieldMarkup = fields.map(field => {
      const value = escapeHtml(field.value || '');
      const required = field.required === false ? '' : 'required';
      let control;
      if (field.type === 'textarea') {
        control = `<textarea class="form-control" name="${escapeHtml(field.name)}" rows="4" ${required}>${value}</textarea>`;
      } else if (field.type === 'file') {
        control = `<input class="form-control" name="${escapeHtml(field.name)}" type="file" accept="${escapeHtml(field.accept || '.pdf,.doc,.docx')}" ${required}>`;
      } else if (field.type === 'select') {
        control = `<select class="form-control" name="${escapeHtml(field.name)}" ${required}>${field.options.map(option => `<option value="${escapeHtml(option.value)}" ${String(option.value) === String(field.value) ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}</select>`;
      } else {
        control = `<input class="form-control" name="${escapeHtml(field.name)}" type="${field.type || 'text'}" value="${value}" ${required}>`;
      }
      return `<label class="portal-field"><span>${escapeHtml(field.label)}</span>${control}</label>`;
    }).join('');
    overlay.innerHTML = `
      <form class="portal-dialog">
        <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
        <h2>${escapeHtml(title)}</h2>
        <div class="portal-fields">${fieldMarkup}</div>
        <div class="portal-dialog-actions">
          <button class="btn btn-outline" type="button" data-cancel>Hủy</button>
          <button class="btn btn-primary" type="submit">Lưu</button>
        </div>
      </form>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-cancel]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    $('.portal-dialog', overlay).addEventListener('submit', async event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      const fileInput = event.currentTarget.querySelector('input[type="file"]');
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
      onSubmit(values);
      close();
    });
    $('input, textarea, select', overlay)?.focus();
  }

  function addNotification(title, message, type = 'DON_MOI') {
    const items = read(PORTAL_KEYS.notifications, THONG_BAO);
    items.unshift({
      MaThongBao: Date.now(), Loai: type, TieuDe: title, NoiDung: message,
      DaDoc: false, NgayTao: new Date().toLocaleString('vi-VN')
    });
    write(PORTAL_KEYS.notifications, items);
  }

  function showInfo(title, details) {
    $('.portal-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'portal-modal';
    overlay.innerHTML = `<section class="portal-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
      <h2>${escapeHtml(title)}</h2>
      <div class="portal-fields">${details.map(detail => `<p><strong>${escapeHtml(detail.label)}:</strong> ${detail.downloadUrl
        ? `<a href="${escapeHtml(detail.downloadUrl)}" download="${escapeHtml(detail.downloadName || detail.value)}" class="link-more">${escapeHtml(detail.value)} · Tải xuống</a>`
        : escapeHtml(detail.value)}</p>`).join('')}</div>
      <div class="portal-dialog-actions"><button class="btn btn-primary" type="button" data-close>Đóng</button></div>
    </section>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-close]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  }

  function aiReviewApplication(application, job) {
    const required = (job?.KyNang || []).map(skill => String(skill));
    const candidateSkills = (application.KyNang || []).map(skill => String(skill));
    const normalizedRequired = required.map(skill => skill.toLowerCase());
    const normalizedCandidate = candidateSkills.map(skill => skill.toLowerCase());
    const matched = required.filter(skill => normalizedCandidate.includes(skill.toLowerCase()));
    const missing = required.filter(skill => !normalizedCandidate.includes(skill.toLowerCase()));
    const matchRatio = required.length ? matched.length / required.length : 0;
    const gpa = Number(application.GPA || 0);
    const gpaScore = gpa >= 3.2 ? 15 : gpa >= 2.5 ? 10 : gpa > 0 ? 5 : 0;
    const experience = application.KinhNghiem ? 15 : 5;
    const certificateScore = (application.ChungChi || []).length ? 10 : 0;
    const score = Math.max(0, Math.min(100, Math.round(matchRatio * 60 + gpaScore + experience + certificateScore)));
    const level = score >= 80 ? 'Rất phù hợp' : score >= 60 ? 'Cần xem xét' : 'Chưa phù hợp';
    const recommendation = score >= 80 ? 'PHONG_VAN' : score >= 60 ? 'DA_XEM' : 'KHONG_DAT';
    return {
      score, level, matched, missing, recommendation,
      summary: score >= 80
        ? 'Ứng viên có phần lớn kỹ năng yêu cầu và nền tảng học tập tốt.'
        : score >= 60
          ? 'Ứng viên đáp ứng một số yêu cầu; nên xem xét thêm kinh nghiệm thực tế.'
          : 'Ứng viên còn thiếu nhiều kỹ năng cốt lõi của vị trí.'
    };
  }

  function showAICandidateReview(job, applications) {
    $('.portal-modal')?.remove();
    const ranked = applications.map(application => ({ application, ai: aiReviewApplication(application, job) }))
      .sort((a, b) => b.ai.score - a.ai.score);
    const overlay = document.createElement('div');
    overlay.className = 'portal-modal';
    overlay.innerHTML = `<section class="portal-dialog ai-review-dialog" role="dialog" aria-modal="true" aria-label="Xét duyệt CV bằng AI">
      <button class="portal-close" type="button" aria-label="Đóng">&times;</button>
      <h2><i class="fas fa-wand-magic-sparkles" style="color:#6366f1"></i> Xét duyệt CV bằng AI</h2>
      <p class="ai-disclaimer">Kết quả hỗ trợ sàng lọc dựa trên kỹ năng, GPA, kinh nghiệm và chứng chỉ. Người tuyển dụng là người quyết định cuối cùng.</p>
      <div class="ai-candidate-list">${ranked.map(({ application, ai }) => `
        <article class="ai-candidate" data-candidate-id="${application.MaDon}">
          <div class="ai-candidate-head">
            <div><strong>${escapeHtml(application.TenUngVien || 'Ứng viên')}</strong><span>${escapeHtml(application.CV || 'CV trong hồ sơ')}</span></div>
            <div class="ai-score ai-score-${ai.score >= 80 ? 'high' : ai.score >= 60 ? 'medium' : 'low'}">${ai.score}<small>/100</small></div>
          </div>
          <p class="ai-summary">${escapeHtml(ai.summary)} <strong>${escapeHtml(ai.level)}</strong></p>
          <div class="ai-skills"><span class="matched">Khớp: ${ai.matched.length ? ai.matched.map(escapeHtml).join(', ') : 'Không có'}</span><span class="missing">Thiếu: ${ai.missing.length ? ai.missing.map(escapeHtml).join(', ') : 'Không có'}</span></div>
          <div class="ai-actions">
            <button class="btn btn-outline" data-ai-detail="${application.MaDon}">Chi tiết CV</button>
            ${application.TrangThai !== 'KHONG_DAT' ? `<button class="btn btn-primary" data-ai-status="${application.MaDon}" data-status="PHONG_VAN">Xét phỏng vấn</button>` : ''}
            ${application.TrangThai !== 'KHONG_DAT' ? `<button class="btn btn-outline ai-reject" data-ai-status="${application.MaDon}" data-status="KHONG_DAT">Loại</button>` : ''}
          </div>
        </article>`).join('')}</div>
      <div class="portal-dialog-actions"><button class="btn btn-primary" type="button" data-close>Đóng</button></div>
    </section>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-close]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    overlay.addEventListener('click', event => {
      const statusButton = event.target.closest('[data-ai-status]');
      const detailButton = event.target.closest('[data-ai-detail]');
      if (statusButton) {
        const allApplications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
        const applicationId = statusButton.dataset.aiStatus;
        const updated = allApplications.map(application => String(application.MaDon) === applicationId
          ? { ...application, TrangThai: statusButton.dataset.status, Diem: aiReviewApplication(application, job).score }
          : application);
        write(PORTAL_KEYS.applications, updated);
        addNotification(statusButton.dataset.status === 'PHONG_VAN' ? 'Ứng viên đã được đề xuất phỏng vấn' : 'Ứng viên không đạt', job.TieuDe, 'DOI_TRANG_THAI');
        toast(statusButton.dataset.status === 'PHONG_VAN' ? 'Đã chuyển ứng viên sang phỏng vấn.' : 'Đã cập nhật ứng viên không đạt.');
        close();
        initEmployerDashboard();
      }
      if (detailButton) {
        const item = ranked.find(entry => String(entry.application.MaDon) === detailButton.dataset.aiDetail)?.application;
        if (item) showInfo('Chi tiết CV ứng viên', [
          { label: 'Ứng viên', value: item.TenUngVien || 'Nguyễn Văn A' },
          { label: 'CV', value: item.CV || 'CV trong hồ sơ', downloadUrl: item.CVFileData || '', downloadName: item.CV || 'CV-ung-vien' },
          { label: 'Kỹ năng', value: (item.KyNang || []).join(', ') || 'Chưa cập nhật' },
          { label: 'GPA', value: item.GPA ? `${item.GPA} / 4.0` : 'Chưa cập nhật' },
          { label: 'Kinh nghiệm', value: item.KinhNghiem || 'Chưa cập nhật' },
          { label: 'Chứng chỉ', value: (item.ChungChi || []).join(', ') || 'Chưa có' },
          { label: 'Lời nhắn', value: item.LoiNhan || 'Không có' }
        ]);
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

  function renderApplications(status = 'ALL') {
    const container = $('#don-list');
    if (!container) return;
    let applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
    if (status !== 'ALL') applications = applications.filter(item => item.TrangThai === status);
    container.innerHTML = applications.length ? applications.map(item => {
      const aiScore = item.Diem ?? aiReviewApplication(item, jobs().find(job => job.MaTin === item.MaTin)).score;
      return `<article class="don-card">
        <div class="don-left"><h3>${escapeHtml(item.TieuDe)}</h3>
          <p class="company"><i class="fas fa-building"></i> ${escapeHtml(item.TenDoanhNghiep)}</p>
          <p class="time"><i class="far fa-clock"></i> Nộp ngày ${formatDate(item.NgayNop)}</p>
        </div>
        <div class="don-right">${renderStatusBadge(item.TrangThai)}
          ${aiScore != null ? `<span class="diem">Điểm AI: ${escapeHtml(aiScore)}/100</span>` : ''}
          <button class="btn btn-outline" data-app-detail="${item.MaDon}">Chi tiết</button>
          ${item.TrangThai === 'DA_NOP' ? `<button class="btn btn-outline" data-app-withdraw="${item.MaDon}">Rút đơn</button>` : ''}
        </div>
      </article>`;
    }).join('') : '<div class="empty-state"><i class="fas fa-inbox"></i><h3>Chưa có đơn nào</h3><a class="btn btn-primary" href="viec-lam.html">Tìm việc ngay</a></div>';
  }

  function initApplications() {
    if (!$('#don-list')) return;
    renderApplications();
    $$('.tabs [data-status]').forEach(tab => tab.addEventListener('click', () => {
      $$('.tabs [data-status]').forEach(item => item.classList.toggle('active', item === tab));
      renderApplications(tab.dataset.status);
    }));
    $('#don-list').addEventListener('click', event => {
      const detail = event.target.closest('[data-app-detail]');
      const withdraw = event.target.closest('[data-app-withdraw]');
      const applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      if (detail) {
        const item = applications.find(app => String(app.MaDon) === detail.dataset.appDetail);
        if (item) showInfo('Chi tiết đơn ứng tuyển', [
          { label: 'Vị trí', value: item.TieuDe },
          { label: 'Doanh nghiệp', value: item.TenDoanhNghiep },
          { label: 'Ngày nộp', value: formatDate(item.NgayNop) },
          { label: 'Trạng thái', value: TRANG_THAI_DON[item.TrangThai]?.label || item.TrangThai },
          { label: 'CV', value: item.CV || 'CV trong hồ sơ', downloadUrl: item.CVFileData || '', downloadName: item.CV || 'CV-ung-vien' },
          { label: 'Lời nhắn', value: item.LoiNhan || 'Không có' }
        ]);
      }
      if (withdraw && confirm('Bạn muốn rút đơn ứng tuyển này?')) {
        const updated = applications.map(app => String(app.MaDon) === withdraw.dataset.appWithdraw ? { ...app, TrangThai: 'DA_RUT' } : app);
        write(PORTAL_KEYS.applications, updated);
        renderApplications($('.tabs [data-status].active')?.dataset.status || 'ALL');
        toast('Đã rút đơn ứng tuyển.');
      }
    });
  }

  function initJobApplication() {
    const button = $('#applyJobBtn');
    if (!button) return;
    let candidate = null;
    try { candidate = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { candidate = null; }
    const matchesCandidate = application => {
      if (!candidate) return false;
      if (application.EmailUngVien && candidate.email) {
        return application.EmailUngVien.toLowerCase() === candidate.email.toLowerCase();
      }
      return Boolean(candidate.name && application.TenUngVien === candidate.name);
    };
    const updateButtonLabel = () => {
      const applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      const hasApplied = applications.some(item =>
        item.MaTin === Number(button.dataset.jobId) && matchesCandidate(item)
      );
      button.innerHTML = `<i class="fas fa-paper-plane"></i> ${hasApplied ? 'Ứng tuyển lại' : 'Ứng tuyển ngay'}`;
    };
    updateButtonLabel();
    button.addEventListener('click', () => {
      const job = jobs().find(item => item.MaTin === Number(button.dataset.jobId));
      if (!job) return;
      const applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      openForm('Ứng tuyển: ' + job.TieuDe, [
        { name: 'cvFile', label: 'Chọn CV từ máy tính (PDF, DOC, DOCX)', type: 'file', accept: '.pdf,.doc,.docx' },
        { name: 'letter', label: 'Lời nhắn cho nhà tuyển dụng', type: 'textarea', required: false }
      ], values => {
        const attachedCVName = values.cvFileName;
        if (values.cvFileData) {
          const cvsStored = read(PORTAL_KEYS.cvs, []);
          const cvRecord = {
            id: Date.now(),
            name: attachedCVName.replace(/\.[^.]+$/, ''),
            type: values.cvFileType,
            date: new Date().toLocaleDateString('vi-VN'),
            default: false,
            data: values.cvFileData
          };
          write(PORTAL_KEYS.cvs, [cvRecord, ...cvsStored]);
        }
        const cvSkills = attachedCVName.includes('Frontend')
          ? ['JavaScript', 'ReactJS', 'HTML/CSS', 'Git']
          : ['JavaScript', 'ReactJS', 'Node.js', 'SQL', 'Git'];
        applications.unshift({
          MaDon: Date.now(), MaTin: job.MaTin, TieuDe: job.TieuDe,
          TenDoanhNghiep: job.TenDoanhNghiep, TrangThai: 'DA_NOP',
          NgayNop: new Date().toISOString().slice(0, 10), Diem: null,
          TenUngVien: candidate?.name || candidate?.email?.split('@')[0] || 'Ứng viên mới', EmailUngVien: candidate?.email || '', CV: attachedCVName, CVFileType: values.cvFileType || null,
          CVFileData: values.cvFileData || null, LoiNhan: values.letter,
          KyNang: cvSkills, GPA: 3.45, KinhNghiem: 'Freelancer Frontend 3 tháng',
          ChungChi: ['TOEIC 750', 'Google IT Support']
        });
        write(PORTAL_KEYS.applications, applications);
        addNotification('Ứng tuyển thành công', `Đơn ứng tuyển ${job.TieuDe} đã được gửi.`);
        updateButtonLabel();
        toast('Đã gửi đơn ứng tuyển thành công.');
      });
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

  function initEmployerDashboard() {
    if (!location.pathname.endsWith('/doanh-nghiep.html')) return;
    const body = $('.table tbody');
    if (!body) return;
    const candidateTable = $('#employerCandidateTable');
    let currentJobs = jobs();
    let applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
    const renderJobs = () => {
      currentJobs = jobs();
      applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      body.innerHTML = currentJobs.map(job => {
        const relatedCount = applications.filter(app => app.MaTin === job.MaTin).length;
        const state = job.TrangThai === 'CHO_DUYET'
          ? '<span class="badge-status cho-duyet">Chờ duyệt</span>'
          : job.TrangThai === 'TAM_DUNG'
            ? '<span class="badge-status da-xem">Tạm dừng</span>'
            : job.TrangThai === 'TU_CHOI'
              ? '<span class="badge-status khong-dat">Bị từ chối</span>'
              : '<span class="badge-status dang-tuyen">Đang tuyển</span>';
        return `<tr><td><strong>${escapeHtml(job.TieuDe)}</strong></td>
          <td>${state}</td><td>${relatedCount}</td><td>${formatDate(job.HanNop)}</td><td>${job.LuotXem || 0}</td>
          <td><button class="link-more" data-manage-job="${job.MaTin}"><i class="fas fa-wand-magic-sparkles"></i> Xét duyệt AI</button>
            ${job.TrangThai !== 'CHO_DUYET' && job.TrangThai !== 'TU_CHOI' ? `<button class="btn btn-outline" data-toggle-job="${job.MaTin}">${job.TrangThai === 'TAM_DUNG' ? 'Mở lại' : 'Tạm dừng'}</button>` : ''}</td></tr>`;
      }).join('') || '<tr><td colspan="6">Chưa có tin tuyển dụng.</td></tr>';
      const activeJobs = currentJobs.filter(job => job.TrangThai === 'DANG_TUYEN');
      const stats = {
        jobs: activeJobs.length,
        applications: applications.length,
        interviews: applications.filter(app => app.TrangThai === 'PHONG_VAN').length,
        offers: applications.filter(app => app.TrangThai === 'DAT').length
      };
      Object.entries(stats).forEach(([key, value]) => {
        const target = $(`[data-employer-stat="${key}"]`);
        if (target) target.textContent = value;
      });
    };
    const renderCandidates = () => {
      if (!candidateTable) return;
      applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
      const query = ($('#employerCandidateSearch')?.value || '').trim().toLowerCase();
      const status = $('#employerCandidateStatus')?.value || 'ALL';
      const filtered = applications.filter(app => {
        const matchesQuery = !query || `${app.TenUngVien || ''} ${app.TieuDe || ''} ${app.TenDoanhNghiep || ''}`.toLowerCase().includes(query);
        return matchesQuery && (status === 'ALL' || app.TrangThai === status);
      });
      candidateTable.innerHTML = filtered.length ? filtered.map(app => `<tr>
        <td><strong>${escapeHtml(app.TenUngVien || 'Nguyễn Văn A')}</strong></td>
        <td>${escapeHtml(app.TieuDe)}</td>
        <td>${app.CVFileData ? `<button class="btn btn-outline" data-download-cv="${app.MaDon}"><i class="fas fa-download"></i> ${escapeHtml(app.CV || 'Tải CV')}</button>` : escapeHtml(app.CV || 'CV trong hồ sơ')}
          <br><small>Điểm AI: ${escapeHtml(app.Diem ?? aiReviewApplication(app, currentJobs.find(job => job.MaTin === app.MaTin)).score)}/100</small></td>
        <td>${renderStatusBadge(app.TrangThai)}</td>
        <td><button class="btn btn-outline" data-app-review="${app.MaDon}">Cập nhật</button>
          <button class="btn btn-outline" data-app-message="${app.MaDon}"><i class="fas fa-comment"></i> Chat</button></td>
      </tr>`).join('') : '<tr><td colspan="5">Không tìm thấy ứng viên phù hợp.</td></tr>';
    };
    renderJobs();
    renderCandidates();
    $('#employerCandidateSearch')?.addEventListener('input', renderCandidates);
    $('#employerCandidateStatus')?.addEventListener('change', renderCandidates);
    $('#employerCreateJob')?.addEventListener('click', () => { window.location.href = 'dang-tin.html'; });
    body.addEventListener('click', event => {
      const aiButton = event.target.closest('[data-manage-job]');
      const toggleButton = event.target.closest('[data-toggle-job]');
      if (aiButton) {
        const job = currentJobs.find(item => item.MaTin === Number(aiButton.dataset.manageJob));
        const related = applications.filter(app => app.MaTin === Number(aiButton.dataset.manageJob));
        if (!related.length) { toast('Tin này chưa có ứng viên.', 'info'); return; }
        showAICandidateReview(job, related);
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
      const item = applications.find(app => String(app.MaDon) === (review?.dataset.appReview || download?.dataset.downloadCv || message?.dataset.appMessage));
      if (!item) return;
      if (download && item.CVFileData) {
        const link = document.createElement('a');
        link.href = item.CVFileData;
        link.download = item.CV || 'ung-vien-cv';
        link.click();
      }
      if (message) {
        const params = new URLSearchParams({ contact: item.TenUngVien || '', email: item.EmailUngVien || '' });
        window.location.href = `chat.html?${params}`;
      }
      if (review) {
        openForm('Cập nhật ứng viên', [
          { name: 'status', label: 'Trạng thái', type: 'select', value: item.TrangThai, options: Object.entries(TRANG_THAI_DON).map(([value, info]) => ({ value, label: info.label })) },
          { name: 'interview', label: 'Lịch phỏng vấn', type: 'datetime-local', value: item.LichPhongVan || '', required: false },
          { name: 'note', label: 'Ghi chú nội bộ', type: 'textarea', value: item.GhiChuNhaTuyenDung || '', required: false }
        ], values => {
          const updated = applications.map(app => String(app.MaDon) === String(item.MaDon)
            ? { ...app, TrangThai: values.status, LichPhongVan: values.interview, GhiChuNhaTuyenDung: values.note }
            : app);
          write(PORTAL_KEYS.applications, updated);
          applications = updated;
          addNotification('Trạng thái hồ sơ ứng tuyển đã thay đổi', item.TieuDe, 'DOI_TRANG_THAI');
          renderCandidates();
          renderJobs();
          toast('Đã cập nhật hồ sơ ứng viên.');
        });
      }
    });
    $('#employerExportApplicants')?.addEventListener('click', () => {
      const header = ['Ứng viên', 'Vị trí', 'Doanh nghiệp', 'CV', 'Trạng thái', 'Lịch phỏng vấn'];
      const rows = applications.map(app => [app.TenUngVien || '', app.TieuDe, app.TenDoanhNghiep, app.CV || '', TRANG_THAI_DON[app.TrangThai]?.label || app.TrangThai, app.LichPhongVan || '']);
      const csv = [header, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = 'ung-vien.csv'; link.click(); URL.revokeObjectURL(url);
    });
  }

  function initAdminDashboard() {
    if (!location.pathname.endsWith('/admin.html')) return;
    const moderationTable = $('#adminModerationTable');
    const userTable = $('#adminUserTable');
    const applicationTable = $('#adminApplicationTable');
    if (!moderationTable || !userTable || !applicationTable) return;
    let users = read(PORTAL_KEYS.users, []);
    let applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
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
      const customJobs = read(PORTAL_KEYS.jobs, []);
      const pending = customJobs.filter(job => job.TrangThai === 'CHO_DUYET');
      const pendingCount = $('#adminPendingCount');
      if (pendingCount) pendingCount.textContent = `${pending.length} chờ duyệt`;
      moderationTable.innerHTML = pending.length ? pending.map(job => `<tr>
        <td>Tin tuyển dụng</td><td>${escapeHtml(job.TieuDe)} · ${escapeHtml(job.TenDoanhNghiep)}</td>
        <td><span class="badge-status cho-duyet">Chờ duyệt</span></td>
        <td><button class="btn btn-primary" data-admin-approve="${job.MaTin}">Duyệt</button>
          <button class="btn btn-outline" data-admin-reject="${job.MaTin}">Từ chối</button></td></tr>`).join('') :
        '<tr><td colspan="4">Không có tin tuyển dụng chờ duyệt.</td></tr>';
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
          <td>${escapeHtml({ student: 'Sinh viên', employer: 'Nhà tuyển dụng', lecturer: 'Giảng viên', admin: 'Admin' }[account.role] || account.role)}</td>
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
        <td>${escapeHtml(item.TenUngVien || 'Nguyễn Văn A')}</td><td>${escapeHtml(item.TieuDe)}</td><td>${escapeHtml(item.TenDoanhNghiep)}</td>
        <td>${item.Diem == null ? 'Chưa chấm' : `${escapeHtml(item.Diem)}/100`}</td><td>${renderStatusBadge(item.TrangThai)}</td>
      </tr>`).join('') : '<tr><td colspan="5">Không có đơn ứng tuyển phù hợp.</td></tr>';
    };
    const render = () => { renderStats(); renderModeration(); renderUsers(); renderApplications(); };
    render();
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
      const header = ['Họ tên', 'Email', 'Vai trò', 'Trạng thái'];
      const rows = users.map(account => [account.name || '', account.email, account.role, account.disabled ? 'Đã khóa' : 'Đang hoạt động']);
      const csv = [header, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = 'tai-khoan-nguoi-dung.csv'; link.click(); URL.revokeObjectURL(url);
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
            fields.unshift({ name: 'fullName', label: 'Họ và tên', value: $('.profile-avatar-row h2', card)?.textContent || '' });
            fields.splice(1, 0, {
              name: 'email', label: 'Email',
              value: $('.profile-avatar-row .email', card)?.textContent.trim().split(/\s+/).pop() || ''
            });
          }
          openForm('Chỉnh sửa ' + heading.toLowerCase(), fields, values => {
            const name = values.fullName;
            if (name) $('.profile-avatar-row h2', card).textContent = name;
            if (values.email) $('.profile-avatar-row .email', card).innerHTML = `<i class="fas fa-envelope"></i> ${escapeHtml(values.email)}`;
            rows.forEach((row, index) => { $('strong', row).textContent = values[`field${index}`]; });
            const state = read(PORTAL_KEYS.profile, {});
            state[heading] = values;
            write(PORTAL_KEYS.profile, state);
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
          const state = read(PORTAL_KEYS.profile, {});
          state[heading || 'other'] = lines;
          write(PORTAL_KEYS.profile, state);
          toast('Đã cập nhật hồ sơ.');
        });
      });
    });
    const state = read(PORTAL_KEYS.profile, null);
    if (state) {
      cards.forEach(card => {
        const heading = $('.card-header h3', card)?.textContent.replace(/^[^\p{L}]*/u, '').trim();
        const saved = state[heading];
        if (!saved) return;
        if (heading === 'Thông tin cá nhân' || heading === 'Nguyện vọng thực tập') {
          $$('.info-row', card).forEach((row, index) => {
            if (saved[`field${index}`]) $('strong', row).textContent = saved[`field${index}`];
          });
          if (saved.fullName) $('.profile-avatar-row h2', card).textContent = saved.fullName;
          if (saved.email) $('.profile-avatar-row .email', card).innerHTML = `<i class="fas fa-envelope"></i> ${escapeHtml(saved.email)}`;
        } else if (Array.isArray(saved)) {
          const list = $('.skill-tags, .project-list, .simple-list', card);
          if (list) renderItems(list, saved);
        }
      });
    }
  }

  function initCVs() {
    const grid = $('.cv-grid');
    if (!grid) return;
    const initial = [
      { id: 1, name: 'CV Frontend Developer', type: 'PDF', date: '05/10/2026', default: true, data: '' },
      { id: 2, name: 'CV Online - Fullstack', type: 'ONLINE', date: '01/09/2026', default: false, data: '' }
    ];
    let cvs = read(PORTAL_KEYS.cvs, initial);
    const upload = document.createElement('input');
    upload.type = 'file';
    upload.accept = '.pdf,.doc,.docx';
    upload.hidden = true;
    document.body.append(upload);
    const renderSampleCV = cv => {
      const isOnline = cv.type === 'ONLINE';
      const role = /frontend/i.test(cv.name) ? 'Frontend Developer' : 'Fullstack Developer';
      const skills = isOnline
        ? 'JavaScript · ReactJS · Node.js · SQL · Git'
        : 'HTML · CSS · JavaScript · ReactJS · Git';
      return `<article class="cv-preview-page">
        <header class="cv-preview-header">
          <div><h1>Nguyễn Văn A</h1><p>${role} · Sinh viên Công nghệ thông tin</p></div>
          <span>CV MẪU</span>
        </header>
        <section><h2>Thông tin liên hệ</h2><p>Email: nguyenvana@example.com · Điện thoại: 0900 000 000</p><p>TP. Hồ Chí Minh · github.com/nguyenvana</p></section>
        <section><h2>Mục tiêu nghề nghiệp</h2><p>Mong muốn phát triển kỹ năng ${role} thông qua các dự án thực tế, đồng thời đóng góp vào sản phẩm và học hỏi trong môi trường làm việc chuyên nghiệp.</p></section>
        <section><h2>Học vấn</h2><h3>Đại học Công nghệ TP. Hồ Chí Minh (HUTECH)</h3><p>Công nghệ thông tin · 2022 – 2026</p><p>GPA: 3.2/4.0</p></section>
        <section><h2>Kỹ năng</h2><p>${skills}</p></section>
        <section><h2>Dự án tiêu biểu</h2><h3>Website quản lý tuyển dụng thực tập</h3><p>Xây dựng giao diện tìm kiếm việc làm, quản lý hồ sơ và theo dõi đơn ứng tuyển.</p><p><strong>Công nghệ:</strong> ${skills}</p></section>
        <section><h2>Kinh nghiệm</h2><h3>Thực tập sinh phát triển phần mềm</h3><p>Hỗ trợ phát triển giao diện, kiểm thử chức năng và phối hợp với nhóm theo quy trình Agile.</p></section>
        <section><h2>Hoạt động</h2><p>Thành viên câu lạc bộ Công nghệ thông tin HUTECH · Tham gia hoạt động học thuật và dự án nhóm.</p></section>
        <footer>Nội dung minh họa cho CV chưa có tệp đính kèm.</footer>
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
    const render = () => {
      grid.innerHTML = cvs.map(cv => `<article class="cv-card ${cv.default ? 'default' : ''}" data-cv-id="${cv.id}">
        <div class="cv-icon"><i class="fas ${cv.type === 'ONLINE' ? 'fa-globe' : 'fa-file-pdf'}"></i></div>
        <h3>${escapeHtml(cv.name)}</h3><p class="cv-meta">${escapeHtml(cv.type)} · ${escapeHtml(cv.date)}</p>
        ${cv.default ? '<span class="badge-default">Mặc định</span>' : ''}
        <div class="cv-actions"><button class="btn btn-outline" data-cv-action="view" title="Xem"><i class="fas fa-eye"></i> Xem</button>
          ${cv.data ? '<button class="btn btn-outline" data-cv-action="download" title="Tải xuống"><i class="fas fa-download"></i></button>' : ''}
          ${!cv.default ? '<button class="btn btn-outline" data-cv-action="default">Đặt mặc định</button>' : ''}
          <button class="btn btn-outline" data-cv-action="delete" title="Xóa"><i class="fas fa-trash"></i></button></div></article>`).join('') +
        '<button class="cv-card add-new" type="button" data-cv-upload><i class="fas fa-plus-circle"></i><span>Thêm CV mới</span></button>';
      write(PORTAL_KEYS.cvs, cvs);
    };
    $('.page-header .btn-primary')?.addEventListener('click', () => upload.click());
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
      }
      render();
    });
    render();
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
    let contacts = [];
    if (role === 'employer') {
      const applicants = read(PORTAL_KEYS.applications, DON_UNG_TUYEN)
        .filter(application => application.EmailUngVien && application.EmailUngVien !== user?.email)
        .map(application => ({ role: 'student', name: application.TenUngVien || application.EmailUngVien, email: application.EmailUngVien }));
      contacts = [...new Map([
        ...users.filter(account => account.role === 'student' && account.email !== user?.email),
        ...applicants
      ].map(account => [account.email, account])).values()];
    } else if (role === 'student') {
      contacts = users.filter(account => account.role === 'employer');
    } else if (role === 'admin') {
      contacts = users.filter(account => ['student', 'employer', 'lecturer'].includes(account.role));
    } else if (role === 'lecturer') {
      contacts = users.filter(account => ['student', 'employer'].includes(account.role));
    }

    const userName = typeof user?.name === 'string' && user.name.trim() ? user.name.trim() : (role === 'employer' ? 'Nhà tuyển dụng' : role === 'admin' ? 'Quản trị viên' : 'Sinh viên');
    const roleLabel = { student: 'Sinh viên', employer: 'Nhà tuyển dụng', admin: 'Quản trị viên', lecturer: 'Giảng viên', guest: 'Khách' }[role];
    let activeContact = null;
    const encode = value => encodeURIComponent(String(value || '').trim().toLowerCase());
    const conversationKey = contact => {
      const emails = [String(user?.email || userName).toLowerCase(), String(contact?.email || contact?.role || 'support').toLowerCase()].sort();
      return `${PORTAL_KEYS.messages}.conversation.${encode(emails[0])}.${encode(emails[1])}`;
    };
    const contactName = contact => contact?.name || contact?.fullName || contact?.email || (role === 'employer' ? 'Sinh viên' : role === 'lecturer' ? 'Sinh viên / doanh nghiệp' : 'Nhà tuyển dụng');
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
        ? 'Hội thoại với nhà tuyển dụng'
        : `Hội thoại dành cho ${roleLabel.toLowerCase()}`;
    if (description) {
      description.textContent = role === 'employer'
        ? 'Trả lời tin nhắn từ khách hàng và sinh viên quan tâm đến tin tuyển dụng của bạn.'
        : role === 'student'
          ? 'Nhắn tin trao đổi với nhà tuyển dụng về cơ hội thực tập và hồ sơ ứng tuyển.'
          : role === 'admin'
            ? 'Theo dõi và hỗ trợ các cuộc trao đổi giữa sinh viên với nhà tuyển dụng.'
            : role === 'lecturer'
              ? 'Theo dõi tiến trình thực tập và trao đổi với sinh viên, doanh nghiệp.'
            : 'Trao đổi với bộ phận hỗ trợ HUTECH Intern.';
    }

    const render = () => {
      const messages = activeContact ? messagesForContact(activeContact) : [];
      transcript.replaceChildren();
      if (!activeContact) {
        const empty = document.createElement('p');
        empty.className = 'chat-empty';
        empty.textContent = role === 'employer'
          ? 'Chưa có khách hàng hoặc sinh viên nào nhắn tin. Khi có hội thoại, bạn có thể chọn người liên hệ tại đây.'
          : 'Chưa có cuộc trò chuyện nào. Hãy chọn người liên hệ để bắt đầu.';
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
          author.textContent = ownMessage ? userName : (message.senderName || contactName(activeContact));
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
            <span><strong>${escapeHtml(contactName(contact))}</strong><small>${escapeHtml(contact.email || '')}</small></span>
          </button>`).join('');
        $('.chat-box').insertBefore(inbox, transcript);
        inbox.addEventListener('click', event => {
          const button = event.target.closest('[data-chat-contact]');
          if (!button) return;
          inbox.querySelectorAll('.chat-inbox-item').forEach(item => item.classList.remove('active'));
          button.classList.add('active');
          openConversation(contacts[Number(button.dataset.chatContact)]);
        });
        const requestedEmail = getQueryParam('email');
        const initialIndex = Math.max(0, contacts.findIndex(contact => contact.email === requestedEmail));
        inbox.querySelectorAll('.chat-inbox-item').forEach((item, index) => item.classList.toggle('active', index === initialIndex));
        openConversation(contacts[initialIndex]);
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
          role === 'student' ? 'Tin nhắn mới gửi nhà tuyển dụng' : 'Tin nhắn mới từ sinh viên',
          text,
          'TIN_NHAN'
        );
      }
      render();
      if (activeContact.role === 'support') {
        const autoReply = role === 'guest'
            ? 'Cảm ơn bạn đã liên hệ HUTECH Intern. Vui lòng đăng nhập để bắt đầu hội thoại với đúng vai trò tài khoản.'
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
    $$('.user-name').forEach(name => { if (user.name) name.textContent = user.name; });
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
    $('#lecturerAccountName').textContent = user.name || 'Giảng viên';
    $('#lecturerAccountEmail').textContent = user.email;
    $('#lecturerLogout').addEventListener('click', () => {
      localStorage.removeItem('HUTECH IT_user');
      window.location.replace('../index.html');
    });

    const reportKey = 'hutech.lecturerReports';
    const noticeKey = 'hutech.lecturerNotices';
    const applications = read(PORTAL_KEYS.applications, DON_UNG_TUYEN);
    const registeredStudents = read(PORTAL_KEYS.users, []).filter(account => account.role === 'student');
    const students = [
      { MaSV: '2011062101', Ten: 'Nguyễn Văn A', Nganh: 'Kỹ thuật phần mềm', GPA: 3.45, TienDo: 72, TrangThai: 'DangThucTap' },
      { MaSV: '2011062102', Ten: 'Trần Thị B', Nganh: 'Hệ thống thông tin', GPA: 3.18, TienDo: 58, TrangThai: 'DangUngTuyen' },
      { MaSV: '2011062103', Ten: 'Lê Minh C', Nganh: 'An toàn thông tin', GPA: 3.62, TienDo: 88, TrangThai: 'Dat' },
      ...registeredStudents.map((account, index) => ({
        MaSV: `SV${String(index + 4).padStart(6, '0')}`,
        Ten: account.name || 'Sinh viên',
        Nganh: 'Công nghệ thông tin',
        GPA: 0,
        TienDo: 35,
        TrangThai: 'DangUngTuyen'
      }))
    ];
    let reports = read(reportKey, [
      { id: 1, student: 'Nguyễn Văn A', title: 'Báo cáo thực tập tuần 1', due: '2026-10-12', status: 'CHO_DUYET', score: null },
      { id: 2, student: 'Trần Thị B', title: 'Báo cáo tiến độ 1 tháng', due: '2026-10-15', status: 'CHO_DUYET', score: null },
      { id: 3, student: 'Lê Minh C', title: 'Báo cáo tổng kết thực tập', due: '2026-10-18', status: 'DA_DUYET', score: 9.2 }
    ]);
    let notices = read(noticeKey, [
      { id: 1, title: 'Hạn nộp báo cáo tuần', message: 'Sinh viên nộp báo cáo trước 17:00 thứ Sáu.', at: '2026-10-12' }
    ]);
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

    const renderTabs = () => {
      $$('.lecturer-tab').forEach(tab => tab.addEventListener('click', () => {
        $$('.lecturer-tab').forEach(item => item.classList.toggle('active', item === tab));
        $('#lecturerOverview').hidden = tab.dataset.lecturerView !== 'overview';
        $('#lecturerStudents').hidden = tab.dataset.lecturerView !== 'students';
        $('#lecturerInternships').hidden = tab.dataset.lecturerView !== 'internships';
        $('#lecturerReports').hidden = tab.dataset.lecturerView !== 'reports';
      }));
    };
    renderTabs();

    const progressChart = $('#lecturerProgressChart');
    if (progressChart) {
      progressChart.innerHTML = [
        { label: 'Đạt thực tập', value: Math.min(100, Math.round(students.filter(student => student.TrangThai === 'Dat').length / students.length * 100)), count: '' },
        { label: 'Đang thực tập', value: Math.min(100, Math.round(students.filter(student => student.TrangThai === 'DangThucTap').length / students.length * 100)), count: '' },
        { label: 'Đang ứng tuyển', value: Math.min(100, Math.round(students.filter(student => student.TrangThai === 'DangUngTuyen').length / students.length * 100)), count: '' }
      ].map(item => `<div class="progress-row"><span>${item.label}</span><div class="progress-track"><span style="width:${item.value}%"></span></div><strong>${item.value}%</strong></div>`).join('');
    }

    const chatSelect = $('#lecturerStudentChatSelect');
    const chatMessages = $('#lecturerStudentChatMessages');
    const chatForm = $('#lecturerStudentChatForm');
    const chatInput = $('#lecturerStudentChatInput');

    if (chatSelect) {
      chatSelect.innerHTML = students.map(student =>
        `<option value="${escapeHtml(student.MaSV)}">${escapeHtml(student.Ten)} - ${escapeHtml(student.MaSV)}</option>`
      ).join('');
    }

    const lecturerChatKey = studentId => `hutech.lecturerChat.${studentId}`;
    const renderLecturerChat = () => {
      if (!chatSelect || !chatMessages) return;
      const student = students.find(item => item.MaSV === chatSelect.value) || students[0];
      if (!student) return;
      const messages = read(lecturerChatKey(student.MaSV), []);
      chatMessages.innerHTML = messages.length ? messages.map(message => `
        <article class="lecturer-chat-message ${message.from === 'lecturer' ? 'user' : 'student'}">
          ${escapeHtml(message.text)}
          <small>${escapeHtml(message.at || '')}</small>
        </article>`).join('') : '<p style="margin:auto;color:#64748b;text-align:center;font-size:13px;">Bắt đầu cuộc trò chuyện với sinh viên.</p>';
      chatMessages.scrollTop = chatMessages.scrollHeight;
    };
    renderLecturerChat();
    chatSelect?.addEventListener('change', renderLecturerChat);
    chatForm?.addEventListener('submit', event => {
      event.preventDefault();
      const text = chatInput?.value.trim();
      const student = students.find(item => item.MaSV === chatSelect?.value) || students[0];
      if (!text || !student) return;
      const key = lecturerChatKey(student.MaSV);
      const messages = read(key, []);
      messages.push({
        from: 'lecturer',
        text,
        at: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
      write(key, messages);
      chatInput.value = '';
      renderLecturerChat();
      addNotification(`Tin nhắn mới cho ${student.Ten}`, text, 'TIN_NHAN_GIANG_VIEN');
    });

    const renderStudents = (search = '') => {
      const table = $('#lecturerStudentTable');
      if (!table) return;
      const keyword = search.trim().toLowerCase();
      const filtered = students.filter(student => [student.MaSV, student.Ten, student.Nganh].join(' ').toLowerCase().includes(keyword));
      table.innerHTML = filtered.length ? filtered.map(student => `<tr>
        <td><strong>${escapeHtml(student.Ten)}</strong></td><td>${escapeHtml(student.MaSV)}</td><td>${escapeHtml(student.Nganh)}</td>
        <td>${student.GPA ? `${student.GPA.toFixed(2)} / 4.00` : 'Chưa cập nhật'}</td>
        <td>${student.TienDo}%</td>
        <td><button class="btn btn-outline" data-student-detail="${escapeHtml(student.MaSV)}">Chi tiết</button></td>
      </tr>`).join('') : '<tr><td colspan="6">Không tìm thấy sinh viên phù hợp.</td></tr>';
    };
    renderStudents();
    $('#lecturerStudentSearch')?.addEventListener('input', event => renderStudents(event.target.value));

    const table = $('#lecturerApplicationTable');
    const renderApplications = () => {
      table.innerHTML = applications.length ? applications.map(item => `<tr>
        <td>${escapeHtml(item.TenUngVien || 'Nguyễn Văn A')}</td>
        <td>${escapeHtml(item.TieuDe)}</td>
        <td>${escapeHtml(item.TenDoanhNghiep)}</td>
        <td>${item.Diem != null ? `${escapeHtml(item.Diem)}/100` : 'Chưa chấm AI'}</td>
        <td>${renderStatusBadge(item.TrangThai)}</td>
        <td>
          <button class="btn btn-primary" data-lecturer-application-status="${item.MaDon}" data-next-status="DAT">Phê duyệt</button>
          <button class="btn btn-outline" data-lecturer-application-status="${item.MaDon}" data-next-status="DA_XEM">Yêu cầu xem xét</button>
        </td>
      </tr>`).join('') : '<tr><td colspan="6">Chưa có đơn ứng tuyển để theo dõi.</td></tr>';
    };
    if (table) renderApplications();

    const renderReports = () => {
      const container = $('#lecturerReportList');
      if (!container) return;
      container.innerHTML = reports.length ? reports.map(report => `<article class="report-item">
        <div><strong>${escapeHtml(report.title)}</strong><span> - ${escapeHtml(report.student)}</span><small>Hạn: ${formatDate(report.due)} · ${report.status === 'DA_DUYET' ? `Đã duyệt${report.score != null ? ` - ${report.score}/10` : ''}` : 'Chờ duyệt'}</small></div>
        ${report.status === 'CHO_DUYET' ? `<div class="report-item-actions"><button class="btn btn-primary" data-review-report="${report.id}" data-review-status="DA_DUYET">Chấm điểm</button><button class="btn btn-outline" data-review-report="${report.id}" data-review-status="CHINH_SUA">Yêu cầu sửa</button></div>` : '<span class="badge-status dat">Hoàn tất</span>'}
      </article>`).join('') : '<p>Chưa có báo cáo.</p>';
    };
    renderReports();

    $('#lecturerStudentTable')?.addEventListener('click', event => {
      const button = event.target.closest('[data-student-detail]');
      if (!button) return;
      const student = students.find(item => item.MaSV === button.dataset.studentDetail);
      if (!student) return;
      showInfo(`Hồ sơ sinh viên ${student.Ten}`, [
        { label: 'MSSV', value: student.MaSV },
        { label: 'Ngành', value: student.Nganh },
        { label: 'GPA', value: student.GPA ? `${student.GPA.toFixed(2)} / 4.00` : 'Chưa cập nhật' },
        { label: 'Tiến độ thực tập', value: `${student.TienDo}%` },
        { label: 'Trạng thái', value: student.TrangThai === 'Dat' ? 'Đã đạt' : student.TrangThai === 'DangThucTap' ? 'Đang thực tập' : 'Đang ứng tuyển' }
      ]);
    });

    table?.addEventListener('click', event => {
      const button = event.target.closest('[data-lecturer-application-status]');
      if (!button) return;
      const updated = applications.map(item => String(item.MaDon) === button.dataset.lecturerApplicationStatus
        ? { ...item, TrangThai: button.dataset.nextStatus }
        : item);
      write(PORTAL_KEYS.applications, updated);
      applications.splice(0, applications.length, ...updated);
      addNotification('Giảng viên đã cập nhật đơn thực tập', updated.find(item => String(item.MaDon) === button.dataset.lecturerApplicationStatus)?.TieuDe || 'Đơn ứng tuyển');
      renderApplications();
      toast(button.dataset.nextStatus === 'DAT' ? 'Đã phê duyệt thực tập.' : 'Đã yêu cầu xem xét lại.');
    });

    $('#lecturerReportList')?.addEventListener('click', event => {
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
          <strong><span class="public-announcement-label">CHUNG</span>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.message)}</p>
          <small>Đăng ngày ${escapeHtml(formatDate(item.at))} · Gửi tới toàn bộ sinh viên</small>
        </article>`).join('') : '<p style="color:#64748b;font-size:13px;">Chưa có thông báo chung.</p>';
    };
    renderPublicAnnouncements();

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
      .portal-dialog{position:relative;background:#fff;width:min(560px,100%);max-height:90vh;overflow:auto;padding:24px;border-radius:10px;box-shadow:0 20px 60px #0003}
      .portal-dialog h2{font-size:20px;margin:0 32px 18px 0}.portal-fields{display:grid;gap:14px}.portal-field{display:grid;gap:6px;font-size:14px;font-weight:600}
      .portal-dialog-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}.portal-close{position:absolute;right:14px;top:10px;border:0;background:none;font-size:28px;cursor:pointer;color:#64748b}
      .portal-toast{position:fixed;z-index:1100;right:20px;bottom:20px;background:#166534;color:#fff;padding:12px 18px;border-radius:8px;box-shadow:0 8px 24px #0002}.portal-toast.error{background:#b91c1c}.portal-toast.info{background:#1e3a5f}
      .tb-item{width:100%;text-align:left;cursor:pointer;color:inherit}.tb-content{display:grid;gap:3px;flex:1}.tb-content strong{font-size:15px}.tb-content span{font-size:14px;color:#64748b}.tb-content small{font-size:12px;color:#94a3b8}
      .empty-state{grid-column:1/-1;text-align:center;padding:40px 20px;color:#64748b}.empty-state h3{margin:10px 0}.don-right .btn{padding:6px 12px;font-size:13px}
      .ai-review-dialog{width:min(760px,100%)}.ai-disclaimer{margin:-8px 0 16px;padding:10px 12px;border-radius:8px;background:#eef2ff;color:#475569;font-size:13px}
      .ai-candidate-list{display:grid;gap:12px}.ai-candidate{border:1px solid #e2e8f0;border-radius:12px;padding:14px}.ai-candidate-head{display:flex;justify-content:space-between;align-items:center;gap:12px}.ai-candidate-head>div:first-child{display:grid;gap:3px}.ai-candidate-head span{font-size:12px;color:#64748b}.ai-score{display:flex;align-items:baseline;justify-content:center;min-width:82px;padding:8px;border-radius:10px;font-size:24px;font-weight:800}.ai-score small{font-size:11px;margin-left:2px}.ai-score-high{background:#dcfce7;color:#166534}.ai-score-medium{background:#fef3c7;color:#92400e}.ai-score-low{background:#fee2e2;color:#991b1b}.ai-summary{margin:10px 0;font-size:13px;color:#475569}.ai-skills{display:grid;gap:5px;font-size:12px}.ai-skills .matched{color:#166534}.ai-skills .missing{color:#991b1b}.ai-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}.ai-actions .btn{padding:7px 12px;font-size:13px}.ai-reject{color:#b91c1c}
    </style>`);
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