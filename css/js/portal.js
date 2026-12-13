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
      if (field.type === 'textarea') {
        control = `<textarea class="form-control" name="${escapeHtml(field.name)}" rows="4" ${required}>${value}</textarea>`;
      } else if (field.type === 'file') {
        control = `<input class="form-control" name="${escapeHtml(field.name)}" type="file" accept="${escapeHtml(field.accept || '.pdf,.doc,.docx')}" ${required}>`;
      } else if (field.type === 'select') {
        control = `<select class="form-control" name="${escapeHtml(field.name)}" ${required}>${field.options.map(option => `<option value="${escapeHtml(option.value)}" ${String(option.value) === String(field.value) ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}</select>`;
      } else {
        control = `<input class="form-control" name="${escapeHtml(field.name)}" type="${field.type || 'text'}" value="${value}" ${required}>`;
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
      <form class="portal-dialog${isApplicationForm ? ' portal-dialog--application' : ''}" role="dialog" aria-modal="true" aria-labelledby="portal-dialog-title" tabindex="-1">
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
    const skillScore = Math.round(matchRatio * 60);
    const score = Math.max(0, Math.min(100, skillScore + gpaScore + experience + certificateScore));
    const level = score >= 80 ? 'Rất phù hợp' : score >= 60 ? 'Cần xem xét' : 'Chưa phù hợp';
    const recommendation = score >= 80 ? 'PHONG_VAN' : score >= 60 ? 'DA_XEM' : 'KHONG_DAT';
    return {
      score, level, matched, missing, recommendation,
      breakdown: { skills: skillScore, gpa: gpaScore, experience, certificates: certificateScore },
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
      <header class="ai-review-header">
        <span class="ai-review-icon" aria-hidden="true"><i class="fas fa-wand-magic-sparkles"></i></span>
        <div><span class="ai-review-kicker">ANDIEM INTERN · AI HỖ TRỢ TUYỂN DỤNG</span>
          <h2>Xét duyệt CV bằng AI</h2>
          <p>${escapeHtml(job.TieuDe)} · ${escapeHtml(job.TenDoanhNghiep || 'Doanh nghiệp')}</p>
        </div>
      </header>
      <div class="ai-review-body">
        <p class="ai-disclaimer"><i class="fas fa-circle-info" aria-hidden="true"></i> Điểm tham khảo theo kỹ năng (60), GPA (15), kinh nghiệm (15) và chứng chỉ (10). AI không tự động quyết định kết quả tuyển dụng.</p>
        <div class="ai-candidate-list">${ranked.length ? ranked.map(({ application, ai }) => `
        <article class="ai-candidate" data-candidate-id="${application.MaDon}">
          <div class="ai-candidate-head">
            <div class="ai-candidate-identity">
              <span class="ai-candidate-kicker">ỨNG VIÊN</span>
              <strong>${escapeHtml(application.TenUngVien || 'Ứng viên')}</strong>
              <span>${escapeHtml(application.EmailUngVien || application.CV || 'Thông tin liên hệ chưa cập nhật')}</span>
            </div>
            <div class="ai-score-panel">
              <div class="ai-score ai-score-${ai.score >= 80 ? 'high' : ai.score >= 60 ? 'medium' : 'low'}">${ai.score}<small>/100</small></div>
              <span>${escapeHtml(ai.level)}</span>
            </div>
          </div>
          <div class="ai-candidate-meta">
            <span><i class="fas fa-briefcase" aria-hidden="true"></i> ${escapeHtml(application.TieuDe || job.TieuDe)}</span>
            <span><i class="fas fa-calendar-day" aria-hidden="true"></i> Nộp ${formatDate(application.NgayNop)}</span>
            <span><i class="fas fa-circle-info" aria-hidden="true"></i> Trạng thái hiện tại: ${renderStatusBadge(application.TrangThai)}</span>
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
              <p>${ai.missing.length ? ai.missing.map(skill => `<span>${escapeHtml(skill)}</span>`).join('') : '<em>Đáp ứng các kỹ năng yêu cầu</em>'}</p>
            </div>
          </div>
          <div class="ai-actions">
            <button class="btn btn-outline" data-ai-detail="${application.MaDon}">Chi tiết CV</button>
            ${application.TrangThai !== 'KHONG_DAT' ? `<button class="btn btn-primary" data-ai-status="${application.MaDon}" data-status="PHONG_VAN">Xét phỏng vấn</button>` : ''}
            ${application.TrangThai !== 'KHONG_DAT' ? `<button class="btn btn-outline ai-reject" data-ai-status="${application.MaDon}" data-status="KHONG_DAT">Loại</button>` : ''}
          </div>
        </article>`).join('') : '<div class="ai-empty-state"><i class="fas fa-user-group" aria-hidden="true"></i><strong>Chưa có ứng viên</strong><span>Đơn ứng tuyển mới sẽ xuất hiện ở đây.</span></div>'}</div>
      </div>
      <div class="portal-dialog-actions ai-review-footer"><button class="btn btn-primary" type="button" data-close>Đóng</button></div>
    </section>`;
    document.body.append(overlay);
    const close = () => overlay.remove();
    $('.portal-close', overlay).addEventListener('click', close);
    $('[data-close]', overlay).addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    overlay.addEventListener('click', async event => {
      const statusButton = event.target.closest('[data-ai-status]');
      const detailButton = event.target.closest('[data-ai-detail]');
      if (statusButton) {
        const applicationId = statusButton.dataset.aiStatus;
        const targetApplication = ranked.find(entry => String(entry.application.MaDon) === applicationId)?.application;
        const score = targetApplication ? aiReviewApplication(targetApplication, job).score : null;
        try {
          await apiRequest(`/api/employer/applications/${encodeURIComponent(applicationId)}`, {
            method: 'PATCH',
            body: JSON.stringify({
              status: statusButton.dataset.status,
              interview: targetApplication?.LichPhongVan || '',
              note: targetApplication?.GhiChuNhaTuyenDung || '',
              score
            })
          });
          addNotification(statusButton.dataset.status === 'PHONG_VAN' ? 'Ứng viên đã được đề xuất phỏng vấn' : 'Ứng viên không đạt', job.TieuDe, 'DOI_TRANG_THAI');
          toast(statusButton.dataset.status === 'PHONG_VAN' ? 'Đã chuyển ứng viên sang phỏng vấn.' : 'Đã cập nhật ứng viên không đạt.');
          close();
          initEmployerDashboard();
        } catch (error) {
          toast(error?.message || 'Không thể cập nhật trạng thái ứng viên.', 'error');
        }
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

  function renderApplications(status = 'ALL', loadedApplications = null) {
    const container = $('#don-list');
    if (!container) return;
    const { user, applications: localApplications } = getCurrentStudentApplications();
    let applications = Array.isArray(loadedApplications) ? loadedApplications : localApplications;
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

    if (status !== 'ALL') applications = applications.filter(item => item.TrangThai === status);
    container.innerHTML = applications.length ? applications.map(item => {
      const aiScore = item.Diem ?? aiReviewApplication(item, jobs().find(job => job.MaTin === item.MaTin)).score;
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
            <span><i class="fas fa-hashtag"></i> Mã đơn ${escapeHtml(item.MaDon)}</span>
          </div>
        </div>
        <div class="don-card-actions">
          ${aiScore != null ? `<span class="diem"><i class="fas fa-wand-magic-sparkles"></i> AI: ${escapeHtml(aiScore)}/100</span>` : ''}
          <div class="don-card-buttons">
            <button class="btn btn-outline" data-app-detail="${escapeHtml(item.MaDon)}"><i class="fas fa-eye"></i> Chi tiết</button>
            ${item.TrangThai === 'DA_NOP' ? `<button class="btn btn-outline" data-app-withdraw="${escapeHtml(item.MaDon)}"><i class="fas fa-xmark"></i> Rút đơn</button>` : ''}
          </div>
        </div>
      </article>`;
    }).join('') : status === 'ALL'
      ? `<div class="application-empty">
          <span class="application-empty-icon"><i class="fas fa-inbox"></i></span>
          <h3>Bạn chưa có đơn ứng tuyển nào</h3>
          <p>Các đơn bạn gửi sẽ xuất hiện tại đây để tiện theo dõi.</p>
          <a class="btn btn-primary" href="viec-lam.html"><i class="fas fa-magnifying-glass"></i> Tìm việc phù hợp</a>
        </div>`
      : `<div class="application-empty application-empty--compact">
          <span class="application-empty-icon"><i class="fas fa-filter-circle-xmark"></i></span>
          <h3>Không có đơn ở trạng thái này</h3>
          <p>Thử chọn một trạng thái khác để xem các đơn ứng tuyển của bạn.</p>
        </div>`;
  }

  function initApplications() {
    if (!$('#don-list')) return;
    let studentApplications = [];
    const loadAndRender = async (status = $('.tabs [data-status].active')?.dataset.status || 'ALL') => {
      let user = null;
      try { user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null'); } catch { user = null; }
      if (user?.role !== 'student') {
        renderApplications(status, []);
        return;
      }
      try {
        const result = await apiRequest('/api/student/applications');
        studentApplications = Array.isArray(result.applications) ? result.applications : [];
      } catch (error) {
        studentApplications = [];
        if (error?.status !== 401) toast(error?.message || 'Không thể tải danh sách đơn ứng tuyển.', 'error');
      }
      renderApplications(status, studentApplications);
    };
    loadAndRender('ALL');
    $$('.tabs [data-status]').forEach(tab => tab.addEventListener('click', () => {
      $$('.tabs [data-status]').forEach(item => item.classList.toggle('active', item === tab));
      renderApplications(tab.dataset.status, studentApplications);
    }));
    $('#don-list').addEventListener('click', event => {
      const detail = event.target.closest('[data-app-detail]');
      const withdraw = event.target.closest('[data-app-withdraw]');
      if (withdraw) {
        confirmApplicationWithdrawal(withdraw.dataset.appWithdraw, studentApplications, nextStatus => loadAndRender(nextStatus));
        return;
      }
      if (detail) {
        const item = studentApplications.find(app => String(app.MaDon) === detail.dataset.appDetail);
        if (item) showInfo('Chi tiết đơn ứng tuyển', [
          { label: 'Vị trí', value: item.TieuDe },
          { label: 'Doanh nghiệp', value: item.TenDoanhNghiep },
          { label: 'Ngày nộp', value: formatDate(item.NgayNop) },
          { label: 'Trạng thái', value: TRANG_THAI_DON[item.TrangThai]?.label || item.TrangThai, status: item.TrangThai },
          { label: 'CV', value: item.CV || 'CV trong hồ sơ', downloadUrl: getApplicationCvUrl(item), downloadName: item.CV || 'CV-ung-vien' },
          { label: 'Lời nhắn', value: item.LoiNhan || 'Không có' }
        ], 'application-detail');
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
      // localStorage only caches the displayed identity. Confirm the server session
      // before opening the form so a stale login cannot lead to a failed submission.
      button.disabled = true;
      try {
        const result = await apiRequest('/api/student/applications');
        studentApplications = Array.isArray(result.applications) ? result.applications : [];
      } catch (error) {
        let message = error?.message || 'Không kết nối được máy chủ. Vui lòng thử lại.';
        if (error?.status === 401) message = 'Vui lòng đăng nhập bằng tài khoản sinh viên để ứng tuyển.';
        else if (error?.status === 403) message = 'Chỉ tài khoản sinh viên mới có thể gửi đơn ứng tuyển.';
        toast(message, 'error');
        return;
      } finally {
        button.disabled = false;
      }
      const job = jobs().find(item => item.MaTin === Number(button.dataset.jobId));
      if (!job) return;
      openForm('Ứng tuyển: ' + job.TieuDe, [
        { name: 'cvFile', label: 'Chọn CV từ máy tính (PDF, DOC, DOCX)', type: 'file', accept: '.pdf,.doc,.docx', hint: 'Tệp CV sẽ được gửi kèm đơn ứng tuyển.' },
        { name: 'letter', label: 'Lời nhắn cho nhà tuyển dụng', type: 'textarea', required: false }
      ], async values => {
        const attachedCVName = values.cvFileName;
        const cvSkills = attachedCVName.includes('Frontend')
          ? ['JavaScript', 'ReactJS', 'HTML/CSS', 'Git']
          : ['JavaScript', 'ReactJS', 'Node.js', 'SQL', 'Git'];
        const profile = read(PORTAL_KEYS.profile, {});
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
            skills: Array.isArray(profile.skills) && profile.skills.length ? profile.skills : cvSkills,
            gpa: profile.gpa ?? 3.45,
            experience: profile.experience || 'Freelancer Frontend 3 tháng',
            certificates: ['TOEIC 750', 'Google IT Support']
          })
        });
        if (result.application) studentApplications.unshift(result.application);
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
        employerApplications = Array.isArray(result.applications) ? result.applications : [];
      } catch (error) {
        employerApplications = [];
        if (error?.status !== 401 && error?.status !== 403) {
          toast(error?.message || 'Không thể tải danh sách ứng viên từ máy chủ.', 'error');
        }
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
        const job = currentJobs.find(item => item.MaTin === Number(aiButton.dataset.manageJob));
        const related = employerApplications.filter(app => app.MaTin === Number(aiButton.dataset.manageJob));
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
          const result = await apiRequest(`/api/employer/applications/${encodeURIComponent(item.MaDon)}`, {
            method: 'PATCH',
            body: JSON.stringify({
              status: values.status,
              interview: values.interview || '',
              note: values.note || ''
            })
          });
          if (result.application) {
            employerApplications = employerApplications.map(app => String(app.MaDon) === String(item.MaDon) ? result.application : app);
          }
          addNotification('Trạng thái hồ sơ ứng tuyển đã thay đổi', item.TieuDe, 'DOI_TRANG_THAI');
          renderCandidates();
          renderJobs();
          toast('Đã cập nhật hồ sơ ứng viên.');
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
    let profileKey = PORTAL_KEYS.profile;
    try {
      const user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null');
      if (typeof user?.email === 'string' && user.email.trim()) {
        profileKey = `${PORTAL_KEYS.profile}.${encodeURIComponent(user.email.trim().toLowerCase())}`;
      }
    } catch { /* Use the shared profile key when no valid session is available. */ }
    const isProfileRecord = value => value && typeof value === 'object' && !Array.isArray(value);
    let state = read(profileKey, null);
    let legacyProfileLoaded = false;
    if (!isProfileRecord(state) && profileKey !== PORTAL_KEYS.profile) {
      const legacyState = read(PORTAL_KEYS.profile, null);
      if (isProfileRecord(legacyState)) {
        state = legacyState;
        legacyProfileLoaded = true;
      }
    }
    if (!isProfileRecord(state)) state = {};
    const saveProfileState = () => {
      write(profileKey, state);
      if (legacyProfileLoaded) {
        try {
          localStorage.removeItem(PORTAL_KEYS.profile);
          legacyProfileLoaded = false;
        } catch (error) {
          console.error('Không thể xóa bản hồ sơ cũ sau khi chuyển dữ liệu.', error);
        }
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
            state[heading] = values;
            saveProfileState();
            toast('Đã lưu hồ sơ trên thiết bị này.');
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
          toast('Đã cập nhật hồ sơ trên thiết bị này.');
        });
      });
    });
    if (Object.keys(state).length) {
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
    // Older versions copied each application attachment into the CV library too.
    // The application remains the canonical copy, so drop only those exact duplicates.
    const applicationFiles = new Set(read(PORTAL_KEYS.applications, []).map(item => item.CVFileData).filter(Boolean));
    let removedDuplicate = false;
    cvs = cvs.map(cv => {
      if (!cv.data || !applicationFiles.has(cv.data)) return cv;
      removedDuplicate = true;
      return { ...cv, data: '' };
    });
    if (removedDuplicate) {
      try { write(PORTAL_KEYS.cvs, cvs); } catch { /* Leave recovery to the next successful save. */ }
    }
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
    $('#lecturerAccountName').textContent = 'Giảng viên';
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

    const lecturerViews = {
      lecturerOverview: 'overview',
      lecturerStudents: 'students',
      lecturerInternships: 'internships',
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

    const progressChart = $('#lecturerProgressChart');
    if (progressChart) {
      const studentsWithStatus = students.filter(student => ['Dat', 'DangThucTap', 'DangUngTuyen'].includes(student.TrangThai));
      progressChart.innerHTML = studentsWithStatus.length ? [
        { label: 'Đạt thực tập', status: 'Dat' },
        { label: 'Đang thực tập', status: 'DangThucTap' },
        { label: 'Đang ứng tuyển', status: 'DangUngTuyen' }
      ].map(item => {
        const value = Math.round(studentsWithStatus.filter(student => student.TrangThai === item.status).length / studentsWithStatus.length * 100);
        return `<div class="progress-row"><span>${item.label}</span><div class="progress-track"><span style="width:${value}%"></span></div><strong>${value}%</strong></div>`;
      }).join('') : '<p style="margin:0;color:#64748b;">Chưa có dữ liệu tiến độ thực tập.</p>';
    }

    const chatSelect = $('#lecturerStudentChatSelect');
    const chatMessages = $('#lecturerStudentChatMessages');
    const chatForm = $('#lecturerStudentChatForm');
    const chatInput = $('#lecturerStudentChatInput');

    if (chatSelect) {
      chatSelect.innerHTML = students.length ? students.map(student =>
        `<option value="${escapeHtml(student.Email)}">${escapeHtml(student.Ten)} - ${escapeHtml(student.MaSV || student.Email)}</option>`
      ).join('') : '<option value="">Chưa có sinh viên</option>';
      chatSelect.disabled = !students.length;
    }
    if (!students.length) {
      if (chatInput) chatInput.disabled = true;
      const sendButton = chatForm?.querySelector('button[type="submit"]');
      if (sendButton) sendButton.disabled = true;
    }

    const lecturerChatKey = studentId => `hutech.lecturerChat.${studentId}`;
    const renderLecturerChat = () => {
      if (!chatSelect || !chatMessages) return;
      const student = students.find(item => item.Email === chatSelect.value);
      if (!student) {
        chatMessages.innerHTML = '<p style="margin:auto;color:#64748b;text-align:center;font-size:13px;">Chưa có tài khoản sinh viên được liên kết.</p>';
        return;
      }
      const messages = read(lecturerChatKey(student.MaSV || student.Email), []);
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
      const student = students.find(item => item.Email === chatSelect?.value);
      if (!text || !student) return;
      const key = lecturerChatKey(student.MaSV || student.Email);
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
