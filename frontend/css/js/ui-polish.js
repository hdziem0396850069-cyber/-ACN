/* ===== CREATIVE UI POLISH: SCROLL PROGRESS, REVEAL & BACK-TO-TOP ===== */
(function initUiPolish() {
  // 1. Sleek Top Reading Progress Bar
  const bar = document.createElement('div');
  bar.id = 'scrollProgressBar';
  bar.className = 'ui-scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  // 2. Floating Back-to-Top Button
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'ui-back-top';
  topBtn.title = 'Lên đầu trang';
  topBtn.setAttribute('aria-label', 'Lên đầu trang');
  topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(topBtn);

  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    bar.style.width = `${pct}%`;
    topBtn.classList.toggle('visible', window.scrollY > 420);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Smooth Scroll-Reveal for Cards & Sections
  const revealTargets = document.querySelectorAll(
    '.achievement-card, .campus-card, .handbook-card, .stat-card, .journey-step'
  );
  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach((el, i) => {
      el.classList.add('ui-reveal');
      el.style.transitionDelay = `${(i % 3) * 70}ms`;
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('ui-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((el) => io.observe(el));
  }

  // 4. Cute Click Sparkle Burst (✨ 💚 ⭐ 🌸)
  const cuteIcons = ['✨', '💚', '⭐', '🌸', '💫'];
  document.addEventListener('click', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    for (let i = 0; i < 5; i++) {
      const sp = document.createElement('span');
      sp.className = 'ui-click-sparkle';
      sp.textContent = cuteIcons[Math.floor(Math.random() * cuteIcons.length)];
      const angle = (Math.PI * 2 * i) / 5 + (Math.random() - 0.5) * 0.6;
      const dist = 24 + Math.random() * 26;
      sp.style.left = `${e.clientX}px`;
      sp.style.top = `${e.clientY}px`;
      sp.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--ty', `${Math.sin(angle) * dist - 14}px`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 680);
    }
  });

  // 5. Cute Time-of-Day Greeting Pill in Hero
  const eyebrow = document.querySelector('.hero-eyebrow');
  if (eyebrow) {
    const h = new Date().getHours();
    const greet = h < 12 ? '☀️ Chào buổi sáng' : (h < 18 ? '🌤️ Chào buổi chiều' : '🌙 Chào buổi tối');
    eyebrow.innerHTML = `<i class="fas fa-sparkles"></i> ${greet} · Cơ hội thực tập dành riêng cho sinh viên CNTT HUTECH`;
  }
})();
