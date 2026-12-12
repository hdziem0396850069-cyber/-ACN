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

    async function refresh() {
      const [list, students, employerUsers, lecturerUsers] = await Promise.all([
        api('/api/admin/internships'),
        api('/api/admin/users?role=student'),
        api('/api/admin/users?role=employer'),
        api('/api/admin/users?role=lecturer')
      ]);
      internships = list.internships;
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
        const missingRequirements = [];
        if (item.status !== 'HOAN_THANH') missingRequirements.push('chưa hoàn thành kỳ thực tập');
        if (!item.evaluations.employer) missingRequirements.push('thiếu đánh giá doanh nghiệp');
        if (!item.evaluations.lecturer) missingRequirements.push('thiếu đánh giá giảng viên');
        const actions = active
          ? `<button class="btn btn-outline" data-cert-action="revoke" data-cert-id="${active.id}">Thu hồi</button>
               <button class="btn btn-primary" data-cert-action="reissue" data-cert-id="${active.id}">Cấp lại</button>
               <button class="btn btn-outline" data-admin-certificate-download="${active.id}" data-certificate-serial="${escapeHtml(active.serial_number)}">Tải PDF / QR</button>`
          : latest
              ? `<button class="btn btn-primary" data-cert-action="reissue" data-cert-id="${latest.id}" ${ready ? '' : 'disabled'}>Cấp lại giấy mới</button>
                   <button class="btn btn-outline" data-admin-certificate-download="${latest.id}" data-certificate-serial="${escapeHtml(latest.serial_number)}">Tải PDF / QR cũ</button>`
              : `<button class="btn btn-primary" data-cert-action="issue" data-internship-id="${item.id}" ${ready ? '' : `disabled title="Chưa thể cấp: ${escapeHtml(missingRequirements.join(', '))}."`}>Cấp giấy</button>`;
          const blockedReason = !active && !ready
            ? `<small class="certificate-blocked">Chưa thể cấp: ${escapeHtml(missingRequirements.join(', '))}.</small>`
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
      const button = event.target.closest('[data-cert-action]');
      if (!button) return;
      const action = button.dataset.certAction;
      const reason = action === 'issue' ? '' : window.prompt(action === 'revoke' ? 'Lý do thu hồi giấy:' : 'Lý do cấp lại giấy:');
      if (action !== 'issue' && !reason?.trim()) return;
      button.disabled = true;
      try {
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
          showIssuedStatus(status, 'Đã cấp giấy. Mã QR đã được nhúng trong PDF.', issuedCertificate?.verificationUrl);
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
    try {
      const [result, session] = await Promise.all([
        api('/api/evaluations/my-internships'),
        api('/api/auth/me')
      ]);
      const role = session.user.role;
      if (!['employer', 'lecturer'].includes(role)) throw new Error('Chỉ doanh nghiệp hoặc giảng viên được gửi đánh giá.');
      list.innerHTML = result.internships.length ? result.internships.map(item => {
        const evaluation = item.evaluations[role];
        const completed = item.status === 'HOAN_THANH';
        return `<article class="evaluation-card">
          <div class="evaluation-card-header">
            <div><h2>${escapeHtml(item.studentName)}</h2><p class="evaluation-student-number">MSSV ${escapeHtml(item.studentNumber)}</p></div>
            <span class="evaluation-status-badge${completed ? '' : ' in-progress'}">${completed ? 'Hoàn thành' : 'Đang thực tập'}</span>
          </div>
          <div class="evaluation-details">
            <div class="evaluation-detail"><span>Doanh nghiệp</span><strong>${escapeHtml(item.companyName)}</strong></div>
            <div class="evaluation-detail"><span>Thời gian thực tập</span><strong>${formatDate(item.startsOn)} – ${formatDate(item.endsOn)}</strong></div>
          </div>
          ${evaluation ? `<div class="evaluation-current"><span>Đánh giá đã gửi</span><strong>${evaluation.score}/10</strong><span>${formatDate(evaluation.submitted_at)}</span></div>` : ''}
          <form data-evaluation-form="${item.id}">
            <label>Điểm đánh giá (0–10)<input class="form-control" name="score" type="number" min="0" max="10" step="0.1" required value="${evaluation ? evaluation.score : ''}"></label>
            <label>Nhận xét<textarea class="form-control" name="comments" maxlength="1500" rows="3">${escapeHtml(evaluation?.comments || '')}</textarea></label>
            <div class="evaluation-form-actions"><button type="submit" class="btn btn-primary">${evaluation ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}</button></div>
          </form>
        </article>`;
      }).join('') : '<p class="certificate-empty">Chưa có kỳ thực tập được phân công cho bạn.</p>';
      list.addEventListener('submit', async event => {
        const form = event.target.closest('[data-evaluation-form]');
        if (!form) return;
        event.preventDefault();
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          const values = Object.fromEntries(new FormData(form));
          const saved = await api(`/api/internships/${form.dataset.evaluationForm}/evaluation`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ score: Number(values.score), comments: values.comments })
          });
          showMessage(status, saved.certificateRevoked
            ? 'Đã cập nhật điểm. Giấy đã cấp tự động bị thu hồi; quản trị viên cần cấp lại.'
            : 'Đã gửi đánh giá.');
        } catch (error) {
          showMessage(status, error.message, true);
        } finally {
          submit.disabled = false;
        }
      });
    } catch (error) {
      showMessage(status, error.message, true);
    }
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
          <td><button class="btn btn-outline" data-download-certificate="${item.id}">Tải PDF</button></td>
        </tr>`).join('') : '<tr><td colspan="6" class="certificate-table-empty">Chưa có giấy xác nhận.</td></tr>';
      table.addEventListener('click', async event => {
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
      resultBox.innerHTML = `
        <div class="state ${valid ? 'valid' : 'revoked'}">${valid ? 'GIẤY CÒN HIỆU LỰC' : 'GIẤY ĐÃ THU HỒI'}</div>
        <dl>
          <div><dt>Số giấy</dt><dd>${escapeHtml(result.serialNumber)}</dd></div>
          <div><dt>Họ tên</dt><dd>${escapeHtml(result.studentName)}</dd></div>
          <div><dt>MSSV</dt><dd>${escapeHtml(result.maskedStudentNumber)}</dd></div>
          <div><dt>Doanh nghiệp</dt><dd>${escapeHtml(result.companyName)}</dd></div>
          <div><dt>Thời gian thực tập</dt><dd>${escapeHtml(result.startsOn)} – ${escapeHtml(result.endsOn)}</dd></div>
          <div><dt>Xếp loại</dt><dd>${escapeHtml(result.classification)}</dd></div>
          <div><dt>Ngày cấp</dt><dd>${formatDate(result.issuedAt)}</dd></div>
          ${result.revokedAt ? `<div><dt>Ngày thu hồi</dt><dd>${formatDate(result.revokedAt)}</dd></div>` : ''}
        </dl>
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

  initAdminCertificates();
  initEvaluator();
  initStudentCertificates();
  initPublicVerification();
})();
