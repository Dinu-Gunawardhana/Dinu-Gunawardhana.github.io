/* Project story: lights up one step at a time and plays that step's small drawing.
   Used on the home page and in case studies. Plays once while on screen, then waits for "Play again".
   Without JavaScript every step is shown as a plain list; with reduced motion nothing plays by itself. */
function initFlow(flow) {
  const STEP_TIME = 6000;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = [...flow.querySelectorAll('.flow-btn')];
  const panels = [...flow.querySelectorAll('.flow-panel')];
  const control = flow.querySelector('.flow-control');
  const last = steps.length - 1;
  let current = 0, timer = 0, visible = false, playing = !still;

  function show(i) {
    current = i;
    steps.forEach((b, n) => {
      b.classList.toggle('past', n < i);
      if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    panels.forEach((p, n) => p.classList.toggle('on', n === i));
    flow.style.setProperty('--done', i / last);
  }
  function update() {
    clearTimeout(timer);
    const run = playing && visible;
    flow.classList.toggle('running', run);
    control.textContent = playing ? 'Pause' : current === last ? 'Play again' : 'Play';
    if (run) timer = setTimeout(() => {
      if (current < last) show(current + 1);
      if (current === last) playing = false;
      update();
    }, STEP_TIME);
  }

  steps.forEach((b, i) => b.addEventListener('click', () => { playing = false; show(i); update(); }));
  control.addEventListener('click', () => {
    playing = !playing;
    if (playing && current === last) show(0);
    update();
  });

  flow.classList.add('ready');
  new IntersectionObserver(entries => {
    const now = entries[entries.length - 1].isIntersecting;
    if (now === visible) return;
    visible = now;
    // Restart the step's drawing when the visitor arrives, so its beginning isn't missed
    if (visible && playing) { panels[current].classList.remove('on'); void flow.offsetWidth; panels[current].classList.add('on'); }
    update();
  }, { threshold: .45 }).observe(flow);
  show(0);
  update();
}
document.querySelectorAll('.flow').forEach(initFlow);
