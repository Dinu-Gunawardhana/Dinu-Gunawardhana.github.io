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

/* ---------- Terminal: types itself in once, then runs the clicked commands ---------- */
(() => {
  const root = document.documentElement, term = $('.terminal');
  if (!term) return;
  const panels = $$('.term-panel', term), keys = $$('.term-keys button', term);
  const clear = $('.term-clear', term), status = $('[role="status"]', term);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let job = null; // the text being typed now

  // Split lines into single letters, hidden until they are typed
  function prepare(lines) {
    return lines.map(p => {
      const html = p.innerHTML, letters = [];
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach(t => t.replaceWith(...[...t.data].map(c => {
        if (c === ' ') return c; // plain spaces keep the line breaks the same as in the finished text
        const s = document.createElement('span');
        s.className = 'ch'; s.textContent = c; letters.push(s);
        return s;
      })));
      p.classList.add('waiting');
      return { p, html, letters };
    });
  }
  // Put a line back to plain text, for links, copying and screen readers
  function finish(row) {
    if (row.done) return;
    row.done = true;
    row.p.innerHTML = row.html;
    row.p.classList.remove('waiting');
  }
  function stop() {
    job?.rows.forEach(finish);
    job = null;
  }
  async function type(me) {
    for (const row of me.rows) {
      const isCommand = row.p.classList.contains('term-cmd');
      row.p.classList.remove('waiting');
      let last;
      for (const s of row.letters) {
        last?.classList.remove('now');
        s.classList.add('on', 'now');
        last = s;
        await sleep(isCommand ? 50 : 25);
        if (job !== me) return;
      }
      await sleep(isCommand ? 200 : 300);
      if (job !== me) return;
      finish(row);
    }
    job = null;
  }

  function run(name) {
    stop();
    const panel = panels.find(p => p.dataset.panel === name);
    panels.forEach(p => p.classList.toggle('active', p === panel));
    keys.forEach(k => k.setAttribute('aria-pressed', k.dataset.run === name));
    if (name === 'start' && document.activeElement === clear) keys[0].focus({ preventScroll: true });
    clear.classList.toggle('show', name !== 'start');
    status.textContent = $$('.term-out', panel).map(p => p.textContent).join(', ');
    if (reduceMotion || name === 'start') return;
    job = { rows: prepare($$('p', panel)) };
    type(job);
  }
  [...keys, clear].forEach(k => k.addEventListener('click', () => run(k.dataset.run)));

  if (!reduceMotion) {
    const me = job = { rows: prepare($$('.term-main p, .term-panel.active p', term)) };
    // Wait until the terminal is on screen (on phones it sits below the buttons)
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      setTimeout(() => job === me && type(me), 400);
    }, { threshold: .3 });
    io.observe(term);
  }
  root.classList.remove('will-type');
})();

/* ---------- Cloud network and monitoring drawings: slow lights along fixed lines ----------
   Drawings only move while they are on screen, and stay still if the visitor prefers reduced motion. */
