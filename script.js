const root = document.documentElement;
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeToggle = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const themeKey = 'aswin-portfolio-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
const storedTheme = () => {
  try { return localStorage.getItem(themeKey); } catch { return null; }
};

function applyTheme(theme, persist = false) {
  const isLight = theme === 'light';
  root.dataset.theme = isLight ? 'light' : 'dark';
  if (persist) {
    try { localStorage.setItem(themeKey, root.dataset.theme); } catch {}
  }
  if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f4f5ef' : '#050505');
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }
}

applyTheme(storedTheme() || 'dark');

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
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    });
  });

  document.addEventListener('click', (e) => {
    if (!navLinks.classList.contains('open')) return;
    if (navLinks.contains(e.target) || menuToggle.contains(e.target)) return;
    navLinks.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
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

/* Reveal on scroll */
const revealTargets = document.querySelectorAll(
  '.hero-copy > *, .hero-visual, .section-head, .about-statement, .about-detail, .exp-item, .project-card, .project-showcase, .projects-grid, .project-tile, .project-disclaimer, .skill-card, .education-card, .language-row, .contact-inner > *'
);
revealTargets.forEach((el) => el.classList.add('reveal'));

function revealVisible() {
  const vh = window.innerHeight || 800;
  revealTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh - 60) el.classList.add('is-visible');
  });
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('is-visible'));
}
window.addEventListener('load', revealVisible);
revealVisible();

/* Active nav */
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-cta)');
const sections = document.querySelectorAll('main section[id]');
function updateActiveNav() {
  let current = '';
  sections.forEach((section) => {
    const top = section.offsetTop - 140;
    if (window.scrollY >= top) current = section.id;
  });
  navAnchors.forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}
window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();

/* Smooth anchor offset for fixed header */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const headerH = parseInt(getComputedStyle(root).getPropertyValue('--header-h'), 10) || 82;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  });
});

/* Subtle hero parallax */
const portraitFrame = document.querySelector('.portrait-frame');
const hero = document.querySelector('.hero');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (portraitFrame && hero && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    portraitFrame.style.transform = `translate(${x * -10}px, ${y * -8}px)`;
  });
  hero.addEventListener('mouseleave', () => {
    portraitFrame.style.transform = '';
  });
}

/* Footer year */
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();


/* Project grid (mobile tap to open overlay) */
(() => {
  const tiles = Array.from(document.querySelectorAll('.project-tile'));
  if (!tiles.length) return;
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)');
  tiles.forEach((tile) => {
    tile.addEventListener('click', (e) => {
      if (!coarse.matches) return;
      if (e.target.closest('a, button')) return;
      const isOpen = tile.classList.contains('is-open');
      tiles.forEach(t => t.classList.remove('is-open'));
      if (!isOpen) tile.classList.add('is-open');
    });
  });
  document.addEventListener('click', (e) => {
    if (!coarse.matches) return;
    if (!e.target.closest('.project-tile')) tiles.forEach(t => t.classList.remove('is-open'));
  });
})();

/* Copy email */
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
    statusTimer = setTimeout(() => { copyStatus.textContent = ''; }, 3000);
  });
}
