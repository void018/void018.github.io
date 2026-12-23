/* Character select. The members come from the list in index.html. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const make = (tag, props = {}, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const roomy = matchMedia('(min-height: 600px)');
  const stage = $('.stage'), title = $('.title'), o = $('.o'), journey = $('.journey'), roster = $('.roster');

  const members = [...roster.children].map((li) => ({
    id: li.dataset.id,
    partner: li.dataset.partner,
    tab: $('a', li),
    url: $('a', li).href,
    name: $('span', li).textContent,
    role: $('.role', li).textContent,
    bio: $('.bio', li).textContent,
    color: getComputedStyle(li).getPropertyValue('--bg').trim(),
    ink: getComputedStyle(li).getPropertyValue('--ink').trim(),
  }));
  const byId = Object.fromEntries(members.map((m) => [m.id, m]));
  let current = null, theatre = null, visible = true, progress = 1;
  const clock = () => performance.now() / 1000;

  /* ---------- Build the stage ---------- */
  const flood = make('div', { className: 'flood' });
  const sound = make('button', { className: 'sound', type: 'button', textContent: 'Turn sound on' });
  const name = make('h3', { className: 'name' });
  const role = make('p', { className: 'role' });
  const bio = make('p', { className: 'bio' });
  const open = make('a', { className: 'btn', textContent: 'Open website' });
  const partner = make('button', { className: 'btn btn-partner', type: 'button' });
  const card = make('div', { className: 'card', id: 'card' },
    name, role, bio, make('div', { className: 'actions' }, open, partner),
    make('p', { className: 'keys', textContent: 'Use the left and right arrow keys to choose, and Enter to open the website.' }));
  const still = make('img', { alt: '', width: 900, height: 900 });
  const figure = make('div', { className: 'figure' }, still);
  stage.prepend(flood, make('div', { className: 'stage-head' }, make('h2', { textContent: 'Choose your character' }), sound), card, figure);

  card.setAttribute('role', 'tabpanel');
  roster.setAttribute('role', 'tablist');
  roster.setAttribute('aria-label', 'Members');
  members.forEach((m) => {
    m.tab.parentElement.setAttribute('role', 'presentation');
    m.tab.setAttribute('role', 'tab');
    m.tab.setAttribute('aria-controls', 'card');
    m.tab.id = `tab-${m.id}`;
    // On phones the label is only the first name, except for the two Ahmeds.
    const [first, last] = m.name.split(' ');
    const twin = members.some((n) => n !== m && n.name.startsWith(`${first} `));
    $('span', m.tab).replaceChildren(...(twin ? [make('i', { textContent: `${first} ` }), last] : [first, make('i', { textContent: ` ${last}` })]));
    m.tab.setAttribute('aria-label', m.name);
  });

  /* ---------- Choosing ---------- */
  function select(m, { from, quiet } = {}) {
    if (m === current) return;
    current = m;
    if (from && !calm.matches) {
      // The new color grows out of the circle that was chosen.
      const box = stage.getBoundingClientRect(), b = $('img', from).getBoundingClientRect();
      const at = `${b.left + b.width / 2 - box.left}px ${b.top + b.height / 2 - box.top}px`;
      const wave = make('div', { className: 'flood' });
      wave.style.background = m.color;
      flood.parentElement.insertBefore(wave, flood.nextSibling);
      wave.animate({ clipPath: [`circle(0 at ${at})`, `circle(150vmax at ${at})`] }, { duration: 520, easing: 'cubic-bezier(.5,0,.7,.6)' })
        .finished.catch(() => {}).then(() => {
          if (current === m) flood.style.background = m.color;
          wave.remove();
        });
    } else {
      flood.style.background = m.color;
    }
    stage.style.setProperty('--ink', m.ink);
    stage.style.setProperty('--stage-ink', m.ink);
    stage.style.setProperty('--bg', m.color);
    members.forEach((n) => {
      n.tab.setAttribute('aria-selected', n === m);
      n.tab.tabIndex = n === m ? 0 : -1;
    });
    card.setAttribute('aria-labelledby', m.tab.id);

    const [first, last] = m.name.split(' ');
    name.replaceChildren(make('span', { textContent: first }), ' ', make('span', { textContent: last }));
    name.style.fontFamily = `"${m.id}", "Host Grotesk", sans-serif`;
    role.textContent = m.role;
    bio.textContent = m.bio;
    open.href = m.url;
    open.setAttribute('aria-label', `Open website: ${m.name}`);
    partner.hidden = !m.partner;
    if (m.partner) partner.textContent = `Co-op: ${twinSafe(byId[m.partner])}`;
    o.style.setProperty('--o-bg', m.color);
    o.style.setProperty('--o-face', `url("${new URL(`images/figures/${m.id}-face.webp`, document.baseURI)}")`);
    still.src = `images/figures/${m.id}.webp`;
    fitName();
    document.fonts.load(`40px "${m.id}"`, m.name).then(() => current === m && fitName(), () => {});
    if (theatre) {
      theatre.show(m.id, clock());
      draw();
    }
    if (!quiet) blip(330 + members.indexOf(m) * 45);
  }
  // First name, or the last name when two members share the first.
  function twinSafe(m) {
    const [first] = m.name.split(' ');
    return members.some((n) => n !== m && n.name.startsWith(`${first} `)) ? m.name : first;
  }
  const step = (by) => {
    const m = members[(members.indexOf(current) + by + members.length) % members.length];
    select(m, { from: m.tab });
    return m;
  };

  function fitName() {
    name.style.fontSize = '100px';
    const stacked = getComputedStyle(name.firstChild).display === 'block';
    const spans = [...name.children].map((s) => s.getBoundingClientRect().width);
    const wide = stacked ? Math.max(...spans) : spans[0] + spans[1] + 30;
    const limit = stacked ? Math.min(150, innerHeight * 0.135) : innerWidth > 600 ? 84 : 46;
    name.style.fontSize = `${Math.min(limit, (card.clientWidth / wide) * 98)}px`;
  }

  /* ---------- Opening a site: the figure jumps, then the page leaves ---------- */
  open.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    blip(523);
    setTimeout(blip, 110, 784);
    if (!theatre || calm.matches) return;
    e.preventDefault();
    theatre.cheer(clock());
    setTimeout(() => { location.href = open.href; }, 620);
  });
  partner.addEventListener('click', () => {
    const m = byId[current.partner];
    select(m, { from: m.tab });
  });

  roster.addEventListener('click', (e) => {
    const tab = e.target.closest('a');
    if (!tab || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    select(members.find((m) => m.tab === tab), { from: tab });
  });
  document.addEventListener('keydown', (e) => {
    if (progress < 1 || !visible || e.metaKey || e.ctrlKey || e.altKey) return;
    const onTab = roster.contains(document.activeElement);
    const idle = document.activeElement === document.body;
    if (!onTab && !idle) return;
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) {
      e.preventDefault();
      const m = step(by);
      if (onTab) m.tab.focus({ preventScroll: true });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open.click();
    }
  });

  /* ---------- Game controller: left, right and A ---------- */
  let pressed = {};
  function pollPad() {
    const pad = [...navigator.getGamepads()].find(Boolean);
    if (!pad) return;
    const now = {
      left: pad.buttons[14]?.pressed || pad.axes[0] < -0.6,
      right: pad.buttons[15]?.pressed || pad.axes[0] > 0.6,
      go: pad.buttons[0]?.pressed,
    };
    if (now.go && !pressed.go) progress < 1 ? enter() : open.click();
    if (progress === 1) {
      if (now.left && !pressed.left) step(-1);
      if (now.right && !pressed.right) step(1);
    }
    pressed = now;
  }
  let padTimer;
  addEventListener('gamepadconnected', () => { padTimer ??= setInterval(pollPad, 50); });

  /* ---------- Sound (off until asked for) ---------- */
  let audio = null;
  function blip(pitch) {
    if (!audio) return;
    const t = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.setValueAtTime(pitch * 1.5, t + 0.05);
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.17);
  }
  sound.addEventListener('click', () => {
    if (audio) {
      audio.close();
      audio = null;
    } else {
      audio = new AudioContext();
      blip(523);
    }
    sound.textContent = audio ? 'Turn sound off' : 'Turn sound on';
  });

  /* ---------- Scrolling zooms into the O ---------- */
  const enter = () => $('#members').scrollIntoView();
  let layout = null;
  function measure() {
    // Only zoom when both screens fit the window, so nothing is ever cut off.
    let zoom = roomy.matches && !calm.matches;
    root.classList.toggle('zoom', zoom);
    if (zoom && (title.scrollHeight > title.clientHeight + 1 || card.offsetTop + card.offsetHeight > roster.offsetTop + 1)) {
      zoom = false;
      root.classList.remove('zoom');
    }
    title.style.transform = figure.style.transform = '';
    layout = null;
    if (zoom) {
      const pin = stage.getBoundingClientRect(), r = o.getBoundingClientRect(), f = figure.getBoundingClientRect();
      const x = r.left + r.width / 2 - pin.left, y = r.top + r.height / 2 - pin.top;
      layout = {
        w: pin.width, h: pin.height, x, y,
        hole: (r.width / 2) * 0.785, // inside the ring
        fx: f.left + f.width / 2 - pin.left, fy: f.top + f.height / 2 - pin.top, size: f.width,
      };
    }
    fitName();
    const px = Math.round(figure.clientWidth);
    if (theatre && px) theatre.resize(px, Math.min(devicePixelRatio || 1, 2));
    scrolled();
  }
  function scrolled() {
    if (!layout) {
      progress = 1;
      stage.style.clipPath = '';
      root.classList.add('arrived');
      return;
    }
    const L = layout;
    const p = progress = Math.min(1, Math.max(0, -journey.getBoundingClientRect().top / (L.h - 2)));
    root.classList.toggle('arrived', p === 1);
    if (p === 1) {
      stage.style.clipPath = figure.style.transform = '';
      stage.style.setProperty('--ui', 1);
      title.style.visibility = 'hidden';
    } else {
      const far = Math.hypot(Math.max(L.x, L.w - L.x), Math.max(L.y, L.h - L.y)) + 10;
      const k = (far / L.hole) ** Math.min(1, p * 1.25);
      const e = p * p * (3 - 2 * p);
      const s0 = (L.hole * 2.05) / L.size, s = s0 + (1 - s0) * e;
      const cx = L.x + (L.fx - L.x) * e, cy = L.y + (L.fy - L.y) * e;
      title.style.visibility = '';
      title.style.transformOrigin = `${L.x}px ${L.y}px`;
      title.style.transform = `scale(${k})`;
      stage.style.clipPath = `circle(${L.hole * k}px at ${L.x}px ${L.y}px)`;
      figure.style.transform = `translate(${cx - L.fx}px, ${cy - L.fy}px) scale(${s})`;
      stage.style.setProperty('--ui', Math.max(0, (p - 0.75) * 4));
    }
  }
  /* One wheel or trackpad gesture moves one screen, so a fast scroll can't run past the members. */
  const gesture = { last: 0, sum: 0, used: false, goal: null, began: 0, arrived: -9999 };
  const land = () => Object.assign(gesture, { goal: null, arrived: performance.now() });
  addEventListener('wheel', (e) => {
    if (!layout || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    e.preventDefault();
    const g = gesture, now = e.timeStamp;
    if (g.goal !== null && now - g.began > 1500) land(); // something else took over, like the scrollbar
    // The tail of a swipe, or quick extra turns of the wheel, belong to the move that just ended.
    const paused = now - g.last > 200, since = now - g.arrived;
    g.last = now;
    if ((paused && since > 800) || since > 1800) Object.assign(g, { sum: 0, used: false });
    if (g.used || g.goal !== null) return;
    g.sum += e.deltaY * (e.deltaMode === 1 ? 30 : 1);
    if (Math.abs(g.sum) < 12) return;
    const stops = [0, Math.round($('#members').getBoundingClientRect().top + scrollY), root.scrollHeight - innerHeight];
    const next = g.sum > 0 ? stops.find((y) => y > scrollY + 4) : stops.findLast((y) => y < scrollY - 4);
    g.used = true;
    if (next === undefined) return;
    Object.assign(g, { goal: next, began: now });
    scrollTo({ top: next, behavior: 'smooth' });
  }, { passive: false });
  addEventListener('scroll', () => {
    if (gesture.goal !== null && Math.abs(scrollY - gesture.goal) < 2) land();
    scrolled();
  }, { passive: true });
  new ResizeObserver(measure).observe($('.pin'));
  [calm, roomy].forEach((q) => q.addEventListener('change', measure));
  document.fonts.ready.then(measure);
  stage.addEventListener('click', () => { if (progress < 1) enter(); });
  stage.addEventListener('focusin', () => { if (progress < 1) enter(); });

  /* ---------- 3D figures; the pictures stay if 3D is not available ---------- */
  let looping = false;
  function draw() {
    if (theatre) theatre.frame(calm.matches ? 1.9 : clock());
  }
  function loop() {
    looping = visible && !document.hidden && !calm.matches;
    if (!looping) return;
    draw();
    requestAnimationFrame(loop);
  }
  const wake = () => { if (!looping && theatre) calm.matches ? draw() : loop(); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  calm.addEventListener('change', wake);

  addEventListener('pointermove', (e) => {
    if (!theatre || calm.matches) return;
    const b = figure.getBoundingClientRect();
    theatre.lookAt(
      Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (innerWidth / 2))),
      Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / (innerHeight / 2))));
  }, { passive: true });
  let grip = null;
  figure.addEventListener('pointerdown', (e) => {
    if (!theatre) return;
    grip = e.clientX;
    theatre.grab(true);
    figure.setPointerCapture(e.pointerId);
  });
  figure.addEventListener('pointermove', (e) => {
    if (grip === null) return;
    theatre.drag((e.clientX - grip) * 0.012);
    grip = e.clientX;
    if (calm.matches) draw();
  });
  ['pointerup', 'pointercancel'].forEach((type) => figure.addEventListener(type, () => {
    grip = null;
    theatre?.grab(false);
  }));

  // Start on a random member, so nobody is always first.
  const start = Math.floor(Math.random() * members.length);
  select(members[start], { quiet: true });
  measure();

  import('./figures.js').then(({ createStage }) => {
    const canvas = make('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const made = createStage(canvas);
    figure.append(canvas);
    theatre = made;
    theatre.show(current.id, clock());
    measure();
    wake();
    draw();
    figure.classList.add('live');
    canvas.addEventListener('webglcontextlost', () => {
      theatre = null;
      figure.classList.remove('live');
    });
    // On the title screen, a few members pass through the O before it settles.
    if (!calm.matches && progress === 0) {
      let left = 3;
      const timer = setInterval(() => {
        if (progress > 0 || !left--) return clearInterval(timer);
        select(members[(members.indexOf(current) + 3) % members.length], { quiet: true });
      }, 700);
    }
  }).catch((error) => console.info('Showing pictures instead of 3D figures:', error.message));
})();
