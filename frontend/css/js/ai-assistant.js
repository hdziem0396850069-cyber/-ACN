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

  const KNOWN_IT_SKILLS = [
    'JavaScript', 'TypeScript', 'ReactJS', 'React', 'Next.js', 'Vue', 'Angular', 'HTML/CSS', 'HTML', 'CSS', 'Tailwind CSS',
    'Node.js', 'Express', 'NestJS', 'Java', 'Spring Boot', 'C#', '.NET', 'Python', 'Django', 'FastAPI', 'PHP', 'Laravel',
    'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Firebase', 'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Git',
    'Flutter', 'Dart', 'React Native', 'Android', 'Swift', 'REST API', 'GraphQL', 'Redux', 'Figma', 'UI/UX',
    'Manual Testing', 'Selenium', 'Playwright', 'Postman', 'Jira', 'API Testing', 'Agile/Scrum',
    'Pandas', 'Scikit-learn', 'TensorFlow', 'Power BI', 'NLP', 'Machine Learning', 'Linux'
  ];

  function extractSkillsFromText(text) {
    const raw = String(text || '').toLowerCase();
    if (!raw) return [];
    const found = [];
    KNOWN_IT_SKILLS.forEach(skill => {
      const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(raw)) found.push(skill);
    });
    return [...new Set(found)];
  }

  function analyzeCV(cv, profile = getStudentProfile(), options = {}) {
    const targetJob = options?.targetJob || null;
    const extractedText = String(options?.extractedText || '').trim();
    const tpl = cv?.sampleData || null;

    // Combine skills from CV sampleData, extracted DOCX text, and student profile
    const profileSkills = normalizeSkills(profile.skills);
    const tplSkills = Array.isArray(tpl?.skills) ? tpl.skills : [];
    const textSkills = extractSkillsFromText(`${extractedText} ${cv?.name || ''}`);
    const isUploadedFile = !tpl && Boolean(cv?.data || extractedText);
    const detectedSkills = isUploadedFile
      ? [...new Set(textSkills)]
      : [...new Set([...tplSkills, ...textSkills, ...profileSkills])];

    const textGpaMatch = extractedText.match(/(?:gpa|điểm\s*tb|điểm\s*trung\s*bình)[^0-9]{0,12}(\d(?:[.,]\d{1,2})?)/i);
    const textGpaVal = textGpaMatch ? parseFloat(textGpaMatch[1].replace(',', '.')) : 0;
    const validTextGpa = !Number.isNaN(textGpaVal) && textGpaVal > 0 && textGpaVal <= 4.0 ? textGpaVal : 0;
    const gpaVal = isUploadedFile
      ? validTextGpa
      : parseFloat(tpl?.gpa || validTextGpa || profile.gpa || '0');
    const hasGpa = !Number.isNaN(gpaVal) && gpaVal > 0 && gpaVal <= 4.0;

    const projectsText = tpl?.projects
      ? tpl.projects.map(p => `${p.title} ${p.role} ${p.tech} ${p.desc}`).join(' | ')
      : (isUploadedFile ? extractedText : (extractedText || String(profile.projects || '')));
    const projectKeywordMatches = (projectsText.match(/(?:dự án|đồ án|project|kinh nghiệm|experience|thực tập|intern)/gi) || []).length;
    const projectCount = tpl?.projects
      ? tpl.projects.length
      : (projectKeywordMatches >= 3 ? 2 : projectKeywordMatches >= 1 ? 1 : 0);

    const hasGithub = /github\.com|gitlab\.com|portfolio|vercel\.app|netlify\.app|behance\.net|dribbble\.com/i.test(`${tpl?.github || ''} ${projectsText} ${extractedText}`);
    const hasMetrics = /\d+%|\d+\+\s*(?:người|user|api|test|bug|dòng|lượt|dự án|khách hàng)|\d+\s*(?:người dùng|user|api|test case|lượt)/i.test(`${projectsText} ${extractedText}`);
    const hasCert = isUploadedFile
      ? /toeic|ielts|aws|coursera|istqb|google\s+cert|meta\s+cert|chứng chỉ|certificate/i.test(extractedText)
      : Boolean((tpl?.certificates && tpl.certificates.length) || /toeic|ielts|aws|coursera|istqb|google|meta|chứng chỉ/i.test(`${extractedText} ${profile.rawText || ''}`));
    const hasContact = isUploadedFile
      ? (/@/.test(extractedText) || /(?:0|\+84)\d{9,10}/.test(extractedText.replace(/[\s.-]/g, '')))
      : Boolean((tpl?.email && tpl?.phone) || profile.email || /@/.test(extractedText));
    const hasEducation = isUploadedFile
      ? /(?:đại học|hutech|cao đẳng|học vấn|education|chuyên ngành|công nghệ thông tin|kỹ thuật phần mềm|sinh viên|gpa)/i.test(extractedText)
      : true;
    const cvSignalCount = [hasContact, hasEducation, detectedSkills.length >= 2, projectCount >= 1, hasGpa || hasCert].filter(Boolean).length;
    const looksLikeNonCv = isUploadedFile && cvSignalCount <= 1;
    const isPdf = String(cv?.type || '').toUpperCase() === 'PDF';
    const isDocx = String(cv?.type || '').toUpperCase() === 'DOCX';

    // Target job keywords
    const allJobs = typeof getAllPortalJobs === 'function' ? getAllPortalJobs().filter(isJobOpen) : [];
    const effectiveProfile = {
      ...profile,
      skills: detectedSkills,
      gpa: hasGpa ? String(gpaVal) : profile.gpa,
      projects: projectsText,
      desiredPosition: tpl?.role || profile.desiredPosition
    };

    const rankedJobs = allJobs
      .map(job => ({ job, fit: computeJobFit(job, effectiveProfile) }))
      .sort((a, b) => b.fit.score - a.fit.score);

    const topJobs = rankedJobs.slice(0, 3);
    const focusJob = targetJob || topJobs[0]?.job || null;
    const focusFit = focusJob ? computeJobFit(focusJob, effectiveProfile) : null;

    let matchedSkills = focusFit?.matched || detectedSkills.slice(0, 6);
    let missingSkills = focusFit?.missing || [];
    if (!focusJob && detectedSkills.length < 5) {
      missingSkills = ['Git', 'SQL', 'REST API', 'TypeScript', 'Docker'].filter(s => !detectedSkills.some(d => d.toLowerCase() === s.toLowerCase())).slice(0, 4);
    }

    // 6 Comprehensive Pillars (each out of 100)
    const skillScore = Math.min(100, Math.round(
      (Math.min(detectedSkills.length, 8) / 8) * 65 +
      (focusJob && (matchedSkills.length + missingSkills.length) > 0
        ? (matchedSkills.length / (matchedSkills.length + missingSkills.length)) * 35
        : Math.min(35, detectedSkills.length * 5))
    ));

    const projectScore = Math.min(100,
      (projectCount >= 2 ? 55 : projectCount === 1 ? 35 : 10) +
      (hasMetrics ? 25 : 0) +
      (hasGithub ? 20 : 0)
    );

    const eduScore = Math.min(100,
      (hasGpa ? (gpaVal >= 3.5 ? 65 : gpaVal >= 3.2 ? 55 : gpaVal >= 3.0 ? 45 : 30) : (hasEducation ? 25 : 0)) +
      (hasCert ? 35 : 0)
    );

    const jobFitScore = focusFit ? Math.min(100, focusFit.score) : Math.min(100, Math.round(skillScore * 0.7 + projectScore * 0.3));

    const atsScore = Math.min(100,
      (isPdf ? 40 : isDocx ? 30 : 20) +
      (hasContact ? 25 : 0) +
      (detectedSkills.length >= 4 ? 20 : detectedSkills.length >= 1 ? 10 : 0) +
      (projectCount >= 1 ? 15 : 0)
    );

    const bonusScore = Math.min(100,
      (hasGithub ? 35 : 0) +
      (hasMetrics ? 35 : 0) +
      (hasCert ? 30 : 0)
    );

    const pillars = [
      {
        label: 'Kỹ năng chuyên môn & Từ khóa ATS',
        score: skillScore,
        detail: detectedSkills.length
          ? `Nhận diện ${detectedSkills.length} kỹ năng (${detectedSkills.slice(0, 5).join(', ')}${detectedSkills.length > 5 ? '...' : ''}).`
          : 'Chưa nhận diện được kỹ năng kỹ thuật rõ ràng trong CV.'
      },
      {
        label: 'Dự án thực tế & Kết quả định lượng',
        score: projectScore,
        detail: projectCount >= 2
          ? `Có ${projectCount} dự án tiêu biểu${hasMetrics ? ', có số liệu định lượng ấn tượng' : ', nên thêm số liệu kết quả cụ thể'}.`
          : 'Cần bổ sung ít nhất 2 dự án thực tế kèm vai trò và công nghệ sử dụng.'
      },
      {
        label: 'Học vấn, GPA & Chứng chỉ',
        score: eduScore,
        detail: `${hasGpa ? `GPA ${gpaVal.toFixed(2)}/4.0` : 'Chưa nêu rõ GPA'}${hasCert ? ' · Có chứng chỉ ngoại ngữ/chuyên môn.' : ' · Nên bổ sung TOEIC/IELTS hoặc chứng chỉ IT.'}`
      },
      {
        label: targetJob ? `Độ phù hợp: ${targetJob.TieuDe}` : 'Mức độ phù hợp vị trí thực tập IT',
        score: jobFitScore,
        detail: focusJob
          ? `Khớp ${matchedSkills.length} kỹ năng yêu cầu${missingSkills.length ? `, còn thiếu ${missingSkills.length} từ khóa quan trọng.` : ', đáp ứng rất tốt yêu cầu tuyển dụng.'}`
          : 'Phù hợp tốt với các vị trí thực tập sinh IT phổ biến.'
      },
      {
        label: 'Định dạng & Chuẩn lọc ATS',
        score: atsScore,
        detail: isPdf
          ? 'Định dạng PDF chuẩn ATS, giữ nguyên bố cục khi HR mở xem.'
          : `Đang ở định dạng ${cv?.type || 'khác'} — nên xuất thêm bản PDF chuẩn ATS.`
      },
      {
        label: 'Điểm cộng nổi bật (GitHub, Số liệu, Chứng chỉ)',
        score: bonusScore,
        detail: [
          hasGithub ? 'Có GitHub/Portfolio' : 'Thiếu link GitHub',
          hasMetrics ? 'Có số liệu định lượng' : 'Thiếu số liệu kết quả',
          hasCert ? 'Có chứng chỉ' : 'Chưa có chứng chỉ'
        ].join(' · ')
      }
    ];

    const rawWeightedScore = Math.round(
      skillScore * 0.25 +
      projectScore * 0.22 +
      jobFitScore * 0.20 +
      eduScore * 0.13 +
      atsScore * 0.12 +
      bonusScore * 0.08
    );
    const score = looksLikeNonCv
      ? Math.min(20, rawWeightedScore)
      : Math.min(98, Math.max(0, rawWeightedScore));

    let verdict = looksLikeNonCv
      ? 'Tệp này không giống CV thực tập (thiếu thông tin liên hệ, học vấn, kỹ năng hoặc dự án)'
      : 'Cần nâng cấp nhiều trước khi nộp';
    let levelClass = 'weak';
    if (score >= 85) {
      verdict = 'Xuất sắc — Sẵn sàng ứng tuyển doanh nghiệp lớn';
      levelClass = 'excellent';
    } else if (score >= 72) {
      verdict = 'Khá tốt — Tinh chỉnh thêm vài điểm để tối ưu tỷ lệ phỏng vấn';
      levelClass = 'good';
    } else if (score >= 58) {
      verdict = 'Trung bình — Nên bổ sung kỹ năng & dự án trước khi nộp';
      levelClass = 'fair';
    }

    const strengths = [];
    const improvements = [];
    const actionPlan = [];

    if (detectedSkills.length >= 5) {
      strengths.push(`Sở hữu bộ ${detectedSkills.length} kỹ năng kỹ thuật rõ ràng (${detectedSkills.slice(0, 5).join(', ')}).`);
    } else {
      improvements.push('Bổ sung ít nhất 5–8 kỹ năng kỹ thuật cốt lõi (ngôn ngữ, framework, CSDL, Git) để vượt qua bộ lọc ATS.');
      actionPlan.push({ priority: 'Cao', title: 'Mở rộng mục Kỹ năng chuyên môn', desc: `Thêm các từ khóa liên quan như ${missingSkills.slice(0, 4).join(', ') || 'Git, SQL, REST API'}.` });
    }

    if (projectCount >= 2) {
      strengths.push('Có từ 2 dự án thực tế trở lên, giúp nhà tuyển dụng đánh giá rõ năng lực triển khai.');
    } else {
      improvements.push('Thêm tối thiểu 2 dự án (đồ án môn học hoặc dự án cá nhân) mô tả rõ vai trò, công nghệ và bài toán giải quyết.');
      actionPlan.push({ priority: 'Cao', title: 'Bổ sung dự án thực tế theo công thức STAR', desc: 'Mỗi dự án nên ghi rõ: Bối cảnh → Công nghệ → Vai trò của bạn → Kết quả đạt được.' });
    }

    if (hasMetrics) {
      strengths.push('Biết sử dụng số liệu định lượng trong mô tả dự án/kinh nghiệm — điểm cộng lớn với HR.');
    } else {
      improvements.push('Thêm số liệu đo lường vào dự án (VD: tối ưu tốc độ tải 30%, xây dựng 20+ API, đạt 90+ điểm Lighthouse).');
      actionPlan.push({ priority: 'Trung bình', title: 'Định lượng hóa thành tích dự án', desc: 'Thay mô tả chung chung bằng con số cụ thể để tăng tính thuyết phục.' });
    }

    if (hasGithub) {
      strengths.push('Có gắn liên kết GitHub/Portfolio giúp Technical Interviewer xem trực tiếp mã nguồn.');
    } else {
      improvements.push('Gắn link GitHub/Portfolio công khai có README rõ ràng và ảnh demo dự án.');
      actionPlan.push({ priority: 'Cao', title: 'Cập nhật liên kết GitHub / Demo live', desc: 'Đặt link GitHub ngay phần thông tin liên hệ và cạnh tên từng dự án.' });
    }

    if (hasGpa && gpaVal >= 3.2) {
      strengths.push(`GPA ${gpaVal.toFixed(2)}/4.0 nổi bật, tạo lợi thế cạnh tranh khi xét tuyển thực tập.`);
    } else if (!hasGpa) {
      improvements.push('Ghi rõ chuyên ngành, niên khóa và điểm GPA hiện tại (nếu >= 3.0/4.0).');
    }

    if (hasCert) {
      strengths.push('Có chứng chỉ ngoại ngữ hoặc chuyên môn giúp tăng độ tin cậy của hồ sơ.');
    } else {
      improvements.push('Bổ sung chứng chỉ tiếng Anh (TOEIC/IELTS) hoặc chứng chỉ online (Coursera, AWS, Google, freeCodeCamp).');
      actionPlan.push({ priority: 'Trung bình', title: 'Bổ sung chứng chỉ bổ trợ', desc: 'Ngay cả chứng chỉ khóa học online uy tín cũng giúp CV sinh viên nổi bật hơn.' });
    }

    if (isPdf) {
      strengths.push('Định dạng PDF chuẩn ATS, không bị lỗi font hay vỡ bố cục trên thiết bị của nhà tuyển dụng.');
    } else {
      improvements.push(`CV đang ở định dạng ${cv?.type || 'không phải PDF'}. Nên xuất sang PDF 1–2 trang để nộp cho doanh nghiệp.`);
      actionPlan.push({ priority: 'Trung bình', title: 'Xuất CV sang định dạng PDF chuẩn ATS', desc: 'Tránh dùng bảng phức tạp hoặc chữ nằm trong ảnh khiến hệ thống ATS không đọc được.' });
    }

    if (missingSkills.length && targetJob) {
      improvements.push(`So với tin "${targetJob.TieuDe}", CV còn thiếu các từ khóa: ${missingSkills.join(', ')}.`);
      actionPlan.unshift({
        priority: 'Cao',
        title: `Tối ưu từ khóa cho vị trí ${targetJob.TieuDe}`,
        desc: `Bổ sung hoặc làm nổi bật các kỹ năng còn thiếu: ${missingSkills.join(', ')}.`
      });
    }

    const atsChecklist = [
      { label: 'Định dạng PDF chuẩn ATS', ok: isPdf, note: isPdf ? 'Đạt chuẩn' : `Hiện tại: ${cv?.type || 'Chưa rõ'}` },
      { label: 'Thông tin liên hệ đầy đủ (Email/SĐT)', ok: hasContact, note: hasContact ? 'Đầy đủ' : 'Cần kiểm tra lại' },
      { label: 'Từ khóa kỹ thuật (>= 5 kỹ năng)', ok: detectedSkills.length >= 5, note: `${detectedSkills.length} kỹ năng` },
      { label: 'Có dự án thực tế & số liệu', ok: projectCount >= 1 && hasMetrics, note: `${projectCount} dự án` },
      { label: 'Có liên kết GitHub / Portfolio', ok: hasGithub, note: hasGithub ? 'Đã có' : 'Chưa có' },
      { label: 'Có GPA hoặc Chứng chỉ', ok: (hasGpa && gpaVal >= 3.0) || hasCert, note: hasGpa ? `GPA ${gpaVal.toFixed(2)}` : (hasCert ? 'Có chứng chỉ' : 'Chưa rõ') }
    ];

    const contentSource = tpl
      ? 'Phân tích từ nội dung CV mẫu chuẩn ATS'
      : (extractedText ? 'Phân tích trực tiếp từ nội dung tệp DOCX + Hồ sơ sinh viên' : 'Phân tích từ thông tin tệp CV + Hồ sơ sinh viên');

    return {
      score,
      verdict,
      levelClass,
      pillars,
      detectedSkills,
      matchedSkills,
      missingSkills,
      strengths,
      improvements,
      actionPlan: actionPlan.slice(0, 5),
      atsChecklist,
      topJobs,
      targetJob: focusJob,
      contentSource
    };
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

    const robot3dSvg = `
      <span class="ai-3d-stage" aria-hidden="true">
        <span class="ai-3d-ring"></span>
        <span class="ai-3d-bot">
          <span class="ai-3d-antenna"></span>
          <span class="ai-3d-head">
            <span class="ai-3d-visor">
              <span class="ai-3d-eye"></span>
              <span class="ai-3d-eye"></span>
            </span>
            <span class="ai-3d-smile"></span>
          </span>
          <span class="ai-3d-body"></span>
        </span>
        <span class="ai-3d-shadow"></span>
      </span>
    `;

    const launcher = document.createElement('button');
    launcher.id = 'hutechAiLauncher';
    launcher.className = 'ai-fab ai-fab-3d';
    launcher.type = 'button';
    launcher.title = 'Trợ lý ảo AI 3D · ANDIEM Intern';
    launcher.setAttribute('aria-label', 'Mở Trợ lý ảo AI 3D');
    launcher.innerHTML = `${robot3dSvg}<span class="ai-fab-3d-label"><strong>Trợ lý AI 3D</strong><small>Hỏi đáp &amp; Chấm CV</small></span>`;

    const drawer = document.createElement('section');
    drawer.id = 'hutechAiDrawer';
    drawer.className = 'ai-drawer hidden';
    drawer.setAttribute('aria-label', 'Trợ lý ảo AI 3D Hướng nghiệp');
    drawer.innerHTML = `
      <div class="ai-drawer-header">
        <div class="ai-drawer-title">
          <span class="ai-drawer-icon ai-drawer-icon-3d">${robot3dSvg}</span>
          <div>
            <strong>HUTECH AI 3D Assistant</strong>
            <small id="aiModeLabel">Trợ lý ảo 3D · Sẵn sàng</small>
          </div>
        </div>
        <div class="ai-drawer-actions">
          <a class="ai-icon-btn" href="${window.location.pathname.includes('/pages/') ? 'tro-ly-ai-3d.html' : 'pages/tro-ly-ai-3d.html'}" title="Mở trang Trợ lý ảo AI 3D toàn màn hình"><i class="fas fa-up-right-and-down-left-from-center"></i></a>
          <button type="button" class="ai-icon-btn" id="aiVoiceReplyToggle" title="Bật/tắt AI trả lời bằng giọng nói" aria-pressed="true"><i class="fas fa-volume-high"></i></button>
          <button type="button" class="ai-icon-btn" id="aiSettingsBtn" title="Cấu hình Gemini API Key"><i class="fas fa-key"></i></button>
          <button type="button" class="ai-icon-btn" id="aiCloseBtn" title="Đóng"><i class="fas fa-times"></i></button>
        </div>
      </div>
      <div class="ai-api-bar hidden" id="aiApiBar">
        <input type="password" id="aiApiKeyInput" class="form-control" placeholder="Dán Gemini API Key (tùy chọn)..." />
        <button type="button" class="btn btn-primary" id="aiSaveKeyBtn">Lưu</button>
      </div>
      <div class="ai-3d-viewport" id="ai3dViewport" title="Kéo chuột để xoay trợ lý 3D 360°">
        <canvas id="ai3dCanvas"></canvas>
        <div class="ai-3d-top-controls">
          <button type="button" class="ai-3d-chip" id="ai3dSkinBtn" title="Đổi nhân vật AI 3D"><i class="fas fa-palette"></i> <span id="ai3dSkinName">Robot HUTECH</span></button>
          <div class="ai-3d-moods" id="ai3dMoods" role="group" aria-label="Biểu cảm AI">
            <button type="button" class="ai-3d-mood active" data-mood="happy" title="Vui vẻ">😊</button>
            <button type="button" class="ai-3d-mood" data-mood="love" title="Yêu thích">😍</button>
            <button type="button" class="ai-3d-mood" data-mood="wink" title="Nháy mắt">😉</button>
            <button type="button" class="ai-3d-mood" data-mood="surprised" title="Ngạc nhiên">😮</button>
          </div>
        </div>
        <div class="ai-3d-hud">
          <span class="ai-3d-status" id="ai3dStatus"><i class="fas fa-cube"></i> Kéo để xoay 360°</span>
          <button type="button" class="ai-3d-talk-btn" id="ai3dTalkBtn" title="Nói chuyện trực tiếp với Trợ lý 3D"><i class="fas fa-microphone"></i> Nói chuyện</button>
        </div>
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
          <span class="ai-pill"><i class="fas fa-wand-magic-sparkles"></i> AI Đánh giá & Kiểm tra mức độ phù hợp CV</span>
          <h3>Phân tích chuyên sâu CV theo chuẩn ATS & Vị trí ứng tuyển</h3>
          <p>Chấm điểm toàn diện 6 tiêu chí, đối chiếu từ khóa kỹ năng, kiểm tra chuẩn ATS và đề xuất lộ trình nâng cấp CV.</p>
        </div>
      </div>
      <div class="ai-cv-controls">
        <label class="ai-cv-field">
          <span><i class="fas fa-file-lines"></i> Chọn CV cần phân tích</span>
          <select id="aiCvSelect" class="form-control"></select>
        </label>
        <label class="ai-cv-field">
          <span><i class="fas fa-bullseye"></i> Vị trí / Tin tuyển dụng mục tiêu</span>
          <select id="aiJobTargetSelect" class="form-control"></select>
        </label>
        <button type="button" class="btn btn-primary ai-cv-run-btn" id="runAiCvReviewBtn">
          <i class="fas fa-magnifying-glass-chart"></i> Phân tích toàn diện
        </button>
      </div>
      <div id="aiCvReviewOutput" class="ai-cv-output hidden"></div>
    `;
    wrapper.prepend(panel);

    const cvSelect = document.getElementById('aiCvSelect');
    const jobSelect = document.getElementById('aiJobTargetSelect');
    const runBtn = document.getElementById('runAiCvReviewBtn');
    const output = document.getElementById('aiCvReviewOutput');

    const getAvailableCVs = () => {
      if (window.HutechCV && typeof window.HutechCV.getCVs === 'function') {
        return window.HutechCV.getCVs();
      }
      return typeof readPortalValue === 'function' ? readPortalValue(PORTAL_KEYS.cvs, []) : [];
    };

    const populateCvSelect = (preferredId = null) => {
      const cvs = getAvailableCVs();
      const prev = preferredId || cvSelect.value;
      if (!cvs.length) {
        cvSelect.innerHTML = '<option value="">Chưa có CV nào (hãy tải lên hoặc thêm CV mẫu)</option>';
        return;
      }
      cvSelect.innerHTML = cvs.map(c =>
        `<option value="${escapeHTML(String(c.id))}">${escapeHTML(c.name)} (${escapeHTML(c.type || 'PDF')}${c.default ? ' · Mặc định' : ''})</option>`
      ).join('');
      if (prev && cvs.some(c => String(c.id) === String(prev))) {
        cvSelect.value = String(prev);
      } else {
        const def = cvs.find(c => c.default) || cvs[0];
        if (def) cvSelect.value = String(def.id);
      }
    };

    const populateJobSelect = () => {
      const jobs = typeof getAllPortalJobs === 'function' ? getAllPortalJobs().filter(isJobOpen) : [];
      jobSelect.innerHTML = `<option value="">Đánh giá tổng quan theo hồ sơ & ngành IT</option>` +
        jobs.map(j => {
          const company = typeof getCompanyById === 'function' ? getCompanyById(j.MaDoanhNghiep)?.TenCongTy : '';
          return `<option value="${escapeHTML(String(j.MaTin))}">${escapeHTML(j.TieuDe)}${company ? ` — ${escapeHTML(company)}` : ''}</option>`;
        }).join('');
    };

    populateCvSelect();
    populateJobSelect();
    window.addEventListener('hutech:cvs-updated', () => populateCvSelect());

    const runAnalysis = async () => {
      const cvs = getAvailableCVs();
      const selectedCv = cvs.find(c => String(c.id) === String(cvSelect.value)) || cvs.find(c => c.default) || cvs[0] || { name: 'CV Mặc định', type: 'PDF' };
      const allJobs = typeof getAllPortalJobs === 'function' ? getAllPortalJobs().filter(isJobOpen) : [];
      const targetJob = jobSelect.value ? allJobs.find(j => String(j.MaTin) === String(jobSelect.value)) || null : null;

      runBtn.disabled = true;
      runBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang phân tích...';

      let extractedText = '';
      if (selectedCv.type === 'DOCX' && selectedCv.data && window.HutechCV?.extractDocxText) {
        try {
          const lines = await window.HutechCV.extractDocxText(selectedCv.data);
          extractedText = lines.join('\n');
        } catch { /* ignore docx parse failure */ }
      }

      const profile = getStudentProfile();
      const review = analyzeCV(selectedCv, profile, { targetJob, extractedText });
      await new Promise(r => setTimeout(r, 300));

      const pillarsHtml = review.pillars.map(p => {
        const barColor = p.score >= 80 ? '#059669' : p.score >= 60 ? '#d97706' : '#dc2626';
        return `
          <div class="ai-pillar-item">
            <div class="ai-pillar-top">
              <strong>${escapeHTML(p.label)}</strong>
              <span style="color:${barColor};font-weight:700;">${p.score}/100</span>
            </div>
            <div class="ai-pillar-bar"><span style="width:${p.score}%;background:${barColor};"></span></div>
            <small>${escapeHTML(p.detail)}</small>
          </div>
        `;
      }).join('');

      const matchedHtml = review.matchedSkills.length
        ? review.matchedSkills.map(s => `<span class="ai-chip ok"><i class="fas fa-check"></i> ${escapeHTML(s)}</span>`).join('')
        : '<span class="ai-chip muted">Chưa khớp kỹ năng nào</span>';

      const missingHtml = review.missingSkills.length
        ? review.missingSkills.map(s => `<span class="ai-chip warn"><i class="fas fa-plus"></i> ${escapeHTML(s)}</span>`).join('')
        : '<span class="ai-chip ok"><i class="fas fa-star"></i> Không thiếu từ khóa trọng tâm</span>';

      const atsHtml = review.atsChecklist.map(item => `
        <li class="${item.ok ? 'ok' : 'warn'}">
          <i class="fas ${item.ok ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i>
          <span>${escapeHTML(item.label)}</span>
          <small>${escapeHTML(item.note)}</small>
        </li>
      `).join('');

      const actionPlanHtml = review.actionPlan.length
        ? review.actionPlan.map(item => `
          <div class="ai-action-item">
            <span class="ai-prio ${item.priority === 'Cao' ? 'high' : 'med'}">Ưu tiên ${escapeHTML(item.priority)}</span>
            <div>
              <strong>${escapeHTML(item.title)}</strong>
              <p>${escapeHTML(item.desc)}</p>
            </div>
          </div>
        `).join('')
        : '<p style="margin:0;color:#047857;font-size:13.5px;"><i class="fas fa-circle-check"></i> CV của bạn đã rất hoàn thiện, không có mục ưu tiên cần sửa gấp.</p>';

      const topJobsHtml = review.topJobs.length
        ? review.topJobs.map(({ job, fit }) => {
          const company = typeof getCompanyById === 'function' ? getCompanyById(job.MaDoanhNghiep)?.TenCongTy : '';
          return `
            <a class="ai-job-match-card" href="chi-tiet-tin.html?id=${encodeURIComponent(job.MaTin)}">
              <div>
                <strong>${escapeHTML(job.TieuDe)}</strong>
                <small>${escapeHTML(company || 'Doanh nghiệp IT')} · ${escapeHTML(job.DiaDiem || 'TP.HCM')}</small>
              </div>
              <span class="ai-job-fit-pill">${fit.score}% phù hợp</span>
            </a>
          `;
        }).join('')
        : '<p style="margin:0;color:#64748b;font-size:13px;">Chưa có tin tuyển dụng đang mở để đối chiếu.</p>';

      output.innerHTML = `
        <div class="ai-cv-score-row level-${review.levelClass}">
          <div class="ai-cv-score-badge">
            <strong>${review.score}</strong><span>/100</span>
          </div>
          <div style="flex:1;min-width:220px;">
            <span class="ai-cv-source-tag"><i class="fas fa-microchip"></i> ${escapeHTML(review.contentSource)}</span>
            <h4>${escapeHTML(selectedCv.name || 'CV của bạn')}</h4>
            <p class="ai-cv-verdict">${escapeHTML(review.verdict)}</p>
          </div>
        </div>

        <div class="ai-cv-section">
          <h5><i class="fas fa-chart-bar"></i> Chấm điểm chi tiết theo 6 tiêu chí</h5>
          <div class="ai-pillars-grid">${pillarsHtml}</div>
        </div>

        <div class="ai-cv-columns">
          <div class="ai-cv-col ok">
            <h5><i class="fas fa-tags"></i> Kỹ năng khớp (${review.matchedSkills.length})</h5>
            <div class="ai-chip-wrap">${matchedHtml}</div>
          </div>
          <div class="ai-cv-col warn">
            <h5><i class="fas fa-puzzle-piece"></i> Từ khóa nên bổ sung (${review.missingSkills.length})</h5>
            <div class="ai-chip-wrap">${missingHtml}</div>
          </div>
        </div>

        <div class="ai-cv-columns">
          <div class="ai-cv-col ok">
            <h5><i class="fas fa-circle-check"></i> Điểm mạnh nổi bật</h5>
            <ul>${(review.strengths.length ? review.strengths : ['CV có cấu trúc cơ bản rõ ràng.']).map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
          </div>
          <div class="ai-cv-col warn">
            <h5><i class="fas fa-lightbulb"></i> Điểm cần cải thiện</h5>
            <ul>${(review.improvements.length ? review.improvements : ['Không có điểm cần khắc phục thêm.']).map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
          </div>
        </div>

        <div class="ai-cv-columns">
          <div class="ai-cv-col neutral">
            <h5><i class="fas fa-clipboard-check"></i> Checklist chuẩn lọc ATS</h5>
            <ul class="ai-ats-list">${atsHtml}</ul>
          </div>
          <div class="ai-cv-col neutral">
            <h5><i class="fas fa-route"></i> Lộ trình nâng cấp CV đề xuất</h5>
            <div class="ai-action-list">${actionPlanHtml}</div>
          </div>
        </div>

        <div class="ai-cv-section">
          <h5><i class="fas fa-briefcase"></i> Top vị trí thực tập phù hợp nhất với CV này</h5>
          <div class="ai-job-match-list">${topJobsHtml}</div>
        </div>

        <div id="aiGeminiDeepBox" class="ai-cv-section hidden"></div>
      `;
      output.classList.remove('hidden');

      // Optional Gemini deep commentary if API key is configured
      try {
        const geminiPrompt = `Bạn là chuyên gia tuyển dụng IT (Technical Recruiter). Hãy nhận xét ngắn gọn (4 gạch đầu dòng tiếng Việt, thực tế, dễ áp dụng) để nâng cấp CV "${selectedCv.name}" cho vị trí "${targetJob ? targetJob.TieuDe : 'Thực tập sinh IT'}". Kỹ năng hiện có: ${review.detectedSkills.join(', ') || 'chưa rõ'}. Điểm hiện tại: ${review.score}/100. Kỹ năng còn thiếu: ${review.missingSkills.join(', ') || 'không có'}.`;
        const geminiText = await callGeminiIfConfigured(geminiPrompt);
        if (geminiText) {
          const box = document.getElementById('aiGeminiDeepBox');
          if (box) {
            box.innerHTML = `<h5><i class="fas fa-sparkles"></i> Tư vấn chuyên sâu từ Gemini AI</h5><div class="ai-gemini-text">${escapeHTML(geminiText).replace(/\n/g, '<br>')}</div>`;
            box.classList.remove('hidden');
          }
        }
      } catch { /* fallback silently to local comprehensive analysis */ }

      runBtn.disabled = false;
      runBtn.innerHTML = '<i class="fas fa-rotate-right"></i> Phân tích lại';
    };

    runBtn.addEventListener('click', runAnalysis);

    window.addEventListener('hutech:analyze-cv', event => {
      const cvId = event.detail?.cvId;
      if (cvId) populateCvSelect(cvId);
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      runAnalysis();
    });
  }

  function initReal3DAvatar() {
    const viewport = document.getElementById('ai3dViewport');
    const canvas = document.getElementById('ai3dCanvas');
    const statusEl = document.getElementById('ai3dStatus');
    const talkBtn = document.getElementById('ai3dTalkBtn');
    const launcher = document.getElementById('hutechAiLauncher');
    if (!viewport || !canvas) return;

    talkBtn?.addEventListener('click', () => {
      document.getElementById('aiVoiceInputBtn')?.click();
    });

    let initialized = false;
    function loadThreeAndBoot() {
      if (initialized) return;
      initialized = true;
      const startScene = () => {
        const THREE = window.THREE;
        if (!THREE) return;
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, 2, 0.1, 100);
        camera.position.set(0, 0.25, 4.4);

        const resize = () => {
          const w = viewport.clientWidth || 340;
          const h = viewport.clientHeight || 175;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        window.addEventListener('resize', resize);

        // Lighting
        scene.add(new THREE.AmbientLight(0xdff9fb, 0.85));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(3, 5, 4);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0x00e66b, 1.6, 12);
        rimLight.position.set(-2.5, 1.5, 2.5);
        scene.add(rimLight);
        const cyanLight = new THREE.PointLight(0x38bdf8, 1.4, 12);
        cyanLight.position.set(2.5, -1, 2.5);
        scene.add(cyanLight);

        // 3D Cute Chibi Robot Group
        const robot = new THREE.Group();
        scene.add(robot);

        const SKINS = [
          { id: 'robot', name: 'Robot HUTECH', head: 0xf8fafc, body: 0x00b14f, accent: 0x00e66b, eye: 0x38bdf8, earType: 'pods' },
          { id: 'cat',   name: 'Mèo AI',       head: 0xfff1f2, body: 0xf472b6, accent: 0xfb7185, eye: 0xf43f5e, earType: 'cat' },
          { id: 'bunny', name: 'Thỏ Công Nghệ',head: 0xf0f9ff, body: 0x38bdf8, accent: 0x0ea5e9, eye: 0x60a5fa, earType: 'bunny' },
          { id: 'bear',  name: 'Gấu Cyber',    head: 0xfffbeb, body: 0xf59e0b, accent: 0xfbbf24, eye: 0x34d399, earType: 'bear' }
        ];
        let skinIdx = Math.max(0, SKINS.findIndex(s => s.id === localStorage.getItem('hutech_ai_3d_skin')));
        let currentMood = 'happy';

        const whiteMetal = new THREE.MeshStandardMaterial({ color: SKINS[skinIdx].head, metalness: 0.22, roughness: 0.28 });
        const bodyMetal = new THREE.MeshStandardMaterial({ color: SKINS[skinIdx].body, metalness: 0.35, roughness: 0.3 });
        const darkVisor = new THREE.MeshStandardMaterial({ color: 0x0b1628, metalness: 0.55, roughness: 0.18 });
        const eyeGlow = new THREE.MeshStandardMaterial({ color: SKINS[skinIdx].eye, emissive: SKINS[skinIdx].eye, emissiveIntensity: 1.4 });
        const accentGlow = new THREE.MeshStandardMaterial({ color: SKINS[skinIdx].accent, emissive: SKINS[skinIdx].accent, emissiveIntensity: 1.3 });
        const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff7eb6, transparent: true, opacity: 0.65 });
        const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        // Head (Cute Chibi Proportions)
        const headGroup = new THREE.Group();
        headGroup.position.y = 0.45;
        robot.add(headGroup);

        const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.74, 36, 36), whiteMetal);
        headMesh.scale.set(1.12, 0.94, 0.98);
        headGroup.add(headMesh);

        // Visor
        const visor = new THREE.Mesh(new THREE.SphereGeometry(0.61, 32, 24, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.31, Math.PI * 0.38), darkVisor);
        visor.rotation.y = Math.PI * 0.5;
        visor.position.z = 0.17;
        headGroup.add(visor);

        // Big Kawaii Eyes + Sparkles
        const leftEye = new THREE.Group();
        leftEye.position.set(-0.24, 0.08, 0.68);
        const rightEye = new THREE.Group();
        rightEye.position.set(0.24, 0.08, 0.68);
        const eyeGeo = new THREE.SphereGeometry(0.11, 20, 20);
        const sparkGeo = new THREE.SphereGeometry(0.036, 12, 12);
        leftEye.add(new THREE.Mesh(eyeGeo, eyeGlow));
        const lSpark = new THREE.Mesh(sparkGeo, sparkleMat);
        lSpark.position.set(0.035, 0.04, 0.085);
        leftEye.add(lSpark);
        rightEye.add(new THREE.Mesh(eyeGeo, eyeGlow));
        const rSpark = new THREE.Mesh(sparkGeo, sparkleMat);
        rSpark.position.set(0.035, 0.04, 0.085);
        rightEye.add(rSpark);
        headGroup.add(leftEye, rightEye);

        // Rosy Kawaii Cheeks
        const leftCheek = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), cheekMat);
        leftCheek.position.set(-0.38, -0.09, 0.64);
        leftCheek.rotation.y = -0.35;
        const rightCheek = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), cheekMat);
        rightCheek.position.set(0.38, -0.09, 0.64);
        rightCheek.rotation.y = 0.35;
        headGroup.add(leftCheek, rightCheek);

        // 5 Animated Mouth Equalizer Bars
        const mouthBars = [];
        for (let i = -2; i <= 2; i++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.04), accentGlow);
          bar.position.set(i * 0.08, -0.15, 0.69);
          headGroup.add(bar);
          mouthBars.push(bar);
        }

        // Interchangeable Cute Ears Group
        const earGroups = { pods: new THREE.Group(), cat: new THREE.Group(), bunny: new THREE.Group(), bear: new THREE.Group() };
        // 1. Robot Headphones
        const lPod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 20), bodyMetal);
        lPod.rotation.z = Math.PI / 2; lPod.position.set(-0.82, 0.02, 0);
        const rPod = lPod.clone(); rPod.position.x = 0.82;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.24, 12), whiteMetal);
        stalk.position.y = 0.78;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), accentGlow);
        orb.position.y = 0.94;
        earGroups.pods.add(lPod, rPod, stalk, orb);
        // 2. Cat Ears
        const catEarGeo = new THREE.ConeGeometry(0.22, 0.44, 16);
        const lCat = new THREE.Mesh(catEarGeo, bodyMetal); lCat.position.set(-0.46, 0.72, 0); lCat.rotation.z = 0.32;
        const rCat = new THREE.Mesh(catEarGeo, bodyMetal); rCat.position.set(0.46, 0.72, 0); rCat.rotation.z = -0.32;
        earGroups.cat.add(lCat, rCat);
        // 3. Bunny Ears
        const bunnyGeo = new THREE.CapsuleGeometry(0.13, 0.46, 12, 16);
        const lBun = new THREE.Mesh(bunnyGeo, whiteMetal); lBun.position.set(-0.32, 0.95, 0); lBun.rotation.z = 0.18;
        const rBun = new THREE.Mesh(bunnyGeo, whiteMetal); rBun.position.set(0.32, 0.95, 0); rBun.rotation.z = -0.18;
        earGroups.bunny.add(lBun, rBun);
        // 4. Bear Ears
        const bearGeo = new THREE.SphereGeometry(0.22, 20, 20);
        const lBear = new THREE.Mesh(bearGeo, bodyMetal); lBear.position.set(-0.56, 0.62, 0);
        const rBear = new THREE.Mesh(bearGeo, bodyMetal); rBear.position.set(0.56, 0.62, 0);
        earGroups.bear.add(lBear, rBear);
        Object.values(earGroups).forEach(g => headGroup.add(g));

        // Chubby Cute Torso
        const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.26, 16, 24), bodyMetal);
        torso.position.y = -0.56;
        robot.add(torso);

        // Chest Heart/Core
        const core = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), accentGlow);
        core.position.set(0, -0.5, 0.41);
        robot.add(core);

        // Cute Chubby Floating Arms
        const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.26, 12, 16), whiteMetal);
        leftArm.position.set(-0.62, -0.5, 0.08);
        leftArm.rotation.z = 0.34;
        const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.26, 12, 16), whiteMetal);
        rightArm.position.set(0.62, -0.5, 0.08);
        rightArm.rotation.z = -0.34;
        robot.add(leftArm, rightArm);

        // Orbiting 3D Hologram Rings
        const ring1 = new THREE.Mesh(
          new THREE.TorusGeometry(1.22, 0.016, 12, 64),
          new THREE.MeshBasicMaterial({ color: SKINS[skinIdx].accent, transparent: true, opacity: 0.55 })
        );
        ring1.rotation.x = Math.PI * 0.42;
        const ring2 = new THREE.Mesh(
          new THREE.TorusGeometry(1.4, 0.011, 12, 64),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
        );
        ring2.rotation.x = Math.PI * 0.52;
        ring2.rotation.y = 0.35;
        scene.add(ring1, ring2);

        const skinNameEl = document.getElementById('ai3dSkinName');
        const applySkin = (idx) => {
          skinIdx = (idx + SKINS.length) % SKINS.length;
          const s = SKINS[skinIdx];
          localStorage.setItem('hutech_ai_3d_skin', s.id);
          whiteMetal.color.setHex(s.head);
          bodyMetal.color.setHex(s.body);
          accentGlow.color.setHex(s.accent);
          accentGlow.emissive.setHex(s.accent);
          eyeGlow.color.setHex(s.eye);
          eyeGlow.emissive.setHex(s.eye);
          ring1.material.color.setHex(s.accent);
          Object.entries(earGroups).forEach(([k, g]) => { g.visible = (k === s.earType); });
          if (skinNameEl) skinNameEl.textContent = s.name;
        };
        applySkin(skinIdx);

        document.getElementById('ai3dSkinBtn')?.addEventListener('click', () => applySkin(skinIdx + 1));
        document.querySelectorAll('#ai3dMoods .ai-3d-mood').forEach(btn => {
          btn.addEventListener('click', () => {
            currentMood = btn.dataset.mood || 'happy';
            document.querySelectorAll('#ai3dMoods .ai-3d-mood').forEach(b => b.classList.toggle('active', b === btn));
          });
        });

        // Interactive 360° Drag-to-Rotate
        let isDragging = false;
        let prevX = 0;
        let prevY = 0;
        let targetRotY = 0;
        let targetRotX = 0;

        const onDown = (x, y) => { isDragging = true; prevX = x; prevY = y; };
        const onMove = (x, y) => {
          if (!isDragging) return;
          targetRotY += (x - prevX) * 0.012;
          targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + (y - prevY) * 0.009));
          prevX = x; prevY = y;
        };
        const onUp = () => { isDragging = false; };

        viewport.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          onDown(e.clientX, e.clientY);
          viewport.setPointerCapture?.(e.pointerId);
        });
        viewport.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
        viewport.addEventListener('pointerup', onUp);
        viewport.addEventListener('pointercancel', onUp);

        const clock = new THREE.Clock();
        function animate() {
          requestAnimationFrame(animate);
          const t = clock.getElapsedTime();
          const speaking = Boolean(window.speechSynthesis && window.speechSynthesis.speaking);
          const listening = Boolean(document.getElementById('aiVoiceInputBtn')?.classList.contains('listening'));

          if (!isDragging) {
            targetRotY += speaking ? 0.008 : (currentMood === 'love' ? 0.012 : 0.003);
            targetRotX += (0 - targetRotX) * 0.04;
          }
          robot.rotation.y += (targetRotY - robot.rotation.y) * 0.12;
          robot.rotation.x += (targetRotX - robot.rotation.x) * 0.12;
          const hop = currentMood === 'surprised' ? Math.abs(Math.sin(t * 5)) * 0.14 : Math.sin(t * 2.4) * 0.09;
          robot.position.y = hop;

          // Mood-based Eye & Cheek Expressions
          const autoBlink = (t % 4.0) > 3.85 ? 0.14 : 1;
          if (currentMood === 'wink') {
            leftEye.scale.set(1, 0.15, 1);
            rightEye.scale.set(1.05, autoBlink, 1);
          } else if (currentMood === 'surprised') {
            leftEye.scale.set(1.28, 1.28, 1);
            rightEye.scale.set(1.28, 1.28, 1);
          } else if (currentMood === 'love') {
            const pulse = 1.1 + Math.sin(t * 7) * 0.15;
            leftEye.scale.set(pulse, pulse, 1);
            rightEye.scale.set(pulse, pulse, 1);
            eyeGlow.color.setHex(0xff5c8a);
            eyeGlow.emissive.setHex(0xff5c8a);
          } else {
            leftEye.scale.set(1, autoBlink, 1);
            rightEye.scale.set(1, autoBlink, 1);
            eyeGlow.color.setHex(SKINS[skinIdx].eye);
            eyeGlow.emissive.setHex(SKINS[skinIdx].eye);
          }
          cheekMat.opacity = currentMood === 'love' ? 0.92 : 0.62;

          // Animate mouth equalizer & cute gestures
          mouthBars.forEach((bar, idx) => {
            let amp = 0.45;
            if (speaking) amp = 0.7 + Math.abs(Math.sin(t * 14 + idx * 1.4)) * 2.4;
            else if (currentMood === 'surprised') amp = idx === 2 ? 2.1 : 0.35;
            else if (currentMood === 'happy' || currentMood === 'love') amp = (idx === 0 || idx === 4) ? 0.9 : 0.5;
            bar.scale.y = amp;
          });
          headGroup.rotation.z = currentMood === 'wink' ? 0.1 : Math.sin(t * 1.8) * 0.04;
          headGroup.rotation.x = speaking ? Math.sin(t * 7) * 0.08 : 0;
          leftArm.rotation.z = 0.34 + (speaking || currentMood === 'love' ? Math.sin(t * 8) * 0.28 : Math.sin(t * 2) * 0.08);
          rightArm.rotation.z = -0.34 - (speaking || currentMood === 'love' ? Math.cos(t * 8) * 0.28 : Math.sin(t * 2) * 0.08);

          ring1.rotation.z = t * (speaking ? 1.4 : 0.45);
          ring2.rotation.z = -t * (listening ? 1.8 : 0.32);

          if (statusEl) {
            if (listening) statusEl.innerHTML = '<i class="fas fa-microphone"></i> Đang lắng nghe...';
            else if (speaking) statusEl.innerHTML = '<i class="fas fa-volume-high"></i> Trợ lý 3D đang nói...';
            else statusEl.innerHTML = '<i class="fas fa-cube"></i> Kéo để xoay 360°';
          }

          renderer.render(scene, camera);
        }
        animate();
      };

      if (window.THREE) {
        startScene();
      } else {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
        script.onload = startScene;
        document.head.appendChild(script);
      }
    }

    launcher?.addEventListener('click', () => setTimeout(loadThreeAndBoot, 60));
  }

  window.HutechAI = { computeJobFit, buildLocalCoverLetter, analyzeCV, isJobOpen };

  document.addEventListener('DOMContentLoaded', () => {
    injectFloatingWidget();
    initReal3DAvatar();
    initJobDetailAI();
    initCvReviewerAI();
  });
})();

