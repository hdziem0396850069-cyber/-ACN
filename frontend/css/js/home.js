const LINH_VUC_PER_PAGE = 6;
const HOME_JOBS_LIMIT = 12;
let currentLinhVucPage = 1;

function pickDiverseHomeJobs(jobs, limit = HOME_JOBS_LIMIT) {
  const seen = new Set();
  const primary = [];
  const rest = [];
  for (const job of jobs) {
    if (!seen.has(job.MaDoanhNghiep)) {
      seen.add(job.MaDoanhNghiep);
      primary.push(job);
    } else {
      rest.push(job);
    }
  }
  return [...primary, ...rest].slice(0, limit);
}

function getFeaturedHomeJobs() {
  const jobs = [...getAllPortalJobs()].sort((a, b) => (b.LuotXem || 0) - (a.LuotXem || 0));
  return pickDiverseHomeJobs(jobs);
}

document.addEventListener('DOMContentLoaded', () => {
  initLinhVucPager();
  renderLinhVuc();
  renderJobs(getFeaturedHomeJobs());
  renderStats();
  initFloatingRailTools();
  initHandbookCards();
});

function getLinhVucTotalPages() {
  return Math.max(1, Math.ceil(LINH_VUC.length / LINH_VUC_PER_PAGE));
}

function initLinhVucPager() {
  const prevBtn = document.getElementById('linhVucPrev');
  const nextBtn = document.getElementById('linhVucNext');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentLinhVucPage > 1) {
        currentLinhVucPage -= 1;
        renderLinhVuc();
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentLinhVucPage < getLinhVucTotalPages()) {
        currentLinhVucPage += 1;
        renderLinhVuc();
      }
    });
  }
}

function renderLinhVuc() {
  const list = document.getElementById('linh-vuc-list');
  if (!list) return;
  const totalPages = getLinhVucTotalPages();
  currentLinhVucPage = Math.min(Math.max(1, currentLinhVucPage), totalPages);
  const start = (currentLinhVucPage - 1) * LINH_VUC_PER_PAGE;
  const items = LINH_VUC.slice(start, start + LINH_VUC_PER_PAGE);

  list.innerHTML = items.map(lv => `
    <li>
      <a href="pages/viec-lam.html?linhvuc=${lv.MaLinhVuc}">
        ${lv.TenLinhVuc}
        <i class="fas fa-chevron-right"></i>
      </a>
    </li>
  `).join('');

  const pageInfo = document.getElementById('linhVucPageInfo');
  if (pageInfo) pageInfo.textContent = `${currentLinhVucPage}/${totalPages}`;

  const prevBtn = document.getElementById('linhVucPrev');
  const nextBtn = document.getElementById('linhVucNext');
  if (prevBtn) prevBtn.disabled = currentLinhVucPage <= 1;
  if (nextBtn) nextBtn.disabled = currentLinhVucPage >= totalPages;
}

function renderJobs(jobs) {
  const container = document.getElementById('job-list');
  if (!container) return;
  container.innerHTML = jobs.map(renderJobCard).join('');
}

function renderStats() {
  document.getElementById('stat-sv').textContent  = THONG_KE.TongSinhVien.toLocaleString('vi-VN');
  document.getElementById('stat-dn').textContent  = THONG_KE.TongDoanhNghiep.toLocaleString('vi-VN');
  document.getElementById('stat-tin').textContent = THONG_KE.TinDangTuyen.toLocaleString('vi-VN');
  document.getElementById('stat-dat').textContent = THONG_KE.SinhVienDaCoNoiThucTap.toLocaleString('vi-VN');
}

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const type = tab.dataset.tab;
    let jobs = [...getAllPortalJobs()];
    if (type === 'moi-nhat') {
      jobs.sort((a, b) => new Date(b.NgayTao) - new Date(a.NgayTao));
    } else if (type === 'luong-cao') {
      jobs = jobs.filter(j => j.CoLuong).sort((a, b) => (b.LuotXem || 0) - (a.LuotXem || 0));
    } else {
      jobs.sort((a, b) => (b.LuotXem || 0) - (a.LuotXem || 0));
    }
    renderJobs(pickDiverseHomeJobs(jobs));
  });
});

