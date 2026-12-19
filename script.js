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
  '.hero-copy > *, .hero-visual, .section-head, .about-statement, .about-detail, .exp-item, .project-card, .project-showcase, .project-disclaimer, .skill-card, .education-card, .language-row, .contact-inner > *'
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

/* Project cursor-controlled 3D stacked carousel */
(() => {
  const section = document.querySelector('.section-projects');
  const showcase = section?.querySelector('.project-showcase');
  if (!section || !showcase) return;

  const stage = showcase.querySelector('.project-stage');
  const stack = showcase.querySelector('.project-stack');
  const slides = Array.from(showcase.querySelectorAll('.p-slide'));
  const dotsWrap = showcase.querySelector('.project-dots');
  let dots = Array.from(showcase.querySelectorAll('.project-dot'));
  const counter = section.querySelector('.project-counter-current');
  const detail = showcase.querySelector('.project-detail');
  const kickerEl = showcase.querySelector('.p-detail-kicker');
  const indexEl = showcase.querySelector('.p-detail-index');
  const titleEl = showcase.querySelector('.p-detail-title');
  const descEl = showcase.querySelector('.p-detail-desc');
  const highlightsEl = showcase.querySelector('.p-detail-highlights');
  const tagsEl = showcase.querySelector('.p-detail-tags');
  const linkEl = showcase.querySelector('.p-detail-link');
  const linkLabelEl = showcase.querySelector('.p-detail-link-label');
  const githubEl = showcase.querySelector('.p-detail-github');
  const githubLabelEl = showcase.querySelector('.p-detail-github-label');
  const hint = showcase.querySelector('.project-stage-hint');
  const totalEl = section.querySelector('.project-counter-total');

  const data = [
    {
      kicker: 'ADDIS LEARNING / ETHIOPIA',
      index: '01',
      title: 'e-KHOOL LMS - SCHOOL &amp; COLLEGE ERP',
      desc: 'e-KHOOL LMS powers <strong>Addis Learning</strong> (addislearning.edu.et), the school management platform of Ethiopia\'s Addis Ababa Education Bureau - live since 2023. I contributed across academic operations, administration, staff workflows, and reporting.',
      highlights: ['SIMS, HRMS, LMS, attendance and examinations', 'Role-based access, reporting and API integrations', 'Database optimization for multi-school workflows'],
      tags: ['PHP', 'CodeIgniter', 'MySQL', 'jQuery'],
      href: 'https://addislearning.edu.et/',
      cta: 'Live Preview',
      github: ''
    },
    {
      kicker: 'DIGITAL EDUCATION PLATFORM',
      index: '02',
      title: 'MAAZTER - DIGITAL EDUCATION PLATFORM',
      desc: 'Maazter is a comprehensive digital education platform providing LMS solutions, student learning resources, teacher tools, smart classrooms, ICT labs and digital learning solutions for educational institutions.',
      highlights: ['School LMS, learning app, and teacher-focused tools', 'Smart classrooms, ICT labs, and digital learning solutions', 'Resources for boards, exams, and institutional learning'],
      tags: ['HTML', 'CSS', 'JavaScript'],
      href: 'https://maazter.com/',
      cta: 'Visit Live Website',
      github: ''
    },
    {
      kicker: 'PERSONAL / APPLICATION',
      index: '03',
      title: 'MULTI-TENANT GYM MANAGEMENT',
      desc: 'A Laravel-based gym management application designed to keep each gym\'s data separated and support day-to-day operations.',
      highlights: ['Tenant isolation and role-based access', 'Member, subscription, attendance and payment modules', 'Vite asset workflow and Jenkins CI/CD setup'],
      tags: ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS'],
      href: 'https://gym-management-weld.vercel.app/',
      cta: 'Live Preview',
      github: 'https://github.com/AswinVA26/gym_management'
    },
    {
      kicker: 'PERSONAL / WEB APP',
      index: '04',
      title: 'QUERYPILOT AI - SQL QUERY BUILDER',
      desc: 'QueryPilot AI is a web platform for generating and validating MySQL queries, helping turn natural intent into ready-to-run SQL with quick feedback.',
      highlights: ['Generate MySQL queries from user input', 'Validate queries before running them', 'Clean, focused interface for faster query workflows'],
      tags: ['MySQL', 'JavaScript', 'AI', 'Web App'],
      href: 'https://querypilot-ai.netlify.app/',
      cta: 'Live Preview',
      github: 'https://github.com/AswinVA26/querypilot-ai'
    },
    {
      kicker: 'PERSONAL / 3D GAME',
      index: '05',
      title: 'ECHO//SHIFT',
      desc: 'A sci-fi mystery investigation game set aboard the abandoned ORION-7 research station. Explore 3D environments, collect evidence, solve interactive puzzles, and uncover the truth through five story-driven missions.',
      highlights: ['3D exploration across the ORION-7 station', 'Five missions with evidence collection and interactive puzzles', 'Investigation journal with decision-based endings'],
      tags: ['React 19', 'TypeScript', 'Three.js', 'Vite', 'Tailwind CSS', 'Expo'],
      href: 'https://echoshift-7fsg.onrender.com/',
      cta: 'Live Preview',
      github: 'https://github.com/AswinVA26/echoshift'
    },
    {
      kicker: 'PERSONAL / MULTIPLAYER GAME',
      index: '06',
      title: 'RETRO CARD ARENA',
      desc: 'A multiplayer trading-card battle game featuring original 3D fighters, strategic stat-based battles, private multiplayer rooms and CPU opponents.',
      highlights: ['100 original fighter variations with strategic stat-based battles', 'Real-time multiplayer via Socket.IO, private rooms, and CPU battles', 'Google authentication, player profiles, XP, levels, and achievements'],
      tags: ['React', 'TypeScript', 'Node.js', 'Socket.IO', 'Firebase', 'Three.js'],
      href: 'https://retro-card-arena.onrender.com/',
      cta: 'Live Preview',
      github: 'https://github.com/AswinVA26/retro-card-arena'
    }
  ];

  const total = slides.length;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // spring helper
  function spring(current, target, vel, stiffness, damping) {
    const force = (target - current) * stiffness;
    const nextVel = (vel + force) * damping;
    const next = current + nextVel;
    return [next, nextVel];
  }

  let active = 0;
  let displayActive = 0;    // animated float index
  let displayVel = 0;
  let dragOffset = 0;       // drag delta in index units
  let dragVel = 0;
  let targetTiltX = 0, targetTiltY = 0;
  let tiltX = 0, tiltY = 0, tiltVelX = 0, tiltVelY = 0;
  let targetGlowX = 35, targetGlowY = 40;
  let glowX = 35, glowY = 40, glowVelX = 0, glowVelY = 0;
  let pointerDown = false;
  let dragging = false;
  let startX = 0, startY = 0;
  let lastX = 0, lastTime = 0;
  let dragVelocity = 0;
  let pointerId = null;
  let raf = 0;
  let lastRenderedActive = -1;
  let interacted = false;

  function mod(n) { return ((n % total) + total) % total; }

  function shortestDelta(from, to, len) {
    let d = to - from;
    if (d > len / 2) d -= len;
    if (d < -len / 2) d += len;
    return d;
  }

  function markInteracted() {
    if (interacted) return;
    interacted = true;
    if (hint) hint.classList.add('is-hidden');
  }

  function renderDetail(i, animate) {
    const d = data[i];
    if (!d) return;
    const apply = () => {
      kickerEl.textContent = d.kicker;
      indexEl.textContent = d.index;
      titleEl.innerHTML = d.title;
      descEl.innerHTML = d.desc;
      highlightsEl.innerHTML = d.highlights.map(h => `<li>${h}</li>`).join('');
      tagsEl.innerHTML = d.tags.map(t => `<span>${t}</span>`).join('');
      linkEl.href = d.href;
      linkLabelEl.textContent = d.cta;
      if (githubEl) {
        if (d.github) {
          githubEl.href = d.github;
          githubEl.hidden = false;
          githubEl.setAttribute('aria-label', `View ${titleEl.textContent} on GitHub`);
        } else {
          githubEl.hidden = true;
          githubEl.removeAttribute('href');
        }
      }
    };
    if (!animate || reducedMotion) { apply(); return; }
    detail.classList.remove('is-swapping');
    void detail.offsetWidth;
    apply();
    detail.classList.add('is-swapping');
  }

  function syncUI(force) {
    const nearest = mod(Math.round(displayActive));
    if (nearest === lastRenderedActive && !force) return;
    lastRenderedActive = nearest;
    dots.forEach((dot, i) => {
      const on = i === nearest;
      dot.classList.toggle('is-active', on);
      dot.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (counter) counter.textContent = data[nearest].index;
    if (totalEl) totalEl.textContent = String(total).padStart(2, '0');
    renderDetail(nearest, force ? false : true);
  }

  function layoutCard(slide, pos, tiltXv, tiltYv) {
    // pos: 0 = front, +1 = behind right, -1 = behind left
    const clamped = clamp(pos, -2.8, 2.8);
    const a = Math.abs(clamped);

    let x = 0, y = 0, z = 0, ry = 0, rz = 0, sc = 1, op = 1;

    if (a < 0.0001) {
      x = 0; y = 0; z = 0; ry = 0; rz = 0; sc = 1; op = 1;
    } else if (pos > 0) {
      // behind stack (file-like): slight offset + depth
      const t = Math.min(a, 2.6);
      x = 10 * t + 1.2 * t * t;
      y = 10 * t;
      z = -120 * t;
      ry = -4.5 * t;
      rz = -0.5 * t;
      sc = 1 - 0.06 * t;
      op = t < 1 ? lerp(1, 0.62, t) : t < 2 ? lerp(0.62, 0.32, t - 1) : lerp(0.32, 0, clamp((t - 2) / 0.8, 0, 1));
    } else {
      // previous card peeks from left
      const t = Math.min(a, 1.2);
      x = -10 * t;
      y = 8 * t;
      z = -140 * t;
      ry = 4 * t;
      rz = 0.4 * t;
      sc = 1 - 0.08 * t;
      op = t < 0.2 ? lerp(1, 0.16, t / 0.2) : 0;
    }

    // cursor parallax/tilt influence
    const depthFactor = 1 - Math.min(a, 2) * 0.24;
    const px = tiltYv * 8 * depthFactor;  // mouse X -> shift X
    const py = tiltXv * -6 * depthFactor;  // mouse Y -> shift Y
    const pry = tiltYv * 5.5 * depthFactor;  // rotateY follows cursor X
    const prx = tiltXv * -4 * depthFactor; // rotateX follows cursor Y

    // slight lift for active card
    const lift = a < 0.5 ? (1 - a / 0.5) * -4 : 0;

    const tx = `translate3d(calc(${x.toFixed(2)}% + ${px.toFixed(2)}px), ${(y + py + lift).toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${(prx).toFixed(2)}deg) rotateY(${(ry + pry).toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    slide.style.transform = tx;
    slide.style.opacity = String(clamp(op, 0, 1));
    slide.style.zIndex = String(20 - Math.round(Math.min(a, 3) * 4));

    const isActive = a < 0.5;
    const isNext = pos > 0.2 && pos < 1.6;
    const isNext2 = pos >= 1.6 && pos < 2.6;
    const isPrev = pos < -0.2;
    slide.classList.toggle('is-active', isActive);
    slide.classList.toggle('is-next', isNext);
    slide.classList.toggle('is-next-2', isNext2);
    slide.classList.toggle('is-prev', isPrev && a < 1.6);
    slide.classList.toggle('is-prev-2', isPrev && a >= 1.6);
    slide.classList.toggle('is-far', a >= 2.6);
    // only top (active) and the single next card are interactive -> "file stack" feel
    slide.style.pointerEvents = (isActive || isNext) ? 'auto' : 'none';
    slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');

    // parallax inner image a bit
    const cover = slide.querySelector('.project-cover, .browser-shot');
    if (cover) {
      const ix = tiltYv * -10 * depthFactor;
      const iy = tiltXv * -8 * depthFactor;
      const baseScale = isActive ? 1.03 : 1;
      cover.style.transform = `translate3d(${ix.toFixed(2)}px, ${iy.toFixed(2)}px, 0) scale(${baseScale})`;
    }
  }

  function frame() {
    // spring displayActive toward active - dragOffset
    const target = active - dragOffset;
    // wrap-aware spring: move displayActive toward target via shortest path
    let delta = target - displayActive;
    // keep delta reasonable (no wrap jump for 4 items)
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    const springTarget = displayActive + delta;

    const stiffness = dragging ? 0.14 : 0.075;
    const damping = dragging ? 0.82 : 0.86;
    [displayActive, displayVel] = spring(displayActive, springTarget, displayVel, stiffness, damping);

    // normalize displayActive to avoid drift
    if (displayActive > total * 10 || displayActive < -total * 10) {
      displayActive = ((displayActive % total) + total) % total;
    }

    // tilt springs
    [tiltX, tiltVelX] = spring(tiltX, targetTiltX, tiltVelX, 0.085, 0.84);
    [tiltY, tiltVelY] = spring(tiltY, targetTiltY, tiltVelY, 0.085, 0.84);
    [glowX, glowVelX] = spring(glowX, targetGlowX, glowVelX, 0.065, 0.86);
    [glowY, glowVelY] = spring(glowY, targetGlowY, glowVelY, 0.065, 0.86);

    stage.style.setProperty('--gx', glowX.toFixed(2) + '%');
    stage.style.setProperty('--gy', glowY.toFixed(2) + '%');

    // position cards
    for (let i = 0; i < total; i++) {
      let pos = i - displayActive;
      // shortest wrapped distance
      if (pos > total / 2) pos -= total;
      if (pos < -total / 2) pos += total;
      layoutCard(slides[i], pos, tiltX, tiltY);
    }

    // sync detail when settled-ish to a new index
    const nearest = mod(Math.round(displayActive));
    const settleDist = Math.abs(shortestDelta(displayActive, nearest, total));
    if (!dragging && settleDist < 0.08 && Math.abs(displayVel) < 0.008) {
      // snap cleanly
      const snapTarget = displayActive + shortestDelta(displayActive, nearest, total);
      displayActive = lerp(displayActive, snapTarget, 0.18);
      if (Math.abs(displayActive - snapTarget) < 0.002) displayActive = snapTarget;
    }
    if (!dragging) syncUI(false);

    raf = requestAnimationFrame(frame);
  }

  function goTo(index) {
    active = mod(index);
    dragOffset = 0;
    dragVel = 0;
    markInteracted();
    if (reducedMotion) {
      displayActive = active;
      renderStatic();
    }
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('a, button, input, textarea, .project-dot')) return;
    pointerDown = true;
    dragging = false;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastTime = performance.now();
    dragVelocity = 0;
    pointerId = e.pointerId;
    stage.dataset.dragged = 'false';
  }

  function onPointerMove(e) {
    const rect = stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetTiltY = clamp(nx, -1, 1);
    targetTiltX = clamp(ny, -1, 1);
    targetGlowX = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    targetGlowY = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);

    if (!pointerDown) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!dragging) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1 && e.pointerType === 'touch') {
        pointerDown = false;
        return;
      }
      dragging = true;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(pointerId); } catch (_) {}
      markInteracted();
    }

    const width = rect.width || 1;
    dragOffset = clamp(dx / (width * 0.85), -1, 1);

    const now = performance.now();
    const dt = Math.max(8, now - lastTime);
    dragVelocity = (e.clientX - lastX) / dt;
    lastX = e.clientX;
    lastTime = now;
  }

  function onPointerUp() {
    if (!pointerDown) return;
    const wasDragging = dragging;
    pointerDown = false;
    dragging = false;
    stage.classList.remove('is-dragging');

    if (wasDragging) {
      stage.dataset.dragged = 'true';
      const momentum = clamp(dragVelocity * 6, -0.35, 0.35);
      const projected = dragOffset + momentum;
      let step = 0;
      if (projected > 0.28) step = 1;
      else if (projected < -0.28) step = -1;
      active = mod(active - step);
      dragOffset = 0;
      setTimeout(() => { stage.dataset.dragged = 'false'; }, 0);
      markInteracted();
      if (reducedMotion) renderStatic();
    }
  }

  function onPointerLeave(e) {
    if (pointerDown && e.pointerType === 'mouse') { onPointerUp(); return; }
    if (e.pointerType === 'mouse' && !pointerDown) {
      targetTiltX = 0; targetTiltY = 0;
      targetGlowX = 35; targetGlowY = 40;
    }
  }

  // Click stacked cards (only the immediate next card is clickable, like a file stack)
  slides.forEach((slide) => {
    slide.addEventListener('click', (e) => {
      if (slide.classList.contains('is-active')) return;
      if (stage.dataset.dragged === 'true') { e.preventDefault(); e.stopPropagation(); return; }
      const i = Number(slide.dataset.index);
      if (Number.isNaN(i)) return;
      const pos = (() => { let p = i - active; if (p > total / 2) p -= total; if (p < -total / 2) p += total; return p; })();
      // only advance by one (top of stack) or go back one
      if (pos === 1 || pos === -1 || pos === 1 - total || pos === total - 1) {
        active = mod(i);
        dragOffset = 0;
        markInteracted();
      }
    });
  });

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const b = document.createElement('button');
      b.className = 'project-dot' + (i === 0 ? ' is-active' : '');
      b.type = 'button';
      b.dataset.slide = String(i);
      b.setAttribute('aria-label', `Go to project ${i + 1}`);
      b.setAttribute('aria-current', i === 0 ? 'true' : 'false');
      b.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(b);
    }
    dots = Array.from(dotsWrap.querySelectorAll('.project-dot'));
  }

  // Keyboard (accessibility, no arrow UI)
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
  });

  // Pointer interactions
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('click', (e) => {
    if (stage.dataset.dragged === 'true') { e.preventDefault(); e.stopPropagation(); }
  }, true);

  function renderStatic() {
    displayActive = active;
    dragOffset = 0;
    for (let i = 0; i < total; i++) {
      let pos = i - active;
      if (pos > total / 2) pos -= total;
      if (pos < -total / 2) pos += total;
      layoutCard(slides[i], pos, 0, 0);
    }
    lastRenderedActive = -1;
    syncUI(true);
  }

  // init
  buildDots();
  displayActive = active;
  if (totalEl) totalEl.textContent = String(total).padStart(2, '0');
  renderDetail(0, false);
  lastRenderedActive = 0;
  syncUI(true);

  if (reducedMotion) {
    renderStatic();
  } else {
    raf = requestAnimationFrame(frame);
  }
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
