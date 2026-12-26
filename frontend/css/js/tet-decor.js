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
})();
