/* =========================================================
   Dinushi Gunawardhana · Portfolio scripts
   No libraries. Each feature is a small block you can delete.
   ========================================================= */

const GITHUB_USER = 'Dinu-Gunawardhana';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Footer year ---------- */
$('#year').textContent = new Date().getFullYear();

/* ---------- Theme toggle with View Transition circular reveal ---------- */
function setTheme(next, x, y) {
  const apply = () => {
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  };
  if (!document.startViewTransition || reduceMotion) return apply();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' }
    );
  });
}
function toggleTheme(e) {
  const cur = document.documentElement.dataset.theme;
  const x = e?.clientX ?? innerWidth - 40, y = e?.clientY ?? 30;
  setTheme(cur === 'dark' ? 'light' : 'dark', x, y);
}
$('#theme-toggle').addEventListener('click', toggleTheme);

/* ---------- Mobile menu ---------- */
const menuBtn = $('#menu-toggle'), links = $('.nav-links');
menuBtn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
$$('.nav-links a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

/* ---------- Active nav link while scrolling ---------- */
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => navObserver.observe(s));

/* ---------- Scroll progress fallback (if no CSS scroll timeline) ---------- */
if (!CSS.supports('animation-timeline: scroll()')) {
  const bar = $('.scroll-progress');
  addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--progress', h > 0 ? scrollY / h : 0);
  }, { passive: true });
}

/* ---------- Reveal on scroll fallback ---------- */
if (!CSS.supports('animation-timeline: view()')) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

/* ---------- Spotlight glow follows the mouse ---------- */
document.addEventListener('pointermove', e => {
  const card = e.target.closest?.('.spotlight');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
});

/* ---------- Animated terminal ---------- */
const lines = [
  ['p', '$ ', 'c', 'whoami'],
  ['', 'Dinushi Gunawardhana · Cloud | DevOps | IT Support'],
  ['p', '$ ', 'c', 'cat skills.txt'],
  ['', 'linux  bash  git  docker  wireguard  cloudflare'],
  ['p', '$ ', 'c', 'systemctl status docker'],
  ['k', '● ', '', 'docker.service: active (running)'],
  ['p', '$ ', 'c', 'cat learning.txt'],
  ['', 'az-900  az-104  github-actions  terraform  kubernetes'],
  ['p', '$ ', 'c', 'echo $NEXT_ROLE'],
  ['k', '', '', 'Cloud/DevOps Intern · Junior IT Support'],
];
const term = $('#terminal');
function render(upTo, partial) {
  let html = '';
  lines.slice(0, upTo).forEach(l => { html += lineHtml(l) + '\n'; });
  if (partial) html += partial;
  term.innerHTML = html + '<span class="cursor"></span>';
}
function lineHtml(l) {
  let out = '';
  for (let i = 0; i < l.length; i += 2) {
    const cls = l[i], txt = l[i + 1].replace(/</g, '&lt;');
    out += cls ? `<span class="${cls}">${txt}</span>` : txt;
  }
  return out;
}
async function typeTerminal() {
  if (reduceMotion) return render(lines.length);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const isCmd = l[0] === 'p';
    if (isCmd) {
      const prompt = `<span class="p">${l[1]}</span>`;
      for (let c = 0; c <= l[3].length; c++) {
        render(i, prompt + `<span class="c">${l[3].slice(0, c)}</span>`);
        await sleep(45 + Math.random() * 40);
      }
      await sleep(250);
    } else {
      await sleep(120);
    }
    render(i + 1);
  }
}
typeTerminal();

