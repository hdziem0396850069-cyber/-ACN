/* ===== VIETNAMESE TET (LUNAR NEW YEAR) DECORATION SCRIPT ===== */
(function initTetDecorations() {
  if (document.getElementById('tetDecorLayer')) return;

  const layer = document.createElement('div');
  layer.id = 'tetDecorLayer';
  layer.className = 'tet-decor-layer';
  layer.setAttribute('aria-hidden', 'true');

  // 2 Hanging Red-Gold Lanterns (Phúc - Lộc)
  layer.innerHTML = `
    <div class="tet-lantern tet-lantern-left">
      <div class="tet-lantern-string"></div>
      <div class="tet-lantern-cap"></div>
      <div class="tet-lantern-body">Phúc</div>
      <div class="tet-lantern-cap"></div>
      <div class="tet-lantern-tassel"></div>
    </div>
    <div class="tet-lantern tet-lantern-right">
      <div class="tet-lantern-string"></div>
      <div class="tet-lantern-cap"></div>
      <div class="tet-lantern-body">Lộc</div>
      <div class="tet-lantern-cap"></div>
      <div class="tet-lantern-tassel"></div>
    </div>
  `;

  // 18 Gentle Falling Hoa Mai & Hoa Dao Petals
  const petalCount = window.innerWidth < 768 ? 10 : 18;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement('span');
    const isMai = i % 2 === 0;
    const size = 8 + Math.random() * 8;
    petal.className = `tet-petal ${isMai ? 'mai' : 'dao'}`;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.78}px`;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${8 + Math.random() * 8}s`;
    petal.style.animationDelay = `${Math.random() * 9}s`;
    petal.style.setProperty('--drift', `${(Math.random() - 0.5) * 140}px`);
    layer.appendChild(petal);
  }

  document.body.appendChild(layer);

  // Cute standalone Lion Dance figure moving back and forth (no banner/box)
  const runner = document.createElement('div');
  runner.className = 'tet-runner-wrap';
  runner.title = 'Bấm vào chú lân để nhận lời chúc Tết may mắn!';
  runner.innerHTML = `
    <div class="tet-lion-only">
      <svg width="96" height="54" viewBox="0 0 86 46" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Lion flowing body -->
        <path d="M34 18 Q52 10 68 20 Q78 26 82 18 L80 34 Q66 40 50 32 Q40 28 34 34 Z" fill="#dc2626" stroke="#facc15" stroke-width="2.2"/>
        <circle cx="50" cy="24" r="3" fill="#facc15"/>
        <circle cx="62" cy="26" r="3" fill="#fde047"/>
        <circle cx="72" cy="24" r="2.5" fill="#facc15"/>
        <!-- Feet -->
        <rect x="38" y="34" width="6" height="9" rx="3" fill="#facc15"/>
        <rect x="66" y="34" width="6" height="9" rx="3" fill="#facc15"/>
        <!-- Lion Head -->
        <circle cx="22" cy="20" r="16" fill="#ef4444" stroke="#facc15" stroke-width="2.2"/>
        <circle cx="16" cy="8" r="4" fill="#fde047"/>
        <circle cx="28" cy="8" r="4" fill="#fde047"/>
        <circle cx="22" cy="5" r="3.5" fill="#facc15"/>
        <!-- Eyes -->
        <circle cx="15" cy="18" r="4" fill="#ffffff"/>
        <circle cx="14" cy="18" r="2" fill="#0f172a"/>
        <circle cx="27" cy="18" r="4" fill="#ffffff"/>
        <circle cx="26" cy="18" r="2" fill="#0f172a"/>
        <!-- Nose & Smile -->
        <ellipse cx="21" cy="24" rx="5" ry="3.5" fill="#facc15"/>
        <path d="M13 28 Q21 34 29 28" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      </svg>
    </div>
  `;

  const toast = document.createElement('div');
  toast.className = 'tet-wish-toast';
  document.body.appendChild(toast);

  const wishes = [
    '🧧 Lì xì đầu năm: Chúc bạn đậu Thực tập IT đúng công ty mơ ước!',
    '🏮 Chúc Mừng Năm Mới 2027 · Code mượt không bug · GPA cao chót vót!',
    '🌸 Xuân An Khang · CV chuẩn ATS · Phỏng vấn một phát ăn ngay!',
    '✨ Vạn Sự Như Ý · Sớm nhận Offer Fresher lương cao tại HUTECH!'
  ];
  let toastTimer = null;
  runner.addEventListener('click', () => {
    toast.textContent = wishes[Math.floor(Math.random() * wishes.length)];
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  });

  document.body.appendChild(runner);

  // Harmonious Emerald-Gold-Red Tet Side Banners (only shown on wide desktop >= 1380px)
  const inPages = window.location.pathname.includes('/pages/');
  const jobsHref = inPages ? 'viec-lam.html' : 'pages/viec-lam.html';
  const ai3dHref = inPages ? 'tro-ly-ai-3d.html' : 'pages/tro-ly-ai-3d.html';

  const fwSvg = `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#facc15" stroke-width="2" stroke-linecap="round">
      <line x1="40" y1="6" x2="40" y2="20"/><line x1="40" y1="60" x2="40" y2="74"/>
      <line x1="6" y1="40" x2="20" y2="40"/><line x1="60" y1="40" x2="74" y2="40"/>
      <line x1="16" y1="16" x2="26" y2="26"/><line x1="54" y1="54" x2="64" y2="64"/>
      <line x1="64" y1="16" x2="54" y2="26"/><line x1="26" y1="54" x2="16" y2="64"/>
    </g>
    <circle cx="40" cy="40" r="4" fill="#fde047"/>
  </svg>`;

  const sideWrap = document.createElement('div');
  sideWrap.innerHTML = `
    <div class="tet-firework tet-fw-left" aria-hidden="true">${fwSvg}</div>
    <div class="tet-firework tet-fw-right" aria-hidden="true">${fwSvg}</div>
    <a href="${jobsHref}" class="tet-side-banner tet-side-left">
      <button type="button" class="tet-side-close" aria-label="Ẩn banner">&times;</button>
      <span class="tet-side-tag">Tết 2027</span>
      <span class="tet-side-title">XUÂN<br>ĐINH MÙI</span>
      <span class="tet-side-desc">Săn Thực Tập IT<br>Hỗ trợ 3–10TR</span>
      <span class="tet-side-cta">XEM NGAY</span>
    </a>
    <a href="${ai3dHref}" class="tet-side-banner tet-side-right">
      <button type="button" class="tet-side-close" aria-label="Ẩn banner">&times;</button>
      <span class="tet-side-tag">HUTECH AI</span>
      <span class="tet-side-title">TRỢ LÝ<br>AI 3D</span>
      <span class="tet-side-desc">Chấm CV ATS<br>Nhận Quà Xuân</span>
      <span class="tet-side-cta">THỬ NGAY</span>
    </a>
  `;
  sideWrap.querySelectorAll('.tet-side-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.closest('.tet-side-banner')?.remove();
    });
  });
  document.body.appendChild(sideWrap);
})();