(() => {
  const ICON = {
    laptop: 'M4 5h16v11H4zM2 20h20', server: 'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',
    wifi: 'M3 9a13 13 0 0 1 18 0M6.5 13a8 8 0 0 1 11 0M10 16.8a3 3 0 0 1 4 0M12 20h.01', disk: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3v12c0 1.7-3.6 3-8 3s-8-1.3-8-3zM4 6c0 1.7 3.6 3 8 3s8-1.3 8-3',
    box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', mail: 'M3 6h18v12H3zM3 7l9 6 9-6', person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c0-4 3.3-6 7.5-6s7.5 2 7.5 6', heart: 'M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 6-8 11-8 11z', flag: 'M6 21V4M6 5h12l-3 4 3 4H6', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14', check: 'M4 12.5l5 5L20 6.5',
    cloud: 'M7 18a4.5 4.5 0 0 1-.5-8.97A6 6 0 0 1 18 10.5a3.8 3.8 0 0 1-.5 7.5z'
  };
  const el = (svg, tag, at) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in at) e.setAttribute(k, at[k]);
    svg.append(e);
    return e;
  };
  const line = (svg, d) => el(svg, 'path', { d, class: 'fx-line' });
  const icon = (svg, name, x, y, s) => {
    el(svg, 'circle', { cx: x, cy: y, r: s * .95, class: 'fx-node' });
    el(svg, 'path', { d: ICON[name], class: 'fx-icon', transform: `translate(${x - s / 2} ${y - s / 2}) scale(${s / 24})` });
  };
  const light = (svg, path, speed, phase) => {
    const dot = el(svg, 'circle', { r: 3, class: 'fx-light', opacity: 0 }), len = path.getTotalLength();
    return t => {
      const p = (t * speed / len + phase) % 1, q = path.getPointAtLength(p * len);
      dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
      dot.setAttribute('opacity', Math.min(1, p * 8, (1 - p) * 8) * .8);
    };
  };
  // Icons in a row, joined by one line
  const row = names => svg => {
    const { width: w, height } = svg.getBoundingClientRect(), y = height / 2, p = line(svg, `M34 ${y} H${w - 34}`);
    const moves = [light(svg, p, 26, 0), light(svg, p, 26, .5)];
    names.forEach((n, i) => icon(svg, n, 34 + (w - 68) * i / (names.length - 1), y, 28));
    return moves;
  };
  const commit = (svg, x, y, alt) => el(svg, 'circle', { cx: x, cy: y, r: 6, class: alt ? 'fx-commit alt' : 'fx-commit' });
  // Free space beside the content: lane positions for the left and right side of a section
  const lanes = svg => {
    const b = svg.getBoundingClientRect(), box = $('.section-head', svg.parentNode).getBoundingClientRect(), room = box.left - b.left;
    const n = Math.max(1, Math.min(3, Math.floor((room - 20) / 34))), gap = n > 1 ? 34 : 0, first = n > 1 ? room - 30 : room / 2;
    const left = Array.from({ length: n }, (_, i) => first - i * gap);
    return { H: b.height, sides: [left, left.map(x => b.width - x)] };
  };
  // Devices on the left connect through a box in the middle to containers and the cloud on the right
  const network = target => svg => {
    const b = svg.getBoundingClientRect(), t = $(target).getBoundingClientRect();
    const L = t.left - b.left, R = t.right - b.left, side = b.width - R, top = t.top - b.top, h = t.height, mid = top + h / 2;
    const devices = [['laptop', .30, .04], ['wifi', .62, .30], ['disk', .30, .66], ['server', .62, .94]];
    const boxes = [.10, .50, .90].map(y => [R + side * .36, top + h * y]), cx = R + side * .74;
    const moves = devices.map(([, x, y], i) =>
      light(svg, line(svg, `M${L * x} ${top + h * y} C${L * .85} ${top + h * y} ${L * .82} ${mid} ${L} ${mid}`), 28, i * .23));
    boxes.forEach(([x, y], i) => moves.push(
      light(svg, line(svg, `M${R} ${mid} C${R + (x - R) * .6} ${mid} ${R + (x - R) * .4} ${y} ${x} ${y} C${x + (cx - x) * .6} ${y} ${x + (cx - x) * .4} ${mid} ${cx} ${mid}`), 34, .5 + i * .2)));
    devices.forEach(([n, x, y]) => icon(svg, n, L * x, top + h * y, 30));
    boxes.forEach(([x, y]) => icon(svg, 'box', x, y, 30));
    icon(svg, 'cloud', cx, mid, 52);
    return moves;
  };
  const FX = {
    // The photo sends lights to the terminal, and the terminal to the cloud at the edge of the page
    hero(svg) {
      const b = svg.getBoundingClientRect(), o = $('.orbit').getBoundingClientRect(), t = $('.terminal').getBoundingClientRect();
      const x0 = o.right - b.left + 8, y0 = o.top - b.top + o.height / 2, x1 = t.left - b.left, x2 = t.right - b.left, top = t.top - b.top, room = b.width - x2;
      const moves = [.12, .3].map((f, i) => {
        const y = top + t.height * f, m = (x0 + x1) / 2;
        return light(svg, line(svg, `M${x0} ${y0} C${m} ${y0} ${m} ${y} ${x1} ${y}`), 34, i * .5);
      });
      if (room < 100) return moves;
      const cx = x2 + room * .58, cy = top + t.height / 2;
      [.2, .5, .8].forEach((f, i) => moves.push(light(svg, line(svg, `M${x2} ${top + t.height * f} C${x2 + room * .3} ${top + t.height * f} ${x2 + room * .25} ${cy} ${cx} ${cy}`), 28, i * .33)));
      icon(svg, 'cloud', cx, cy, 44);
      return moves;
    },
    cloud: network('.contact-form'),
    mail: row(['laptop', 'cloud', 'mail']),
    devices: row(['laptop', 'wifi', 'server']),
    people: row(['person', 'heart', 'flag']),
    pipeline: row(['code', 'box', 'check', 'cloud']),
    // A chip with signals running through it
    chip(svg) {
      const { width: w, height: h } = svg.getBoundingClientRect(), c = w / 2, m = h / 2, moves = [];
      [-24, -8, 8, 24].forEach((o, i) => {
        const out = Math.sign(o) * (Math.abs(o) > 10 ? 40 : 14), bend = Math.abs(out - o), run = 50 + (i % 2) * 30;
        const p = line(svg, `M8 ${m + out} H${c - 30 - run} L${c - 30 - run + bend} ${m + o} H${c + 30 + run - bend} L${c + 30 + run} ${m + out} H${w - 8}`);
        for (const x of [8, w - 8]) el(svg, 'circle', { cx: x, cy: m + out, r: 4, class: 'fx-pad' });
        moves.push(light(svg, p, 30, i * .27));
      });
      el(svg, 'rect', { x: c - 32, y: m - 32, width: 64, height: 64, rx: 10, class: 'fx-node' });
      el(svg, 'rect', { x: c - 16, y: m - 16, width: 32, height: 32, rx: 5, class: 'fx-icon' });
      return moves;
    },
    // A branch that leaves the main line and merges back
    merge(svg) {
      const { width: w, height: h } = svg.getBoundingClientRect(), a = h * .7, b = h * .25, x = f => 8 + (w - 16) * f;
      const main = line(svg, `M${x(0)} ${a} H${x(1)}`);
      const side = line(svg, `M${x(.12)} ${a} C${x(.22)} ${a} ${x(.2)} ${b} ${x(.3)} ${b} H${x(.66)} C${x(.76)} ${b} ${x(.74)} ${a} ${x(.84)} ${a}`);
      const moves = [light(svg, main, 26, .1), light(svg, side, 26, .5)];
      [.12, .46, .84].forEach(f => commit(svg, x(f), a));
      [.36, .6].forEach(f => commit(svg, x(f), b, true));
      return moves;
    },
    // Circuit tracks down both sides
    circuit(svg) {
      const { H, sides } = lanes(svg), moves = [];
      sides.forEach((xs, s) => xs.forEach((x, i) => {
        const jog = (s ? 1 : -1) * 12; let d = `M${x} 0`;
        for (let y = 170 + i * 90, on = true; y < H - 60; y += 260, on = !on) {
          d += on ? ` V${y} L${x + jog} ${y + 12}` : ` V${y} L${x} ${y + 12}`;
          if (i % 2 === s % 2) el(svg, 'circle', { cx: x + (on ? jog : 0), cy: y + 90, r: 4, class: 'fx-pad' });
        }
        const p = line(svg, d + ` V${H}`);
        for (let n = Math.ceil(H / 900), k = 0; k < n; k++) moves.push(light(svg, p, 34, (k + i * .4 + s * .2) / n));
      }));
      return moves;
    },
    // Git history down both sides
    branches(svg) {
      const { H, sides } = lanes(svg), moves = [];
      sides.forEach((xs, s) => {
        const main = line(svg, `M${xs[0]} 0 V${H}`);
        for (let n = Math.ceil(H / 900), k = 0; k < n; k++) moves.push(light(svg, main, 30, (k + s * .5) / n));
        for (let y = 120 + s * 180, i = 1; y < H - 380; y += 480, i++) {
          commit(svg, xs[0], y); commit(svg, xs[0], y + 340);
          if (xs.length < 2) continue;
          const x = xs[1 + i % (xs.length - 1)];
          const p = line(svg, `M${xs[0]} ${y} C${xs[0]} ${y + 50} ${x} ${y + 40} ${x} ${y + 90} V${y + 250} C${x} ${y + 300} ${xs[0]} ${y + 290} ${xs[0]} ${y + 340}`);
          commit(svg, x, y + 130, true); commit(svg, x, y + 210, true);
          moves.push(light(svg, p, 30, i * .3));
        }
      });
      return moves;
    }
  };
  const drawings = $$('[data-fx]').map(svg => ({ svg, moves: [], seen: false }));
  const find = svg => drawings.find(d => d.svg === svg);
  function draw(d) {
    d.svg.replaceChildren();
    d.moves = d.svg.getClientRects().length ? FX[d.svg.dataset.fx](d.svg) : [];
    d.moves.forEach(m => m(4));
  }
  // Redraw when a drawing changes size, such as after filtering projects or turning a phone
  const sizes = new ResizeObserver(entries => entries.forEach(en => draw(find(en.target))));
  drawings.forEach(d => { draw(d); sizes.observe(d.svg); });
  if (reduceMotion) return;
  let raf = 0;
  const loop = ms => {
    drawings.forEach(d => d.seen && d.moves.forEach(m => m(4 + ms / 1000)));
    raf = drawings.some(d => d.seen) ? requestAnimationFrame(loop) : 0;
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { find(en.target).seen = en.isIntersecting; });
    if (!raf) raf = requestAnimationFrame(loop);
  });
  drawings.forEach(d => io.observe(d.svg));
})();

