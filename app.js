/* ============================================================
   Nutovia × Stalite - Horizontal presentation controller
   No vertical page scroll: slides move left/right.
   ============================================================ */
(() => {
  'use strict';

  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('.slide'));
  const total = slides.length;

  const counterCurrent = document.getElementById('counter-current');
  const counterTotal = document.getElementById('counter-total');
  const progressBar = document.getElementById('progress-bar');
  const dotsWrap = document.getElementById('dots');
  const prevBtn = document.getElementById('nav-prev');
  const nextBtn = document.getElementById('nav-next');
  const fsBtn = document.getElementById('nav-fs');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let index = 0;
  let locked = false;
  const LOCK_MS = reducedMotion.matches ? 0 : 760;

  counterTotal.textContent = String(total).padStart(2, '0');

  /* ---- build dots ---- */
  const dots = slides.map((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function render() {
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.style.transform = `translate3d(${(i - index) * 100}vw, 0, 0)`;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      if ('inert' in slide) {
        if (active) slide.removeAttribute('inert');
        else slide.setAttribute('inert', '');
      }
    });
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    counterCurrent.textContent = String(index + 1).padStart(2, '0');
    progressBar.style.width = `${((index + 1) / total) * 100}%`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === total - 1;
  }

  function goTo(target, opts = {}) {
    const next = Math.max(0, Math.min(total - 1, target));
    if (next === index) return;
    index = next;
    render();
    if (opts.focus && slides[index]) {
      const heading = slides[index].querySelector('h1, h2');
      if (heading) heading.setAttribute('tabindex', '-1');
    }
    if (!reducedMotion.matches && LOCK_MS) {
      locked = true;
      window.clearTimeout(goTo._t);
      goTo._t = window.setTimeout(() => { locked = false; }, LOCK_MS);
    }
  }
  const next = () => goTo(index + 1, { focus: true });
  const prev = () => goTo(index - 1, { focus: true });

  /* ---- buttons ---- */
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);

  /* ---- keyboard ---- */
  const jumpKeys = {};
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ':
        e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp':
        e.preventDefault(); prev(); break;
      case 'Home': e.preventDefault(); goTo(0); break;
      case 'End': e.preventDefault(); goTo(total - 1); break;
      case 'f': case 'F': toggleFullscreen(); break;
      default:
        if (/^[1-9]$/.test(e.key) && Number(e.key) <= total) goTo(Number(e.key) - 1);
    }
  });

  /* ---- wheel (advances slides, no page scroll) ---- */
  let wheelLock = false;
  deck.addEventListener('wheel', (e) => {
    const slide = slides[index];
    const scrollable = slide.scrollHeight > slide.clientHeight + 4;
    // let the user scroll inside a slide that genuinely overflows
    if (scrollable) {
      const atTop = slide.scrollTop <= 0;
      const atBottom = slide.scrollTop + slide.clientHeight >= slide.scrollHeight - 1;
      if (!(e.deltaY < 0 && atTop) && !(e.deltaY > 0 && atBottom)) return;
    }
    e.preventDefault();
    if (wheelLock || locked) return;
    if (Math.abs(e.deltaY) < 8 && Math.abs(e.deltaX) < 8) return;
    const dir = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) > 0 ? 1 : -1;
    wheelLock = true;
    window.setTimeout(() => { wheelLock = false; }, 720);
    if (dir > 0) next(); else prev();
  }, { passive: false });

  /* ---- touch swipe ---- */
  let touchX = null, touchY = null;
  deck.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0]; touchX = t.clientX; touchY = t.clientY;
  }, { passive: true });
  deck.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchX, dy = t.clientY - touchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(); else prev();
    }
    touchX = touchY = null;
  }, { passive: true });

  /* ---- fullscreen ---- */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      (document.documentElement.requestFullscreen?.() || Promise.reject()).catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  }
  fsBtn.addEventListener('click', toggleFullscreen);

  /* ---- stalite logo fallback ---- */
  const staliteLogo = document.getElementById('stalite-logo');
  const staliteFallback = document.getElementById('stalite-logo-fallback');
  if (staliteLogo && staliteFallback) {
    const fail = () => { staliteLogo.style.display = 'none'; staliteFallback.style.display = 'inline'; };
    staliteLogo.addEventListener('error', fail);
    if (staliteLogo.complete && staliteLogo.naturalWidth === 0) fail();
  }

  /* ---- init ---- */
  render();
  // expose for debugging / external control
  window.__nutoviaDeck = { goTo, next, prev, get index() { return index; } };
})();
