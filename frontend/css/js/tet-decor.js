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

  // Cute Bouncing Full Vietnamese Lion Dance Troupe (Đội Múa Lân: Ông Địa + Lân Đỏ Vàng + Trống Lân)
  const runner = document.createElement('div');
  runner.className = 'tet-runner-wrap';
  runner.title = 'Bấm vào đội múa lân để nhận Lì xì chúc Tết may mắn!';
  runner.innerHTML = `
    <div class="tet-troupe">
      <div class="tet-troupe-member tet-ong-dia" title="Ông Địa">
        <svg width="36" height="42" viewBox="0 0 36 42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="18" cy="14" r="10" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/>
          <circle cx="14.5" cy="13" r="1.5" fill="#1e293b"/>
          <circle cx="21.5" cy="13" r="1.5" fill="#1e293b"/>
          <path d="M13 17 Q18 22 23 17" stroke="#dc2626" stroke-width="2" stroke-linecap="round" fill="none"/>
          <circle cx="12" cy="16" r="2" fill="#f472b6" opacity="0.6"/>
          <circle cx="24" cy="16" r="2" fill="#f472b6" opacity="0.6"/>
          <rect x="9" y="24" width="18" height="14" rx="7" fill="#dc2626" stroke="#facc15" stroke-width="1.5"/>
          <path d="M27 26 Q34 20 32 30 Q29 33 27 26Z" fill="#facc15" stroke="#b45309" stroke-width="1"/>
        </svg>
      </div>
      <div class="tet-troupe-member tet-lion-head" title="Đội Múa Lân HUTECH">
        <svg width="86" height="46" viewBox="0 0 86 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Lion flowing body -->
          <path d="M34 18 Q52 10 68 20 Q78 26 82 18 L80 34 Q66 40 50 32 Q40 28 34 34 Z" fill="#dc2626" stroke="#facc15" stroke-width="2"/>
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
      <div class="tet-troupe-member tet-drummer" title="Trống Lân">
        <span class="tet-drum-icon">🥁</span>
      </div>
      <span class="tet-runner-bubble">Đội Múa Lân Chúc Tết! 🧧</span>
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