/* ---------- Count-up stats ---------- */
const countIO = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count;
    countIO.unobserve(el);
    if (reduceMotion) { el.textContent = end.toLocaleString(); return; }
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min((now - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => countIO.observe(el));

/* ---------- Project filter ---------- */
$$('.chip').forEach(chip => chip.addEventListener('click', () => {
  $$('.chip').forEach(c => c.classList.toggle('active', c === chip));
  const f = chip.dataset.filter;
  const update = () => $$('.project').forEach(p => {
    p.classList.toggle('is-hidden', f !== 'all' && !p.dataset.tags.split(' ').includes(f));
  });
  document.startViewTransition && !reduceMotion ? document.startViewTransition(update) : update();
}));

/* ---------- Live GitHub repos ---------- */
async function loadRepos() {
  const grid = $('#repo-grid');
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6`);
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json()).filter(r => !r.fork);
    if (!repos.length) throw new Error('empty');
    grid.innerHTML = '';
    repos.forEach(r => {
      const a = document.createElement('a');
      a.className = 'card repo spotlight';
      a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
      const h = document.createElement('h3'); h.textContent = r.name.replace(/[-_]/g, ' ');
      const p = document.createElement('p'); p.textContent = r.description || 'No description yet.';
      const m = document.createElement('div'); m.className = 'repo-meta';
      m.textContent = `${r.language || 'Docs'} · ★ ${r.stargazers_count} · updated ${new Date(r.pushed_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`;
      a.append(h, p, m);
      grid.append(a);
    });
  } catch {
    grid.innerHTML = `<p class="muted">See my work on <a class="accent" href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener">GitHub</a>.</p>`;
  }
}
loadRepos();

/* ---------- Copy email ---------- */
$$('.copy-email').forEach(btn => btn.addEventListener('click', async () => {
  const small = btn.querySelector('small');
  try {
    await navigator.clipboard.writeText(btn.dataset.email);
    small.textContent = 'Copied ✓';
  } catch {
    location.href = 'mailto:' + btn.dataset.email;
  }
  setTimeout(() => (small.textContent = 'Click to copy'), 2000);
}));

/* ---------- Contact form: Netlify Forms, or mailto on GitHub Pages ---------- */
const form = $('#contact-form');
form?.addEventListener('submit', async e => {
  e.preventDefault();
  const status = form.querySelector('.form-status');
  const data = new FormData(form);
  const onNetlify = !location.hostname.endsWith('github.io') && location.hostname !== 'localhost' && location.protocol !== 'file:';
  if (onNetlify) {
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
      if (!res.ok) throw new Error();
      form.reset();
      status.textContent = 'Thanks! Your message was sent.';
      return;
    } catch { /* fall through to mailto */ }
  }
  const email = $('.copy-email').dataset.email;
  const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')} (${data.get('email')})`);
  location.href = `mailto:${email}?subject=${encodeURIComponent('Portfolio enquiry from ' + data.get('name'))}&body=${body}`;
  status.textContent = 'Opening your email app…';
});

/* ---------- Command palette (Ctrl/Cmd + K) ---------- */
const palette = $('#palette'), pInput = $('#palette-input'), pList = $('#palette-list');
const commands = [
  { label: 'Go to About', hint: 'section', run: () => go('#about') },
  { label: 'Go to Skills', hint: 'section', run: () => go('#skills') },
  { label: 'Go to Experience', hint: 'section', run: () => go('#experience') },
  { label: 'Go to Projects', hint: 'section', run: () => go('#projects') },
  { label: 'Go to Certifications', hint: 'section', run: () => go('#certs') },
  { label: 'Contact me', hint: 'section', run: () => go('#contact') },
  { label: 'Wazuh SIEM case study', hint: 'project', run: () => (location.href = 'projects/wazuh-siem.html') },
  { label: 'Download CV', hint: 'file', run: () => (location.href = 'assets/Dinushi_Gunawardhana_CV.pdf') },
  { label: 'Open GitHub', hint: 'link', run: () => open('https://github.com/Dinu-Gunawardhana', '_blank') },
  { label: 'Open LinkedIn', hint: 'link', run: () => open('https://www.linkedin.com/in/dinushi-gunawardhana-633507288', '_blank') },
  { label: 'Toggle light / dark theme', hint: 'action', run: () => toggleTheme() },
  { label: 'Copy email address', hint: 'action', run: () => $('.copy-email').click() },
];
let sel = 0, shown = commands;
function go(hash) { $(hash).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
function drawPalette() {
  const q = pInput.value.trim().toLowerCase();
  shown = commands.filter(c => c.label.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(shown.length - 1, 0));
  pList.innerHTML = '';
  shown.forEach((c, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', i === sel);
    li.innerHTML = `<span></span><small>${c.hint}</small>`;
    li.firstChild.textContent = c.label;
    li.addEventListener('click', () => runCmd(i));
    pList.append(li);
  });
}
function runCmd(i) { const c = shown[i]; if (!c) return; palette.close(); c.run(); }
function openPalette() { pInput.value = ''; sel = 0; drawPalette(); palette.showModal(); pInput.focus(); }
$('#open-palette').addEventListener('click', openPalette);
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open ? palette.close() : openPalette(); }
});
pInput.addEventListener('input', () => { sel = 0; drawPalette(); });
pInput.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { sel = (sel + 1) % shown.length; drawPalette(); e.preventDefault(); }
  if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % shown.length; drawPalette(); e.preventDefault(); }
  if (e.key === 'Enter') runCmd(sel);
});
palette.addEventListener('click', e => { if (e.target === palette) palette.close(); });

