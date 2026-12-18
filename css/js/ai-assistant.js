/**
 * ANDIEM Intern - AI Career Assistant & Smart Matching Engine
 * Hoạt động ngay lập tức với Smart Local AI Engine và hỗ trợ nâng cấp qua Gemini API Key (tùy chọn).
 */
(function () {
  const AI_KEY_STORAGE = 'hutech.aiApiKey';
  const AI_HISTORY_STORAGE = 'hutech.aiChatHistory';

  function getBasePath() {
    return location.pathname.includes('/pages/') ? '' : 'pages/';
  }

  function getStudentProfile() {
    const fallback = {
      name: 'Sinh viên HUTECH',
      major: 'Công nghệ thông tin',
      gpa: '3.2',
      skills: ['JavaScript', 'ReactJS', 'SQL', 'Git'],
      projects: 'Website quản lý tuyển dụng thực tập',
      desiredRole: 'Frontend Developer Intern',
      desiredField: 'Lập trình Web',
      preferredLocation: 'TP. Hồ Chí Minh'
    };
    if (typeof readPortalValue !== 'function') return fallback;

    let profileKey = PORTAL_KEYS.profile;
    try {
      const user = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null');
      if (typeof user?.email === 'string' && user.email.trim()) {
        profileKey = `${PORTAL_KEYS.profile}.${encodeURIComponent(user.email.trim().toLowerCase())}`;
      }
    } catch {
      // Use the shared profile when no valid signed-in user is available.
    }

    const stored = readPortalValue(profileKey, null) || readPortalValue(PORTAL_KEYS.profile, {});
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return fallback;
    const personal = stored['Thông tin cá nhân'] || {};
    const preferences = stored['Nguyện vọng thực tập'] || {};
    const hasPreferences = Object.keys(preferences).length > 0;
    const skills = stored['Kỹ năng'] ?? stored.skills;
    const projects = stored['Dự án'] ?? stored.projects;

    return {
      ...fallback,
      name: personal.fullName || stored.name || fallback.name,
      major: personal.field2 || preferences.field1 || stored.major || fallback.major,
      gpa: personal.field3 || stored.gpa || fallback.gpa,
      skills: skills == null ? fallback.skills : normalizeSkills(skills),
      projects: Array.isArray(projects) ? projects.join('; ') : projects || fallback.projects,
      desiredRole: preferences.field0 || stored.desiredRole || (hasPreferences ? '' : fallback.desiredRole),
      desiredField: preferences.field1 || stored.desiredField || (hasPreferences ? '' : fallback.desiredField),
      preferredLocation: preferences.field2 || stored.preferredLocation || (hasPreferences ? '' : fallback.preferredLocation)
    };
  }

  function normalizeMatchText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9+#.]+/g, ' ')
      .trim();
  }

  function isJobOpen(job) {
    const deadline = String(job?.HanNop || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return true;
    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return deadline >= localDate;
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
    const userSkills = new Set(normalizeSkills(profile.skills).map(normalizeMatchText).filter(Boolean));
    const jobSkills = normalizeSkills(job?.KyNang || []);
    const matched = [];
    const missing = [];

    jobSkills.forEach(skill => {
      const hit = userSkills.has(normalizeMatchText(skill));
      if (hit) matched.push(skill);
      else missing.push(skill);
    });

    const skillRatio = jobSkills.length ? matched.length / jobSkills.length : 0;
    const jobText = normalizeMatchText(`${job?.TieuDe || ''} ${job?.TenLinhVuc || ''}`);
    const rolePreferences = [profile.desiredRole, profile.desiredField]
      .map(normalizeMatchText)
      .filter(Boolean);
    const roleTerms = rolePreferences.flatMap(role => role.split(' ').filter(term =>
      term.length > 2 && !['intern', 'developer', 'thuc', 'tap', 'sinh'].includes(term)
    ));
    const roleMatch = roleTerms.some(term => jobText.includes(term));
    const preferredLocation = normalizeMatchText(profile.preferredLocation);
    const locationMatch = Boolean(preferredLocation && (
      normalizeMatchText(job?.TenTinhThanh).includes(preferredLocation) ||
      job?.HinhThucLamViec === 'TU_XA'
    ));
    const score = Math.round(skillRatio * 70 + (roleMatch ? 20 : 0) + (locationMatch ? 10 : 0));
    const reasons = [];
    if (jobSkills.length) reasons.push(`Khớp ${matched.length}/${jobSkills.length} kỹ năng`);
    if (roleMatch) reasons.push('Đúng lĩnh vực hoặc vị trí mong muốn');
    if (locationMatch) reasons.push('Phù hợp địa điểm hoặc làm việc từ xa');

    let verdict = 'Mức phù hợp tham khảo dựa trên hồ sơ hiện tại và yêu cầu của tin tuyển dụng.';
    if (score >= 85) {
      verdict = 'Rất phù hợp! Hồ sơ của bạn khớp tốt với các yêu cầu của vị trí này.';
    } else if (score < 65) {
      verdict = 'Bạn có thể cải thiện mức phù hợp bằng cách bổ sung các kỹ năng còn thiếu.';
    }

    return { score, matched, missing, verdict, reasons };
  }

  const COVER_LETTER_STYLES = [
    { id: 'formal', label: 'Trang trọng & Chuẩn doanh nghiệp' },
    { id: 'concise', label: 'Súc tích dạng gạch đầu dòng' },
    { id: 'energetic', label: 'Nhiệt huyết & Chủ động (Tech/Startup)' },
    { id: 'impact', label: 'Tập trung dự án & Năng lực thực chiến' },
    { id: 'growth', label: 'Kể chuyện & Định hướng phát triển' },
    { id: 'quick_pitch', label: 'Ngắn gọn gửi nhanh cho HR' }
  ];

  function polishStudentIdea(rawIdea) {
    const cleaned = String(rawIdea || '').replace(/\r\n/g, '\n').trim();
    if (!cleaned) return { text: '', points: [] };
    const points = cleaned
      .split(/\n+|;+|(?<=[.!?])\s+/)
      .map(part => part.replace(/^[-•*\d.)\s]+/, '').replace(/[.]+$/, '').trim())
      .filter(Boolean);
    const normalized = points
      .map(item => item.charAt(0).toUpperCase() + item.slice(1))
      .join('. ');
    return {
      text: normalized ? `${normalized}.` : '',
      points
    };
  }

  function buildLocalCoverLetter(job, profile = getStudentProfile(), options = {}) {
    const name = profile.name || 'Sinh viên Khoa CNTT - HUTECH';
    const major = profile.major || 'Công nghệ thông tin';
    const fit = computeJobFit(job, profile);
    const topSkills = (fit.matched.length ? fit.matched : normalizeSkills(profile.skills)).slice(0, 4).join(', ') || 'lập trình và làm việc nhóm';
    const missingSkills = (fit.missing || []).slice(0, 2).join(', ');
    const { text: polishedIdea, points: ideaPoints } = polishStudentIdea(options.idea);
    const variantIndex = Number.isInteger(options.variantIndex)
      ? ((options.variantIndex % COVER_LETTER_STYLES.length) + COVER_LETTER_STYLES.length) % COVER_LETTER_STYLES.length
      : 0;
    const style = COVER_LETTER_STYLES[variantIndex];

    const defaultProjectLine = profile.projects
      ? `Trong quá trình học tập tại HUTECH, em đã trực tiếp tham gia xây dựng dự án "${profile.projects}", qua đó rèn luyện tư duy giải quyết vấn đề và quy trình làm việc nhóm.`
      : 'Trong quá trình học tập tại HUTECH, em đã tích cực thực hiện nhiều đồ án thực hành, rèn luyện tư duy giải quyết vấn đề và kỹ năng làm việc nhóm.';

    if (style.id === 'concise') {
      const bullets = [];
      bullets.push(`• Học vấn & Kỹ năng: Sinh viên ngành ${major} (HUTECH), thành thạo ${topSkills}.`);
      if (ideaPoints.length) {
        ideaPoints.forEach((pt, idx) => {
          bullets.push(`• Điểm nổi bật #${idx + 1}: ${pt.charAt(0).toUpperCase() + pt.slice(1)}.`);
        });
      } else if (profile.projects) {
        bullets.push(`• Dự án đã thực hiện: ${profile.projects}.`);
      }
      bullets.push(`• Mục tiêu tại ${job.TenDoanhNghiep}: Nhanh chóng hòa nhập nhóm và hoàn thành tốt nhiệm vụ vị trí ${job.TieuDe}.`);

      return `Tiêu đề: Ứng tuyển ${job.TieuDe} - ${name}\n\n` +
        `Kính gửi Anh/Chị Tuyển dụng ${job.TenDoanhNghiep},\n\n` +
        `Em xin gửi hồ sơ ứng tuyển vị trí ${job.TieuDe}. Dưới đây là tóm tắt nhanh về sự phù hợp của em:\n` +
        `${bullets.join('\n')}\n\n` +
        `Rất mong nhận được cơ hội trao đổi thêm trong buổi phỏng vấn.\n` +
        `Trân trọng,\n${name}`;
    }

    if (style.id === 'energetic') {
      const ideaBlock = polishedIdea
        ? `Điều em tự hào nhất muốn chia sẻ ngay với anh/chị là: ${polishedIdea} Em rất mong được mang tinh thần chủ động này vào các dự án thực tế tại ${job.TenDoanhNghiep}.`
        : defaultProjectLine;
      return `Chào Anh/Chị team Tuyển dụng ${job.TenDoanhNghiep},\n\n` +
        `Em là ${name} (${major} – HUTECH). Ngay khi đọc mô tả vị trí ${job.TieuDe}, em thấy đây chính xác là môi trường công nghệ năng động mà em muốn thử sức!\n\n` +
        `${ideaBlock}\n\n` +
        `Với nền tảng ${topSkills}${missingSkills ? ` cùng tinh thần sẵn sàng trau dồi thêm ${missingSkills}` : ''}, em tin mình sẽ bắt nhịp nhanh cùng anh/chị mentor và tạo ra giá trị thực tế cho nhóm.\n\n` +
        `Hy vọng sớm được gặp Anh/Chị trong buổi phỏng vấn gần nhất!\n\n` +
        `Thân mến,\n${name}`;
    }

    if (style.id === 'impact') {
      const ideaSection = ideaPoints.length
        ? ideaPoints.map(pt => `  - ${pt.charAt(0).toUpperCase() + pt.slice(1)}`).join('\n')
        : `  - ${defaultProjectLine}`;
      return `Kính gửi Ban Tuyển dụng – ${job.TenDoanhNghiep},\n\n` +
        `Em là ${name}, sinh viên ngành ${major} (HUTECH), ứng tuyển vị trí ${job.TieuDe}.\n\n` +
        `1) NĂNG LỰC & KINH NGHIỆM THỰC HÀNH:\n${ideaSection}\n\n` +
        `2) KỸ NĂNG KHỚP VỚI YÊU CẦU VỊ TRÍ:\n` +
        `  - Công nghệ sẵn sàng áp dụng: ${topSkills}.\n` +
        `  - Thái độ làm việc: Chủ động, trách nhiệm, tuân thủ tiến độ nhóm.\n\n` +
        `3) CAM KẾT THỰC TẬP:\n` +
        `  - Sẵn sàng tiếp thu góp ý, hoàn thành tốt các task được giao và đồng hành lâu dài nếu có cơ hội.\n\n` +
        `Em xin cảm ơn Anh/Chị đã xem xét hồ sơ và rất mong sớm nhận được phản hồi.\n\n` +
        `Trân trọng,\n${name}`;
    }

    if (style.id === 'growth') {
      const ideaParagraph = polishedIdea
        ? `Hành trình chuẩn bị của em cho vị trí này bắt đầu từ những trải nghiệm thực tế: ${polishedIdea} Em tin rằng các bài toán kỹ thuật tại ${job.TenDoanhNghiep} sẽ giúp em phát huy tối đa những gì đã tích lũy và trưởng thành nhanh chóng.`
        : `${defaultProjectLine} Em mong muốn tìm một môi trường chuyên nghiệp như ${job.TenDoanhNghiep} để tiếp tục thử thách bản thân và phát triển sâu hơn về chuyên môn.`;

      return `Kính gửi Quý Công ty ${job.TenDoanhNghiep},\n\n` +
        `Em tên là ${name}, sinh viên ngành ${major} tại Trường Đại học Công nghệ TP.HCM (HUTECH). Là một người yêu thích công nghệ và luôn tìm kiếm cơ hội cọ xát thực tế, em rất mong muốn được đồng hành cùng đội ngũ của ${job.TenDoanhNghiep} ở vị trí ${job.TieuDe}.\n\n` +
        `${ideaParagraph}\n\n` +
        `Cùng với kiến thức nền tảng về ${topSkills}, em cam kết giữ tinh thần cầu thị, kỷ luật và sẵn sàng học hỏi nhanh các công nghệ mới của dự án.\n\n` +
        `Em xin chân thành cảm ơn và hy vọng được gặp Anh/Chị trong buổi phỏng vấn sắp tới.\n\n` +
        `Kính thư,\n${name}`;
    }

    if (style.id === 'quick_pitch') {
      const ideaLine = polishedIdea
        ? `Điểm mạnh của em: ${polishedIdea}`
        : `Em đã có kinh nghiệm làm đồ án thực tế với ${topSkills}.`;
      return `Chào Anh/Chị ${job.TenDoanhNghiep},\n\n` +
        `Em là ${name} (SV ${major} – HUTECH), gửi CV ứng tuyển nhanh vị trí ${job.TieuDe}.\n` +
        `${ideaLine}\n` +
        `Kỹ năng chính: ${topSkills}. Em có thể đi phỏng vấn và bắt đầu thực tập sớm theo lịch của quý công ty.\n\n` +
        `Rất mong nhận được phản hồi từ Anh/Chị!\n${name}`;
    }

    const formalIdea = polishedIdea
      ? `Về năng lực và định hướng cá nhân: ${polishedIdea}`
      : defaultProjectLine;
    return `Kính gửi Bộ phận Tuyển dụng – ${job.TenDoanhNghiep},\n\n` +
      `Em tên là ${name}, hiện là sinh viên ngành ${major} tại Trường Đại học Công nghệ TP.HCM (HUTECH). Qua tìm hiểu trên cổng thông tin thực tập ANDIEM Intern, em rất ấn tượng với môi trường chuyên nghiệp tại ${job.TenDoanhNghiep} và trân trọng gửi hồ sơ ứng tuyển vào vị trí ${job.TieuDe}.\n\n` +
      `Với nền tảng kiến thức về ${topSkills}, em tin mình có thể nhanh chóng hòa nhập và đóng góp tích cực cho đội ngũ. ${formalIdea}\n\n` +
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
    const jobs = typeof getAllPortalJobs === 'function' ? getAllPortalJobs().filter(isJobOpen) : [];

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

    return `Xin chào! Tôi là **Trợ lý AI ANDIEM Intern** ✨\nTôi có thể giúp bạn:\n• **Gợi ý việc làm** khớp với kỹ năng trong hồ sơ\n• **Đánh giá & chấm điểm CV** chuẩn ATS\n• **Viết thư ứng tuyển** tự động cho từng doanh nghiệp\n• **Luyện phỏng vấn** vị trí thực tập IT\n\nBạn muốn tôi hỗ trợ nội dung nào trước?`;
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
    launcher.title = 'Trợ lý AI ANDIEM Intern';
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
          <button type="button" class="ai-icon-btn" id="aiVoiceReplyToggle" title="Bật/tắt AI trả lời bằng giọng nói" aria-pressed="true"><i class="fas fa-volume-high"></i></button>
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
        <input type="text" id="aiDrawerInput" placeholder="Nhập hoặc bấm mic để nói..." autocomplete="off" />
        <button type="button" class="ai-voice-btn" id="aiVoiceInputBtn" title="Nói câu hỏi bằng giọng nói" aria-label="Nói câu hỏi bằng giọng nói"><i class="fas fa-microphone"></i></button>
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

    const VOICE_PREF_KEY = 'hutech.aiVoiceReply';
    let voiceReplyEnabled = localStorage.getItem(VOICE_PREF_KEY) !== 'false';
    const voiceToggleBtn = document.getElementById('aiVoiceReplyToggle');
    const voiceInputBtn = document.getElementById('aiVoiceInputBtn');
    const drawerInput = document.getElementById('aiDrawerInput');

    const syncVoiceToggleUI = () => {
      if (!voiceToggleBtn) return;
      voiceToggleBtn.setAttribute('aria-pressed', String(voiceReplyEnabled));
      voiceToggleBtn.classList.toggle('muted', !voiceReplyEnabled);
      voiceToggleBtn.innerHTML = voiceReplyEnabled
        ? '<i class="fas fa-volume-high"></i>'
        : '<i class="fas fa-volume-xmark"></i>';
      voiceToggleBtn.title = voiceReplyEnabled
        ? 'AI đang bật trả lời giọng nói (bấm để tắt)'
        : 'AI đang tắt trả lời giọng nói (bấm để bật)';
    };
    syncVoiceToggleUI();

    const stripSpeechMarkdown = (text) => String(text || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/[•👉✨✍️🤖🎯💡]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const speakText = (rawText) => {
      if (!('speechSynthesis' in window)) return;
      const plain = stripSpeechMarkdown(rawText);
      if (!plain) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(plain);
      utterance.lang = 'vi-VN';
      utterance.rate = 1.02;
      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find(v => (v.lang || '').toLowerCase().startsWith('vi'));
      if (viVoice) utterance.voice = viVoice;
      window.speechSynthesis.speak(utterance);
    };

    const renderMessages = () => {
      messagesEl.innerHTML = history.map((item, idx) => `
        <div class="ai-msg ${item.role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}">
          <div>${formatRichText(item.text)}</div>
          ${item.role !== 'user' && 'speechSynthesis' in window
            ? `<button type="button" class="ai-speak-btn" data-speak-index="${idx}" title="Nghe câu trả lời"><i class="fas fa-volume-high"></i> Nghe</button>`
            : ''}
        </div>
      `).join('');
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };
    renderMessages();

    messagesEl.addEventListener('click', (event) => {
      const speakBtn = event.target.closest('[data-speak-index]');
      if (!speakBtn) return;
      const item = history[Number(speakBtn.dataset.speakIndex)];
      if (item?.text) speakText(item.text);
    });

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
        const contextPrompt = `Bạn là Trợ lý AI Hướng nghiệp ANDIEM Intern. Trả lời ngắn gọn, thân thiện bằng tiếng Việt.\nHồ sơ sinh viên: ${JSON.stringify(profile)}\nMột số tin tuyển dụng hiện có: ${jobs}\nCâu hỏi của người dùng: ${clean}`;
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
      if (voiceReplyEnabled) speakText(reply);
    };

    voiceToggleBtn?.addEventListener('click', () => {
      voiceReplyEnabled = !voiceReplyEnabled;
      localStorage.setItem(VOICE_PREF_KEY, String(voiceReplyEnabled));
      if (!voiceReplyEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      syncVoiceToggleUI();
    });

    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;
    const setListeningState = (listening) => {
      isListening = listening;
      voiceInputBtn?.classList.toggle('listening', listening);
      if (voiceInputBtn) {
        voiceInputBtn.innerHTML = listening
          ? '<i class="fas fa-stop"></i>'
          : '<i class="fas fa-microphone"></i>';
        voiceInputBtn.title = listening ? 'Dừng ghi âm' : 'Nói câu hỏi bằng giọng nói';
      }
      if (drawerInput) {
        drawerInput.placeholder = listening
          ? 'Đang nghe... hãy nói câu hỏi của bạn'
          : 'Nhập hoặc bấm mic để nói...';
      }
    };

    voiceInputBtn?.addEventListener('click', () => {
      if (!SpeechRecognitionCtor) {
        history.push({ role: 'ai', text: 'Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bạn hãy dùng Chrome hoặc Edge mới nhất, hoặc nhập câu hỏi trực tiếp nhé.' });
        renderMessages();
        return;
      }
      if (isListening && recognition) {
        recognition.stop();
        return;
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      recognition = new SpeechRecognitionCtor();
      recognition.lang = 'vi-VN';
      recognition.interimResults = true;
      recognition.continuous = false;
      let finalTranscript = '';

      recognition.onstart = () => setListeningState(true);
      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalTranscript += `${piece} `;
          else interim += piece;
        }
        if (drawerInput) drawerInput.value = (finalTranscript || interim).trim();
      };
      recognition.onerror = (event) => {
        setListeningState(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          history.push({ role: 'ai', text: 'Bạn chưa cấp quyền Micro cho trình duyệt. Hãy bật quyền Micro để nói chuyện với Trợ lý AI.' });
          renderMessages();
        }
      };
      recognition.onend = () => {
        const spoken = (finalTranscript || drawerInput?.value || '').trim();
        setListeningState(false);
        if (spoken) {
          if (drawerInput) drawerInput.value = '';
          sendPrompt(spoken);
        }
      };
      recognition.start();
    });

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
    let currentRole = null;
    try { currentRole = JSON.parse(localStorage.getItem('HUTECH IT_user') || 'null')?.role || null; } catch { currentRole = null; }
    if (currentRole && currentRole !== 'student') return;
    const box = document.createElement('div');
    box.id = 'aiJobFitBox';
    box.className = 'company-box ai-panel-card';
    box.innerHTML = `
      <div class="ai-panel-head">
        <span class="ai-pill"><i class="fas fa-wand-magic-sparkles"></i> AI Phân tích độ hợp</span>
        <strong class="ai-fit-score">${fit.score}%</strong>
      </div>
      <p class="ai-fit-verdict">${escapeHTML(fit.verdict)}</p>
      ${fit.reasons.length ? `<p class="ai-fit-reasons">${fit.reasons.map(escapeHTML).join(' · ')}</p>` : ''}
      <div class="ai-skill-breakdown">
        ${fit.matched.length ? `<div class="ai-skill-row"><span>Đã khớp:</span> ${fit.matched.map(s => `<em class="ai-tag-ok">${escapeHTML(s)}</em>`).join('')}</div>` : ''}
        ${fit.missing.length ? `<div class="ai-skill-row"><span>Nên bổ sung:</span> ${fit.missing.map(s => `<em class="ai-tag-miss">${escapeHTML(s)}</em>`).join('')}</div>` : ''}
      </div>
      <div class="ai-cover-idea-wrap" style="margin-top:12px;">
        <label for="aiCoverIdeaInput" style="display:block;font-size:12.5px;font-weight:700;color:#334155;margin-bottom:6px;">
          Ý tưởng / nội dung bạn muốn đưa vào thư
        </label>
        <div class="ai-idea-chips">
          <button type="button" class="ai-idea-chip" data-idea-chip="Em đã hoàn thành đồ án web thực tế tại HUTECH, biết làm việc nhóm qua Git.">+ Đồ án HUTECH</button>
          <button type="button" class="ai-idea-chip" data-idea-chip="Em có thể thực tập full-time 3-4 tháng và sẵn sàng học hỏi công nghệ mới.">+ Thực tập 3-4 tháng</button>
          <button type="button" class="ai-idea-chip" data-idea-chip="Em nắm vững nền tảng ${escapeHTML((job.KyNang || ['CNTT']).slice(0, 2).join(', '))} và mong muốn đóng góp vào dự án thực tế.">+ Kỹ năng khớp JD</button>
        </div>
        <textarea id="aiCoverIdeaInput" class="form-control" rows="4" placeholder="Nhập vài ý chính về dự án, kỹ năng hoặc mục tiêu của bạn..."></textarea>
      </div>
      <button type="button" id="aiGenerateCoverBtn" class="btn btn-primary" style="width:100%;margin-top:10px;">
        <i class="fas fa-wand-magic-sparkles"></i> AI Hoàn thiện thư từ ý tưởng
      </button>
      <div id="aiCoverResult" class="ai-cover-result hidden">
        <div id="aiCoverStyleBadge" style="font-size:11.5px;font-weight:700;color:#047857;margin-bottom:6px;"></div>
        <textarea id="aiCoverText" class="form-control" rows="8"></textarea>
        <div class="ai-cover-actions">
          <button type="button" id="aiCopyCoverBtn" class="btn btn-outline">
            <i class="fas fa-copy"></i> Sao chép thư
          </button>
          <button type="button" id="aiUseCoverApplyBtn" class="btn btn-primary">
            <i class="fas fa-paper-plane"></i> Dùng để ứng tuyển
          </button>
        </div>
      </div>
    `;
    sidebar.prepend(box);

    let coverVariantIndex = -1;
    let lastGeneratedLetter = '';

    document.getElementById('aiGenerateCoverBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const resultWrap = document.getElementById('aiCoverResult');
      const textarea = document.getElementById('aiCoverText');
      const ideaInput = document.getElementById('aiCoverIdeaInput');
      const styleBadge = document.getElementById('aiCoverStyleBadge');
      const studentIdea = (ideaInput?.value || '').trim();

      coverVariantIndex = (coverVariantIndex + 1) % COVER_LETTER_STYLES.length;
      const chosenStyle = COVER_LETTER_STYLES[coverVariantIndex];

      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> AI đang hoàn thiện thư...';

      let letter = null;
      try {
        const profile = getStudentProfile();
        const ideaPrompt = studentIdea
          ? `Ý tưởng và nội dung chính do sinh viên cung cấp (BẮT BUỘC lồng ghép đầy đủ và viết lại mượt mà): "${studentIdea}".`
          : 'Sinh viên chưa nhập ý tưởng riêng, hãy dựa vào hồ sơ để viết hoàn chỉnh.';
        letter = await callGeminiIfConfigured(
          `Viết thư ứng tuyển (Cover Letter) bằng tiếng Việt theo phong cách #${coverVariantIndex + 1} "${chosenStyle.label}" (khác biệt hoàn toàn về bố cục, lời mở đầu và giọng văn so với các phiên bản trước) cho sinh viên HUTECH (${profile.name || 'Sinh viên'}, ngành ${profile.major || 'CNTT'}, kỹ năng: ${normalizeSkills(profile.skills).join(', ')}) ứng tuyển vị trí "${job.TieuDe}" tại "${job.TenDoanhNghiep}". ${ideaPrompt}`
        );
      } catch {}

      if (!letter || letter.trim() === lastGeneratedLetter.trim()) {
        await new Promise(r => setTimeout(r, 260));
        letter = buildLocalCoverLetter(job, getStudentProfile(), {
          idea: studentIdea,
          variantIndex: coverVariantIndex
        });
        if (letter.trim() === lastGeneratedLetter.trim()) {
          coverVariantIndex = (coverVariantIndex + 1) % COVER_LETTER_STYLES.length;
          letter = buildLocalCoverLetter(job, getStudentProfile(), {
            idea: studentIdea,
            variantIndex: coverVariantIndex
          });
        }
      }

      lastGeneratedLetter = letter;
      const activeStyle = COVER_LETTER_STYLES[coverVariantIndex];
      if (styleBadge) {
        styleBadge.innerHTML = `<i class="fas fa-palette"></i> Kiểu ${coverVariantIndex + 1}/${COVER_LETTER_STYLES.length}: ${escapeHTML(activeStyle.label)}`;
      }
      textarea.value = letter;
      resultWrap.classList.remove('hidden');
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-rotate-right"></i> Tạo lại thư kiểu khác';
    });

    box.querySelectorAll('[data-idea-chip]').forEach(chip => {
      chip.addEventListener('click', () => {
        const ideaInput = document.getElementById('aiCoverIdeaInput');
        if (!ideaInput) return;
        const current = ideaInput.value.trim();
        const add = chip.dataset.ideaChip;
        ideaInput.value = current ? `${current} ${add}` : add;
        ideaInput.focus();
      });
    });

    document.getElementById('aiUseCoverApplyBtn')?.addEventListener('click', () => {
      const applyBtn = document.getElementById('applyJobBtn');
      if (applyBtn) applyBtn.click();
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

  window.HutechAI = { computeJobFit, buildLocalCoverLetter, analyzeCV, isJobOpen };

  document.addEventListener('DOMContentLoaded', () => {
    injectFloatingWidget();
    initJobDetailAI();
    initCvReviewerAI();
  });
})();