/* ---------- Backdrop: a slow network of servers, clouds and containers behind the whole page ----------
   Small lights travel along the links like data. It stops in a hidden tab and stays still with reduced motion. */
(() => {
  const cv = $('.backdrop'), g = cv.getContext('2d');
  const ICONS = ['M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 10.5a3.8 3.8 0 0 1-.5 7.5z', 'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',
    'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', 'M5 7l5 5-5 5M12 17h7', 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14'].map(d => new Path2D(d));
  const REACH = 200, EDGE = 60;
  const words = $$('.hero h1, .hero .lead, .section-head > div, .contact h2, .contact .lead');
  let w, h, nodes = [], lights = [], colours, last = 0;
  const theme = () => {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    colours = { line: v('--accent'), node: [v('--sky'), v('--violet'), v('--mint')] };
  };
  const size = () => {
    const k = Math.min(devicePixelRatio || 1, 2), oldW = w;
    w = innerWidth; h = innerHeight; cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
    if (oldW === w) return;   // a phone's address bar only changes the height
    const n = Math.round(Math.min(64, Math.max(16, w * h / 24000)));
    nodes = Array.from({ length: n }, (_, i) => {
      const a = Math.random() * 6.28, v = 5 + Math.random() * 5;
      return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 3, icon: i % 4 ? null : ICONS[(i / 4) % ICONS.length] };
    });
    lights = [];
  };
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function frame(dt) {
    g.clearRect(0, 0, w, h);
    nodes.forEach(n => {
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.x < -EDGE) n.x = w + EDGE; if (n.x > w + EDGE) n.x = -EDGE;
      if (n.y < -EDGE) n.y = h + EDGE; if (n.y > h + EDGE) n.y = -EDGE;
    });
    const links = [];
    g.lineWidth = 1; g.strokeStyle = colours.line;
    nodes.forEach((a, i) => { for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j], d = near(a, b);
      if (d > REACH) continue;
      links.push([a, b]);
      g.globalAlpha = (1 - d / REACH) * .34;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    } });
    if (links.length && lights.length < nodes.length / 5 && Math.random() < dt * 2) {
      const [a, b] = links[Math.floor(Math.random() * links.length)];
      lights.push({ a, b, p: 0 });
    }
    g.fillStyle = colours.line;
    lights = lights.filter(l => {
      const d = near(l.a, l.b);
      l.p += dt * 38 / Math.max(d, 40);
      if (l.p >= 1 || d > REACH) return false;
      g.globalAlpha = Math.min(1, l.p * 6, (1 - l.p) * 6) * .8 * Math.min(1, (REACH - d) / 30);
      g.beginPath(); g.arc(l.a.x + (l.b.x - l.a.x) * l.p, l.a.y + (l.b.y - l.a.y) * l.p, 2, 0, 7); g.fill();
      return true;
    });
    nodes.forEach(n => {
      g.fillStyle = g.strokeStyle = colours.node[n.c];
      if (!n.icon) { g.globalAlpha = .5; g.beginPath(); g.arc(n.x, n.y, 2.2, 0, 7); g.fill(); return; }
      g.save(); g.globalAlpha = .5; g.translate(n.x - 12, n.y - 12); g.lineWidth = 1.5; g.lineCap = g.lineJoin = 'round'; g.stroke(n.icon); g.restore();
    });
    // Fade the network behind text and glass cards, so they stay easy to read (far lighter than a live blur)
    g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .3;
    words.forEach(e => {
      const b = e.getBoundingClientRect();
      if (b.bottom > 0 && b.top < h) for (const m of [28, 20, 12, 4]) g.fillRect(b.left - m, b.top - m, b.width + m * 2, b.height + m * 2);
    });
    g.globalAlpha = .8;
    $$('.card, .profile, .job, .show, .vol, .terminal, .contact-form, .copy-email').forEach(e => {   // looked up each time: the GitHub cards arrive later
      const b = e.getBoundingClientRect();
      if (b.bottom > 0 && b.top < h) g.fillRect(b.left, b.top, b.width, b.height);
    });
    g.restore();
  }
  theme(); size(); frame(0);
  addEventListener('resize', () => { size(); frame(0); });
  new MutationObserver(() => { theme(); frame(0); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  if (reduceMotion) return;
  const loop = t => {   // about 30 pictures a second is enough for this speed
    if (t - last > 30) { frame(Math.min(.1, (t - last) / 1000)); last = t; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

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

/* ---------- Projects: a list with one project open at a time; the filter buttons shorten the list ---------- */
{
  const tabs = $$('.show-tabs button'), panels = $$('.show .project'), chips = $$('.chip');
  const pick = (tab, focus) => {
    tabs.forEach((t, n) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      panels[n].classList.toggle('on', on);
    });
    if (focus) tab.focus();
  };
  tabs.forEach(t => t.addEventListener('click', () => pick(t)));
  $('.show-tabs').addEventListener('keydown', e => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const list = tabs.filter(t => !t.hidden);
    pick(list[(list.indexOf(document.activeElement) + move + list.length) % list.length], true);
  });
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.toggle('active', c === chip));
    const f = chip.dataset.filter;
    tabs.forEach(t => { t.hidden = f !== 'all' && !t.dataset.tags.split(' ').includes(f); });
    const open = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    if (open.hidden) pick(tabs.find(t => !t.hidden));
  }));
  $('.show').classList.add('ready');
}

