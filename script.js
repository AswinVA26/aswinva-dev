const root = document.documentElement;
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeToggle = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const themeKey = 'aswin-portfolio-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
let particleRgb = '182,243,106';
let particleSoftRgb = '179,186,198';

function storedTheme() {
  try {
    return localStorage.getItem(themeKey);
  } catch {
    return null;
  }
}

function applyTheme(theme, persist = false) {
  const isLight = theme === 'light';
  root.dataset.theme = isLight ? 'light' : 'dark';
  if (persist) {
    try {
      localStorage.setItem(themeKey, root.dataset.theme);
    } catch {}
  }
  if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f4f7f1' : '#0b0d12');
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }
  syncParticleTheme();
}

applyTheme(storedTheme() || (systemTheme.matches ? 'light' : 'dark'));

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
  });
}

systemTheme.addEventListener('change', (event) => {
  if (!storedTheme()) applyTheme(event.matches ? 'light' : 'dark');
});

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    });
  });
}

const progress = document.querySelector('.scroll-progress');
function updateProgress() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
  progress.style.width = `${Math.min(percent, 100)}%`;
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

const revealTargets = document.querySelectorAll('.section-heading, .hero-copy > *, .hero-card-wrap, .about-lead, .about-detail, .timeline-item, .project-card, .project-disclaimer, .skill-card, .education-card, .language-row, .contact-inner > *');
revealTargets.forEach((element) => element.classList.add('reveal'));

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealTargets.forEach((element) => revealObserver.observe(element));

  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((anchor) => {
        anchor.classList.toggle('active', anchor.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((section) => navObserver.observe(section));
} else {
  revealTargets.forEach((element) => element.classList.add('is-visible'));
}

const cardWrap = document.querySelector('.hero-card-wrap');
const profileCard = document.querySelector('.profile-card');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (cardWrap && profileCard && !reducedMotion && window.matchMedia('(hover: hover)').matches) {
  cardWrap.addEventListener('pointermove', (event) => {
    const rect = cardWrap.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    profileCard.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
  });
  cardWrap.addEventListener('pointerleave', () => {
    profileCard.style.transform = '';
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
if (copyButton && copyStatus) {
  let statusTimer;
  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = 'Email address copied to clipboard.';
    } catch {
      copyStatus.textContent = `Email: ${email}`;
    }
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      copyStatus.textContent = '';
    }, 3000);
  });
}

const particleCanvas = document.querySelector('.particles');
const particleCtx = particleCanvas && particleCanvas.getContext('2d');
const pointer = { x: -1000, y: -1000 };
let particles = [];
let particleWidth = 0;
let particleHeight = 0;
let particleFrame = null;

function cssRgb(value) {
  const hex = value.trim().slice(1);
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return `${parseInt(hex.slice(0, 2), 16)},${parseInt(hex.slice(2, 4), 16)},${parseInt(hex.slice(4, 6), 16)}`;
  }
  return value.trim();
}

function syncParticleTheme() {
  const styles = getComputedStyle(root);
  particleRgb = styles.getPropertyValue('--accent-rgb').trim() || '182,243,106';
  particleSoftRgb = cssRgb(styles.getPropertyValue('--text-mid')) || '179,186,198';
}

function drawParticles() {
  if (!particleCtx) return;
  particleCtx.clearRect(0, 0, particleWidth, particleHeight);
  particles.forEach((p) => {
    const dx = p.x - pointer.x;
    const dy = p.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0 && distance < 110) {
      p.x += (dx / distance) * 0.8;
      p.y += (dy / distance) * 0.8;
    }
    p.x += p.vx;
    p.y += p.vy;
    p.phase += 0.01;
    if (p.x < -10) p.x = particleWidth + 10;
    if (p.x > particleWidth + 10) p.x = -10;
    if (p.y < -10) p.y = particleHeight + 10;
    if (p.y > particleHeight + 10) p.y = -10;
    const rgb = p.soft ? particleSoftRgb : particleRgb;
    const alpha = p.alpha * (0.7 + Math.sin(p.phase) * 0.3);
    particleCtx.beginPath();
    particleCtx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
    particleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    particleCtx.fill();
    if (!p.soft) {
      particleCtx.beginPath();
      particleCtx.fillStyle = `rgba(${rgb},${(alpha * 0.12).toFixed(3)})`;
      particleCtx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      particleCtx.fill();
    }
  });
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance > 105) continue;
      particleCtx.beginPath();
      particleCtx.strokeStyle = `rgba(${particleRgb},${(0.07 * (1 - distance / 105)).toFixed(3)})`;
      particleCtx.lineWidth = 0.6;
      particleCtx.moveTo(a.x, a.y);
      particleCtx.lineTo(b.x, b.y);
      particleCtx.stroke();
    }
  }
}

function resizeParticles() {
  if (!particleCanvas || !particleCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  particleWidth = window.innerWidth;
  particleHeight = window.innerHeight;
  particleCanvas.width = particleWidth * dpr;
  particleCanvas.height = particleHeight * dpr;
  particleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(62, Math.max(28, Math.round((particleWidth * particleHeight) / 24000)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * particleWidth,
    y: Math.random() * particleHeight,
    r: Math.random() * 1.6 + 0.7,
    vx: (Math.random() - 0.5) * 0.24,
    vy: (Math.random() - 0.5) * 0.24,
    alpha: Math.random() * 0.35 + 0.12,
    phase: Math.random() * Math.PI * 2,
    soft: Math.random() > 0.75
  }));
  drawParticles();
}

function animateParticles() {
  drawParticles();
  particleFrame = window.requestAnimationFrame(animateParticles);
}

if (particleCanvas && particleCtx) {
  resizeParticles();
  if (!reducedMotion) {
    particleFrame = window.requestAnimationFrame(animateParticles);
    window.addEventListener('pointermove', (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      pointer.x = -1000;
      pointer.y = -1000;
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        window.cancelAnimationFrame(particleFrame);
        particleFrame = null;
      } else if (!particleFrame) {
        particleFrame = window.requestAnimationFrame(animateParticles);
      }
    });
  }
  window.addEventListener('resize', resizeParticles);
}