document.querySelectorAll('.filter-chips .chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chips .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const text = chip.textContent.trim();
    let jobs = [...getAllPortalJobs()].sort((a, b) => (b.LuotXem || 0) - (a.LuotXem || 0));
    if (text !== 'Tất cả') {
      if (text === 'Remote') {
        jobs = jobs.filter(j => j.HinhThucLamViec === 'TU_XA');
      } else {
        jobs = jobs.filter(j => j.TenTinhThanh.includes(text.replace('TP. ', '')));
      }
    }
    renderJobs(pickDiverseHomeJobs(jobs));
  });
});

function initFloatingRailTools() {
  const backdrop = document.getElementById('railDrawerBackdrop');
  const titleEl = document.getElementById('railDrawerTitle');
  const kickerEl = document.getElementById('railDrawerKicker');
  const bodyEl = document.getElementById('railDrawerBody');
  const closeBtn = document.getElementById('railDrawerClose');
  const savedBadge = document.getElementById('railSavedBadge');
  if (!backdrop || !bodyEl) return;

  const CHAT_KEY = 'hutech.railQuickChat';
  const SUPPORT_KEY = 'hutech.supportTickets';
  let activeChatChannel = 'Tư vấn viên ANDIEM';

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const updateSavedBadge = () => {
    if (!savedBadge) return;
    const count = getSavedJobIds().length;
    savedBadge.textContent = String(count);
    savedBadge.classList.toggle('hidden', count <= 0);
  };

  const setActiveTabUI = tool => {
    document.querySelectorAll('.rail-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.railTool === tool);
    });
    document.querySelectorAll('.rail-drawer-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.railSwitch === tool);
    });
  };

  const openDrawer = tool => {
    setActiveTabUI(tool);
    renderTool(tool);
    backdrop.classList.remove('hidden');
  };

  const closeDrawer = () => {
    backdrop.classList.add('hidden');
  };

  const renderSavedTool = () => {
    kickerEl.textContent = 'VIỆC LÀM YÊU THÍCH';
    titleEl.textContent = 'Tin tuyển dụng đã lưu';
    const savedIds = getSavedJobIds();
    const allJobs = getAllPortalJobs();
    const savedJobs = allJobs.filter(j => savedIds.includes(j.MaTin));
    updateSavedBadge();

    if (savedJobs.length) {
      bodyEl.innerHTML = `
        <p style="font-size:13px;color:#64748b;margin-bottom:12px;">Bạn đang lưu <strong>${savedJobs.length}</strong> tin tuyển dụng thực tập IT.</p>
        ${savedJobs.map(job => `
          <article class="rail-card">
            <div class="rail-saved-head">
              <img src="${esc(job.LinkLogo || 'assets/brand-logo.svg')}" alt="">
              <div>
                <strong>${esc(job.TieuDe)}</strong>
                <span>${esc(job.TenDoanhNghiep)} · ${esc(job.TenTinhThanh || 'TP.HCM')} · ${esc(job.MucHoTro || 'Thỏa thuận')}</span>
              </div>
            </div>
            <div class="rail-card-actions">
              <a class="btn btn-primary" href="pages/chi-tiet-viec-lam.html?id=${job.MaTin}">Xem & Ứng tuyển</a>
              <button type="button" class="btn btn-outline" data-rail-unsave="${job.MaTin}"><i class="fas fa-trash"></i> Bỏ lưu</button>
            </div>
          </article>
        `).join('')}
        <a class="rail-footer-link" href="pages/yeu-thich.html">Mở trang Tin đã lưu đầy đủ <i class="fas fa-arrow-right"></i></a>
      `;
    } else {
      const suggestions = allJobs.slice(0, 3);
      bodyEl.innerHTML = `
        <div class="rail-card" style="text-align:center;background:#f8fafc;">
          <i class="far fa-heart" style="font-size:26px;color:#059669;margin-bottom:6px;"></i>
          <strong style="display:block;font-size:14.5px;margin-bottom:4px;">Chưa có tin nào được lưu</strong>
          <p style="font-size:12.5px;color:#64748b;margin:0;">Bấm lưu nhanh các vị trí IT nổi bật dưới đây để theo dõi:</p>
        </div>
        ${suggestions.map(job => `
          <article class="rail-card">
            <div class="rail-saved-head">
              <img src="${esc(job.LinkLogo || 'assets/brand-logo.svg')}" alt="">
              <div>
                <strong>${esc(job.TieuDe)}</strong>
                <span>${esc(job.TenDoanhNghiep)} · ${esc(job.MucHoTro || 'Thỏa thuận')}</span>
              </div>
            </div>
            <div class="rail-card-actions">
              <button type="button" class="btn btn-primary" data-rail-save="${job.MaTin}"><i class="fas fa-heart"></i> Lưu tin này</button>
              <a class="btn btn-outline" href="pages/chi-tiet-viec-lam.html?id=${job.MaTin}">Chi tiết</a>
            </div>
          </article>
        `).join('')}
        <a class="rail-footer-link" href="pages/yeu-thich.html">Mở trang Tin đã lưu đầy đủ <i class="fas fa-arrow-right"></i></a>
      `;
    }
  };

  const renderPostTool = (successMessage = '') => {
    kickerEl.textContent = 'NHÀ TUYỂN DỤNG';
    titleEl.textContent = 'Đăng tin thực tập IT nhanh';
    bodyEl.innerHTML = `
      ${successMessage ? `<div class="rail-status-msg"><i class="fas fa-circle-check"></i> ${esc(successMessage)}</div>` : ''}
      <form class="rail-form" id="railQuickPostForm">
        <div>
          <label for="rpTitle">Tiêu đề vị trí thực tập</label>
          <input id="rpTitle" name="title" type="text" required placeholder="VD: Thực tập sinh Backend Node.js">
        </div>
        <div>
          <label for="rpCompany">Tên doanh nghiệp</label>
          <input id="rpCompany" name="company" type="text" required placeholder="VD: FPT Software">
        </div>
        <div class="rail-form-grid">
          <div>
            <label for="rpField">Lĩnh vực IT</label>
            <select id="rpField" name="fieldId">
              ${LINH_VUC.slice(0, 15).map(lv => `<option value="${lv.MaLinhVuc}">${esc(lv.TenLinhVuc)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="rpCity">Địa điểm</label>
            <select id="rpCity" name="city">
              <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
              <option value="Hà Nội">Hà Nội</option>
              <option value="Đà Nẵng">Đà Nẵng</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
        </div>
        <div class="rail-form-grid">
          <div>
            <label for="rpSalary">Mức hỗ trợ</label>
            <input id="rpSalary" name="salary" type="text" value="5-7 triệu" placeholder="VD: 5-7 triệu">
          </div>
          <div>
            <label for="rpDeadline">Hạn nộp</label>
            <input id="rpDeadline" name="deadline" type="date" value="2027-01-31">
          </div>
        </div>
        <div>
          <label for="rpSkills">Kỹ năng yêu cầu (phân cách dấu phẩy)</label>
          <input id="rpSkills" name="skills" type="text" value="JavaScript, ReactJS, Git" placeholder="VD: Java, Spring Boot, SQL">
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;"><i class="fas fa-paper-plane"></i> Đăng tin lên trang chủ ngay</button>
      </form>
      <a class="rail-footer-link" href="pages/dang-tin.html">Mở trang Đăng tin đầy đủ <i class="fas fa-arrow-right"></i></a>
    `;

    document.getElementById('railQuickPostForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const f = e.currentTarget;
      const lv = LINH_VUC.find(item => String(item.MaLinhVuc) === String(f.fieldId.value)) || LINH_VUC[0];
      const isRemote = f.city.value === 'Remote';
      const newJob = {
        MaTin: Date.now(),
        TieuDe: f.title.value.trim(),
        MaDoanhNghiep: 1,
        TenDoanhNghiep: f.company.value.trim(),
        LinkLogo: 'assets/brand-logo.svg',
        MaLinhVuc: lv.MaLinhVuc,
        TenLinhVuc: lv.TenLinhVuc,
        MaTinhThanh: 1,
        TenTinhThanh: isRemote ? 'TP. Hồ Chí Minh' : f.city.value,
        HinhThucLamViec: isRemote ? 'TU_XA' : 'TAI_CHO',
        ThoiGianThang: 3,
        CoLuong: true,
        MucHoTro: f.salary.value.trim() || 'Thỏa thuận',
        SoLuong: 3,
        HanNop: f.deadline.value || '2027-01-31',
        TrangThai: 'DANG_TUYEN',
        LuotXem: 1,
        NgayTao: new Date().toISOString().slice(0, 10),
        KyNang: f.skills.value.split(',').map(s => s.trim()).filter(Boolean)
      };
      const existing = readPortalValue(PORTAL_KEYS.jobs, []);
      writePortalValue(PORTAL_KEYS.jobs, [newJob, ...existing]);
      renderJobs(getAllPortalJobs().slice(0, 6));
      renderPostTool(`Đã đăng tin "${newJob.TieuDe}" thành công và hiển thị trên trang chủ!`);
    });
  };

  const renderChatTool = () => {
    kickerEl.textContent = 'KẾT NỐI TRỰC TUYẾN';
    titleEl.textContent = 'Chat hỗ trợ nhanh';
    const allChats = readPortalValue(CHAT_KEY, {});
    const messages = Array.isArray(allChats[activeChatChannel]) && allChats[activeChatChannel].length
      ? allChats[activeChatChannel]
      : [{ from: 'bot', text: `Xin chào! ${activeChatChannel} sẵn sàng hỗ trợ bạn về việc làm và thực tập IT.`, at: 'Bây giờ' }];

    bodyEl.innerHTML = `
      <div class="rail-chat-box">
        <div>
          <label for="railChatChannel" style="display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:4px;">Kênh trò chuyện</label>
          <select id="railChatChannel" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;">
            ${['Tư vấn viên ANDIEM', 'Phòng Thực tập HUTECH', 'HR FPT Software'].map(ch =>
              `<option value="${esc(ch)}" ${ch === activeChatChannel ? 'selected' : ''}>${esc(ch)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="rail-chat-messages" id="railChatMessages">
          ${messages.map(m => `<div class="rail-msg ${m.from === 'me' ? 'me' : 'bot'}">${esc(m.text)}<small>${esc(m.at || '')}</small></div>`).join('')}
        </div>
        <div class="rail-chat-chips">
          <button type="button" class="rail-chat-chip" data-quick-msg="Hướng dẫn cách nộp CV thực tập">Hướng dẫn nộp CV</button>
          <button type="button" class="rail-chat-chip" data-quick-msg="Tôi muốn tìm việc IT có lương">Việc IT có lương</button>
          <button type="button" class="rail-chat-chip" data-quick-msg="Làm sao theo dõi tiến độ với giảng viên?">Hỏi về giảng viên</button>
        </div>
        <form class="rail-chat-form" id="railChatForm">
          <input id="railChatInput" type="text" placeholder="Nhập tin nhắn..." autocomplete="off" required>
          <button type="submit" class="btn btn-primary" aria-label="Gửi"><i class="fas fa-paper-plane"></i></button>
        </form>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <a class="rail-footer-link" style="margin-top:0;" href="pages/chat.html">Mở trang Chat đầy đủ <i class="fas fa-arrow-right"></i></a>
          <button type="button" class="btn btn-outline" id="railClearChat" style="padding:5px 10px;font-size:12px;">Xóa lịch sử</button>
        </div>
      </div>
    `;

    const msgBox = document.getElementById('railChatMessages');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    const sendQuickMessage = text => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      const chats = readPortalValue(CHAT_KEY, {});
      const list = Array.isArray(chats[activeChatChannel]) ? [...chats[activeChatChannel]] : [...messages];
      list.push({ from: 'me', text: clean, at: now });
      let reply = 'Cảm ơn bạn đã nhắn tin! Tư vấn viên đã ghi nhận và sẽ phản hồi chi tiết ngay.';
      if (/cv|nộp|ứng tuyển/i.test(clean)) {
        reply = 'Bạn vào mục "Đơn ứng tuyển" → bấm "Nộp đơn nhanh" → chọn Choose File để đính kèm file CV (.pdf/.docx) từ máy tính nhé!';
      } else if (/lương|hỗ trợ/i.test(clean)) {
        reply = 'Trên trang chủ, bạn bấm tab "Có hỗ trợ" ở mục Việc làm thực tập nổi bật để lọc tất cả vị trí IT có trợ cấp (3–10 triệu/tháng).';
      } else if (/giảng viên|tiến độ/i.test(clean)) {
        reply = 'Tiến độ và điểm đánh giá từ doanh nghiệp sẽ tự động đồng bộ sang cổng Giảng viên và gửi thông báo về Gmail sinh viên.';
      }
      list.push({ from: 'bot', text: reply, at: now });
      chats[activeChatChannel] = list;
      writePortalValue(CHAT_KEY, chats);
      renderChatTool();
    };

    document.getElementById('railChatChannel')?.addEventListener('change', e => {
      activeChatChannel = e.target.value;
      renderChatTool();
    });
    document.getElementById('railChatForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('railChatInput');
      if (input) sendQuickMessage(input.value);
    });
    bodyEl.querySelectorAll('[data-quick-msg]').forEach(chip => {
      chip.addEventListener('click', () => sendQuickMessage(chip.dataset.quickMsg));
    });
    document.getElementById('railClearChat')?.addEventListener('click', () => {
      const chats = readPortalValue(CHAT_KEY, {});
      delete chats[activeChatChannel];
      writePortalValue(CHAT_KEY, chats);
      renderChatTool();
    });
  };

  const renderSupportTool = (successMessage = '') => {
    kickerEl.textContent = 'TRUNG TÂM HỖ TRỢ';
    titleEl.textContent = 'Hỗ trợ & Giải đáp 24/7';
    const tickets = readPortalValue(SUPPORT_KEY, []);

    bodyEl.innerHTML = `
      ${successMessage ? `<div class="rail-status-msg"><i class="fas fa-circle-check"></i> ${esc(successMessage)}</div>` : ''}
      <div class="rail-card" style="background:#f8fafc;">
        <strong style="display:block;font-size:13.5px;margin-bottom:6px;"><i class="fas fa-phone-volume" style="color:#059669;"></i> Kênh liên hệ nhanh</strong>
        <div style="font-size:12.5px;color:#475569;display:grid;gap:4px;">
          <span><i class="fas fa-phone"></i> Hotline: <strong>028 5445 7777</strong> (08:00 – 17:30)</span>
          <span><i class="fas fa-envelope"></i> Email: <strong>support@andiemintern.edu.vn</strong></span>
        </div>
      </div>

      <div class="rail-faq" style="margin:12px 0;">
        <details open>
          <summary>Làm sao để nộp CV ứng tuyển thực tập?</summary>
          <p>Bạn đăng nhập tài khoản sinh viên, chọn việc làm phù hợp hoặc vào mục <strong>Đơn ứng tuyển → Nộp đơn nhanh</strong> và tải tệp CV (.pdf, .doc, .docx) từ máy tính.</p>
        </details>
        <details>
          <summary>Khi doanh nghiệp chấm điểm, tôi có nhận được email không?</summary>
          <p>Có. Hệ thống tự động gửi thông báo kết quả xét duyệt, cập nhật tiến độ và điểm đánh giá trực tiếp về Gmail của sinh viên.</p>
        </details>
        <details>
          <summary>Quên mật khẩu tài khoản sinh viên thì xử lý thế nào?</summary>
          <p>Tại cửa sổ Đăng nhập, chọn <strong>Quên mật khẩu</strong> để nhận mã OTP 6 số gửi về Gmail và đặt lại mật khẩu mới.</p>
        </details>
      </div>

      <form class="rail-form" id="railSupportForm">
        <strong style="font-size:14px;color:#0f172a;">Gửi yêu cầu hỗ trợ</strong>
        <div class="rail-form-grid">
          <div><label for="rsName">Họ tên</label><input id="rsName" name="name" type="text" required placeholder="Nguyễn Văn A"></div>
          <div><label for="rsEmail">Email</label><input id="rsEmail" name="email" type="email" required placeholder="email@gmail.com"></div>
        </div>
        <div>
          <label for="rsTopic">Chủ đề</label>
          <select id="rsTopic" name="topic">
            <option value="Hỗ trợ nộp CV & Ứng tuyển">Hỗ trợ nộp CV & Ứng tuyển</option>
            <option value="Lỗi tài khoản / Đăng nhập">Lỗi tài khoản / Đăng nhập</option>
            <option value="Liên kết doanh nghiệp / Giảng viên">Liên kết doanh nghiệp / Giảng viên</option>
            <option value="Góp ý khác">Góp ý khác</option>
          </select>
        </div>
        <div><label for="rsContent">Nội dung cần hỗ trợ</label><textarea id="rsContent" name="content" rows="3" required placeholder="Mô tả vấn đề bạn đang gặp phải..."></textarea></div>
        <button type="submit" class="btn btn-primary" style="width:100%;"><i class="fas fa-headset"></i> Gửi yêu cầu hỗ trợ</button>
      </form>

      ${tickets.length ? `
        <div style="margin-top:14px;">
          <strong style="display:block;font-size:13px;color:#334155;margin-bottom:8px;">Yêu cầu đã gửi (${tickets.length})</strong>
          ${tickets.slice(0, 3).map(t => `
            <div class="rail-card" style="padding:10px 12px;">
              <strong style="font-size:13px;display:block;">${esc(t.topic)}</strong>
              <p style="font-size:12px;color:#475569;margin:4px 0;">${esc(t.content)}</p>
              <small style="color:#059669;font-weight:600;">Đã tiếp nhận · ${esc(t.at)}</small>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <a class="rail-footer-link" href="pages/ho-tro.html">Mở trang Cẩm nang & Hỗ trợ đầy đủ <i class="fas fa-arrow-right"></i></a>
    `;

    document.getElementById('railSupportForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const f = e.currentTarget;
      const ticket = {
        id: Date.now(),
        name: f.name.value.trim(),
        email: f.email.value.trim(),
        topic: f.topic.value,
        content: f.content.value.trim(),
        at: new Date().toLocaleString('vi-VN')
      };
      const existing = readPortalValue(SUPPORT_KEY, []);
      writePortalValue(SUPPORT_KEY, [ticket, ...existing]);
      renderSupportTool('Đã gửi yêu cầu hỗ trợ thành công! Chúng tôi sẽ phản hồi sớm nhất.');
    });
  };

  const renderTool = tool => {
    if (tool === 'saved') renderSavedTool();
    else if (tool === 'post') renderPostTool();
    else if (tool === 'chat') renderChatTool();
    else renderSupportTool();
  };

  document.querySelectorAll('.rail-item[data-rail-tool]').forEach(btn => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.railTool));
  });
  document.querySelectorAll('.rail-drawer-tab[data-rail-switch]').forEach(btn => {
    btn.addEventListener('click', () => {
      setActiveTabUI(btn.dataset.railSwitch);
      renderTool(btn.dataset.railSwitch);
    });
  });
  closeBtn?.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeDrawer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !backdrop.classList.contains('hidden')) closeDrawer(); });

  bodyEl.addEventListener('click', e => {
    const saveBtn = e.target.closest('[data-rail-save]');
    if (saveBtn) {
      const id = Number(saveBtn.dataset.railSave);
      const saved = getSavedJobIds();
      if (!saved.includes(id)) writePortalValue(PORTAL_KEYS.savedJobs, [...saved, id]);
      renderSavedTool();
      renderJobs(getAllPortalJobs().slice(0, 6));
      return;
    }
    const unsaveBtn = e.target.closest('[data-rail-unsave]');
    if (unsaveBtn) {
      const id = Number(unsaveBtn.dataset.railUnsave);
      const saved = getSavedJobIds().filter(item => item !== id);
      writePortalValue(PORTAL_KEYS.savedJobs, saved);
      renderSavedTool();
      renderJobs(getAllPortalJobs().slice(0, 6));
    }
  });

  document.addEventListener('click', e => {
    if (e.target.closest('.btn-save')) {
      setTimeout(updateSavedBadge, 0);
    }
  });

  updateSavedBadge();
}

