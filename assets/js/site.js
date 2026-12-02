    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('#yr').textContent = new Date().getFullYear();

    // ---- Service options (shared by quick-book bar and the form)
    const SERVICES = [['Cleaning & exam', '🪥'], ['Tooth pain / emergency', '⚡'], ['Same-day CEREC crown', '👑'], ['Dental implants', '🦷'], ['Invisalign / orthodontics', '😁'], ['Whitening / veneers', '✨'], ['Sedation consultation', '😌'], ['Sleep apnea', '😴'], ['Something else', '💬']];
    $$('[data-service-options]').forEach(sel => sel.innerHTML = SERVICES.map(([s]) => `<option>${s}</option>`).join(''));

    // ---- Social icons (placeholders until approval; real URLs kept in data-live-href)
    const SOCIAL = [
      { name: 'Facebook', live: 'https://www.facebook.com/GoochDDS', path: 'M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.9c0-.6.4-.9 1-.9z' },
      { name: 'Instagram', live: 'https://www.instagram.com/goochfamilydental', path: 'M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 3.6c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.2s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.2-.1c-2.7-.1-4-1.4-4.1-4.1C3.6 15 3.6 14.7 3.6 12s0-3 .1-4.2C3.8 5.1 5.1 3.8 7.8 3.7 9 3.6 9.3 3.6 12 3.6zM12 2c-2.7 0-3.1 0-4.2.1C4.2 2.2 2.2 4.2 2.1 7.8 2 8.9 2 9.3 2 12s0 3.1.1 4.2c.1 3.6 2.1 5.6 5.7 5.7 1.1.1 1.5.1 4.2.1s3.1 0 4.2-.1c3.6-.1 5.6-2.1 5.7-5.7.1-1.1.1-1.5.1-4.2s0-3.1-.1-4.2c-.1-3.6-2.1-5.6-5.7-5.7C15.1 2 14.7 2 12 2z' },
      { name: 'Google reviews', live: 'https://maps.google.com/?cid=14914055006895519639', path: 'M21.4 10.2H12v3.9h5.4c-.5 2.4-2.6 3.9-5.4 3.9a6 6 0 1 1 3.9-10.6l2.9-2.8A10 10 0 1 0 12 22c5.8 0 9.6-4 9.6-9.8 0-.7 0-1.3-.2-2z' }
    ];
    const SOCIAL_STYLE = {
      dark: 'social bg-white/10 text-cream hover:bg-leaf hover:text-ink',
      light: 'social bg-mist text-ink hover:bg-brand hover:text-white',
      mini: 'grid size-7 place-items-center rounded-full text-cream/70 transition hover:bg-white/10 hover:text-leaf'
    };
    $$('[data-social]').forEach(box => {
      const mini = box.dataset.social === 'mini';
      box.innerHTML = SOCIAL.map(s => `<a href="#" data-live-href="${s.live}" aria-label="${s.name}" class="${SOCIAL_STYLE[box.dataset.social]}"><svg class="${mini ? 'size-3.5' : 'size-[18px]'}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${s.path}"/></svg></a>`).join('');
    });

    // ---- Design-approval build: placeholder links do nothing (no jump to top)
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href="#"]');
      if (a) e.preventDefault();
    });

    // ---- Open / closed status (office is in America/Chicago)
    const HOURS = { 1: [450, 1020], 2: [450, 1020], 3: [450, 1020], 4: [450, 1020], 5: [450, 960] };
    const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const fmt = m => { const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h >= 12 ? 'pm' : 'am'}`; };
    (function openStatus() {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const get = t => parts.find(p => p.type === t).value;
      const day = DAYS.indexOf(get('weekday'));
      const now = (+get('hour')) * 60 + (+get('minute'));
      const today = HOURS[day];
      let text, open = false;
      if (today && now >= today[0] && now < today[1]) { open = true; text = `Open now · until ${fmt(today[1])}`; }
      else if (today && now < today[0]) text = `Opens today at ${fmt(today[0])}`;
      else { let d = (day + 1) % 7; while (!HOURS[d]) d = (d + 1) % 7; text = `Closed · opens ${DAYS[d]} ${fmt(HOURS[d][0])}`; }
      $$('[data-open-status]').forEach(el => {
        el.innerHTML = `<span class="${open ? 'live-dot ' : ''}size-2 rounded-full ${open ? 'bg-green-500' : 'bg-amber-500'}"></span>${text}`;
      });
      const row = $(`#hoursList [data-day="${day}"]`);
      if (row) { row.classList.add('bg-leaf', 'text-ink', 'font-semibold'); row.lastElementChild.classList.remove('text-cream/70'); }
    })();

    // ---- Header: mega menus, sliding indicator, scrollspy, hide-on-scroll
    const header = $('#siteHeader'), navWrap = $('#navWrap'), utilBar = $('#utilBar');
    const deskNav = $('#deskNav'), indicator = $('#navIndicator');
    let openMega = null, closeTimer;

    function setMega(id) {
      $$('[data-mega]').forEach(b => {
        const on = b.dataset.mega === id;
        b.setAttribute('aria-expanded', on);
        $('svg', b).style.transform = on ? 'rotate(180deg)' : '';
      });
      $$('.mega').forEach(m => m.toggleAttribute('data-open', m.id === id));
      openMega = id;
    }
    $$('[data-mega]').forEach(btn => {
      btn.addEventListener('click', () => setMega(openMega === btn.dataset.mega ? null : btn.dataset.mega));
      btn.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) { clearTimeout(closeTimer); setMega(btn.dataset.mega); } });
    });
    $$('.nav-link:not([data-mega])', deskNav).forEach(l => l.addEventListener('mouseenter', () => setMega(null)));
    navWrap.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => setMega(null), 220); });
    navWrap.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    $$('.mega a').forEach(a => a.addEventListener('click', () => setMega(null)));
    document.addEventListener('click', e => { if (openMega && !navWrap.contains(e.target)) setMega(null); });

    function moveIndicator(el) {
      if (!el) { indicator.style.opacity = 0; return; }
      indicator.style.opacity = 1;
      indicator.style.width = el.offsetWidth + 'px';
      indicator.style.transform = `translate(${el.offsetLeft}px, -50%)`;
    }
    const activeLink = () => $('.nav-link[aria-expanded="true"]', deskNav) || $('.nav-link[aria-current="true"]', deskNav);
    $$('.nav-link', deskNav).forEach(l => l.addEventListener('mouseenter', () => moveIndicator(l)));
    deskNav.addEventListener('mouseleave', () => moveIndicator(activeLink()));

    const spyMap = { services: 'megaServices', about: 'megaAbout', team: 'megaAbout', values: 'megaAbout', faq: 'megaAbout' };
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        $$('.nav-link', deskNav).forEach(l => {
          const match = l.dataset.spy === id || (l.dataset.mega && spyMap[id] === l.dataset.mega);
          l.setAttribute('aria-current', match ? 'true' : 'false');
        });
        if (!deskNav.matches(':hover')) moveIndicator(activeLink());
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'about', 'services', 'technology', 'comfort', 'team', 'reviews', 'values', 'insurance', 'faq', 'appointment'].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });

    let lastY = scrollY;
    const progress = $('#scrollProgress'), toTop = $('#toTop'), bar = $('#headerBar');
    function onScroll() {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      utilBar.style.maxHeight = y > 40 ? '0px' : '40px';
      utilBar.style.opacity = y > 40 ? '0' : '1';
      bar.classList.toggle('shadow-xl', y > 20);
      const hide = y > lastY + 4 && y > 500 && !openMega;
      if (hide) header.style.transform = 'translateY(-120%)';
      else if (y < lastY - 4 || y <= 500) header.style.transform = '';
      const showTop = y > 1200;
      toTop.style.opacity = showTop ? '1' : '0';
      toTop.style.pointerEvents = showTop ? 'auto' : 'none';
      lastY = y;
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---- Mobile drawer
    const drawer = $('#drawer'), menuBtn = $('#menuBtn');
    function openDrawer() { drawer.style.transform = 'translateX(0)'; drawer.setAttribute('aria-hidden', 'false'); menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('#drawerClose').focus(); }
    function closeDrawer() { if (drawer.getAttribute('aria-hidden') === 'true') return; drawer.style.transform = ''; drawer.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
    menuBtn.addEventListener('click', openDrawer);
    $('#drawerClose').addEventListener('click', () => { closeDrawer(); menuBtn.focus(); });
    $$('#drawer a[href^="#"]:not([href="#"])').forEach(a => a.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMega(null); closeDrawer(); } });

    // ---- Hero headline rotator
    const words = $$('.rotator > span');
    if (!reduceMotion && words.length > 1) {
      let w = 0;
      setInterval(() => {
        const prev = words[w]; prev.classList.remove('on'); prev.classList.add('out'); prev.setAttribute('aria-hidden', 'true');
        setTimeout(() => prev.classList.remove('out'), 800);
        w = (w + 1) % words.length;
        words[w].classList.add('on'); words[w].removeAttribute('aria-hidden');
      }, 2600);
    }

    // ---- Count-up numbers
    const counter = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        if (reduceMotion) return;
        const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
        const tick = t => {
          const p = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(el => counter.observe(el));

    // ---- Scroll reveal
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));

    // ---- Procedure filter
    $$('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
      $$('.filter-btn').forEach(b => b.setAttribute('aria-pressed', b === btn));
      const f = btn.dataset.filter;
      $$('#procGrid .proc').forEach(card => {
        const show = f === 'all' || card.dataset.cat === f;
        card.style.display = show ? '' : 'none';
        if (show && !reduceMotion) card.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
      });
    }));

    // ---- Reviews carousel
    if ($('#revTrack')) {
    const track = $('#revTrack'), revBar = $('#revBar');
    const step = () => track.firstElementChild.offsetWidth + 20;
    $('#revPrev').addEventListener('click', () => track.scrollBy({ left: -step() }));
    $('#revNext').addEventListener('click', () => track.scrollBy({ left: step() }));
    function syncRevBar() {
      const max = track.scrollWidth - track.clientWidth, vis = track.clientWidth / track.scrollWidth;
      revBar.style.width = (vis * 100) + '%';
      revBar.style.marginLeft = (max > 0 ? (track.scrollLeft / max) * (1 - vis) * 100 : 0) + '%';
    }
    track.addEventListener('scroll', syncRevBar, { passive: true });
    addEventListener('resize', syncRevBar);
    syncRevBar();
    }

    // ---- Videos: load only when on screen; pause off-screen; skip for reduced motion / data saver
    const saveData = navigator.connection && navigator.connection.saveData;
    function loadVideo(v) { const s = $('source[data-src]', v); if (s) { s.src = s.dataset.src; s.removeAttribute('data-src'); v.load(); } }
    const hero = $('#heroVideo'), heroBtn = $('#heroVideoBtn');
    if (!reduceMotion && !saveData) {
      if (hero) { loadVideo(hero); hero.play().catch(() => {}); }
      const vio = new IntersectionObserver(entries => {
        entries.forEach(e => {
          const v = e.target;
          if (e.isIntersecting) { loadVideo(v); v.play().catch(() => {}); } else if (!v.paused) v.pause();
        });
      }, { rootMargin: '200px 0px' });
      $$('.lazy-video').forEach(v => vio.observe(v));
    }
    if (hero && heroBtn) {
    function syncHeroBtn() {
      const paused = hero.paused;
      heroBtn.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
      heroBtn.setAttribute('aria-pressed', paused);
      $('[data-icon="pause"]', heroBtn).classList.toggle('hidden', paused);
      $('[data-icon="play"]', heroBtn).classList.toggle('hidden', !paused);
    }
    heroBtn.addEventListener('click', () => { if (hero.paused) { loadVideo(hero); hero.play().catch(() => {}); } else hero.pause(); });
    hero.addEventListener('play', syncHeroBtn); hero.addEventListener('pause', syncHeroBtn); syncHeroBtn();
    }

    // ---- Smart booking form (static demo: nothing is sent)
    if ($('#apptForm')) {
    const form = $('#apptForm'), note = $('#formNote');
    const steps = $$('.form-step', form);
    const backBtn = $('#stepBack'), nextBtn = $('#stepNext'), submitBtn = $('#stepSubmit');
    const TITLES = ['What brings you in?', 'When works for you?', 'How do we reach you?'];
    let current = 1;

    // service chips
    $('#serviceChips').innerHTML = SERVICES.map(([label, icon], i) =>
      `<label class="choice flex items-center gap-2 !p-3 text-sm"><input type="radio" name="service" value="${label}" class="sr-only" ${i === 0 ? 'checked' : ''} /><span aria-hidden="true">${icon}</span><span class="font-semibold leading-tight">${label}</span></label>`).join('');

    // day strip: next 15 weekdays (office closed weekends)
    const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const days = []; const d0 = new Date(); d0.setHours(12, 0, 0, 0);
    for (let d = new Date(d0); days.length < 15; d.setDate(d.getDate() + 1)) {
      if (d > d0 && HOURS[d.getDay()]) days.push(new Date(d));
    }
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    $('#dayStrip').innerHTML = days.map(d =>
      `<label class="choice w-[4.6rem] shrink-0 snap-start !px-2 !py-3 text-center"><input type="radio" name="day" value="${iso(d)}" data-dow="${d.getDay()}" class="sr-only" /><span class="block text-xs font-semibold uppercase tracking-wider text-ink/50">${DAYS[d.getDay()]}</span><span class="block font-display text-3xl leading-tight">${d.getDate()}</span><span class="block text-xs text-ink/55">${MON[d.getMonth()]}</span></label>`).join('');
    const strip = $('#dayStrip');
    $('#dayPrev').addEventListener('click', () => strip.scrollBy({ left: -strip.clientWidth * .8 }));
    $('#dayNext').addEventListener('click', () => strip.scrollBy({ left: strip.clientWidth * .8 }));

    // time slots follow the chosen day's hours (last slot one hour before closing)
    function renderSlots(dow) {
      const [open, close] = HOURS[dow] || HOURS[1];
      const prev = form.time && form.time.value;
      const slots = []; for (let m = open; m <= close - 60; m += 60) slots.push(m);
      $('#timeSlots').innerHTML = slots.map(m => `<label class="choice !p-3 text-center text-sm font-semibold"><input type="radio" name="time" value="${fmt(m)}" class="sr-only" ${fmt(m) === prev ? 'checked' : ''} />${fmt(m)}</label>`).join('');
    }
    renderSlots(1);
    strip.addEventListener('change', e => { renderSlots(+e.target.dataset.dow); showErr('day', false); syncSummary(); });
    $('#timeSlots').addEventListener('change', () => showErr('time', false));

    function val(name) { const el = form.querySelector(`input[name="${name}"]:checked`); return el ? el.value : ''; }
    function syncSummary() {
      const day = val('day'), dObj = day ? new Date(day + 'T12:00') : null;
      const items = [
        val('patient') === 'existing' ? 'Existing patient' : 'New patient',
        val('service'),
        dObj ? `${DAYS[dObj.getDay()]}, ${MON[dObj.getMonth()]} ${dObj.getDate()}` : '',
        val('time')
      ].filter(Boolean);
      $('#summary').innerHTML = `<span class="text-ink/50">Your request:</span>` + items.map(t => `<span class="rounded-full bg-white px-3 py-1 font-semibold ring-1 ring-ink/10">${t}</span>`).join('');
    }
    form.addEventListener('change', syncSummary);

    function showStep(n) {
      current = n;
      steps.forEach(s => { const on = +s.dataset.step === n; s.classList.toggle('hidden', !on); s.classList.toggle('grid', on); if (on && !reduceMotion) s.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' }); });
      $$('.seg > span').forEach((b, i) => b.style.width = i < n ? '100%' : '0');
      $('#stepKicker').textContent = `Step ${n} of 3`;
      $('#stepTitle').textContent = TITLES[n - 1];
      backBtn.classList.toggle('invisible', n === 1);
      nextBtn.classList.toggle('hidden', n === 3);
      submitBtn.classList.toggle('hidden', n !== 3);
      note.classList.add('hidden');
      syncSummary();
    }
    function showErr(key, bad) { $(`[data-err="${key}"]`).classList.toggle('hidden', !bad); return !bad; }
    function validate(ids) {
      let ok = true;
      ids.forEach(id => {
        const el = document.getElementById(id);
        const valid = el.checkValidity() && el.value.trim() !== '';
        $('.err', el.closest('.fl')).classList.toggle('hidden', valid);
        el.classList.toggle('!border-red-700', !valid);
        el.setAttribute('aria-invalid', !valid);
        if (!valid) ok = false;
      });
      return ok;
    }
    nextBtn.addEventListener('click', () => {
      if (current === 2) { const a = showErr('day', !val('day')), b = showErr('time', !val('time')); if (!a || !b) return; }
      showStep(current + 1);
    });
    backBtn.addEventListener('click', () => showStep(current - 1));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (current !== 3) { nextBtn.click(); return; }
      let ok = validate(['fname', 'phone', 'email']);
      if (!form.consent.checked) ok = false;
      if (!ok) { note.classList.remove('hidden'); note.textContent = 'Please complete the highlighted fields and accept the contact consent.'; return; }
      // Static demo: no backend is connected, so nothing is sent.
      steps.forEach(s => { s.classList.add('hidden'); s.classList.remove('grid'); });
      $('#formNav').classList.add('hidden'); note.classList.add('hidden');
      $('#formDone').classList.remove('hidden');
      $('#stepKicker').textContent = 'All set'; $('#stepTitle').textContent = 'Thank you!';
    });
    $('#formRestart').addEventListener('click', () => { form.reset(); $('#formDone').classList.add('hidden'); $('#formNav').classList.remove('hidden'); renderSlots(1); showStep(1); });
    showStep(1);

    // ---- Quick-book bar → prefill the form and jump to step 2
    if ($('#quickBook')) $('#quickBook').addEventListener('submit', e => {
      e.preventDefault();
      const qb = e.target;
      form.querySelector(`input[name="patient"][value="${qb.qbPatient.value}"]`).checked = true;
      const svc = form.querySelector(`input[name="service"][value="${CSS.escape(qb.qbService.value)}"]`); if (svc) svc.checked = true;
      showStep(2);
      $('#appointment').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    }

    // ---- Payment picker (home)
    $$('.pay-tab').forEach(tab => tab.addEventListener('click', () => {
      const key = tab.dataset.pay;
      $$('.pay-tab').forEach(t => t.setAttribute('aria-selected', t === tab));
      $$('.pay-card').forEach(c => { const on = c.dataset.payCard === key; c.classList.toggle('is-focus', on); c.classList.toggle('is-dim', !on); });
      const card = $(`[data-pay-card="${key}"]`);
      if (card && innerWidth < 1024) card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }));

    // ---- Before / after compare sliders
    $$('.ba').forEach(box => {
      const range = $('input[type=range]', box);
      const set = v => box.style.setProperty('--pos', v + '%');
      range.addEventListener('input', () => set(range.value)); set(range.value);
    });

    // ---- Filter chips (gallery, services, blog…)
    $$('[data-filter-group]').forEach(group => {
      const target = document.getElementById(group.dataset.filterGroup);
      $$('[data-f]', group).forEach(btn => btn.addEventListener('click', () => {
        $$('[data-f]', group).forEach(b => b.setAttribute('aria-pressed', b === btn));
        const f = btn.dataset.f;
        $$('[data-cat]', target).forEach(card => {
          const show = f === 'all' || card.dataset.cat.split(' ').includes(f);
          card.hidden = !show;
          if (show && !reduceMotion) card.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
        });
      }));
    });

    // ---- Lightbox (images and videos)
    const lb = $('#lightbox');
    if (lb) {
      let items = [], idx = 0, lastFocus = null;
      const stage = $('#lbStage'), cap = $('#lbCap'), count = $('#lbCount');
      function render() {
        const it = items[idx];
        stage.innerHTML = it.type === 'video'
          ? `<video src="${it.src}" controls autoplay playsinline class="max-h-[78vh] w-auto max-w-full rounded-2xl bg-black"></video>`
          : `<img src="${it.src}" alt="${it.cap || ''}" class="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl" />`;
        cap.textContent = it.cap || '';
        count.textContent = items.length > 1 ? `${idx + 1} / ${items.length}` : '';
        $('#lbPrev').hidden = $('#lbNext').hidden = items.length < 2;
      }
      function open(group, start) {
        items = $$(`[data-lb="${group}"]`).filter(a => !a.closest('[hidden]')).map(a => ({ src: a.dataset.full || a.href, cap: a.dataset.cap, type: a.dataset.type }));
        idx = Math.max(0, items.findIndex(i => i.src === start));
        lastFocus = document.activeElement;
        lb.hidden = false; document.body.style.overflow = 'hidden'; render(); $('#lbClose').focus();
      }
      function close() { lb.hidden = true; stage.innerHTML = ''; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
      const go = d => { idx = (idx + d + items.length) % items.length; render(); };
      document.addEventListener('click', e => {
        const a = e.target.closest('[data-lb]'); if (!a) return;
        e.preventDefault(); open(a.dataset.lb, a.dataset.full || a.href);
      });
      $('#lbClose').addEventListener('click', close);
      $('#lbPrev').addEventListener('click', () => go(-1));
      $('#lbNext').addEventListener('click', () => go(1));
      lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) close(); });
      document.addEventListener('keydown', e => {
        if (lb.hidden) return;
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1);
      });
    }

    // ---- Search within lists (FAQ, services)
    $$('[data-search]').forEach(input => {
      const list = document.getElementById(input.dataset.search), empty = document.getElementById(input.dataset.search + 'Empty');
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase(); let n = 0;
        $$('[data-text]', list).forEach(el => { const show = !q || el.textContent.toLowerCase().includes(q); el.hidden = !show; if (show) n++; });
        if (empty) empty.hidden = n > 0;
      });
    });

    // ---- Highlight the current page in the main nav
    (function () {
      const pg = document.body.dataset.page;
      const link = pg && $(`.nav-link[data-page="${pg}"]`, deskNav);
      if (link) { link.setAttribute('aria-current', 'true'); moveIndicator(link); deskNav.addEventListener('mouseleave', () => moveIndicator(link)); }
      const megaFor = { services: 'megaServices', about: 'megaAbout', faq: 'megaAbout', blog: 'megaAbout' };
      const btn = megaFor[pg] && $(`[data-mega="${megaFor[pg]}"]`, deskNav);
      if (btn) { btn.setAttribute('aria-current', 'true'); moveIndicator(btn); deskNav.addEventListener('mouseleave', () => moveIndicator(btn)); }
    })();
