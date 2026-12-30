const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
const topbar = document.getElementById('topbar');
const scrollProgress = document.getElementById('scrollProgress');
const timelineFill = document.getElementById('timelineFill');
const journeySec = document.getElementById('journey');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

menuBtn.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
});
nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  });
});

// Interactive per-letter flowing hover color effect
const palette = [
  { color: '#22d3ee', glow: 'rgba(34,211,238,0.55)' },
  { color: '#38bdf8', glow: 'rgba(56,189,248,0.5)' },
  { color: '#818cf8', glow: 'rgba(129,140,248,0.5)' },
  { color: '#a78bfa', glow: 'rgba(167,139,250,0.5)' },
  { color: '#e879f9', glow: 'rgba(232,121,249,0.5)' },
  { color: '#34d399', glow: 'rgba(52,211,153,0.5)' }
];

function setupFlowingLetters(container) {
  if (!container) return;

  // Split text nodes inside each .name-line or directly inside container into .char spans
  const lines = container.querySelectorAll('.name-line');
  const targets = lines.length ? Array.from(lines) : [container];
  const allChars = [];

  targets.forEach(target => {
    const text = target.textContent;
    target.textContent = '';
    for (const ch of text) {
      if (ch === ' ') {
        const sp = document.createElement('span');
        sp.className = 'char-space';
        sp.innerHTML = '&nbsp;';
        target.appendChild(sp);
      } else {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch;
        target.appendChild(span);
        allChars.push(span);
      }
    }
  });

  function clearWave() {
    allChars.forEach(el => el.classList.remove('is-active', 'is-near', 'is-far'));
  }

  allChars.forEach((span, idx) => {
    span.addEventListener('mouseenter', () => {
      clearWave();
      const tone = palette[idx % palette.length];
      const nearTone = palette[(idx + 2) % palette.length];
      span.style.setProperty('--hover-color', tone.color);
      span.style.setProperty('--hover-glow', tone.glow);
      span.classList.add('is-active');

      if (allChars[idx - 1]) {
        allChars[idx - 1].style.setProperty('--near-color', nearTone.color);
        allChars[idx - 1].classList.add('is-near');
      }
      if (allChars[idx + 1]) {
        allChars[idx + 1].style.setProperty('--near-color', nearTone.color);
        allChars[idx + 1].classList.add('is-near');
      }
      if (allChars[idx - 2]) allChars[idx - 2].classList.add('is-far');
      if (allChars[idx + 2]) allChars[idx + 2].classList.add('is-far');
    });
  });

  container.addEventListener('mouseleave', clearWave);
}

setupFlowingLetters(document.getElementById('interactiveName'));
setupFlowingLetters(document.getElementById('footerWordmark'));

// Scroll progress, active nav pill, and timeline rail fill
const navLinks = Array.from(nav.querySelectorAll('a'));
const sections = navLinks.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
  topbar.classList.toggle('scrolled', y > 24);

  let current = '';
  for (const sec of sections) {
    const r = sec.getBoundingClientRect();
    if (r.top <= 200 && r.bottom >= 200) {
      current = sec.id;
      break;
    }
  }
  navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));

  if (timelineFill && journeySec) {
    const rect = journeySec.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.max(0.12, Math.min(1, (vh - rect.top) / (rect.height + vh * 0.25)));
    timelineFill.style.transform = `scaleX(${progress.toFixed(3)})`;
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Rotating role
const roles = ['Flask & MySQL apps', 'ML traffic models', 'ESP32 IoT setups', 'Selenium QA tests'];
let roleIdx = 0;
const roleEl = document.getElementById('rotatingRole');
if (roleEl && !prefersReducedMotion) {
  setInterval(() => {
    if (document.hidden) return;
    roleEl.animate(
      [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-6px)' }],
      { duration: 180, fill: 'forwards' }
    ).onfinish = () => {
      roleIdx = (roleIdx + 1) % roles.length;
      roleEl.textContent = roles[roleIdx];
      roleEl.animate(
        [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 240, fill: 'forwards' }
      );
    };
  }, 2700);
}

// Staggered scroll reveals
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  ['.hero-stats', '.bento-grid', '.toolkit-grid', '.timeline-grid', '.award-grid'].forEach(sel => {
    const group = document.querySelector(sel);
    if (!group) return;
    group.querySelectorAll('.reveal-item').forEach((item, idx) => {
      item.style.transitionDelay = `${Math.min(idx * 70, 380)}ms`;
      revealObs.observe(item);
    });
  });
} else {
  document.querySelectorAll('.reveal, .reveal-item').forEach(el => el.classList.add('visible'));
}

// Category filter
const filterBtns = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.project-card');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    let visibleIdx = 0;
    cards.forEach(card => {
      const show = f === 'all' || card.dataset.category === f;
      card.classList.toggle('hidden', !show);
      if (show) {
        card.style.transitionDelay = `${Math.min(visibleIdx * 55, 260)}ms`;
        card.classList.add('visible');
        visibleIdx++;
      }
    });
  });
});

// Copy email
const copyBtn = document.getElementById('copyEmailBtn');
const copyIcon = document.getElementById('copyEmailIcon');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.firstChild.textContent = 'Copied ';
      if (copyIcon) copyIcon.textContent = '✓';
      setTimeout(() => {
        copyBtn.firstChild.textContent = 'Copy email ';
        if (copyIcon) copyIcon.textContent = '⧉';
      }, 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

// Quick mailto draft composer
const sayHiForm = document.getElementById('sayHiForm');
if (sayHiForm) {
  sayHiForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('visitorName').value.trim();
    const org = document.getElementById('visitorOrg').value.trim();
    const msg = document.getElementById('visitorMsg').value.trim();
    const subject = encodeURIComponent(`Portfolio note from ${name}${org ? ' (' + org + ')' : ''}`);
    const body = encodeURIComponent(`${msg}\n\n— ${name}${org ? ', ' + org : ''}`);
    window.location.href = `mailto:mohammadumarmunish8@gmail.com?subject=${subject}&body=${body}`;
  });
}

// Ambient connected node canvas
function initNetworkCanvas(canvasId, nodeCount, maxDist) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext('2d');
  let w, h, nodes;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = canvas.width = rect.width * devicePixelRatio;
    h = canvas.height = rect.height * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * rect.width,
      y: Math.random() * rect.height,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.36,
      c: Math.random() > 0.68 ? '#e879f9' : (Math.random() > 0.35 ? '#22d3ee' : '#a78bfa')
    }));
  }

  resize();
  window.addEventListener('resize', resize);

  function tick() {
    const rw = w / devicePixelRatio;
    const rh = h / devicePixelRatio;
    ctx.clearRect(0, 0, rw, rh);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > rw) a.vx *= -1;
      if (a.y < 0 || a.y > rh) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < maxDist) {
          ctx.strokeStyle = `rgba(34,211,238,${(1 - d / maxDist) * 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = a.c;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

initNetworkCanvas('heroCanvas', 30, 140);
initNetworkCanvas('networkCanvas', 24, 110);