function initHandbookCards() {
  const articles = {
    event: {
      cat: 'SỰ KIỆN NGHỀ NGHIỆP',
      title: 'HUTECH IT Career Day 2026 Kết Nối Hơn 2.500 Cơ Hội Việc Làm và Thực Tập',
      intro: 'Ngày hội việc làm Công nghệ thông tin quy tụ hơn 48 doanh nghiệp hàng đầu như FPT Software, VNG, Shopee, Viettel Solutions, KMS Technology và Bosch Vietnam.',
      bullets: [
        'Phỏng vấn trực tiếp 1-1 ngay tại gian hàng doanh nghiệp.',
        'Nhận góp ý chỉnh sửa CV từ các Tech Lead và chuyên gia nhân sự.',
        'Hơn 2.500 cơ hội thực tập có trợ cấp từ 3 đến 10 triệu/tháng cho sinh viên năm 3–4.'
      ]
    },
    cv: {
      cat: 'BÍ KÍP CV IT',
      title: 'Cách Viết CV Thực Tập Sinh IT Chuẩn ATS Vượt Qua Vòng Lọc Hồ Sơ AI',
      intro: 'Một bản CV thực tập IT ấn tượng không cần dài quá 1 trang, nhưng cần trình bày rõ ràng các dự án thực tế và bộ kỹ năng trùng khớp mô tả công việc.',
      bullets: [
        'Đưa phần Kỹ năng (ReactJS, Java, Python, SQL, Git...) lên đầu trang và khớp với JD.',
        'Mô tả 2–3 đồ án nổi bật kèm vai trò cá nhân, công nghệ sử dụng và link GitHub/Demo.',
        'Sử dụng tính năng AI Phân tích độ hợp & Hoàn thiện thư ứng tuyển ngay trên ANDIEM Intern.'
      ]
    },
    interview: {
      cat: 'PHỎNG VẤN KỸ THUẬT',
      title: 'Top 10 Câu Hỏi Phỏng Vấn Frontend, Backend & QA Thường Gặp Nhất 2026',
      intro: 'Chuẩn bị kỹ kiến thức nền tảng và cách trình bày tư duy giải quyết vấn đề sẽ giúp bạn tự tin chinh phục buổi phỏng vấn kỹ thuật đầu tiên.',
      bullets: [
        'Frontend: Event Loop, React Hooks, tối ưu render và responsive layout.',
        'Backend: RESTful API, SQL Indexing/Join, xác thực JWT/Session và xử lý lỗi.',
        'QA/Tester: Viết Test Case, phân biệt Bug Severity vs Priority và Selenium cơ bản.'
      ]
    },
    wiki: {
      cat: 'WIKI CAREER',
      title: 'Hướng Dẫn Quy Trình Thực Tập, Chấm Điểm & Nhận Giấy Xác Nhận Mã QR',
      intro: 'Toàn bộ lộ trình thực tập của sinh viên CNTT HUTECH được quản lý minh bạch từ lúc nộp đơn đến khi nhận giấy xác nhận có mã QR điện tử.',
      bullets: [
        'Bước 1: Hoàn thiện hồ sơ, tải CV và nộp đơn vào vị trí IT phù hợp.',
        'Bước 2: Doanh nghiệp và Giảng viên hướng dẫn theo dõi tiến độ & chấm điểm đánh giá.',
        'Bước 3: Admin cấp Giấy xác nhận hoàn thành thực tập kèm mã QR tra cứu đánh giá trực tuyến.'
      ]
    }
  };

  const openArticle = id => {
    const item = articles[id];
    if (!item) return;
    document.querySelector('.handbook-modal-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.className = 'handbook-modal-backdrop';
    backdrop.innerHTML = `
      <div class="handbook-modal" role="dialog" aria-modal="true">
        <button type="button" class="rail-drawer-close" style="position:absolute;top:14px;right:14px;" aria-label="Đóng">&times;</button>
        <span class="handbook-cat" style="text-align:left;color:#059669;">${item.cat}</span>
        <h3>${item.title}</h3>
        <p>${item.intro}</p>
        <ul>${item.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
          <a href="pages/ho-tro.html" class="btn btn-outline">Xem thêm cẩm nang</a>
          <button type="button" class="btn btn-primary" data-close-handbook>Đóng</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    const close = () => backdrop.remove();
    backdrop.querySelector('.rail-drawer-close')?.addEventListener('click', close);
    backdrop.querySelector('[data-close-handbook]')?.addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  };

  document.querySelectorAll('.handbook-card[data-handbook-id]').forEach(card => {
    card.addEventListener('click', () => openArticle(card.dataset.handbookId));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openArticle(card.dataset.handbookId);
      }
    });
  });
}