/* ---------- Animated cloud network background ----------
   Nodes drift slowly, link up when close, and data packets travel along the links.
   Pauses when the tab is hidden; draws one still frame if the visitor prefers reduced motion. */
(() => {
  const cv = $('#bg-net');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const LINK = 150;
  let w, h, dpr, nodes = [], packets = [], mouse = null, raf;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let colors = [];
  const readColors = () => { colors = [css('--accent'), css('--accent-2'), css('--accent-3')]; };

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.round(w * h / 17000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      server: Math.random() < .18, c: Math.floor(Math.random() * 3)
    }));
    packets = [];
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    const light = document.documentElement.dataset.theme === 'light';
    const lineRGB = light ? '15,23,42' : '160,190,230';
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    // links
    const links = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          links.push([a, b]);
          ctx.strokeStyle = `rgba(${lineRGB},${(1 - d / LINK) * (light ? .14 : .24)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (mouse) {
        const a = nodes[i], d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (d < LINK * 1.3) {
          ctx.strokeStyle = colors[0]; ctx.globalAlpha = (1 - d / (LINK * 1.3)) * .5;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
    // spawn packets on random links
    if (links.length && packets.length < 26 && Math.random() < .25) {
      const [a, b] = links[Math.floor(Math.random() * links.length)];
      packets.push({ a, b, t: 0, s: .008 + Math.random() * .012, c: colors[Math.floor(Math.random() * 3)] });
    }
    // packets
    packets = packets.filter(p => (p.t += p.s) < 1);
    for (const p of packets) {
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.shadowColor = p.c; ctx.shadowBlur = 12; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    // nodes: dots, and small "server" squares
    for (const n of nodes) {
      ctx.fillStyle = colors[n.c]; ctx.globalAlpha = light ? .55 : .7;
      if (n.server) {
        ctx.strokeStyle = colors[n.c]; ctx.lineWidth = 1.2;
        ctx.strokeRect(n.x - 4, n.y - 4, 8, 8);
      } else {
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function loop() { frame(); raf = requestAnimationFrame(loop); }
  function start() { cancelAnimationFrame(raf); reduceMotion ? frame() : loop(); }

  readColors(); size(); start();
  addEventListener('resize', () => { size(); start(); });
  addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerleave', () => { mouse = null; });
  document.addEventListener('visibilitychange', () => document.hidden ? cancelAnimationFrame(raf) : start());
  new MutationObserver(() => { readColors(); if (reduceMotion) frame(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
