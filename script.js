const root = document.documentElement;
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeToggle = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const themeKey = 'aswin-portfolio-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');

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
