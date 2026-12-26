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

  // Cute Bouncing Lion Dance & Lì Xì Runner across bottom of screen
  const runner = document.createElement('div');
  runner.className = 'tet-runner-wrap';
  runner.title = 'Bấm để nhận lời chúc Tết may mắn!';
  runner.innerHTML = `
    <div class="tet-runner-body">
      <span class="tet-runner-emoji">🦁</span>
      <span class="tet-runner-bubble">Chúc Mừng Năm Mới! 🧧</span>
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
})();