/* ---------- Live GitHub repos ----------
   A description written on GitHub is shown first; these are used while a repository has none. */
const ABOUT_REPO = {
  'linux-nas-backup': 'File server on Azure that backs itself up every day, checks each copy and reports to team chat.',
  'dinu-gunawardhana.github.io': 'My portfolio website, built with HTML, CSS and JavaScript and hosted on GitHub Pages.',
  'azure-taskboard': 'Task board app in Docker on Azure, with automatic testing, deployment and monitoring.',
  'first-selenium-project-login-automation': 'Automated login tests for a practice website, written in Java with Selenium and TestNG.'
};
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
      a.className = 'card repo';
      a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
      const h = document.createElement('h3'); h.textContent = r.name.replace(/[-_]/g, ' ');
      const p = document.createElement('p'); p.textContent = r.description || ABOUT_REPO[r.name.toLowerCase()] || 'See the code on GitHub.';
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

/* ---------- Contact form: formsubmit.co delivers the message to the inbox ----------
   If that does not work, the visitor gets three other ways and never loses the text. */
{
  const form = $('#contact-form'), status = $('.form-status', form), other = $('.form-other', form), send = $('[type="submit"]', form);
  const say = (text, bad) => { status.textContent = text; status.classList.toggle('bad', !!bad); other.hidden = !bad; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const { name, email, message, _honey } = Object.fromEntries(new FormData(form));
    if (_honey) return;
    const to = $('.copy-email').dataset.email, subject = 'Portfolio message from ' + name;
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`), q = encodeURIComponent(subject);
    $('[data-way="gmail"]', form).href = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${q}&body=${body}`;
    $('[data-way="app"]', form).href = `mailto:${to}?subject=${q}&body=${body}`;
    send.disabled = true; say('Sending…');
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const res = await fetch('https://formsubmit.co/ajax/' + to, {
        method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message, _subject: subject, _template: 'table' })
      });
      if (!res.ok || String((await res.json()).success) !== 'true') throw new Error('not sent');
      form.reset(); say('Thank you. Your message has been sent.');
    } catch {
      say('Your message was not sent. Please use one of these instead:', true);
    }
    clearTimeout(timer); send.disabled = false;
  });
  $('[data-way="copy"]', form).addEventListener('click', async e => {
    const d = new FormData(form), btn = e.currentTarget;
    try { await navigator.clipboard.writeText(`To: ${$('.copy-email').dataset.email}\n\n${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}`); btn.textContent = 'Copied ✓'; }
    catch { btn.textContent = 'Please copy it by hand'; }
    setTimeout(() => (btn.textContent = 'Copy message'), 2500);
  });
}

/* ---------- Command palette (Ctrl/Cmd + K) ---------- */
const palette = $('#palette'), pInput = $('#palette-input'), pList = $('#palette-list');
const commands = [
  { label: 'Go to About', hint: 'section', run: () => go('#about') },
  { label: 'Go to Skills', hint: 'section', run: () => go('#skills') },
  { label: 'Go to Experience', hint: 'section', run: () => go('#experience') },
  { label: 'Go to Projects', hint: 'section', run: () => go('#projects') },
  { label: 'Go to Education', hint: 'section', run: () => go('#education') },
  { label: 'Go to Volunteering', hint: 'section', run: () => go('#volunteering') },
  { label: 'Contact me', hint: 'section', run: () => go('#contact') },
  { label: 'Azure Task Board case study', hint: 'project', run: () => (location.href = 'projects/azure-taskboard.html') },
  { label: 'Linux NAS case study', hint: 'project', run: () => (location.href = 'projects/linux-nas-backup.html') },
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
