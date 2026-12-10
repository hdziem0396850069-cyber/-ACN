/**
 * HUTECH IT Intern - AI Career Assistant & Smart Matching Engine
 * Hoạt động ngay lập tức với Smart Local AI Engine và hỗ trợ nâng cấp qua Gemini API Key (tùy chọn).
 */
(function () {
  const AI_KEY_STORAGE = 'hutech.aiApiKey';
  const AI_HISTORY_STORAGE = 'hutech.aiChatHistory';

  function getBasePath() {
    return location.pathname.includes('/pages/') ? '' : 'pages/';
  }

  function getStudentProfile() {
    if (typeof readPortalValue !== 'function') return {};
    return readPortalValue(PORTAL_KEYS.profile, {
      name: 'Sinh viên HUTECH',
      major: 'Công nghệ thông tin',
      gpa: '3.2',
      skills: ['JavaScript', 'ReactJS', 'SQL', 'Git'],
      projects: 'Website quản lý tuyển dụng thực tập'
    });
  }

  function normalizeSkills(skills) {
    if (!Array.isArray(skills)) {
      if (typeof skills === 'string') {
        return skills.split(/[,·;]/).map(s => s.trim()).filter(Boolean);
      }
      return [];
    }
    return skills.map(s => String(s).trim()).filter(Boolean);
  }

  function computeJobFit(job, profile = getStudentProfile()) {
    const userSkills = normalizeSkills(profile.skills).map(s => s.toLowerCase());
    const jobSkills = normalizeSkills(job?.KyNang || []);
    const matched = [];
    const missing = [];

    jobSkills.forEach(skill => {
      const lower = skill.toLowerCase();
      const hit = userSkills.some(u => u.includes(lower) || lower.includes(u));
      if (hit) matched.push(skill);
      else missing.push(skill);
    });

    const skillRatio = jobSkills.length ? matched.length / jobSkills.length : 0.65;
    let score = Math.round(48 + skillRatio * 42);
    if (job.CoLuong) score += 4;
    const major = String(profile.major || '').toLowerCase();
    const field = String(job.TenLinhVuc || '').toLowerCase();
    if (major && (major.includes('công nghệ thông tin') || major.includes('phần mềm') || field.includes('web'))) {
      score += 4;
    }
    score = Math.max(42, Math.min(98, score));

    let verdict = 'Khá phù hợp — bạn đã có nền tảng tốt, chỉ cần ôn thêm một vài kỹ năng.';
    if (score >= 85) {
      verdict = 'Rất phù hợp! Kỹ năng của bạn khớp gần như toàn bộ yêu cầu của vị trí này.';
    } else if (score < 65) {
      verdict = 'Tiềm năng mở rộng — bạn nên bổ sung thêm các kỹ năng còn thiếu trước khi phỏng vấn.';
    }

    return { score, matched, missing, verdict };
  }

  function buildLocalCoverLetter(job, profile = getStudentProfile()) {
    const name = profile.name || 'Sinh viên Khoa CNTT - HUTECH';
    const major = profile.major || 'Công nghệ thông tin';
    const fit = computeJobFit(job, profile);
    const topSkills = (fit.matched.length ? fit.matched : normalizeSkills(profile.skills)).slice(0, 4).join(', ') || 'lập trình và làm việc nhóm';
    const projectLine = profile.projects
      ? `Trong quá trình học tập tại HUTECH, em đã trực tiếp tham gia xây dựng dự án "${profile.projects}", qua đó rèn luyện tư duy giải quyết vấn đề và quy trình làm việc nhóm với Git.`
      : 'Trong quá trình học tập tại HUTECH, em đã tích cực thực hiện nhiều đồ án thực hành, rèn luyện tư duy giải quyết vấn đề và kỹ năng làm việc nhóm.';

    return `Kính gửi Bộ phận Tuyển dụng – ${job.TenDoanhNghiep},\n\n` +
      `Em tên là ${name}, hiện là sinh viên ngành ${major} tại Trường Đại học Công nghệ TP.HCM (HUTECH). Qua tìm hiểu trên cổng thông tin thực tập HUTECH IT Intern, em rất ấn tượng với môi trường chuyên nghiệp tại ${job.TenDoanhNghiep} và mong muốn ứng tuyển vào vị trí ${job.TieuDe}.\n\n` +
      `Với nền tảng kiến thức về ${topSkills}, em tin mình có thể nhanh chóng hòa nhập và đóng góp tích cực cho đội ngũ. ${projectLine}\n\n` +
      `Em rất mong có cơ hội được tham gia buổi phỏng vấn để trao đổi cụ thể hơn về định hướng phát triển và sự phù hợp của bản thân với quý công ty.\n\n` +
      `Trân trọng,\n${name}`;
  }

  function analyzeCV(cv, profile = getStudentProfile()) {
    const skills = normalizeSkills(profile.skills);
    const gpa = parseFloat(profile.gpa || '3.2');
    let score = 62;
    const strengths = [];
    const improvements = [];

    if (skills.length >= 4) {
      score += 14;
      strengths.push(`Liệt kê tốt ${skills.length} kỹ năng chuyên môn (${skills.slice(0, 4).join(', ')}).`);
    } else {
      improvements.push('Nên bổ sung ít nhất 4–6 kỹ năng kỹ thuật (ví dụ: Git, SQL, ReactJS hoặc Java) để tăng tỷ lệ qua bộ lọc ATS.');
    }

    if (!Number.isNaN(gpa) && gpa >= 3.0) {
      score += 10;
      strengths.push(`Điểm trung bình GPA ${gpa.toFixed(2)}/4.0 là điểm cộng tốt với nhà tuyển dụng.`);
    } else {
      improvements.push('Nếu GPA chưa cao, hãy nhấn mạnh các đồ án thực tế hoặc chứng chỉ chuyên môn.');
    }

    if (profile.projects && String(profile.projects).trim().length > 10) {
      score += 10;
      strengths.push('Có mô tả dự án thực tế giúp chứng minh năng lực triển khai.');
    } else {
      improvements.push('Thêm 1–2 dự án kèm đường dẫn GitHub và vai trò cụ thể của bạn trong nhóm.');
    }

    if (cv?.type === 'PDF') {
      score += 4;
      strengths.push('Định dạng PDF chuyên nghiệp, giữ nguyên bố cục khi nhà tuyển dụng xem.');
    } else {
      improvements.push('Nên xuất thêm một bản PDF chuẩn ATS để nộp cho các doanh nghiệp lớn.');
    }

    score = Math.min(97, score);
    return { score, strengths, improvements };
  }

  async function callGeminiIfConfigured(prompt) {
    const apiKey = localStorage.getItem(AI_KEY_STORAGE)?.trim();
    if (!apiKey) return null;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
      })
    });
    if (!response.ok) throw new Error(`Gemini API HTTP ${response.status}`);
    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  }

  function generateLocalAssistantReply(query) {
    const q = String(query || '').toLowerCase();
    const profile = getStudentProfile();
    const jobs = typeof getAllPortalJobs === 'function' ? getAllPortalJobs() : [];

    if (q.includes('việc') || q.includes('gợi ý') || q.includes('phù hợp') || q.includes('thực tập') || q.includes('tìm')) {
      const ranked = jobs
        .map(j => ({ job: j, fit: computeJobFit(j, profile) }))
        .sort((a, b) => b.fit.score - a.fit.score)
        .slice(0, 3);
      if (!ranked.length) return 'Hiện chưa có tin tuyển dụng nào trong hệ thống.';
      const lines = ranked.map((r, i) =>
        `${i + 1}. **${r.job.TieuDe}** tại **${r.job.TenDoanhNghiep}** (${r.job.TenTinhThanh}) — Độ hợp AI: **${r.fit.score}%**\n   👉 [Xem chi tiết](pages/chi-tiet-tin.html?id=${r.job.MaTin})`
      ).join('\n');
      return `Dựa trên hồ sơ kỹ năng của bạn (${normalizeSkills(profile.skills).slice(0, 4).join(', ') || 'CNTT'}), AI đề xuất top 3 vị trí phù hợp nhất:\n\n${lines}`;
    }

    if (q.includes('cv') || q.includes('hồ sơ') || q.includes('sửa') || q.includes('đánh giá')) {
      const review = analyzeCV({ type: 'PDF' }, profile);
      return `📊 **Đánh giá nhanh hồ sơ của bạn: ${review.score}/100 điểm**\n\n` +
        `✅ **Điểm mạnh:**\n• ${review.strengths.join('\n• ')}\n\n` +
        `💡 **Gợi ý cải thiện:**\n• ${review.improvements.length ? review.improvements.join('\n• ') : 'Hồ sơ của bạn đã rất đầy đủ, bạn có thể tự tin ứng tuyển ngay!'}\n\n` +
        `👉 Bạn có thể mở trang [Quản lý CV](pages/cv.html) để chạy phân tích chi tiết từng CV.`;
    }

    if (q.includes('phỏng vấn') || q.includes('câu hỏi') || q.includes('interview')) {
      return `🎯 **Bộ câu hỏi luyện phỏng vấn Intern IT phổ biến:**\n\n` +
        `1. *Giới thiệu về đồ án tâm đắc nhất của bạn và khó khăn kỹ thuật đã giải quyết?*\n` +
        `   ↳ **Mẹo:** Trả lời theo mô hình STAR (Tình huống – Nhiệm vụ – Hành động – Kết quả kèm số liệu).\n` +
        `2. *Sự khác biệt giữa REST API và GraphQL / SQL và NoSQL là gì?*\n` +
        `3. *Khi gặp bug không tự xử lý được trong team, bạn sẽ làm gì?*\n\n` +
        `Bạn muốn luyện sâu hơn cho vị trí **Frontend**, **Backend**, hay **Data/AI**?`;
    }

    if (q.includes('thư') || q.includes('cover letter') || q.includes('ứng tuyển')) {
      const topJob = jobs[0];
      if (topJob) {
        return `✍️ Bạn có thể mở bất kỳ tin tuyển dụng nào (ví dụ: [${topJob.TieuDe}](pages/chi-tiet-tin.html?id=${topJob.MaTin})) và bấm **"AI Viết thư ứng tuyển"** để tạo thư cá nhân hóa theo đúng công ty và kỹ năng của bạn!`;
      }
    }

    return `Xin chào! Tôi là **Trợ lý AI HUTECH Intern** ✨\nTôi có thể giúp bạn:\n• **Gợi ý việc làm** khớp với kỹ năng trong hồ sơ\n• **Đánh giá & chấm điểm CV** chuẩn ATS\n• **Viết thư ứng tuyển** tự động cho từng doanh nghiệp\n• **Luyện phỏng vấn** vị trí thực tập IT\n\nBạn muốn tôi hỗ trợ nội dung nào trước?`;
  }

  function resolvePortalUrl(url) {
    const clean = String(url || '').trim();
    if (!clean || /^https?:\/\//i.test(clean)) return clean;
    const inPages = location.pathname.toLowerCase().includes('/pages/');
    const normalized = clean.replace(/^(\.\.\/)?(pages\/)?/, '');
    return inPages ? normalized : `pages/${normalized}`;
  }

  function formatRichText(text) {
    const escaped = escapeHTML(text);
    return escaped
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => `<a href="${resolvePortalUrl(url)}" class="ai-inline-link">${label}</a>`)
      .replace(/\n/g, '<br>');
  }

  function injectFloatingWidget() {
    if (document.getElementById('hutechAiLauncher')) return;

    const launcher = document.createElement('button');
    launcher.id = 'hutechAiLauncher';
    launcher.className = 'ai-fab';
    launcher.type = 'button';
    launcher.title = 'Trợ lý AI HUTECH Intern';
    launcher.setAttribute('aria-label', 'Mở Trợ lý AI');
    launcher.innerHTML = `<i class="fas fa-wand-magic-sparkles"></i><span>Trợ lý AI</span>`;

    const drawer = document.createElement('section');
    drawer.id = 'hutechAiDrawer';
    drawer.className = 'ai-drawer hidden';
    drawer.setAttribute('aria-label', 'Trợ lý AI Hướng nghiệp');
    drawer.innerHTML = `
      <div class="ai-drawer-header">
        <div class="ai-drawer-title">
          <span class="ai-drawer-icon"><i class="fas fa-robot"></i></span>
          <div>
            <strong>HUTECH AI Assistant</strong>
            <small id="aiModeLabel">Smart AI Engine · Sẵn sàng</small>
          </div>
        </div>
        <div class="ai-drawer-actions">
          <button type="button" class="ai-icon-btn" id="aiSettingsBtn" title="Cấu hình Gemini API Key"><i class="fas fa-key"></i></button>
          <button type="button" class="ai-icon-btn" id="aiCloseBtn" title="Đóng"><i class="fas fa-times"></i></button>
        </div>
      </div>
      <div class="ai-api-bar hidden" id="aiApiBar">
        <input type="password" id="aiApiKeyInput" class="form-control" placeholder="Dán Gemini API Key (tùy chọn)..." />
        <button type="button" class="btn btn-primary" id="aiSaveKeyBtn">Lưu</button>
      </div>
      <div class="ai-drawer-messages" id="aiDrawerMessages"></div>
      <div class="ai-quick-prompts" id="aiQuickPrompts">
        <button type="button" data-prompt="Gợi ý việc làm phù hợp với tôi">Gợi ý việc làm</button>
        <button type="button" data-prompt="Đánh giá hồ sơ và CV của tôi">Đánh giá CV</button>
        <button type="button" data-prompt="Luyện phỏng vấn thực tập IT">Luyện phỏng vấn</button>
      </div>
      <form class="ai-drawer-form" id="aiDrawerForm">
        <input type="text" id="aiDrawerInput" placeholder="Hỏi AI về việc làm, CV, phỏng vấn..." autocomplete="off" />
        <button type="submit" aria-label="Gửi"><i class="fas fa-paper-plane"></i></button>
      </form>
    `;

    document.body.append(launcher, drawer);

    const messagesEl = document.getElementById('aiDrawerMessages');
    const apiBar = document.getElementById('aiApiBar');
    const apiInput = document.getElementById('aiApiKeyInput');
    const modeLabel = document.getElementById('aiModeLabel');

    const updateModeLabel = () => {
      const hasKey = Boolean(localStorage.getItem(AI_KEY_STORAGE)?.trim());
      modeLabel.textContent = hasKey ? 'Gemini AI · Đã kết nối' : 'Smart AI Engine · Sẵn sàng';
    };
    updateModeLabel();

    let history = [];
    try {
      history = JSON.parse(localStorage.getItem(AI_HISTORY_STORAGE) || '[]');
    } catch { history = []; }
    if (!Array.isArray(history) || !history.length) {
      history = [{ role: 'ai', text: generateLocalAssistantReply('xin chào') }];
    }

    const renderMessages = () => {
      messagesEl.innerHTML = history.map(item => `
        <div class="ai-msg ${item.role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}">
          ${formatRichText(item.text)}
        </div>
      `).join('');
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };
    renderMessages();

    const sendPrompt = async (promptText) => {
      const clean = String(promptText || '').trim();
      if (!clean) return;
      history.push({ role: 'user', text: clean });
      renderMessages();

      const typingEl = document.createElement('div');
      typingEl.className = 'ai-msg ai-msg-bot ai-typing';
      typingEl.textContent = 'AI đang phân tích...';
      messagesEl.appendChild(typingEl);
      messagesEl.scrollTop = messagesEl.scrollHeight;

      let reply = null;
      try {
        const profile = getStudentProfile();
        const jobs = (typeof getAllPortalJobs === 'function' ? getAllPortalJobs() : []).slice(0, 6)
          .map(j => `${j.TieuDe} - ${j.TenDoanhNghiep} (${j.TenTinhThanh}, kỹ năng: ${(j.KyNang || []).join(', ')})`).join('; ');
        const contextPrompt = `Bạn là Trợ lý AI Hướng nghiệp HUTECH IT Intern. Trả lời ngắn gọn, thân thiện bằng tiếng Việt.\nHồ sơ sinh viên: ${JSON.stringify(profile)}\nMột số tin tuyển dụng hiện có: ${jobs}\nCâu hỏi của người dùng: ${clean}`;
        reply = await callGeminiIfConfigured(contextPrompt);
      } catch (err) {
        console.warn('Gemini fallback to local AI:', err);
      }

      if (!reply) {
        await new Promise(r => setTimeout(r, 320));
        reply = generateLocalAssistantReply(clean);
      }

      typingEl.remove();
      history.push({ role: 'ai', text: reply });
      if (history.length > 20) history = history.slice(-20);
      localStorage.setItem(AI_HISTORY_STORAGE, JSON.stringify(history));
      renderMessages();
    };

    launcher.addEventListener('click', () => {
      drawer.classList.toggle('hidden');
      if (!drawer.classList.contains('hidden')) {
        document.getElementById('aiDrawerInput')?.focus();
      }
    });

    document.getElementById('aiCloseBtn').addEventListener('click', () => drawer.classList.add('hidden'));
    document.getElementById('aiSettingsBtn').addEventListener('click', () => {
      apiBar.classList.toggle('hidden');
      apiInput.value = localStorage.getItem(AI_KEY_STORAGE) || '';
    });
    document.getElementById('aiSaveKeyBtn').addEventListener('click', () => {
      const val = apiInput.value.trim();
      if (val) localStorage.setItem(AI_KEY_STORAGE, val);
      else localStorage.removeItem(AI_KEY_STORAGE);
      updateModeLabel();
      apiBar.classList.add('hidden');
    });

    document.querySelectorAll('#aiQuickPrompts button').forEach(btn => {
      btn.addEventListener('click', () => sendPrompt(btn.dataset.prompt));
    });

    document.getElementById('aiDrawerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('aiDrawerInput');
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      sendPrompt(val);
    });
  }

  function initJobDetailAI() {
    const container = document.getElementById('detail-container');
    if (!container || typeof job === 'undefined') return;
    const sidebar = container.querySelector('.detail-sidebar');
    if (!sidebar || document.getElementById('aiJobFitBox')) return;

    const fit = computeJobFit(job);
    const box = document.createElement('div');
    box.id = 'aiJobFitBox';
    box.className = 'company-box ai-panel-card';
    box.innerHTML = `
      <div class="ai-panel-head">
        <span class="ai-pill"><i class="fas fa-wand-magic-sparkles"></i> AI Phân tích độ hợp</span>
        <strong class="ai-fit-score">${fit.score}%</strong>
      </div>
      <p class="ai-fit-verdict">${escapeHTML(fit.verdict)}</p>
      <div class="ai-skill-breakdown">
        ${fit.matched.length ? `<div class="ai-skill-row"><span>Đã khớp:</span> ${fit.matched.map(s => `<em class="ai-tag-ok">${escapeHTML(s)}</em>`).join('')}</div>` : ''}
        ${fit.missing.length ? `<div class="ai-skill-row"><span>Nên bổ sung:</span> ${fit.missing.map(s => `<em class="ai-tag-miss">${escapeHTML(s)}</em>`).join('')}</div>` : ''}
      </div>
      <button type="button" id="aiGenerateCoverBtn" class="btn btn-primary" style="width:100%;margin-top:12px;">
        <i class="fas fa-sparkles"></i> AI Viết thư ứng tuyển
      </button>
      <div id="aiCoverResult" class="ai-cover-result hidden">
        <textarea id="aiCoverText" class="form-control" rows="7"></textarea>
        <button type="button" id="aiCopyCoverBtn" class="btn btn-outline" style="width:100%;margin-top:8px;">
          <i class="fas fa-copy"></i> Sao chép thư
        </button>
      </div>
    `;
    sidebar.prepend(box);

    document.getElementById('aiGenerateCoverBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const resultWrap = document.getElementById('aiCoverResult');
      const textarea = document.getElementById('aiCoverText');
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> AI đang soạn thư...';

      let letter = null;
      try {
        const profile = getStudentProfile();
        letter = await callGeminiIfConfigured(
          `Viết thư ứng tuyển (Cover Letter) ngắn gọn, chuyên nghiệp bằng tiếng Việt cho sinh viên HUTECH (${profile.name || 'Sinh viên'}, ngành ${profile.major || 'CNTT'}, kỹ năng: ${normalizeSkills(profile.skills).join(', ')}) ứng tuyển vị trí "${job.TieuDe}" tại "${job.TenDoanhNghiep}".`
        );
      } catch {}

      if (!letter) {
        await new Promise(r => setTimeout(r, 300));
        letter = buildLocalCoverLetter(job);
      }

      textarea.value = letter;
      resultWrap.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-rotate-right"></i> Tạo lại thư ứng tuyển';
    });

    document.getElementById('aiCopyCoverBtn').addEventListener('click', async (e) => {
      const textarea = document.getElementById('aiCoverText');
      try {
        await navigator.clipboard.writeText(textarea.value);
        e.currentTarget.innerHTML = '<i class="fas fa-check"></i> Đã sao chép!';
        setTimeout(() => {
          e.currentTarget.innerHTML = '<i class="fas fa-copy"></i> Sao chép thư';
        }, 1800);
      } catch {
        textarea.select();
      }
    });
  }

  function initCvReviewerAI() {
    const grid = document.querySelector('.cv-grid');
    if (!grid || document.getElementById('aiCvReviewPanel')) return;

    const wrapper = grid.parentElement;
    const panel = document.createElement('section');
    panel.id = 'aiCvReviewPanel';
    panel.className = 'ai-cv-panel';
    panel.innerHTML = `
      <div class="ai-cv-panel-head">
        <div>
          <span class="ai-pill"><i class="fas fa-wand-magic-sparkles"></i> AI Đánh giá & Chấm điểm CV</span>
          <h3>Kiểm tra mức độ sẵn sàng của CV trước khi nộp</h3>
          <p>AI phân tích kỹ năng, GPA, dự án và định dạng CV theo chuẩn ATS tuyển dụng IT.</p>
        </div>
        <button type="button" class="btn btn-primary" id="runAiCvReviewBtn">
          <i class="fas fa-magnifying-glass-chart"></i> Phân tích CV ngay
        </button>
      </div>
      <div id="aiCvReviewOutput" class="ai-cv-output hidden"></div>
    `;
    wrapper.prepend(panel);

    document.getElementById('runAiCvReviewBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const output = document.getElementById('aiCvReviewOutput');
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang chấm điểm...';

      const cvs = typeof readPortalValue === 'function' ? readPortalValue(PORTAL_KEYS.cvs, []) : [];
      const activeCv = cvs.find(c => c.default) || cvs[0] || { name: 'CV Mặc định', type: 'PDF' };
      const review = analyzeCV(activeCv);

      await new Promise(r => setTimeout(r, 350));

      output.innerHTML = `
        <div class="ai-cv-score-row">
          <div class="ai-cv-score-badge">
            <strong>${review.score}</strong><span>/100</span>
          </div>
          <div>
            <h4>Kết quả phân tích: ${escapeHTML(activeCv.name || 'CV của bạn')}</h4>
            <p>${review.score >= 85 ? 'CV rất ấn tượng, sẵn sàng ứng tuyển các doanh nghiệp lớn!' : 'CV đạt mức khá, nên bổ sung thêm các điểm dưới đây để tăng tỷ lệ phỏng vấn.'}</p>
          </div>
        </div>
        <div class="ai-cv-columns">
          <div class="ai-cv-col ok">
            <h5><i class="fas fa-circle-check"></i> Điểm mạnh</h5>
            <ul>${review.strengths.map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
          </div>
          <div class="ai-cv-col warn">
            <h5><i class="fas fa-lightbulb"></i> Gợi ý cải thiện</h5>
            <ul>${(review.improvements.length ? review.improvements : ['Không có điểm cần khắc phục thêm.']).map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
          </div>
        </div>
      `;
      output.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-rotate-right"></i> Phân tích lại';
    });
  }

  window.HutechAI = { computeJobFit, buildLocalCoverLetter, analyzeCV };

  document.addEventListener('DOMContentLoaded', () => {
    injectFloatingWidget();
    initJobDetailAI();
    initCvReviewerAI();
  });
})();

