/* SATHYA — portfolio interactions */
(() => {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ---------- split about paragraph into words ---------- */
  const lead = $('.js-words');
  if (lead) {
    lead.innerHTML = lead.textContent.trim().split(/\s+/)
      .map(w => `<span class="w">${w}</span>`).join(' ');
  }

  /* ---------- fallback: no GSAP / reduced motion ---------- */
  if (!hasGSAP || reduce) {
    document.body.classList.remove('is-loading');
    $('.loader')?.remove();
    $$('.cell').forEach(c => c.style.setProperty('--cellb', '5px'));
    $$('.cell__panel').forEach(p => (p.style.clipPath = 'inset(0)'));
    $$('.cell__letter').forEach(l => (l.style.transform = 'none'));
    $$('.cell__info, .cell__scroll').forEach(e => (e.style.opacity = 1));
    $$('.w').forEach(w => (w.style.opacity = 1));
    const img = $('.hero__media img'); if (img) img.style.transform = 'none';
    const reel = $('.js-reel'); if (reel) reel.style.clipPath = 'inset(0)';
    initCommon();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  // iOS: don't recalculate every trigger when the address bar shows/hides (stops layout jumps)
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- smooth scroll ---------- */
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  if (window.Lenis && !isTouch) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]:not(.menu__list a)').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id === '#top' ? 0 : $(id);
      if (t === null) return;
      e.preventDefault();
      lenis.scrollTo(t, { duration: 1.6 });
    }));
  }

  /* ---------- preloader ---------- */
  const counter = { v: 0 };
  const countEl = $('.js-count');
  const intro = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
  intro
    .to('.loader__name', { opacity: 1, duration: .8, ease: 'power2.out' }, .1)
    .to('.loader__line', { scaleX: 1, duration: 1.6 }, .2)
    .to(counter, { v: 100, duration: 1.6, onUpdate: () => (countEl.textContent = Math.round(counter.v)) }, .2)
    .to('.loader__name, .loader__count', { opacity: 0, duration: .4, ease: 'power2.in' }, 1.8)
    .to('.loader__line', { scaleX: 0, transformOrigin: 'right', duration: .8 }, 1.9)
    .to('.loader__half--top', { yPercent: -100, duration: 1.2 }, 2.3)
    .to('.loader__half--bottom', { yPercent: 100, duration: 1.2 }, 2.3)
    .set('.loader', { display: 'none' })
    .add(() => { document.body.classList.remove('is-loading'); lenis?.start(); }, 3.0);

  /* ---------- hero build: grid lines, panels, letters ---------- */
  const cells = $$('.hero .cell');
  intro
    .to('.hero__media img', { scale: 1, duration: 2.6, ease: 'expo.out' }, 2.4)
    .to(cells, { '--cellb': '5px', duration: 1.1, ease: 'power3.inOut', stagger: { each: .03, from: 'center', grid: 'auto' } }, 2.8)
    .to('.hero .cell__panel', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: .07, ease: 'expo.inOut' }, 3.1)
    .to('.hero .cell__letter', { y: 0, duration: 1.3, stagger: .07, ease: 'expo.out' }, 3.5)
    .to('.cell__info, .cell__scroll', { opacity: 1, duration: .8, ease: 'power2.out' }, 4.1);

  /* hero parallax out */
  if (!isTouch) gsap.to('.hero__media img', {
    yPercent: 12, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  if (!isTouch) {
    const letters = $$('.hero .cell__letter');
    ScrollTrigger.create({
      trigger: '.hero', start: 'top top', end: 'bottom top',
      onUpdate: self => letters.forEach((l, i) => (l.style.translate = `0 ${-self.progress * (40 + i * 18)}px`))
    });
  }

  /* ---------- about: word-by-word reveal ---------- */
  gsap.to('.js-words .w', {
    opacity: 1, ease: 'none', stagger: .1,
    scrollTrigger: { trigger: '.js-words', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  /* ---------- reel: viewfinder expands to full bleed ---------- */
  gsap.fromTo('.js-reel',
    { clipPath: 'inset(12% 12% 12% 12% round 4px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: '.reel', start: 'top top', end: '45% top', scrub: true } });

  /* ---------- generic reveals ---------- */
  $$('.h2, .work__num, .craft__item, .work__meta, .ed, .gallery__hint, .talk, .eyebrow:not(.cell__info .eyebrow):not(.cell__scroll .eyebrow):not(.reel__title .eyebrow)').forEach(el => {
    gsap.from(el, {
      y: 50, opacity: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });
  gsap.from('.slide', {
    x: 120, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .08,
    scrollTrigger: { trigger: '.slider', start: 'top 85%', once: true }
  });
  $$('.masonry figure').forEach(f => gsap.from(f, {
    y: 70, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: f, start: 'top 95%', once: true }
  }));
  gsap.from('.wordmark span', {
    yPercent: 100, duration: 1.4, ease: 'expo.out', stagger: .06,
    scrollTrigger: { trigger: '.wordmark', start: 'top 92%', once: true }
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  initCommon();

  /* ====================================================== */
  function initCommon() {
    /* clock (India) */
    const clock = $('.js-clock');
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
    const tickClock = () => { if (clock) clock.textContent = fmt.format(new Date()); };
    tickClock(); setInterval(tickClock, 10000);

    /* scroll progress */
    const prog = $('.nav__progress');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (prog) prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* menu overlay */
    const menuBtn = $('.js-menu');
    const menu = $('#menu');
    const preview = $('.menu__preview img');
    const setMenu = open => {
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open);
      menu.setAttribute('aria-hidden', !open);
      open ? lenis?.stop() : lenis?.start();
    };
    menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
    $$('.menu__list a').forEach(a => {
      a.addEventListener('mouseenter', () => { if (preview) preview.src = a.dataset.img; });
      a.addEventListener('click', e => {
        e.preventDefault();
        const id = a.getAttribute('href');
        setMenu(false);
        setTimeout(() => {
          const t = id === '#top' ? 0 : $(id);
          if (lenis) lenis.scrollTo(t, { duration: 1.6 });
          else (t === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' }));
        }, 450);
      });
    });

    /* reel slideshow + timecode */
    const sceneEl = $('.js-scene');
    let si = 0;
    setInterval(() => {
      si = (si + 1) % 8;
      if (sceneEl) sceneEl.textContent = String(si + 1).padStart(2, '0');
    }, 70000 / 8);
    const tc = $('.js-tc');
    const t0 = performance.now();
    let tcTimer = null;
    const pad = n => String(n).padStart(2, '0');
    const drawTc = () => {
      const f = Math.floor((performance.now() - t0) / (1000 / 24));
      if (tc) tc.textContent = `00:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => entries.forEach(en => {
        en.target.classList.toggle('is-offscreen', !en.isIntersecting);
        if (en.target.classList.contains('js-reel')) {
          if (en.isIntersecting && !tcTimer) tcTimer = setInterval(drawTc, 1000 / 12);
          if (!en.isIntersecting && tcTimer) { clearInterval(tcTimer); tcTimer = null; }
        }
      }), { rootMargin: '100px 0px' });
      $$('.js-reel, .marquee, .hero').forEach(el => io.observe(el));
    } else {
      setInterval(drawTc, 1000 / 12);
    }

    /* custom cursor */
    const cursor = $('.cursor');
    const label = $('.cursor__label');
    if (cursor && matchMedia('(hover: hover)').matches) {
      let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
      addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
      (function loop() {
        cx += (x - cx) * .2; cy += (y - cy) * .2;
        cursor.style.transform = `translate(${cx}px, ${cy}px)`;
        requestAnimationFrame(loop);
      })();
      $$('[data-cursor]').forEach(el => {
        el.addEventListener('mouseenter', () => { label.textContent = el.dataset.cursor; cursor.classList.add('is-view'); });
        el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
      });
    }

    /* craft hover image */
    const float = $('.craft__float');
    const fimg = float && $('img', float);
    if (float && matchMedia('(hover: hover)').matches) {
      let fx = 0, fy = 0, tx = 0, ty = 0;
      $$('.craft__item').forEach(it => {
        it.addEventListener('mouseenter', () => { fimg.src = it.dataset.img; float.classList.add('is-on'); });
        it.addEventListener('mouseleave', () => float.classList.remove('is-on'));
      });
      addEventListener('mousemove', e => { tx = e.clientX + 30; ty = e.clientY - 150; });
      (function loop() {
        fx += (tx - fx) * .12; fy += (ty - fy) * .12;
        float.style.translate = `${fx}px ${fy}px`;
        requestAnimationFrame(loop);
      })();
    }

    /* slider: buttons, drag, counter */
    const slider = $('.js-slider');
    if (slider) {
      const items = $$('.slide', slider);
      const cur = $('.js-cur');
      $('.js-total').textContent = String(items.length).padStart(2, '0');
      const step = () => items[0].getBoundingClientRect().width + 10;
      $('.js-next').addEventListener('click', () => slider.scrollBy({ left: step(), behavior: 'smooth' }));
      $('.js-prev').addEventListener('click', () => slider.scrollBy({ left: -step(), behavior: 'smooth' }));
      slider.addEventListener('scroll', () => {
        const i = Math.round(slider.scrollLeft / step());
        cur.textContent = String(Math.min(i + 1, items.length)).padStart(2, '0');
      }, { passive: true });
      slider.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') slider.scrollBy({ left: step(), behavior: 'smooth' });
        if (e.key === 'ArrowLeft') slider.scrollBy({ left: -step(), behavior: 'smooth' });
      });
      let down = false, sx = 0, sl = 0, moved = false;
      slider.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse') return;
        down = true; moved = false; sx = e.clientX; sl = slider.scrollLeft;
      });
      addEventListener('pointermove', e => {
        if (!down) return;
        const dx = e.clientX - sx;
        if (Math.abs(dx) > 4) { moved = true; slider.classList.add('is-drag'); }
        slider.scrollLeft = sl - dx;
      });
      addEventListener('pointerup', () => {
        if (!down) return;
        down = false; slider.classList.remove('is-drag');
        if (moved) slider.scrollTo({ left: Math.round(slider.scrollLeft / step()) * step(), behavior: 'smooth' });
      });
      items.forEach((it, i) => it.addEventListener('click', () => { if (!moved) openLB(items.map(s => $('img', s)), i); }));
    }

    /* lightbox */
    const lb = $('.lightbox');
    const lbImg = $('.lightbox__img');
    const lbCount = $('.lightbox__count');
    let set = [], idx = 0;
    function show() {
      lbImg.src = set[idx].src; lbImg.alt = set[idx].alt;
      lbCount.textContent = `${idx + 1} / ${set.length}`;
    }
    function openLB(imgs, i) {
      set = imgs; idx = i; show();
      lb.hidden = false; requestAnimationFrame(() => lb.classList.add('is-open'));
      lenis?.stop();
      $('.lightbox__close').focus();
    }
    function closeLB() {
      lb.classList.remove('is-open');
      setTimeout(() => (lb.hidden = true), 400);
      lenis?.start();
    }
    const go = d => { idx = (idx + d + set.length) % set.length; show(); };
    $('.lightbox__close').addEventListener('click', closeLB);
    $('.lightbox__nav--prev').addEventListener('click', () => go(-1));
    $('.lightbox__nav--next').addEventListener('click', () => go(1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    });
    const gal = $$('.js-gallery img');
    gal.forEach((im, i) => im.parentElement.addEventListener('click', () => openLB(gal, i)));
    $$('.editorial figure img').forEach((im, i, all) => im.parentElement.addEventListener('click', () => openLB(all, i)));
  }
})();
