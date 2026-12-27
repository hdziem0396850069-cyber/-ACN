(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const formatDate = value => value ? new Date(value).toLocaleDateString('vi-VN') : '—';

  async function api(url, options = {}) {
    const response = await fetch(url, { credentials: 'same-origin', ...options });
    const result = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || result.message || 'Yêu cầu không thành công.');
    return result;
  }

  function showMessage(element, message, error = false) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle('error', error);
    element.hidden = false;
  }

  function ensureQrModalStyles() {
    if ($('#qrModalDynamicStyles')) return;
    const style = document.createElement('style');
    style.id = 'qrModalDynamicStyles';
    style.textContent = `
      .qr-modal-backdrop{position:fixed;inset:0;z-index:1300;background:rgba(15,23,42,.58);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px}
      .qr-modal-box{width:min(520px,100%);max-height:92vh;overflow-y:auto;background:#fff;border-radius:20px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.28);position:relative;text-align:center}
      .qr-modal-close{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;color:#334155;font-size:20px;cursor:pointer}
      .qr-modal-kicker{display:inline-block;padding:4px 10px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:11px;font-weight:800;letter-spacing:.06em;margin-bottom:6px}
      .qr-modal-box h3{margin:4px 0 4px;font-size:19px;color:#0f172a}
      .qr-modal-sub{margin:0 0 14px;font-size:13px;color:#64748b}
      .qr-img-frame{display:inline-flex;padding:12px;border-radius:16px;border:1px solid #e2e8f0;background:#fff;box-shadow:0 8px 24px rgba(15,23,42,.08);margin-bottom:14px}
      .qr-img-frame img{width:220px;height:220px;display:block}
      .qr-eval-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:left;margin:12px 0 16px}
      .qr-eval-card{padding:11px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px}
      .qr-eval-card strong{display:block;color:#0f172a;margin-bottom:4px}
      .qr-eval-card .qr-score{color:#059669;font-weight:800;font-size:14px}
      .qr-eval-card p{margin:5px 0 0;color:#475569;line-height:1.45}
      .qr-modal-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
      @media(max-width:520px){.qr-eval-grid{grid-template-columns:1fr}}
    `;
    document.head.append(style);
  }

  async function openQrModal(certId) {
    ensureQrModalStyles();
    const data = await api(`/api/certificates/${certId}/qr`);
    $('.qr-modal-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.className = 'qr-modal-backdrop';
    backdrop.innerHTML = `
      <div class="qr-modal-box" role="dialog" aria-modal="true" aria-label="Mã QR kết quả thực tập">
        <button type="button" class="qr-modal-close" aria-label="Đóng">&times;</button>
        <span class="qr-modal-kicker">MÃ QR XÁC NHẬN & ĐÁNH GIÁ THỰC TẬP</span>
        <h3>${escapeHtml(data.studentName)} · ${escapeHtml(data.serialNumber)}</h3>
        <p class="qr-modal-sub">${escapeHtml(data.companyName)} (${escapeHtml(data.startsOn)} – ${escapeHtml(data.endsOn)}) · Xếp loại: <strong>${escapeHtml(data.classification)}</strong> (${escapeHtml(data.averageScore)}/10)</p>
        <div class="qr-img-frame">
          <img src="${data.qrDataUrl}" alt="Mã QR xác nhận thực tập ${escapeHtml(data.serialNumber)}">
        </div>
        <div class="qr-eval-grid">
          <div class="qr-eval-card">
            <strong>Đánh giá Doanh nghiệp</strong>
            <span class="qr-score">${data.employerScore != null ? `${escapeHtml(data.employerScore)}/10` : 'Chưa có'}</span>
            <p>${escapeHtml(data.employerComment || 'Không có nhận xét thêm.')}</p>
          </div>
          <div class="qr-eval-card">
            <strong>Đánh giá Giảng viên</strong>
            <span class="qr-score">${data.lecturerScore != null ? `${escapeHtml(data.lecturerScore)}/10` : 'Chưa có'}</span>
            <p>${escapeHtml(data.lecturerComment || 'Không có nhận xét thêm.')}</p>
          </div>
        </div>
        <div class="qr-modal-actions">
          <a href="${escapeHtml(data.verificationUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary"><i class="fas fa-arrow-up-right-from-square"></i> Xem trang quét QR</a>
          <a href="${data.qrDataUrl}" download="QR-${escapeHtml(data.serialNumber)}.png" class="btn btn-outline"><i class="fas fa-download"></i> Tải ảnh QR</a>
          <button type="button" class="btn btn-outline" data-copy-qr-url><i class="fas fa-copy"></i> Sao chép link</button>
        </div>
      </div>
    `;
    document.body.append(backdrop);
    const close = () => backdrop.remove();
    $('.qr-modal-close', backdrop).addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    $('[data-copy-qr-url]', backdrop).addEventListener('click', async e => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(data.verificationUrl);
        btn.innerHTML = '<i class="fas fa-check"></i> Đã sao chép';
        setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i> Sao chép link'; }, 1800);
      } catch {
        window.prompt('Sao chép đường dẫn QR:', data.verificationUrl);
      }
    });
  }
  window.openInternshipQrModal = openQrModal;

  function roleOptions(users, includeStudentNumber = false, includeEmail = false) {
    return users.map(user => {
      const studentNumber = includeStudentNumber && user.studentNumber
        ? ` · MSSV ${escapeHtml(user.studentNumber)}`
        : '';
      const email = includeEmail && user.email ? ` · ${escapeHtml(user.email)}` : '';
      return `<option value="${user.id}">${escapeHtml(user.name)}${studentNumber}${email}</option>`;
    }).join('');
  }

  function ensureWeeklyModalStyles() {
    if ($('#weeklyModalDynamicStyles')) return;
    const style = document.createElement('style');
    style.id = 'weeklyModalDynamicStyles';
    style.textContent = `
      .wk-modal-backdrop{position:fixed;inset:0;z-index:1300;background:rgba(15,23,42,.58);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px}
      .wk-modal-box{width:min(600px,100%);max-height:90vh;overflow-y:auto;background:#fff;border-radius:20px;padding:24px;box-shadow:0 24px 60px rgba(15,23,42,.28);position:relative}
      .wk-modal-close{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;color:#334155;font-size:20px;cursor:pointer}
      .wk-modal-box h3{margin:0 0 4px;font-size:19px;color:#0f172a}
      .wk-modal-sub{margin:0 0 14px;font-size:13px;color:#64748b}
      .wk-log-list{display:grid;gap:8px;max-height:220px;overflow-y:auto;margin-bottom:16px;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0}
      .wk-log-item{background:#fff;border:1px solid #e2e8f0;border-left:4px solid #10b981;border-radius:10px;padding:10px 12px;font-size:13px}
      .wk-log-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}
      .wk-log-head strong{color:#0f172a}
      .wk-log-head span{font-size:11.5px;color:#047857;font-weight:700;background:#ecfdf5;padding:2px 8px;border-radius:999px}
      .wk-log-item p{margin:0;color:#334155;line-height:1.45}
      .wk-log-item small{display:block;margin-top:4px;color:#64748b;font-size:11.5px}
      .wk-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:10px}
      .wk-field{display:flex;flex-direction:column;gap:5px;margin-bottom:10px}
      .wk-field label{font-size:13px;font-weight:700;color:#334155}
      .wk-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}
      .student-weekly-box{margin:12px 0;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0}
      .student-weekly-box h4{margin:0 0 8px;font-size:13.5px;color:#0f172a}
      .student-weekly-list{display:grid;gap:6px}
      .student-weekly-item{background:#fff;border:1px solid #e2e8f0;border-left:3px solid #10b981;border-radius:8px;padding:8px 10px;font-size:12.5px}
      .student-weekly-item strong{color:#0f172a}
      .student-weekly-item p{margin:3px 0 0;color:#475569}
      @media(max-width:560px){.wk-form-grid{grid-template-columns:1fr}}
    `;
    document.head.append(style);
  }

  function openWeeklyLogsModal(internship, onUpdated) {
    ensureWeeklyModalStyles();
    $('.wk-modal-backdrop')?.remove();
    const logs = Array.isArray(internship.weeklyLogs) ? internship.weeklyLogs : [];
    const nextWeek = logs.length ? Math.min(52, logs[logs.length - 1].weekNumber + 1) : 1;
    const defaultPct = Math.min(100, Math.max(10, (internship.latestProgress || 0) + 15));
    const backdrop = document.createElement('div');
    backdrop.className = 'wk-modal-backdrop';
    backdrop.innerHTML = `
      <div class="wk-modal-box" role="dialog" aria-modal="true" aria-label="Theo dõi và nhận xét tiến độ hàng tuần">
        <button type="button" class="wk-modal-close" aria-label="Đóng">&times;</button>
        <h3>Nhận xét tiến độ hàng tuần: ${escapeHtml(internship.studentName)}</h3>
        <p class="wk-modal-sub">${escapeHtml(internship.companyName)} · ${escapeHtml(internship.startsOn)} – ${escapeHtml(internship.endsOn)} · Trạng thái: <strong>${internship.status === 'HOAN_THANH' ? 'Đã kết thúc' : 'Đang thực tập'}</strong></p>
        <div class="wk-log-list">
          ${logs.length ? logs.map(log => `
            <div class="wk-log-item">
              <div class="wk-log-head">
                <strong>Tuần ${escapeHtml(log.weekNumber)}</strong>
                <span>Tiến độ: ${escapeHtml(log.progressPercent)}%</span>
              </div>
              <p>${escapeHtml(log.lecturerComment || 'Không có nhận xét thêm.')}</p>
              <small>Cập nhật: ${formatDate(log.updatedAt)}</small>
            </div>
          `).join('') : '<p style="margin:4px 0;color:#64748b;font-size:13px;">Chưa có nhận xét tuần nào. Hãy nhập nhận xét đầu tiên bên dưới.</p>'}
        </div>
        <form id="weeklyLogModalForm" autocomplete="off">
          <div class="wk-form-grid">
            <div class="wk-field">
              <label for="wkNumber">Tuần thứ (1 – 52)</label>
              <input id="wkNumber" name="weekNumber" class="form-control" type="number" min="1" max="52" required value="${nextWeek}">
            </div>
            <div class="wk-field">
              <label for="wkProgress">Tiến độ tích lũy (%)</label>
              <input id="wkProgress" name="progressPercent" class="form-control" type="number" min="0" max="100" required value="${defaultPct}">
            </div>
          </div>
          <div class="wk-field">
            <label for="wkComment">Nhận xét của Giảng viên hướng dẫn</label>
            <textarea id="wkComment" name="comment" class="form-control" rows="3" maxlength="1500" required placeholder="Nhận xét thái độ, tiến độ công việc, vấn đề cần khắc phục trong tuần..."></textarea>
          </div>
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;color:#0f172a;cursor:pointer;">
            <input type="checkbox" name="markCompleted" ${internship.status === 'HOAN_THANH' ? 'checked' : ''}>
            <span><strong>Kết thúc kỳ thực tập</strong> (thông báo Doanh nghiệp chấm điểm & gửi đánh giá về cho Giảng viên)</span>
          </label>
          <div class="wk-actions">
            <button type="button" class="btn btn-outline" id="wkCancelBtn">Đóng</button>
            <button type="submit" class="btn btn-primary"><i class="fas fa-check"></i> Lưu nhận xét tuần</button>
          </div>
        </form>
      </div>
    `;
    document.body.append(backdrop);
    const close = () => backdrop.remove();
    $('.wk-modal-close', backdrop).addEventListener('click', close);
    $('#wkCancelBtn', backdrop).addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    $('#weeklyLogModalForm', backdrop).addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget;
      const btn = f.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        const res = await api(`/api/internships/${internship.id}/weekly-logs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            weekNumber: Number(f.weekNumber.value),
            progressPercent: Number(f.progressPercent.value),
            comment: f.comment.value.trim(),
            markCompleted: Boolean(f.markCompleted.checked)
          })
        });
        close();
        if (typeof onUpdated === 'function') await onUpdated(res.internship);
      } catch (err) {
        alert(err.message);
      } finally {
        btn.disabled = false;
      }
    });
  }

  async function openLecturerCreateInternshipModal(onCreated) {
    ensureWeeklyModalStyles();
    const [studentsRes, employersRes] = await Promise.all([
      api('/api/lecturer/users?role=student'),
      api('/api/lecturer/users?role=employer')
    ]);
    const students = studentsRes.users || [];
    const employers = employersRes.users || [];
    $('.wk-modal-backdrop')?.remove();
    const today = new Date().toISOString().slice(0, 10);
    const endDefault = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
    const backdrop = document.createElement('div');
    backdrop.className = 'wk-modal-backdrop';
    backdrop.innerHTML = `
      <div class="wk-modal-box" role="dialog" aria-modal="true" aria-label="Tạo kỳ thực tập mới">
        <button type="button" class="wk-modal-close" aria-label="Đóng">&times;</button>
        <h3>Tạo kỳ thực tập theo dõi</h3>
        <p class="wk-modal-sub">Phân công sinh viên và doanh nghiệp để theo dõi tiến độ hàng tuần, nhận đánh giá doanh nghiệp và cấp mã QR.</p>
        <form id="lecCreateInternshipForm" autocomplete="off">
          <div class="wk-field">
            <label for="lecIntStudent">Sinh viên</label>
            <select id="lecIntStudent" name="studentId" class="form-control" required>${roleOptions(students, true, true)}</select>
          </div>
          <div class="wk-field">
            <label for="lecIntEmployer">Tài khoản doanh nghiệp đánh giá</label>
            <select id="lecIntEmployer" name="employerId" class="form-control" required>${roleOptions(employers, false, true)}</select>
          </div>
          <div class="wk-field">
            <label for="lecIntCompany">Tên doanh nghiệp</label>
            <input id="lecIntCompany" name="companyName" class="form-control" type="text" maxlength="160" required placeholder="VD: FPT Software">
          </div>
          <div class="wk-form-grid">
            <div class="wk-field">
              <label for="lecIntStart">Ngày bắt đầu</label>
              <input id="lecIntStart" name="startsOn" class="form-control" type="date" required value="${today}">
            </div>
            <div class="wk-field">
              <label for="lecIntEnd">Ngày kết thúc</label>
              <input id="lecIntEnd" name="endsOn" class="form-control" type="date" required value="${endDefault}">
            </div>
          </div>
          <div class="wk-actions">
            <button type="button" class="btn btn-outline" id="lecIntCancel">Hủy</button>
            <button type="submit" class="btn btn-primary"><i class="fas fa-plus"></i> Tạo kỳ thực tập</button>
          </div>
        </form>
      </div>
    `;
    document.body.append(backdrop);
    const close = () => backdrop.remove();
    $('.wk-modal-close', backdrop).addEventListener('click', close);
    $('#lecIntCancel', backdrop).addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    $('#lecCreateInternshipForm', backdrop).addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget;
      const btn = f.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        await api('/api/lecturer/internships', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: Number(f.studentId.value),
            employerId: Number(f.employerId.value),
            companyName: f.companyName.value.trim(),
            startsOn: f.startsOn.value,
            endsOn: f.endsOn.value,
            status: 'DANG_THUC_TAP'
          })
        });
        close();
        if (typeof onCreated === 'function') await onCreated();
      } catch (err) {
        alert(err.message);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function renderStudentProgress(internships) {
    ensureWeeklyModalStyles();
    const container = $('#studentInternshipProgress');
    if (!container) return;
    if (!internships.length) {
      container.innerHTML = `
        <div class="internship-empty" aria-label="Quy trình xét cấp giấy">
          <div class="empty-flow-step">
            <span class="empty-flow-icon" aria-hidden="true"><i class="fas fa-briefcase"></i></span>
            <span class="empty-flow-label">BƯỚC 01</span>
            <strong>Hoàn thành kỳ thực tập</strong>
          </div>
          <div class="empty-flow-step">
            <span class="empty-flow-icon" aria-hidden="true"><i class="fas fa-clipboard-check"></i></span>
            <span class="empty-flow-label">BƯỚC 02</span>
            <strong>Đủ đánh giá doanh nghiệp và giảng viên</strong>
          </div>
          <div class="empty-flow-step">
            <span class="empty-flow-icon" aria-hidden="true"><i class="fas fa-qrcode"></i></span>
            <span class="empty-flow-label">BƯỚC 03</span>
            <strong>Giảng viên cấp giấy kèm mã QR</strong>
          </div>
        </div>`;
      return;
    }

    const progressMessages = {
      ISSUED: ['Bước 3 hoàn tất: Giảng viên đã cấp giấy kèm mã QR và gửi về tài khoản & email của bạn.', 'complete'],
      INTERNSHIP_IN_PROGRESS: ['Bước 1: Đang thực tập. Giảng viên hướng dẫn theo dõi và nhận xét tiến độ hàng tuần cho đến khi hoàn thành kỳ thực tập.', ''],
      WAITING_EMPLOYER_EVALUATION: ['Bước 2: Đã hoàn thành kỳ thực tập. Đang chờ doanh nghiệp chấm điểm và gửi đánh giá về cho giảng viên.', ''],
      WAITING_LECTURER_EVALUATION: ['Bước 2: Doanh nghiệp đã gửi đánh giá về giảng viên. Đang chờ giảng viên chấm điểm và nhận xét.', ''],
      WAITING_LECTURER_ISSUE: ['Bước 3: Đã đủ đánh giá doanh nghiệp và giảng viên. Đang chờ giảng viên cấp giấy kèm mã QR.', ''],
      REISSUE_REQUIRED: ['Giấy trước đã bị thu hồi. Giảng viên hướng dẫn có thể cấp lại giấy mới kèm mã QR.', 'revoked']
    };

    container.innerHTML = internships.map(item => {
      const [message, messageClass] = progressMessages[item.progressStatus] || ['Đang cập nhật tiến độ.', ''];
      const step1Done = item.status === 'HOAN_THANH';
      const step2Done = Boolean(item.evaluations?.employer && item.evaluations?.lecturer);
      const step3Done = item.certificate?.status === 'HIEU_LUC';
      const stepsHtml = `
        <div class="internship-empty" style="margin:12px 0;" aria-label="3 bước cấp giấy xác nhận">
          <div class="empty-flow-step" style="${step1Done ? 'border-color:#10b981;background:#ecfdf5;' : ''}">
            <span class="empty-flow-icon" aria-hidden="true"><i class="fas ${step1Done ? 'fa-check' : 'fa-briefcase'}"></i></span>
            <span class="empty-flow-label">BƯỚC 01</span>
            <strong>Hoàn thành kỳ thực tập</strong>
          </div>
          <div class="empty-flow-step" style="${step2Done ? 'border-color:#10b981;background:#ecfdf5;' : ''}">
            <span class="empty-flow-icon" aria-hidden="true"><i class="fas ${step2Done ? 'fa-check' : 'fa-clipboard-check'}"></i></span>
            <span class="empty-flow-label">BƯỚC 02</span>
            <strong>Đủ đánh giá doanh nghiệp và giảng viên</strong>
          </div>
          <div class="empty-flow-step" style="${step3Done ? 'border-color:#10b981;background:#ecfdf5;' : ''}">
            <span class="empty-flow-icon" aria-hidden="true"><i class="fas ${step3Done ? 'fa-check' : 'fa-qrcode'}"></i></span>
            <span class="empty-flow-label">BƯỚC 03</span>
            <strong>Giảng viên cấp giấy kèm mã QR</strong>
          </div>
        </div>`;
      const evaluationItem = (label, evaluation) => `
        <div class="evaluation-progress-item">
          <strong>${label}</strong>
          <span>${evaluation ? `Đã gửi · ${escapeHtml(evaluation.score)}/10 · ${formatDate(evaluation.submittedAt)}` : 'Chưa gửi đánh giá'}</span>
          ${evaluation?.comments ? `<span style="color:#334155;margin-top:4px;">“${escapeHtml(evaluation.comments)}”</span>` : ''}
        </div>`;
      const logs = Array.isArray(item.weeklyLogs) ? item.weeklyLogs : [];
      const weeklyHtml = logs.length ? `
        <div class="student-weekly-box">
          <h4><i class="fas fa-calendar-week"></i> Nhận xét tiến độ hàng tuần của Giảng viên (${logs.length} tuần · Tiến độ hiện tại ${escapeHtml(item.latestProgress ?? 0)}%)</h4>
          <div class="student-weekly-list">
            ${logs.map(log => `
              <div class="student-weekly-item">
                <strong>Tuần ${escapeHtml(log.weekNumber)} · ${escapeHtml(log.progressPercent)}%</strong> <small style="color:#64748b;">(${formatDate(log.updatedAt)})</small>
                <p>${escapeHtml(log.lecturerComment || 'Đã ghi nhận tiến độ tuần.')}</p>
              </div>
            `).join('')}
          </div>
        </div>` : '';
      const certificate = item.certificate
        ? `<p class="progress-card-meta">Giấy gần nhất: <strong>${escapeHtml(item.certificate.serialNumber)}</strong> · ${item.certificate.status === 'HIEU_LUC' ? 'Còn hiệu lực' : 'Đã thu hồi'}</p>`
        : '';
      return `
        <article class="internship-progress-card">
          <div class="progress-card-heading">
            <h3>${escapeHtml(item.companyName)}</h3>
            <span class="progress-badge ${item.status === 'HOAN_THANH' ? 'done' : 'waiting'}">${item.status === 'HOAN_THANH' ? 'Đã kết thúc thực tập' : `Đang thực tập (${escapeHtml(item.latestProgress ?? 0)}%)`}</span>
          </div>
          <p class="progress-card-meta">Thời gian: ${escapeHtml(item.startsOn)} – ${escapeHtml(item.endsOn)}${item.lecturerName ? ` · GVHD: <strong>${escapeHtml(item.lecturerName)}</strong>` : ''}</p>
          ${stepsHtml}
          ${weeklyHtml}
          <div class="evaluation-progress">
            ${evaluationItem('Đánh giá doanh nghiệp', item.evaluations.employer)}
            ${evaluationItem('Đánh giá giảng viên', item.evaluations.lecturer)}
          </div>
          ${certificate}
          <div class="progress-next-step ${messageClass}" role="status">${escapeHtml(message)}</div>
        </article>`;
    }).join('');
  }

  function showIssuedStatus(element, message, verificationUrl) {
    showMessage(element, message);
    if (!verificationUrl) return;
    const url = new URL(verificationUrl, location.origin);
    if (!['http:', 'https:'].includes(url.protocol)) return;
    const link = document.createElement('a');
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Mở trang xác minh QR';
    element.append(document.createTextNode(' '), link);
  }

  async function downloadCertificatePdf(button, url, filename) {
    button.disabled = true;
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Không thể tải giấy xác nhận.');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${filename || button.dataset.downloadCertificate || 'giay-xac-nhan'}.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      const status = $('#lecturerQrStatus') || $('#studentCertificateStatus');
      showMessage(status, error.message, true);
    } finally {
      button.disabled = false;
    }
  }

  async function initEvaluator() {
    const list = $('#assignedInternships');
    if (!list) return;
    const status = $('#evaluationStatus');
    const searchEl = $('#evalSearchInput');
    const filterEl = $('#evalFilterSelect');
    const trackingKey = 'hutech.lecturerInternshipTracking';

    const readLocalTracking = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(trackingKey) || '[]');
        return Array.isArray(raw) ? raw : [];
      } catch {
        return [];
      }
    };
    const writeLocalTracking = items => {
      try { localStorage.setItem(trackingKey, JSON.stringify(items)); } catch { /* ignore */ }
    };
    const ratingFromScore = score => {
      const s = Number(score);
      if (s >= 9) return 'Xuất sắc';
      if (s >= 8) return 'Giỏi';
      if (s >= 6.5) return 'Khá';
      if (s >= 5) return 'Trung bình';
      return 'Cần cố gắng';
    };

    let role = 'employer';
    let mergedStudents = [];

    const loadAllStudents = async () => {
      let serverInternships = [];
      try {
        const [result, session] = await Promise.all([
          api('/api/evaluations/my-internships'),
          api('/api/auth/me')
        ]);
        role = session.user?.role || 'employer';
        if (!['employer', 'lecturer'].includes(role)) {
          throw new Error('Chỉ doanh nghiệp hoặc giảng viên được gửi đánh giá.');
        }
        serverInternships = Array.isArray(result.internships) ? result.internships : [];
      } catch (error) {
        try {
          const cached = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null');
          if (cached?.role === 'employer' || cached?.role === 'lecturer') role = cached.role;
          else throw error;
        } catch {
          showMessage(status, error.message, true);
          list.innerHTML = '';
          return;
        }
      }

      const heroDesc = $('.eval-hero p');
      if (heroDesc) {
        heroDesc.textContent = role === 'lecturer'
          ? 'Theo dõi & nhận xét tiến độ hàng tuần, xem đánh giá doanh nghiệp gửi về, chấm điểm giảng viên, sau đó tạo mã QR gửi về tài khoản & email sinh viên.'
          : 'Chấm điểm theo thang 10 và nhận xét sinh viên khi kết thúc kỳ thực tập, sau đó gửi kết quả đánh giá trực tiếp về cho Giảng viên hướng dẫn.';
      }

      const byKey = new Map();
      serverInternships.forEach(item => {
        const ev = item.evaluations?.[role];
        const empEv = item.evaluations?.employer || null;
        const lecEv = item.evaluations?.lecturer || null;
        const activeCert = (item.certificates || []).find(c => c.status === 'HIEU_LUC') || null;
        const latestCert = (item.certificates || [])[0] || null;
        const key = String(item.studentNumber || item.studentEmail || item.id).toLowerCase();
        byKey.set(key, {
          key,
          source: 'server',
          serverId: item.id,
          rawInternship: item,
          trackingId: null,
          studentName: item.studentName,
          studentNumber: item.studentNumber || '',
          studentEmail: item.studentEmail || '',
          companyName: item.companyName,
          position: 'Thực tập sinh CNTT',
          startsOn: item.startsOn,
          endsOn: item.endsOn,
          completed: item.status === 'HOAN_THANH',
          progress: item.latestProgress ?? (item.status === 'HOAN_THANH' ? 100 : 0),
          weeklyLogs: item.weeklyLogs || [],
          employerEval: empEv,
          lecturerEval: lecEv,
          activeCert,
          latestCert,
          score: ev ? ev.score : null,
          rating: ev ? ratingFromScore(ev.score) : '',
          comments: ev ? (ev.comments || '') : '',
          submittedAt: ev ? ev.submitted_at : null
        });
      });

      const localTracking = readLocalTracking();
      localTracking.forEach(item => {
        const key = String(item.studentCode || item.studentEmail || item.id).toLowerCase();
        const scoreVal = role === 'lecturer' ? item.lecturerScore : item.employerScore;
        const commentVal = role === 'lecturer' ? item.lecturerComment : item.employerComment;
        const pct = Number(item.progress) || 0;
        if (byKey.has(key)) {
          const existing = byKey.get(key);
          existing.trackingId = item.id;
          if (!existing.position && item.position) existing.position = item.position;
          if (!existing.studentEmail && item.studentEmail) existing.studentEmail = item.studentEmail;
          return;
        }
        byKey.set(key, {
          key,
          source: 'local',
          serverId: null,
          rawInternship: null,
          trackingId: item.id,
          studentName: item.studentName || 'Sinh viên',
          studentNumber: item.studentCode || '',
          studentEmail: item.studentEmail || '',
          companyName: item.company || 'Doanh nghiệp',
          position: item.position || 'Thực tập sinh CNTT',
          startsOn: item.startDate || '',
          endsOn: item.endDate || '',
          completed: pct >= 100,
          progress: pct,
          weeklyLogs: [],
          employerEval: item.employerScore != null && item.employerScore !== '' ? { score: Number(item.employerScore), comments: item.employerComment || '' } : null,
          lecturerEval: item.lecturerScore != null && item.lecturerScore !== '' ? { score: Number(item.lecturerScore), comments: item.lecturerComment || '' } : null,
          activeCert: null,
          latestCert: null,
          score: scoreVal != null && scoreVal !== '' ? Number(scoreVal) : null,
          rating: item.employerRating || (scoreVal != null && scoreVal !== '' ? ratingFromScore(scoreVal) : ''),
          comments: commentVal || '',
          submittedAt: null
        });
      });

      mergedStudents = [...byKey.values()];
      renderTable();
    };

    const updateStats = () => {
      const total = mergedStudents.length;
      const completed = mergedStudents.filter(s => s.completed).length;
      const graded = mergedStudents.filter(s => s.score != null).length;
      if ($('#evalStatTotal')) $('#evalStatTotal').textContent = String(total);
      if ($('#evalStatCompleted')) $('#evalStatCompleted').textContent = String(completed);
      if ($('#evalStatGraded')) $('#evalStatGraded').textContent = String(graded);
      if ($('#evalStatUngraded')) $('#evalStatUngraded').textContent = String(total - graded);
    };

    const renderTable = () => {
      updateStats();
      const kw = (searchEl?.value || '').trim().toLowerCase();
      const flt = filterEl?.value || 'ALL';
      const visible = mergedStudents.filter(item => {
        const matchKw = !kw || [item.studentName, item.studentNumber, item.studentEmail, item.companyName, item.position]
          .join(' ').toLowerCase().includes(kw);
        const matchFlt = flt === 'ALL'
          || (flt === 'COMPLETED' && item.completed)
          || (flt === 'IN_PROGRESS' && !item.completed)
          || (flt === 'GRADED' && item.score != null)
          || (flt === 'UNGRADED' && item.score == null);
        return matchKw && matchFlt;
      });

      list.innerHTML = `<div class="eval-table-wrap"><table class="eval-table">
        <thead>
          <tr>
            <th>Sinh viên</th>
            <th>Doanh nghiệp & Vị trí</th>
            <th>Thời gian & Tiến độ</th>
            <th>${role === 'lecturer' ? 'Đánh giá DN (gửi về)' : 'Trạng thái gửi GV'}</th>
            <th>Đánh giá ${role === 'lecturer' ? 'GV' : 'DN'}</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${visible.length ? visible.map(item => {
            const empCol = role === 'lecturer'
              ? (item.employerEval
                ? `<span class="eval-score-pill"><i class="fas fa-building"></i> ${escapeHtml(item.employerEval.score)}/10</span>${item.employerEval.comments ? `<small>${escapeHtml(item.employerEval.comments)}</small>` : ''}`
                : '<small style="color:#b45309;">Chờ DN chấm & gửi về</small>')
              : (item.score != null
                ? '<span class="evaluation-status-badge"><i class="fas fa-check-circle"></i> Đã gửi về Giảng viên</span>'
                : '<span class="evaluation-status-badge in-progress">Chưa gửi về GV</span>');
            const lecturerActions = role === 'lecturer' ? `
              ${item.serverId ? `<button type="button" class="btn btn-outline" data-open-weekly="${escapeHtml(item.key)}"><i class="fas fa-calendar-week"></i> Nhận xét tuần (${item.weeklyLogs.length})</button>` : ''}
              <button type="button" class="btn btn-primary" data-open-eval="${escapeHtml(item.key)}"><i class="fas fa-star"></i> ${item.score != null ? 'Sửa điểm SV' : 'Chấm điểm SV'}</button>
              ${item.activeCert
                ? `<button type="button" class="btn btn-outline" data-show-qr="${item.activeCert.id}"><i class="fas fa-qrcode"></i> Xem QR</button>`
                : (item.employerEval && item.lecturerEval
                  ? `<button type="button" class="btn btn-primary" data-lecturer-issue-eval="${escapeHtml(item.key)}"><i class="fas fa-qrcode"></i> Tạo QR & Gửi SV</button>`
                  : '')}
            ` : `
              <button type="button" class="btn btn-primary" data-open-eval="${escapeHtml(item.key)}"><i class="fas fa-paper-plane"></i> ${item.score != null ? 'Sửa & Gửi lại GV' : 'Chấm & Gửi về GV'}</button>
            `;
            return `<tr>
              <td>
                <strong>${escapeHtml(item.studentName)}</strong>
                <small>MSSV: ${escapeHtml(item.studentNumber || 'Chưa cập nhật')}</small>
                ${item.studentEmail ? `<small class="eval-email-line"><i class="far fa-envelope"></i> ${escapeHtml(item.studentEmail)}</small>` : ''}
              </td>
              <td>
                <strong>${escapeHtml(item.companyName)}</strong>
                <small>${escapeHtml(item.position)}</small>
              </td>
              <td>
                <div>${formatDate(item.startsOn)} – ${formatDate(item.endsOn)}</div>
                <span class="evaluation-status-badge${item.completed ? '' : ' in-progress'}" style="margin-top:4px;">${item.completed ? 'Đã kết thúc' : `Đang thực tập (${item.progress}%)`}</span>
              </td>
              <td>${empCol}</td>
              <td>
                ${item.score != null
                  ? `<span class="eval-score-pill"><i class="fas fa-star"></i> ${escapeHtml(item.score)}/10 · ${escapeHtml(item.rating || ratingFromScore(item.score))}</span>${item.comments ? `<small>${escapeHtml(item.comments)}</small>` : ''}`
                  : '<small>Chưa đánh giá</small>'}
              </td>
              <td>
                <div class="eval-actions-cell">${lecturerActions}</div>
              </td>
            </tr>`;
          }).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:28px;">Không tìm thấy sinh viên phù hợp.</td></tr>'}
        </tbody>
      </table></div>`;
    };

    const openEvalModal = item => {
      $('.eval-modal-backdrop')?.remove();
      const backdrop = document.createElement('div');
      backdrop.className = 'eval-modal-backdrop';
      const empSummary = role === 'lecturer' && item.employerEval
        ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:13px;">
             <strong>Đánh giá Doanh nghiệp đã gửi về: ${escapeHtml(item.employerEval.score)}/10</strong>
             <div style="color:#334155;margin-top:3px;">${escapeHtml(item.employerEval.comments || 'Không có nhận xét thêm.')}</div>
           </div>`
        : '';
      backdrop.innerHTML = `
        <div class="eval-modal" role="dialog" aria-modal="true">
          <div class="eval-modal-head">
            <div>
              <span class="eval-modal-badge">${role === 'lecturer' ? 'CHẤM ĐIỂM GIẢNG VIÊN' : 'ĐÁNH GIÁ DOANH NGHIỆP'}</span>
              <h3>${role === 'lecturer' ? 'Giảng viên chấm điểm' : 'Doanh nghiệp đánh giá & gửi về Giảng viên'}: ${escapeHtml(item.studentName)}</h3>
              <p class="eval-modal-sub">MSSV: ${escapeHtml(item.studentNumber || 'Chưa cập nhật')} · ${escapeHtml(item.companyName)} (${escapeHtml(item.position)})</p>
            </div>
            <button type="button" class="eval-modal-close" id="evCloseX" aria-label="Đóng">&times;</button>
          </div>
          ${empSummary}
          <div id="evModalAlert" class="eval-modal-alert" hidden></div>
          <form id="singleEvalModalForm" autocomplete="off">
            <div class="eval-modal-grid">
              <div class="eval-modal-field">
                <label for="evScore">Điểm ${role === 'lecturer' ? 'Giảng viên' : 'Doanh nghiệp'} (0 – 10)</label>
                <input id="evScore" name="score" class="form-control" type="number" min="0" max="10" step="0.1" required value="${item.score != null ? escapeHtml(item.score) : ''}" placeholder="VD: 8.5">
              </div>
              <div class="eval-modal-field">
                <label for="evEmail">Email sinh viên</label>
                <input id="evEmail" name="email" class="form-control" type="email" value="${escapeHtml(item.studentEmail || '')}" placeholder="Nhập Gmail sinh viên">
              </div>
            </div>
            <div class="eval-modal-field">
              <label for="evComments">Nhận xét chi tiết của ${role === 'lecturer' ? 'Giảng viên' : 'Doanh nghiệp'}</label>
              <textarea id="evComments" name="comments" class="form-control" rows="4" maxlength="1500" placeholder="Nhận xét về thái độ, kỹ năng chuyên môn, tiến độ công việc...">${escapeHtml(item.comments || '')}</textarea>
            </div>
            <label class="eval-modal-check">
              <input type="checkbox" name="markCompleted" ${item.completed || role === 'employer' ? 'checked' : ''}>
              <span>${role === 'employer' ? 'Xác nhận sinh viên đã kết thúc kỳ thực tập và gửi đánh giá về Giảng viên' : 'Xác nhận đã kết thúc kỳ thực tập'}</span>
            </label>
            <div class="eval-modal-actions">
              <button type="button" class="btn btn-outline" id="evCancelBtn">Hủy</button>
              <button type="submit" class="btn btn-primary"><i class="fas fa-check"></i> ${role === 'employer' ? 'Lưu & Gửi về Giảng viên' : 'Lưu đánh giá GV'}</button>
            </div>
          </form>
        </div>
      `;
      document.body.append(backdrop);
      const close = () => backdrop.remove();
      backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
      $('#evCancelBtn', backdrop).addEventListener('click', close);
      $('#evCloseX', backdrop)?.addEventListener('click', close);
      $('#singleEvalModalForm', backdrop).addEventListener('submit', async e => {
        e.preventDefault();
        const f = e.currentTarget;
        const alertEl = $('#evModalAlert', backdrop);
        const showModalError = msg => {
          if (alertEl) {
            alertEl.textContent = msg;
            alertEl.hidden = false;
          }
          showMessage(status, msg, true);
        };
        if (alertEl) alertEl.hidden = true;
        const score = Number(f.score.value);
        if (!Number.isFinite(score) || score < 0 || score > 10) {
          showModalError('Điểm đánh giá phải từ 0 đến 10.');
          f.score.focus();
          return;
        }
        const comments = f.comments.value.trim();
        const email = f.email.value.trim();
        const markCompleted = Boolean(f.markCompleted?.checked);
        const submitBtn = f.querySelector('[type="submit"]');
        submitBtn.disabled = true;
        try {
          let successMsg = role === 'employer'
            ? `Đã lưu điểm Doanh nghiệp (${score}/10) cho ${item.studentName} và gửi về Giảng viên hướng dẫn.`
            : `Đã lưu đánh giá Giảng viên (${score}/10) cho ${item.studentName}.`;
          try {
            if (item.serverId) {
              const saved = await api(`/api/internships/${item.serverId}/evaluation`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ score, comments, markCompleted })
              });
              successMsg = role === 'employer'
                ? `Đã lưu điểm Doanh nghiệp (${score}/10) cho ${item.studentName} và gửi trực tiếp về Giảng viên hướng dẫn${saved.internship?.lecturerName ? ` (${saved.internship.lecturerName})` : ''}.`
                : saved.certificateRevoked
                  ? `Đã cập nhật điểm Giảng viên (${score}/10) cho ${item.studentName}. Mã QR cũ đã thu hồi để bạn cấp lại mã QR mới.`
                  : `Đã lưu đánh giá Giảng viên (${score}/10) cho ${item.studentName}. Bạn có thể bấm "Tạo QR & Gửi SV" ngay bây giờ.`;
            } else {
              const synced = await api('/api/evaluations/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  studentName: item.studentName,
                  studentNumber: item.studentNumber,
                  studentEmail: email || item.studentEmail,
                  companyName: item.companyName,
                  startsOn: item.startsOn,
                  endsOn: item.endsOn,
                  completed: markCompleted || item.completed,
                  score,
                  comments
                })
              });
              if (synced?.internship?.id) item.serverId = synced.internship.id;
              successMsg = role === 'employer'
                ? `Đã lưu điểm Doanh nghiệp (${score}/10) cho ${item.studentName} và gửi trực tiếp về Giảng viên hướng dẫn${synced.internship?.lecturerName ? ` (${synced.internship.lecturerName})` : ''}.`
                : `Đã lưu đánh giá Giảng viên (${score}/10) cho ${item.studentName}.`;
            }
          } catch {
            // Fallback to localStorage so saving always succeeds even without active server sync
          }

          const localList = readLocalTracking();
          const rating = ratingFromScore(score);
          const normCode = String(item.studentNumber || '').trim().toLowerCase();
          const validCode = normCode && normCode !== 'đang cập nhật' && normCode !== 'chưa cập nhật';
          const normName = String(item.studentName || '').trim().toLowerCase();
          const idx = localList.findIndex(t => (item.trackingId && t.id === item.trackingId)
            || (validCode && String(t.studentCode || '').trim().toLowerCase() === normCode)
            || (normName && String(t.studentName || '').trim().toLowerCase() === normName));
          const evalPatch = {
            studentEmail: email || (idx >= 0 ? localList[idx].studentEmail : item.studentEmail || ''),
            ...(markCompleted ? { progress: 100 } : {}),
            ...(role === 'lecturer'
              ? { lecturerScore: score, lecturerComment: comments }
              : { employerScore: score, employerRating: rating, employerComment: comments })
          };
          if (idx >= 0) {
            localList[idx] = { ...localList[idx], ...evalPatch };
          } else {
            localList.unshift({
              id: item.trackingId || `trk-${Date.now()}`,
              studentName: item.studentName || 'Sinh viên',
              studentCode: item.studentNumber || 'Đang cập nhật',
              company: item.companyName || 'Doanh nghiệp',
              position: item.position || 'Thực tập sinh CNTT',
              startDate: item.startsOn || new Date().toISOString().slice(0, 10),
              endDate: item.endsOn || new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
              progress: markCompleted ? 100 : 10,
              ...evalPatch
            });
          }
          writeLocalTracking(localList);
          const targetEmail = (email || item.studentEmail || '').trim();
          if (targetEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
            try {
              const mailRes = await api('/api/employer/notify-student-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  to: targetEmail,
                  studentName: item.studentName || 'Sinh viên',
                  company: item.companyName || 'Doanh nghiệp',
                  position: item.position || 'Thực tập sinh CNTT',
                  type: 'EVALUATION',
                  score,
                  rating,
                  note: comments,
                  startDate: item.startsOn || '',
                  endDate: item.endsOn || ''
                })
              });
              if (mailRes?.delivery === 'email') {
                successMsg += ` Đã gửi email thông báo trực tiếp tới ${targetEmail}.`;
              }
            } catch {
              // Keep evaluation saved even if email delivery fails
            }
          }
          showMessage(status, successMsg);
          close();
          await loadAllStudents();
        } catch (error) {
          showModalError(error.message || 'Không thể lưu đánh giá, vui lòng thử lại.');
        } finally {
          submitBtn.disabled = false;
        }
      });
    };

    searchEl?.addEventListener('input', renderTable);
    filterEl?.addEventListener('change', renderTable);
    list.addEventListener('click', async event => {
      const qrBtn = event.target.closest('[data-show-qr]');
      if (qrBtn) {
        qrBtn.disabled = true;
        try { await openQrModal(qrBtn.dataset.showQr); } catch (error) { showMessage(status, error.message, true); } finally { qrBtn.disabled = false; }
        return;
      }
      const weeklyBtn = event.target.closest('[data-open-weekly]');
      if (weeklyBtn) {
        const item = mergedStudents.find(s => s.key === weeklyBtn.dataset.openWeekly);
        if (item?.rawInternship) {
          openWeeklyLogsModal(item.rawInternship, async () => {
            showMessage(status, `Đã lưu nhận xét tiến độ tuần cho ${item.studentName}.`);
            await loadAllStudents();
          });
        }
        return;
      }
      const evalBtn = event.target.closest('[data-open-eval]');
      if (evalBtn) {
        const item = mergedStudents.find(s => s.key === evalBtn.dataset.openEval);
        if (item) openEvalModal(item);
        return;
      }
      const issueBtn = event.target.closest('[data-lecturer-issue-eval]');
      if (issueBtn) {
        const item = mergedStudents.find(s => s.key === issueBtn.dataset.lecturerIssueEval);
        if (!item) return;
        issueBtn.disabled = true;
        try {
          const res = await api('/api/lecturer/issue-qr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              internshipId: item.serverId || undefined,
              studentName: item.studentName,
              studentNumber: item.studentNumber,
              studentEmail: item.studentEmail,
              companyName: item.companyName,
              startsOn: item.startsOn,
              endsOn: item.endsOn,
              employerScore: item.employerEval?.score,
              employerComment: item.employerEval?.comments || '',
              lecturerScore: item.lecturerEval?.score,
              lecturerComment: item.lecturerEval?.comments || ''
            })
          });
          const mailNote = res.emailDelivery?.delivery === 'email'
            ? ` và đã gửi email tới ${res.emailDelivery.to}.`
            : ' (đã gửi về tài khoản sinh viên).';
          showIssuedStatus(status, `Đã tạo mã QR & gửi về tài khoản sinh viên ${item.studentName}${mailNote}`, res.certificate?.verificationUrl);
          await loadAllStudents();
          if (res.certificate?.id) {
            try { await openQrModal(res.certificate.id); } catch { /* ignore */ }
          }
        } catch (error) {
          showMessage(status, error.message, true);
        } finally {
          issueBtn.disabled = false;
        }
      }
    });

    await loadAllStudents();
  }

  async function initStudentCertificates() {
    const table = $('#studentCertificateList');
    if (!table) return;
    const status = $('#studentCertificateStatus');
    try {
      const [result, progress] = await Promise.all([
        api('/api/student/certificates'),
        api('/api/student/internships')
      ]);
      renderStudentProgress(progress.internships);
      table.innerHTML = result.certificates.length ? result.certificates.map(item => `
        <tr>
          <td>${escapeHtml(item.serial_number)}</td>
          <td>${escapeHtml(item.company_name)}</td>
          <td>${escapeHtml(item.starts_on)} – ${escapeHtml(item.ends_on)}</td>
          <td><span class="badge-status ${item.status === 'HIEU_LUC' ? 'dat' : 'khong-dat'}">${item.status === 'HIEU_LUC' ? 'Còn hiệu lực' : 'Đã thu hồi'}</span></td>
          <td>${formatDate(item.issued_at)}</td>
          <td>
            <button class="btn btn-primary" data-show-qr="${item.id}"><i class="fas fa-qrcode"></i> Xem mã QR</button>
            <button class="btn btn-outline" data-download-certificate="${item.id}">Tải PDF</button>
          </td>
        </tr>`).join('') : '<tr><td colspan="6" class="certificate-table-empty">Chưa có giấy xác nhận.</td></tr>';
      table.addEventListener('click', async event => {
        const qrButton = event.target.closest('[data-show-qr]');
        if (qrButton) {
          qrButton.disabled = true;
          try { await openQrModal(qrButton.dataset.showQr); } catch (error) { showMessage(status, error.message, true); } finally { qrButton.disabled = false; }
          return;
        }
        const button = event.target.closest('[data-download-certificate]');
        if (!button) return;
        await downloadCertificatePdf(
          button,
          `/api/student/certificates/${button.dataset.downloadCertificate}/pdf`,
          button.closest('tr').cells[0].textContent
        );
      });
    } catch (error) {
      showMessage(status, error.message, true);
    }
  }

  async function initPublicVerification() {
    const resultBox = $('#verificationResult');
    if (!resultBox) return;
    const token = new URLSearchParams(location.search).get('code');
    const status = $('#verificationStatus');
    if (!token) {
      showMessage(status, 'Đường dẫn xác minh chưa có mã.', true);
      return;
    }
    try {
      const result = await api(`/api/public/verify/${encodeURIComponent(token)}`);
      const valid = result.status === 'HIEU_LUC';
      if (valid && status) status.hidden = true;
      resultBox.innerHTML = `
        <div class="state ${valid ? 'valid' : 'revoked'}">${valid ? 'GIẤY XÁC NHẬN CÒN HIỆU LỰC' : 'GIẤY XÁC NHẬN ĐÃ THU HỒI'}</div>
        <dl>
          <div><dt>Số giấy</dt><dd>${escapeHtml(result.serialNumber)}</dd></div>
          <div><dt>Họ tên sinh viên</dt><dd>${escapeHtml(result.studentName)}</dd></div>
          <div><dt>MSSV</dt><dd>${escapeHtml(result.maskedStudentNumber)}</dd></div>
          <div><dt>Doanh nghiệp thực tập</dt><dd>${escapeHtml(result.companyName)}</dd></div>
          <div><dt>Thời gian thực tập</dt><dd>${escapeHtml(result.startsOn)} – ${escapeHtml(result.endsOn)}</dd></div>
          <div><dt>Điểm trung bình</dt><dd>${result.averageScore != null ? `${escapeHtml(result.averageScore)}/10` : '—'} · <strong>${escapeHtml(result.classification)}</strong></dd></div>
          <div><dt>Ngày cấp</dt><dd>${formatDate(result.issuedAt)}</dd></div>
          ${result.revokedAt ? `<div><dt>Ngày thu hồi</dt><dd>${formatDate(result.revokedAt)}</dd></div>` : ''}
        </dl>
        <div class="eval-cards">
          <article class="eval-card">
            <div class="eval-card-head">
              <h3>Đánh giá của Doanh nghiệp</h3>
              <span class="eval-score">${result.employerScore != null ? `${escapeHtml(result.employerScore)}/10` : 'Chưa có'}</span>
            </div>
            ${result.employerName ? `<p class="eval-author">Đơn vị: ${escapeHtml(result.employerName)}</p>` : ''}
            <p class="eval-comment">${escapeHtml(result.employerComment || 'Doanh nghiệp xác nhận sinh viên hoàn thành tốt kỳ thực tập.')}</p>
          </article>
          <article class="eval-card eval-card--lecturer">
            <div class="eval-card-head">
              <h3>Đánh giá của Giảng viên</h3>
              <span class="eval-score">${result.lecturerScore != null ? `${escapeHtml(result.lecturerScore)}/10` : 'Chưa có'}</span>
            </div>
            ${result.lecturerName ? `<p class="eval-author">Giảng viên: ${escapeHtml(result.lecturerName)}</p>` : ''}
            <p class="eval-comment">${escapeHtml(result.lecturerComment || 'Giảng viên hướng dẫn xác nhận hoàn thành chương trình thực tập.')}</p>
          </article>
        </div>
        ${result.revokedAt ? `<p class="verification-note">Đơn vị cấp đã thu hồi giấy này.</p>` : ''}`;
      resultBox.hidden = false;
      if (!valid) showMessage(status, 'Mã QR này thuộc về giấy đã bị thu hồi.', true);
    } catch (error) {
      showMessage(status, error.message, true);
    }

    $('#verifyPdfForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      const file = $('#verifyPdfFile').files[0];
      if (!file) return;
      const button = event.currentTarget.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        const response = await fetch(`/api/public/verify/${encodeURIComponent(token)}/check-file`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/pdf' },
          body: file
        });
        const checked = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(checked.error || checked.message || 'Không kiểm tra được tệp.');
        showMessage(status, checked.message, !checked.valid);
      } catch (error) {
        showMessage(status, error.message, true);
      } finally {
        button.disabled = false;
      }
    });
  }

  async function initLecturerQrPanel() {
    const table = $('#lecturerQrTable');
    if (!table) return;
    const statusEl = $('#lecturerQrStatus');
    let currentItems = [];

    const loadAndRender = async () => {
      try {
        const result = await api('/api/lecturer/certificates');
        currentItems = Array.isArray(result.internships) ? result.internships : [];
        table.innerHTML = currentItems.length ? currentItems.map(item => {
          const active = (item.certificates || []).find(c => c.status === 'HIEU_LUC');
          const latest = (item.certificates || [])[0];
          const emp = item.evaluations?.employer;
          const lec = item.evaluations?.lecturer;
          const logs = Array.isArray(item.weeklyLogs) ? item.weeklyLogs : [];
          const lastLog = logs.length ? logs[logs.length - 1] : null;
          const pct = item.latestProgress ?? (item.status === 'HOAN_THANH' ? 100 : 0);
          const readyForQr = Boolean(emp && lec);

          let qrActionHtml = '';
          if (active) {
            qrActionHtml = `
              <button type="button" class="btn btn-primary" data-show-qr="${active.id}"><i class="fas fa-qrcode"></i> Xem mã QR</button>
              <button type="button" class="btn btn-outline" data-lecturer-pdf="${active.id}" data-certificate-serial="${escapeHtml(active.serial_number)}"><i class="fas fa-file-pdf"></i> PDF</button>
              <button type="button" class="btn btn-outline" data-lecturer-send-qr-mail="${active.id}"><i class="fas fa-envelope"></i> Gửi lại Email</button>
              <button type="button" class="btn btn-outline" data-lecturer-reissue="${active.id}">Cấp lại</button>
              <button type="button" class="btn btn-outline" data-lecturer-revoke="${active.id}">Thu hồi</button>
            `;
          } else if (latest) {
            qrActionHtml = `
              <button type="button" class="btn btn-primary" data-lecturer-reissue="${latest.id}" data-internship-id="${item.id}" ${readyForQr ? '' : 'disabled'}><i class="fas fa-qrcode"></i> Cấp lại QR & Gửi SV</button>
              <button type="button" class="btn btn-outline" data-show-qr="${latest.id}"><i class="fas fa-qrcode"></i> QR cũ</button>
            `;
          } else if (readyForQr) {
            qrActionHtml = `
              <button type="button" class="btn btn-primary" data-lecturer-issue="${item.id}" data-needs-complete="${item.status !== 'HOAN_THANH' ? '1' : ''}"><i class="fas fa-qrcode"></i> Tạo mã QR & Gửi SV</button>
            `;
          } else {
            const missing = [];
            if (!emp) missing.push('chờ Doanh nghiệp chấm & gửi về');
            if (!lec) missing.push('chờ Giảng viên chấm điểm');
            qrActionHtml = `<small style="color:#b45309;display:block;margin-bottom:4px;">Chưa thể tạo QR: ${escapeHtml(missing.join(', '))}.</small>`;
          }

          return `<tr>
            <td><strong>${escapeHtml(item.studentName)}</strong><small>${escapeHtml(item.studentNumber)} · ${escapeHtml(item.studentEmail)}</small></td>
            <td>
              <strong>${escapeHtml(item.companyName)}</strong>
              <small>${escapeHtml(item.startsOn)} – ${escapeHtml(item.endsOn)}</small>
              <div style="margin-top:4px;">${item.status === 'HOAN_THANH' ? '<span class="badge-status dat">Đã kết thúc kỳ TT</span>' : '<span class="badge-status phong-van">Đang thực tập</span>'}</div>
            </td>
            <td>
              <div><strong>${pct}%</strong> · ${logs.length} tuần đã nhận xét</div>
              ${lastLog ? `<small>Tuần ${escapeHtml(lastLog.weekNumber)}: ${escapeHtml(lastLog.lecturerComment)}</small>` : '<small>Chưa có nhận xét tuần</small>'}
              <div style="margin-top:6px;">
                <button type="button" class="btn btn-outline" data-lecturer-weekly="${item.id}"><i class="fas fa-calendar-week"></i> Nhận xét tuần</button>
                ${item.status !== 'HOAN_THANH' ? `<button type="button" class="btn btn-outline" data-lecturer-complete="${item.id}"><i class="fas fa-flag-checkered"></i> Kết thúc kỳ TT</button>` : ''}
              </div>
            </td>
            <td>
              <div>DN: <strong>${emp ? `${escapeHtml(emp.score)}/10` : 'Chờ DN gửi về'}</strong>${emp?.comments ? `<small>${escapeHtml(emp.comments)}</small>` : ''}</div>
              <div style="margin-top:6px;">GV: <strong>${lec ? `${escapeHtml(lec.score)}/10` : 'Chưa chấm'}</strong>${lec?.comments ? `<small>${escapeHtml(lec.comments)}</small>` : ''}</div>
            </td>
            <td>
              <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
                <button type="button" class="btn btn-outline" data-lecturer-eval-id="${item.id}" data-lecturer-eval-name="${escapeHtml(item.studentName)}" data-lecturer-eval-score="${lec ? escapeHtml(lec.score) : ''}" data-lecturer-eval-note="${lec ? escapeHtml(lec.comments || '') : ''}"><i class="fas fa-star"></i> ${lec ? 'Sửa điểm SV' : 'Chấm điểm SV'}</button>
                ${qrActionHtml}
              </div>
            </td>
          </tr>`;
        }).join('') : '<tr><td colspan="5">Chưa có kỳ thực tập nào. Bấm <strong>"Tạo kỳ thực tập"</strong> để bắt đầu theo dõi sinh viên hàng tuần.</td></tr>';
      } catch (error) {
        if (statusEl) showMessage(statusEl, error.message, true);
      }
    };
    await loadAndRender();

    $('#lecturerQrRefresh')?.addEventListener('click', loadAndRender);
    $('#lecturerCreateInternshipBtn')?.addEventListener('click', async () => {
      try {
        await openLecturerCreateInternshipModal(async () => {
          if (statusEl) showMessage(statusEl, 'Đã tạo kỳ thực tập mới để theo dõi hàng tuần.');
          await loadAndRender();
        });
      } catch (error) {
        if (statusEl) showMessage(statusEl, error.message, true);
      }
    });

    table.addEventListener('click', async event => {
      const qrBtn = event.target.closest('[data-show-qr]');
      if (qrBtn) {
        qrBtn.disabled = true;
        try { await openQrModal(qrBtn.dataset.showQr); } catch (error) { if (statusEl) showMessage(statusEl, error.message, true); } finally { qrBtn.disabled = false; }
        return;
      }

      const pdfBtn = event.target.closest('[data-lecturer-pdf]');
      if (pdfBtn) {
        await downloadCertificatePdf(pdfBtn, `/api/lecturer/certificates/${pdfBtn.dataset.lecturerPdf}/pdf`, pdfBtn.dataset.certificateSerial);
        return;
      }

      const weeklyBtn = event.target.closest('[data-lecturer-weekly]');
      if (weeklyBtn) {
        const item = currentItems.find(x => String(x.id) === weeklyBtn.dataset.lecturerWeekly);
        if (item) {
          openWeeklyLogsModal(item, async () => {
            if (statusEl) showMessage(statusEl, `Đã lưu nhận xét tiến độ tuần cho ${item.studentName} và thông báo tới sinh viên.`);
            await loadAndRender();
          });
        }
        return;
      }

      const completeBtn = event.target.closest('[data-lecturer-complete]');
      if (completeBtn) {
        completeBtn.disabled = true;
        try {
          await api(`/api/lecturer/internships/${completeBtn.dataset.lecturerComplete}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'HOAN_THANH' })
          });
          if (statusEl) showMessage(statusEl, 'Đã xác nhận kết thúc kỳ thực tập và thông báo Doanh nghiệp chấm điểm gửi về.');
          await loadAndRender();
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          completeBtn.disabled = false;
        }
        return;
      }

      const evalBtn = event.target.closest('[data-lecturer-eval-id]');
      if (evalBtn) {
        const scoreInput = window.prompt(`Nhập điểm giảng viên (0-10) cho ${evalBtn.dataset.lecturerEvalName}:`, evalBtn.dataset.lecturerEvalScore || '8.5');
        if (scoreInput == null) return;
        const score = Number(scoreInput);
        if (!Number.isFinite(score) || score < 0 || score > 10) {
          if (statusEl) showMessage(statusEl, 'Điểm phải nằm trong khoảng 0 đến 10.', true);
          return;
        }
        const comments = window.prompt('Nhận xét của giảng viên:', evalBtn.dataset.lecturerEvalNote || 'Sinh viên hoàn thành tốt kỳ thực tập.');
        if (comments == null) return;
        evalBtn.disabled = true;
        try {
          await api(`/api/internships/${evalBtn.dataset.lecturerEvalId}/evaluation`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ score, comments: comments.trim() })
          });
          if (statusEl) showMessage(statusEl, 'Đã lưu đánh giá Giảng viên! Nếu Doanh nghiệp đã gửi điểm, bạn có thể bấm "Tạo mã QR & Gửi SV" ngay.');
          await loadAndRender();
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          evalBtn.disabled = false;
        }
        return;
      }

      const issueBtn = event.target.closest('[data-lecturer-issue]');
      if (issueBtn) {
        issueBtn.disabled = true;
        try {
          if (issueBtn.dataset.needsComplete === '1') {
            await api(`/api/lecturer/internships/${issueBtn.dataset.lecturerIssue}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'HOAN_THANH' })
            });
          }
          const result = await api(`/api/lecturer/internships/${issueBtn.dataset.lecturerIssue}/issue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
          });
          const mailInfo = result.emailDelivery?.delivery === 'email'
            ? ` và gửi thành công tới email ${result.emailDelivery.to}.`
            : ' (đã gửi về tài khoản sinh viên).';
          if (statusEl) showIssuedStatus(statusEl, `Đã tạo mã QR (${result.certificate.serialNumber}), gửi về tài khoản sinh viên${mailInfo}`, result.certificate.verificationUrl);
          await loadAndRender();
          if (result.certificate?.id) {
            try { await openQrModal(result.certificate.id); } catch { /* ignore */ }
          }
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          issueBtn.disabled = false;
        }
        return;
      }

      const reissueBtn = event.target.closest('[data-lecturer-reissue]');
      if (reissueBtn) {
        const reason = window.prompt('Lý do cấp lại mã QR:', 'Cấp lại mã QR sau khi cập nhật đánh giá.');
        if (!reason?.trim()) return;
        reissueBtn.disabled = true;
        try {
          const result = await api(`/api/lecturer/certificates/${reissueBtn.dataset.lecturerReissue}/reissue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: reason.trim() })
          });
          const mailInfo = result.emailDelivery?.delivery === 'email'
            ? ` và gửi tới email ${result.emailDelivery.to}.`
            : ' (đã gửi về tài khoản sinh viên).';
          if (statusEl) showIssuedStatus(statusEl, `Đã cấp lại mã QR (${result.certificate.serialNumber})${mailInfo}`, result.certificate.verificationUrl);
          await loadAndRender();
          if (result.certificate?.id) {
            try { await openQrModal(result.certificate.id); } catch { /* ignore */ }
          }
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          reissueBtn.disabled = false;
        }
        return;
      }

      const revokeBtn = event.target.closest('[data-lecturer-revoke]');
      if (revokeBtn) {
        const reason = window.prompt('Lý do thu hồi giấy/mã QR:');
        if (!reason?.trim()) return;
        revokeBtn.disabled = true;
        try {
          await api(`/api/lecturer/certificates/${revokeBtn.dataset.lecturerRevoke}/revoke`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: reason.trim() })
          });
          if (statusEl) showMessage(statusEl, 'Đã thu hồi mã QR; bạn có thể bấm "Cấp lại QR & Gửi SV" nếu cần.');
          await loadAndRender();
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          revokeBtn.disabled = false;
        }
        return;
      }

      const sendMailBtn = event.target.closest('[data-lecturer-send-qr-mail]');
      if (sendMailBtn) {
        sendMailBtn.disabled = true;
        try {
          const res = await api(`/api/lecturer/certificates/${sendMailBtn.dataset.lecturerSendQrMail}/send-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
          });
          if (statusEl) {
            showMessage(statusEl, res.emailDelivery?.delivery === 'email'
              ? `Đã gửi lại mã QR & kết quả thực tập tới email ${res.emailDelivery.to}.`
              : `Email chưa được gửi: ${res.emailDelivery?.message || 'chưa cấu hình SMTP'}.`, res.emailDelivery?.delivery !== 'email');
          }
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          sendMailBtn.disabled = false;
        }
      }
    });
  }

  initEvaluator();
  initStudentCertificates();
  initLecturerQrPanel();
  initPublicVerification();
})();
