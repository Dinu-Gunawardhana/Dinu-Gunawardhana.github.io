/* Project demos: one small working scene per project, each with its own look.
   nas = backup room, wazuh = security radar, ops = three quick jobs, tomato = sorting belt
   Each scene plays once while it is on screen, then waits. Pressing any button in it takes over.
   With reduced motion nothing plays by itself; without JavaScript the finished scene is shown. */
const DEMOS = {
  nas({ el, q, set, say, wait }) {
    const plug = q('[data-act=plug]'), restore = q('[data-act=restore]');
    const disk = on => { set('disk', on ? 'in' : 'out'); plug.textContent = on ? 'Unplug the disk' : 'Plug it back in'; restore.disabled = !on; };
    const clear = () => { set('net', 'off'); if (el.dataset.file === 'gone') set('file', 'here'); };
    async function backup() {
      clear(); set('chat', 'wait'); set('net', 'send');
      say('New and changed files travel to the backup server.');
      await wait(2600);
      if (el.dataset.disk === 'out') {
        set('net', 'stop'); set('chat', 'bad');
        return say('The backup stops safely, and a red message says why.');
      }
      set('net', 'off'); set('layer', 'new');
      say('A new copy joins the stack.');
      await wait(1300);
      set('chat', 'ok');
      say('The copy is checked, and a green message arrives.');
    }
    async function toggle() {
      clear();
      const back = el.dataset.disk === 'out';
      disk(back);
      say(back ? 'The disk is back. The backup runs again.' : 'Oh no, the backup disk is missing.');
      await wait(1700);
      await backup();
    }
    async function bring() {
      clear(); set('file', 'gone');
      say('A file is lost from the shared folder.');
      await wait(1900);
      set('net', 'back');
      say('One command asks for the saved copy.');
      await wait(2300);
      set('net', 'off'); set('file', 'back');
      say('The file is back in a separate “restored” folder, so nothing is overwritten.');
    }
    return {
      first: () => { disk(true); set('file', 'here'); set('chat', 'none'); clear(); say('Press a button to see what happens.'); },
      act: { backup, plug: toggle, restore: bring },
      tour: [['backup', 3600], ['plug', 4200], ['plug', 3600], ['restore', 0]],
    };
  },

  wazuh({ el, all, set, say, wait }) {
    const nodes = all('.rd-node'), rows = all('.rd-row');
    const reset = () => { nodes.forEach(n => n.classList.remove('ok', 'bad')); rows.forEach(r => r.classList.remove('on')); set('link', 'off'); };
    async function scan() {
      reset(); set('sweep', 'on');
      say('ClamAV scans every device on a schedule.');
      for (const n of nodes) { await wait(1500); n.classList.add('ok'); }
      rows[0].classList.add('on');
      say('Every device sends its result to one place.');
    }
    async function virus() {
      nodes.forEach(n => { n.classList.remove('bad'); n.classList.add('ok'); });
      rows[0].classList.add('on'); rows[1].classList.remove('on'); set('link', 'off');
      nodes[1].classList.replace('ok', 'bad');
      say('ClamAV finds a harmless test virus on one device.');
      await wait(2200);
      set('link', 'on');
      say('The Wazuh agent sends the result to the server.');
      await wait(1900);
      rows[1].classList.add('on');
      say('Wazuh raises an alert on the dashboard.');
    }
    return { first: () => { reset(); say('Scan the devices, then add a test virus.'); }, act: { scan, virus }, tour: [['scan', 2800], ['virus', 0]] };
  },

  ops({ all, wait }) {
    const tiles = all('.op'), keys = all('.op-key');
    const play = i => async () => {
      tiles.forEach(t => t.classList.remove('on'));
      void tiles[i].offsetWidth;
      tiles[i].classList.add('on');
      if (i === 0) for (const k of keys) {
        await wait(170);
        k.textContent = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)];
        k.classList.remove('flip'); void k.offsetWidth; k.classList.add('flip');
      }
    };
    return { first: () => {}, act: { wifi: play(0), health: play(1), sync: play(2) }, tour: [['wifi', 2000], ['health', 3400], ['sync', 0]] };
  },

  tomato({ el, q, all, set, say, wait }) {
    const crates = all('.tm-crate'), life = ['longest', 'long', 'medium', 'short', 'shortest'];
    const pick = i => async () => {
      set('scan', 'off'); crates.forEach(c => c.removeAttribute('aria-current'));
      el.style.setProperty('--i', i);
      say('The belt brings the next tomato.');
      await wait(1300);
      set('scan', 'on');
      say('The camera checks its colour.');
      await wait(1300);
      q('.tm-stage').textContent = `Stage ${i + 1} of 5`;
      q('.tm-life').textContent = `Shelf life: ${life[i]}`;
      el.style.setProperty('--life', 1 - i * .2);
      crates[i].setAttribute('aria-current', 'true');
      say('It is sorted, and its shelf life is estimated.');
    };
    const act = {}; crates.forEach((c, i) => { act[c.dataset.act] = pick(i); });
    return { first: () => {}, act, tour: [['s1', 1500], ['s2', 1500], ['s3', 1500], ['s4', 1500], ['s5', 0]] };
  },
};

function initDemo(el) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = s => el.querySelector(s), all = s => [...el.querySelectorAll(s)];
  const caption = q('.demo-say'), control = q('.demo-play');
  let run = 0, visible = false, touring = false, waiting = null;

  const set = (k, v) => { delete el.dataset[k]; void el.offsetWidth; el.dataset[k] = v; };
  const say = t => { if (caption) caption.textContent = t; };
  // A newer action makes older ones stop here; the tour also holds while the scene is off screen
  const wait = ms => {
    const mine = run;
    return new Promise(ok => setTimeout(() => {
      if (mine !== run) return;
      if (visible || !touring) ok(); else waiting = () => mine === run && ok();
    }, still ? 0 : ms));
  };
  const scene = DEMOS[el.dataset.demo]({ el, q, all, set, say, wait });
  const buttons = all('[data-act]');
  const mark = name => buttons.forEach(b => b.classList.toggle('now', b.dataset.act === name));
  const label = t => { control.textContent = t; };

  function stop(t) { run++; touring = false; mark(''); label(t); }
  async function tour() {
    run++; touring = true; label('Stop'); scene.first();
    await wait(700);
    for (const [name, rest] of scene.tour) { mark(name); await scene.act[name](); await wait(rest); }
    stop('Play again');
  }
  let started = still;
  buttons.forEach(b => b.addEventListener('click', () => {
    started = true;
    if (caption) caption.setAttribute('aria-live', 'polite');
    stop('Play demo'); mark(b.dataset.act); scene.act[b.dataset.act]();
  }));
  control.addEventListener('click', () => touring ? stop('Play demo') : tour());

  el.classList.add('ready'); control.hidden = still;
  scene.first();
  new IntersectionObserver(es => {
    visible = es[es.length - 1].isIntersecting;
    if (!visible) return;
    if (!started) { started = true; tour(); }
    if (waiting) { const go = waiting; waiting = null; go(); }
  }, { threshold: .4 }).observe(el);
}
document.querySelectorAll('.demo').forEach(initDemo);
