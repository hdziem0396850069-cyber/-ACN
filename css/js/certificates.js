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

  function roleOptions(users, includeStudentNumber = false, includeEmail = false) {
    return users.map(user => {
      const studentNumber = includeStudentNumber && user.studentNumber
        ? ` · MSSV ${escapeHtml(user.studentNumber)}`
        : '';
      const email = includeEmail && user.email ? ` · ${escapeHtml(user.email)}` : '';
      return `<option value="${user.id}">${escapeHtml(user.name)}${studentNumber}${email}</option>`;
    }).join('');
  }

  function renderStudentProgress(internships) {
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
            <strong>Admin cấp giấy kèm mã QR</strong>
          </div>
        </div>`;
      return;
    }

    const progressMessages = {
      ISSUED: ['Giấy đã được cấp. Bạn có thể tải PDF trong mục “Giấy của tôi”.', 'complete'],
      INTERNSHIP_IN_PROGRESS: ['Kỳ thực tập chưa được đánh dấu hoàn thành. Hãy tiếp tục thực tập theo kế hoạch; quản trị viên cập nhật trạng thái khi kết thúc.', ''],
      WAITING_EMPLOYER_EVALUATION: ['Kỳ đã hoàn thành nhưng đang chờ doanh nghiệp gửi đánh giá.', ''],
      WAITING_LECTURER_EVALUATION: ['Kỳ đã hoàn thành nhưng đang chờ giảng viên gửi đánh giá.', ''],
      WAITING_ADMIN_ISSUE: ['Đã đủ điều kiện xét cấp. Quản trị viên cần kiểm tra và cấp giấy.', ''],
      REISSUE_REQUIRED: ['Giấy trước đã bị thu hồi. Kỳ thực tập đủ điều kiện; quản trị viên cần cấp lại giấy mới.', 'revoked']
    };

    container.innerHTML = internships.map(item => {
      const [message, messageClass] = progressMessages[item.progressStatus] || ['Đang cập nhật tiến độ.', ''];
      const evaluationItem = (label, evaluation) => `
        <div class="evaluation-progress-item">
          <strong>${label}</strong>
          <span>${evaluation ? `Đã gửi · ${escapeHtml(evaluation.score)}/10 · ${formatDate(evaluation.submittedAt)}` : 'Chưa gửi đánh giá'}</span>
        </div>`;
      const certificate = item.certificate
        ? `<p class="progress-card-meta">Giấy gần nhất: <strong>${escapeHtml(item.certificate.serialNumber)}</strong> · ${item.certificate.status === 'HIEU_LUC' ? 'Còn hiệu lực' : 'Đã thu hồi'}</p>`
        : '';
      return `
        <article class="internship-progress-card">
          <div class="progress-card-heading">
            <h3>${escapeHtml(item.companyName)}</h3>
            <span class="progress-badge ${item.status === 'HOAN_THANH' ? 'done' : 'waiting'}">${item.status === 'HOAN_THANH' ? 'Đã hoàn thành' : 'Đang thực tập'}</span>
          </div>
          <p class="progress-card-meta">Thời gian: ${escapeHtml(item.startsOn)} – ${escapeHtml(item.endsOn)}</p>
          <div class="evaluation-progress">
            ${evaluationItem('Đánh giá doanh nghiệp', item.evaluations.employer)}
            ${evaluationItem('Đánh giá giảng viên', item.evaluations.lecturer)}
          </div>
          ${certificate}
          <div class="progress-next-step ${messageClass}" role="status">${escapeHtml(message)}</div>
        </article>`;
    }).join('');
  }

  async function initAdminCertificates() {
    const panel = $('#certificateAdminPanel');
    if (!panel) return;
    const status = $('#certificateAdminStatus');
    const form = $('#internshipCreateForm');
    const table = $('#certificateInternshipTable');
    let internships = [];
    let employers = [];
    let lecturers = [];

    async function syncLocalEvaluationsToAdmin(existingInternships) {
      try {
        const raw = JSON.parse(localStorage.getItem('hutech.lecturerInternshipTracking') || '[]');
        if (!Array.isArray(raw) || !raw.length) return false;
        let syncedAny = false;
        for (const item of raw) {
          const hasEmp = item.employerScore != null && item.employerScore !== '';
          const hasLec = item.lecturerScore != null && item.lecturerScore !== '';
          if (!hasEmp && !hasLec) continue;
          const alreadyExists = existingInternships.some(ex =>
            String(ex.companyName || '').toLowerCase() === String(item.company || '').toLowerCase() && (
              (item.studentEmail && String(ex.studentEmail || '').toLowerCase() === String(item.studentEmail).toLowerCase()) ||
              (item.studentCode && String(ex.studentNumber || '').toLowerCase() === String(item.studentCode).toLowerCase()) ||
              (item.studentName && String(ex.studentName || '').toLowerCase() === String(item.studentName).toLowerCase())
            )
          );
          if (alreadyExists) continue;
          if (hasEmp) {
            await api('/api/evaluations/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                role: 'employer',
                studentName: item.studentName,
                studentNumber: item.studentCode,
                studentEmail: item.studentEmail,
                companyName: item.company,
                startsOn: item.startDate,
                endsOn: item.endDate,
                completed: Number(item.progress) >= 100,
                score: Number(item.employerScore),
                comments: item.employerComment || ''
              })
            });
            syncedAny = true;
          }
          if (hasLec) {
            await api('/api/evaluations/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                role: 'lecturer',
                studentName: item.studentName,
                studentNumber: item.studentCode,
                studentEmail: item.studentEmail,
                companyName: item.company,
                startsOn: item.startDate,
                endsOn: item.endDate,
                completed: Number(item.progress) >= 100,
                score: Number(item.lecturerScore),
                comments: item.lecturerComment || ''
              })
            });
            syncedAny = true;
          }
        }
        return syncedAny;
      } catch {
        return false;
      }
    }

    async function refresh() {
      const [list, students, employerUsers, lecturerUsers] = await Promise.all([
        api('/api/admin/internships'),
        api('/api/admin/users?role=student'),
        api('/api/admin/users?role=employer'),
        api('/api/admin/users?role=lecturer')
      ]);
      internships = list.internships;
      if (await syncLocalEvaluationsToAdmin(internships)) {
        const refreshedList = await api('/api/admin/internships');
        internships = refreshedList.internships;
      }
      $('#internshipStudent').innerHTML = roleOptions(students.users, true);
      employers = employerUsers.users;
      lecturers = lecturerUsers.users;
      $('#internshipEmployer').innerHTML = roleOptions(employers, false, true);
      $('#internshipLecturer').innerHTML = roleOptions(lecturers, false, true);
      if (!students.users.length || !employers.length || !lecturers.length) {
        showMessage(status, 'Cần có tài khoản sinh viên, doanh nghiệp và giảng viên trước khi tạo kỳ thực tập.', true);
      }
      render();
    }

    function render() {
      table.innerHTML = internships.length ? internships.map(item => {
        const active = item.certificates.find(certificate => certificate.status === 'HIEU_LUC');
        const latest = item.certificates[0];
        const ready = item.status === 'HOAN_THANH' && item.evaluations.employer && item.evaluations.lecturer;
        const missingEvals = [];
        if (!item.evaluations.employer) missingEvals.push('thiếu đánh giá doanh nghiệp');
        if (!item.evaluations.lecturer) missingEvals.push('thiếu đánh giá giảng viên');
        const missingRequirements = [...missingEvals];
        if (item.status !== 'HOAN_THANH') missingRequirements.push('chưa hoàn thành kỳ thực tập');
        const quickEvalButtons = `
          ${!item.evaluations.employer ? `<button class="btn btn-outline" data-admin-quick-eval="${item.id}" data-eval-role="employer">Nhập điểm DN</button>` : ''}
          ${!item.evaluations.lecturer ? `<button class="btn btn-outline" data-admin-quick-eval="${item.id}" data-eval-role="lecturer">Nhập điểm GV</button>` : ''}
        `;
        const actions = active
          ? `<button class="btn btn-primary" data-show-qr="${active.id}"><i class="fas fa-qrcode"></i> Xem mã QR</button>
               <button class="btn btn-outline" data-admin-certificate-download="${active.id}" data-certificate-serial="${escapeHtml(active.serial_number)}">Tải PDF</button>
               <button class="btn btn-outline" data-cert-action="reissue" data-cert-id="${active.id}">Cấp lại</button>
               <button class="btn btn-outline" data-cert-action="revoke" data-cert-id="${active.id}">Thu hồi</button>`
          : latest
              ? `<button class="btn btn-primary" data-cert-action="reissue" data-cert-id="${latest.id}" data-internship-id="${item.id}" data-needs-complete="${item.status !== 'HOAN_THANH' ? '1' : ''}" data-missing="${escapeHtml(missingEvals.join(', '))}">Cấp lại giấy mới</button>
                   ${quickEvalButtons}
                   <button class="btn btn-outline" data-show-qr="${latest.id}"><i class="fas fa-qrcode"></i> Xem QR cũ</button>
                   <button class="btn btn-outline" data-admin-certificate-download="${latest.id}" data-certificate-serial="${escapeHtml(latest.serial_number)}">Tải PDF cũ</button>`
              : `<button class="btn btn-primary" data-cert-action="issue" data-internship-id="${item.id}" data-needs-complete="${item.status !== 'HOAN_THANH' ? '1' : ''}" data-missing="${escapeHtml(missingEvals.join(', '))}">Cấp giấy & Tạo QR</button>${quickEvalButtons}`;
          const blockedReason = !active && missingEvals.length
            ? `<small class="certificate-blocked">Chưa thể cấp: ${escapeHtml(missingEvals.join(', '))}.</small>`
            : '';
        return `<tr>
          <td><strong>${escapeHtml(item.studentName)}</strong><small>${escapeHtml(item.studentNumber)} · ${escapeHtml(item.studentEmail)}</small></td>
          <td>${escapeHtml(item.companyName)}<small>${escapeHtml(item.startsOn)} – ${escapeHtml(item.endsOn)}</small></td>
          <td>${item.status === 'HOAN_THANH' ? 'Hoàn thành' : 'Đang thực tập'}${item.status === 'DANG_THUC_TAP' ? `<small><button class="link-more" data-complete-internship="${item.id}">Đánh dấu hoàn thành</button></small>` : ''}</td>
            <td>Doanh nghiệp: ${item.evaluations.employer ? `${item.evaluations.employer.score}/10` : 'Chưa có'}<br>Giảng viên: ${item.evaluations.lecturer ? `${item.evaluations.lecturer.score}/10` : 'Chưa có'}${blockedReason}</td>
          <td>${latest ? `${escapeHtml(latest.serial_number)} · ${escapeHtml(latest.status)}` : 'Chưa cấp'}</td>
            <td class="certificate-actions">${actions}${blockedReason && latest ? blockedReason : ''}</td>
        </tr>`;
      }).join('') : '<tr><td colspan="6">Chưa có kỳ thực tập nào.</td></tr>';
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      try {
        const values = Object.fromEntries(new FormData(form));
        await api('/api/admin/internships', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: Number(values.studentId),
            employerId: Number(values.employerId),
            lecturerId: Number(values.lecturerId),
            companyName: values.companyName,
            startsOn: values.startsOn,
            endsOn: values.endsOn,
            status: values.status
          })
        });
        form.reset();
        await refresh();
        showMessage(status, 'Đã tạo kỳ thực tập và phân công người đánh giá.');
      } catch (error) {
        showMessage(status, error.message, true);
      } finally {
        submit.disabled = false;
      }
    });

    $('#refreshCertificateList').addEventListener('click', async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await refresh();
        showMessage(status, 'Đã cập nhật tiến độ đánh giá và trạng thái giấy.');
      } catch (error) {
        showMessage(status, error.message, true);
      } finally {
        button.disabled = false;
      }
    });

    table.addEventListener('click', async event => {
      const qrButton = event.target.closest('[data-show-qr]');
      if (qrButton) {
        qrButton.disabled = true;
        try {
          await openQrModal(qrButton.dataset.showQr);
        } catch (error) {
          showMessage(status, error.message, true);
        } finally {
          qrButton.disabled = false;
        }
        return;
      }
      const downloadButton = event.target.closest('[data-admin-certificate-download]');
      if (downloadButton) {
        await downloadCertificatePdf(
          downloadButton,
          `/api/admin/certificates/${downloadButton.dataset.adminCertificateDownload}/pdf`,
          downloadButton.dataset.certificateSerial
        );
        return;
      }
      const completeButton = event.target.closest('[data-complete-internship]');
      if (completeButton) {
        completeButton.disabled = true;
        try {
          await api(`/api/admin/internships/${completeButton.dataset.completeInternship}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'HOAN_THANH' })
          });
          await refresh();
          showMessage(status, 'Kỳ thực tập đã được đánh dấu hoàn thành.');
        } catch (error) {
          showMessage(status, error.message, true);
        } finally {
          completeButton.disabled = false;
        }
        return;
      }
      const quickEvalBtn = event.target.closest('[data-admin-quick-eval]');
      if (quickEvalBtn) {
        const role = quickEvalBtn.dataset.evalRole;
        const roleLabel = role === 'employer' ? 'Doanh nghiệp' : 'Giảng viên';
        const scoreStr = window.prompt(`Nhập điểm đánh giá của ${roleLabel} (0 - 10):`, '8.5');
        if (scoreStr == null) return;
        const score = Number(scoreStr);
        if (!Number.isFinite(score) || score < 0 || score > 10) {
          showMessage(status, 'Điểm phải nằm trong khoảng từ 0 đến 10.', true);
          return;
        }
        const comments = window.prompt(`Nhập nhận xét của ${roleLabel}:`, 'Sinh viên hoàn thành tốt nhiệm vụ thực tập.');
        if (comments == null) return;
        quickEvalBtn.disabled = true;
        try {
          await api(`/api/admin/internships/${quickEvalBtn.dataset.adminQuickEval}/evaluations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role, score, comments: comments.trim() })
          });
          await refresh();
          showMessage(status, `Đã lưu đánh giá của ${roleLabel} (${score}/10). Bạn có thể bấm "Cấp giấy & Tạo QR" ngay bây giờ.`);
        } catch (error) {
          showMessage(status, error.message, true);
        } finally {
          quickEvalBtn.disabled = false;
        }
        return;
      }
      const button = event.target.closest('[data-cert-action]');
      if (!button) return;
      if (button.dataset.missing) {
        showMessage(status, `Chưa thể cấp giấy vì: ${button.dataset.missing}. Hãy bấm "Nhập điểm DN / GV" trước.`, true);
        return;
      }
      const action = button.dataset.certAction;
      const reason = action === 'issue' ? '' : window.prompt(action === 'revoke' ? 'Lý do thu hồi giấy:' : 'Lý do cấp lại giấy:');
      if (action !== 'issue' && !reason?.trim()) return;
      button.disabled = true;
      try {
        if (button.dataset.needsComplete === '1' && button.dataset.internshipId) {
          await api(`/api/admin/internships/${button.dataset.internshipId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'HOAN_THANH' })
          });
        }
        let issuedCertificate = null;
        if (action === 'issue') {
          const result = await api(`/api/admin/internships/${button.dataset.internshipId}/issue`, { method: 'POST' });
          issuedCertificate = result.certificate;
        } else {
          const result = await api(`/api/admin/certificates/${button.dataset.certId}/${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: reason.trim() })
          });
          if (action === 'reissue') issuedCertificate = result.certificate;
        }
        await refresh();
        if (action === 'revoke') {
          showMessage(status, 'Đã thu hồi giấy; mã QR cũ vẫn tra được trạng thái.');
        } else {
          showIssuedStatus(status, 'Đã cấp giấy và tạo mã QR chứa đầy đủ đánh giá doanh nghiệp & giảng viên.', issuedCertificate?.verificationUrl);
          if (issuedCertificate?.id) {
            try { await openQrModal(issuedCertificate.id); } catch { /* ignore */ }
          }
        }
      } catch (error) {
        showMessage(status, error.message, true);
      } finally {
        button.disabled = false;
      }
    });

    try {
      await refresh();
    } catch (error) {
      showMessage(status, error.message, true);
    }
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
      link.download = `${filename || button.dataset.adminCertificateDownload || button.dataset.downloadCertificate}.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      const status = $('#certificateAdminStatus') || $('#studentCertificateStatus');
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

      const byKey = new Map();
      serverInternships.forEach(item => {
        const ev = item.evaluations?.[role];
        const key = String(item.studentNumber || item.studentEmail || item.id).toLowerCase();
        byKey.set(key, {
          key,
          source: 'server',
          serverId: item.id,
          trackingId: null,
          studentName: item.studentName,
          studentNumber: item.studentNumber || '',
          studentEmail: item.studentEmail || '',
          companyName: item.companyName,
          position: 'Thực tập sinh CNTT',
          startsOn: item.startsOn,
          endsOn: item.endsOn,
          completed: item.status === 'HOAN_THANH',
          progress: item.status === 'HOAN_THANH' ? 100 : 60,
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
            <th>Thời gian thực tập</th>
            <th>Trạng thái</th>
            <th>Đánh giá ${role === 'lecturer' ? 'GV' : 'DN'}</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${visible.length ? visible.map(item => `
            <tr>
              <td>
                <strong>${escapeHtml(item.studentName)}</strong>
                <small>MSSV: ${escapeHtml(item.studentNumber || 'Chưa cập nhật')}</small>
                ${item.studentEmail ? `<small class="eval-email-line"><i class="far fa-envelope"></i> ${escapeHtml(item.studentEmail)}</small>` : ''}
              </td>
              <td>
                <strong>${escapeHtml(item.companyName)}</strong>
                <small>${escapeHtml(item.position)}</small>
              </td>
              <td>${formatDate(item.startsOn)} – ${formatDate(item.endsOn)}</td>
              <td>
                <span class="evaluation-status-badge${item.completed ? '' : ' in-progress'}">${item.completed ? 'Hoàn thành' : `Đang thực tập (${item.progress}%)`}</span>
              </td>
              <td>
                ${item.score != null
                  ? `<span class="eval-score-pill"><i class="fas fa-star"></i> ${escapeHtml(item.score)}/10 · ${escapeHtml(item.rating || ratingFromScore(item.score))}</span>${item.comments ? `<small>${escapeHtml(item.comments)}</small>` : ''}`
                  : '<small>Chưa đánh giá</small>'}
              </td>
              <td>
                <div class="eval-actions-cell">
                  <button type="button" class="btn btn-primary" data-open-eval="${escapeHtml(item.key)}"><i class="fas fa-star"></i> ${item.score != null ? 'Sửa đánh giá' : 'Đánh giá'}</button>
                  ${item.studentEmail && item.score != null ? `<button type="button" class="btn btn-outline" data-send-eval-mail="${escapeHtml(item.key)}"><i class="fas fa-paper-plane"></i> Gửi Gmail</button>` : ''}
                </div>
              </td>
            </tr>
          `).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:28px;">Không tìm thấy sinh viên phù hợp.</td></tr>'}
        </tbody>
      </table></div>`;
    };

    const sendEmailForItem = async (item, btn = null) => {
      const to = (item.studentEmail || '').trim();
      if (!to) {
        showMessage(status, 'Sinh viên chưa có địa chỉ Gmail để gửi.', true);
        return;
      }
      const orig = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang gửi...'; }
      try {
        const res = await fetch('/api/employer/notify-student-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to,
            studentName: item.studentName,
            company: item.companyName,
            position: item.position,
            type: 'EVALUATION',
            score: item.score,
            rating: item.rating || ratingFromScore(item.score),
            note: item.comments
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Không gửi được Gmail.');
        showMessage(status, data.delivery === 'email'
          ? `Đã gửi kết quả đánh giá (${item.score}/10) tới Gmail ${to}.`
          : `Đã lưu đánh giá. ${data.message || ''}`);
      } catch (error) {
        showMessage(status, error.message, true);
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = orig; }
      }
    };

    const openEvalModal = item => {
      $('.eval-modal-backdrop')?.remove();
      const backdrop = document.createElement('div');
      backdrop.className = 'eval-modal-backdrop';
      backdrop.innerHTML = `
        <div class="eval-modal" role="dialog" aria-modal="true">
          <h3>Đánh giá sinh viên: ${escapeHtml(item.studentName)}</h3>
          <p class="eval-modal-sub">MSSV: ${escapeHtml(item.studentNumber || 'Chưa cập nhật')} · ${escapeHtml(item.companyName)} (${escapeHtml(item.position)})</p>
          <form id="singleEvalModalForm" autocomplete="off">
            <div class="eval-modal-grid">
              <div class="eval-modal-field">
                <label for="evScore">Điểm đánh giá (0 – 10)</label>
                <input id="evScore" name="score" class="form-control" type="number" min="0" max="10" step="0.1" required value="${item.score != null ? escapeHtml(item.score) : ''}" placeholder="VD: 8.5">
              </div>
              <div class="eval-modal-field">
                <label for="evEmail">Gmail sinh viên nhận kết quả</label>
                <input id="evEmail" name="email" class="form-control" type="email" value="${escapeHtml(item.studentEmail || '')}" placeholder="Nhập Gmail sinh viên">
              </div>
            </div>
            <div class="eval-modal-field">
              <label for="evComments">Nhận xét chi tiết của ${role === 'lecturer' ? 'Giảng viên' : 'Doanh nghiệp'}</label>
              <textarea id="evComments" name="comments" class="form-control" rows="4" maxlength="1500" placeholder="Nhận xét về thái độ, kỹ năng chuyên môn, tiến độ công việc...">${escapeHtml(item.comments || '')}</textarea>
            </div>
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;color:#334155;cursor:pointer;">
              <input type="checkbox" name="sendMail" ${item.studentEmail ? 'checked' : ''}>
              <span>Gửi kết quả đánh giá trực tiếp về Gmail sinh viên sau khi lưu</span>
            </label>
            <div class="eval-modal-actions">
              <button type="button" class="btn btn-outline" id="evCancelBtn">Hủy</button>
              <button type="submit" class="btn btn-primary"><i class="fas fa-check"></i> Lưu đánh giá</button>
            </div>
          </form>
        </div>
      `;
      document.body.append(backdrop);
      const close = () => backdrop.remove();
      backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
      $('#evCancelBtn', backdrop).addEventListener('click', close);
      $('#singleEvalModalForm', backdrop).addEventListener('submit', async e => {
        e.preventDefault();
        const f = e.currentTarget;
        const score = Number(f.score.value);
        if (!Number.isFinite(score) || score < 0 || score > 10) {
          showMessage(status, 'Điểm đánh giá phải từ 0 đến 10.', true);
          return;
        }
        const comments = f.comments.value.trim();
        const email = f.email.value.trim();
        const submitBtn = f.querySelector('[type="submit"]');
        submitBtn.disabled = true;
        try {
          if (item.serverId) {
            const saved = await api(`/api/internships/${item.serverId}/evaluation`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ score, comments })
            });
            showMessage(status, saved.certificateRevoked
              ? `Đã cập nhật điểm ${score}/10 cho ${item.studentName}. Giấy đã cấp trước đó được thu hồi để Admin cấp lại.`
              : `Đã lưu đánh giá ${score}/10 cho ${item.studentName} và đồng bộ sang Admin.`);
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
                completed: item.completed,
                score,
                comments
              })
            });
            if (synced?.internship?.id) item.serverId = synced.internship.id;
            showMessage(status, `Đã lưu đánh giá ${score}/10 cho ${item.studentName} và đồng bộ trực tiếp sang cổng Admin.`);
          }

          const localList = readLocalTracking();
          const rating = ratingFromScore(score);
          const idx = localList.findIndex(t => (item.trackingId && t.id === item.trackingId)
            || (item.studentNumber && String(t.studentCode || '').toLowerCase() === item.studentNumber.toLowerCase()));
          if (idx >= 0) {
            localList[idx] = {
              ...localList[idx],
              studentEmail: email || localList[idx].studentEmail,
              ...(role === 'lecturer'
                ? { lecturerScore: score, lecturerComment: comments }
                : { employerScore: score, employerRating: rating, employerComment: comments })
            };
            writeLocalTracking(localList);
          }

          item.score = score;
          item.rating = rating;
          item.comments = comments;
          item.studentEmail = email || item.studentEmail;
          renderTable();
          close();

          if (f.sendMail.checked && item.studentEmail) {
            await sendEmailForItem(item);
          }
        } catch (error) {
          showMessage(status, error.message, true);
        } finally {
          submitBtn.disabled = false;
        }
      });
    };

    searchEl?.addEventListener('input', renderTable);
    filterEl?.addEventListener('change', renderTable);
    list.addEventListener('click', event => {
      const evalBtn = event.target.closest('[data-open-eval]');
      if (evalBtn) {
        const item = mergedStudents.find(s => s.key === evalBtn.dataset.openEval);
        if (item) openEvalModal(item);
        return;
      }
      const mailBtn = event.target.closest('[data-send-eval-mail]');
      if (mailBtn) {
        const item = mergedStudents.find(s => s.key === mailBtn.dataset.sendEvalMail);
        if (item) sendEmailForItem(item, mailBtn);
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
    const loadAndRender = async () => {
      try {
        const result = await api('/api/lecturer/certificates');
        const items = Array.isArray(result.internships) ? result.internships : [];
        table.innerHTML = items.length ? items.map(item => {
          const active = (item.certificates || []).find(c => c.status === 'HIEU_LUC') || (item.certificates || [])[0];
          const emp = item.evaluations?.employer;
          const lec = item.evaluations?.lecturer;
          return `<tr>
            <td><strong>${escapeHtml(item.studentName)}</strong><small>${escapeHtml(item.studentNumber)} · ${escapeHtml(item.studentEmail)}</small></td>
            <td><strong>${escapeHtml(item.companyName)}</strong><small>${escapeHtml(item.startsOn)} – ${escapeHtml(item.endsOn)}</small></td>
            <td>${item.status === 'HOAN_THANH' ? '<span class="badge-status dat">Hoàn thành</span>' : '<span class="badge-status phong-van">Đang thực tập</span>'}</td>
            <td>
              <div>DN: <strong>${emp ? `${escapeHtml(emp.score)}/10` : 'Chưa có'}</strong></div>
              <div>GV: <strong>${lec ? `${escapeHtml(lec.score)}/10` : 'Chưa có'}</strong></div>
            </td>
            <td>
              ${active ? `<button type="button" class="btn btn-primary" data-show-qr="${active.id}"><i class="fas fa-qrcode"></i> Xem mã QR</button>` : '<small style="color:#64748b;">Chờ Admin cấp QR</small>'}
              <button type="button" class="btn btn-outline" data-lecturer-eval-id="${item.id}" data-lecturer-eval-name="${escapeHtml(item.studentName)}" data-lecturer-eval-score="${lec ? escapeHtml(lec.score) : ''}" data-lecturer-eval-note="${lec ? escapeHtml(lec.comments || '') : ''}"><i class="fas fa-star"></i> ${lec ? 'Sửa điểm GV' : 'Chấm điểm GV'}</button>
            </td>
          </tr>`;
        }).join('') : '<tr><td colspan="5">Chưa có kỳ thực tập nào được phân công cấp giấy QR.</td></tr>';
      } catch (error) {
        if (statusEl) showMessage(statusEl, error.message, true);
      }
    };
    await loadAndRender();

    $('#lecturerQrRefresh')?.addEventListener('click', loadAndRender);
    table.addEventListener('click', async event => {
      const qrBtn = event.target.closest('[data-show-qr]');
      if (qrBtn) {
        qrBtn.disabled = true;
        try {
          await openQrModal(qrBtn.dataset.showQr);
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          qrBtn.disabled = false;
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
          if (statusEl) showMessage(statusEl, 'Đã lưu đánh giá giảng viên! Admin hiện có thể bấm Cấp giấy & Tạo QR.');
          await loadAndRender();
        } catch (error) {
          if (statusEl) showMessage(statusEl, error.message, true);
        } finally {
          evalBtn.disabled = false;
        }
      }
    });
  }

  initAdminCertificates();
  initEvaluator();
  initStudentCertificates();
  initLecturerQrPanel();
  initPublicVerification();
})();
