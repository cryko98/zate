(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Contract address. Paste the real one between the quotes when it exists.
     While it is empty, everything marked data-ca (address box, copy and buy
     buttons, the whole buy section) stays off the page. */
  const ca = '';
  const live = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(ca);
  if (live) {
    $('#ca').textContent = ca;
    $$('[data-ca]').forEach((el) => { el.hidden = false; });
    $$('[data-swap]').forEach((a) => { a.href = 'https://jup.ag/tokens/' + ca; });
  }
  const toast = $('#toast');
  let toastTimer;
  const say = (text) => {
    toast.textContent = text;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 2200);
  };
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(ca);
      say("Copied. You didn't get it from him.");
    } catch {
      getSelection().selectAllChildren($('#ca'));
      say('Select the address and copy it by hand.');
    }
  }));

  /* Nine lives in the nav, spent as you scroll past each one */
  const meter = $('#lives-meter');
  meter.innerHTML = '<svg><use href="#mask"/></svg>'.repeat(9);
  const masks = [...meter.children];
  const lives = $$('.record [data-life]');
  const count = () => {
    const line = innerHeight * 0.55;
    let used = 0;
    lives.forEach((li) => { if (li.getBoundingClientRect().top < line) used = Math.max(used, +li.dataset.life); });
    masks.forEach((m, i) => m.classList.toggle('gone', i < used));
  };
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; count(); });
  }, { passive: true });
  count();

  /* Laser pointer in the hero. He leans after it. */
  const hero = $('#hero'), laser = $('#laser'), cat = $('#cat');
  if (matchMedia('(pointer: fine)').matches && !still) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      laser.style.transform = `translate(${x}px, ${y}px)`;
      laser.style.opacity = e.target.closest('a, button, .hero-ca') ? 0 : 1;
      cat.style.setProperty('--lean', ((x / r.width - 0.5) * 9).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', () => {
      laser.style.opacity = 0;
      cat.style.setProperty('--lean', '0deg');
    });
  }

  /* The shelf */
  const stage = $('#shelf-stage'), says = $('#shelf-says'), reset = $('#shelf-reset');
  const items = $$('button', stage);
  const opening = says.textContent;
  let round = 0;

  const drop = (el) => {
    const svg = $('svg', el);
    const box = svg.getBoundingClientRect(), st = stage.getBoundingClientRect();
    const dir = Math.random() < 0.5 ? -1 : 1;
    // It lands on its side, so its half width is what stops it
    const floor = st.bottom - 8 - (box.top + box.height / 2) - Math.min(box.width, box.height) / 2;
    const end = dir * 90;
    if (still) { svg.style.transform = `translateY(${floor}px) rotate(${end}deg)`; return; }
    const mine = round;
    let x = 0, y = 0, vy = -160, vx = dir * 40, rot = 0, bounces = 0, last = performance.now();
    const step = (now) => {
      if (mine !== round) return;
      const dt = Math.min((now - last) / 1000, 0.03);
      last = now;
      vy += 2400 * dt; y += vy * dt; x += vx * dt;
      rot += (end - rot) * Math.min(1, dt * 5);
      if (y >= floor) { y = floor; vy *= -0.34; vx *= 0.5; bounces++; }
      const done = bounces > 3;
      if (done) rot = end;
      svg.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
      if (!done) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  items.forEach((el) => el.addEventListener('click', () => {
    if (el.classList.contains('fallen')) return;
    el.classList.add('fallen');
    el.setAttribute('aria-disabled', 'true');
    drop(el);
    const left = items.filter((i) => !i.classList.contains('fallen')).length;
    says.textContent = el.dataset.say + (left ? '' : " That's everything. He's very proud of you.");
    reset.hidden = false;
  }));
  reset.addEventListener('click', () => {
    round++;
    items.forEach((el) => {
      el.classList.remove('fallen');
      el.removeAttribute('aria-disabled');
      $('svg', el).style.transform = '';
    });
    says.textContent = opening;
    items[0].focus({ preventScroll: true });
    reset.hidden = true;
  });
})();
