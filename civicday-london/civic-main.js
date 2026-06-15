/* Civic Day London — GSAP choreography, cursor, magnetic CTAs, countdown, QR */
(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;

  /* ================= GSAP ================= */
  if (window.gsap && window.ScrollTrigger && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);

    /* watchdog: some bundled/sandboxed contexts stall gsap's internal ticker
       (frame counter freezes while rAF runs fine elsewhere). Detect, wake it,
       and if it stays dead, drive the root timeline + ScrollTrigger manually. */
    (function () {
      var last = -1, strikes = 0, manual = false;
      var iv = setInterval(function () {
        if (manual) { clearInterval(iv); return; }
        if (gsap.ticker.frame === last) {
          strikes++;
          if (strikes === 1) {
            gsap.ticker.wake();
          } else {
            manual = true; clearInterval(iv);
            try { gsap.ticker.remove(gsap.updateRoot); } catch (err) {}
            (function man(now) {
              gsap.updateRoot(now / 1000);
              if (window.ScrollTrigger) ScrollTrigger.update();
              requestAnimationFrame(man);
            })(performance.now());
          }
        } else {
          strikes = 0;
        }
        last = gsap.ticker.frame;
      }, 600);
    })();

    /* hero entrance */
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('[data-hero-line]', { yPercent: 112, duration: 1.3, stagger: 0.12, delay: 0.2 })
      .from('[data-hero-seq]', { y: 26, opacity: 0, duration: 0.9, stagger: 0.1, clearProps: 'all' }, '-=0.7')
      .from('.scroll-cue', { opacity: 0, duration: 0.8, clearProps: 'all' }, '-=0.4');

    /* hero parallax out */
    gsap.to('.hero-inner', {
      yPercent: 16, opacity: 0.15, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('#hero-gl', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* masked line reveals (featuring / host / venue / register) */
    [['[data-feat-line]', '#featuring'], ['[data-host-line]', '#host'],
     ['[data-ask-line]', '#ask'],
     ['[data-venue-line]', '#venue'], ['[data-reg-line]', '#register']].forEach(function (pair) {
      gsap.from(pair[0], {
        yPercent: 112, duration: 1.1, ease: 'power4.out', stagger: 0.1,
        scrollTrigger: { trigger: pair[1], start: 'top 72%' }
      });
    });

    /* generic reveals */
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'all',
        scrollTrigger: { trigger: el, start: 'top 86%' }
      });
    });

    /* featured portrait inner parallax */
    gsap.fromTo('#feat-img', { yPercent: -9 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '#featuring', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* panelists horizontal rail (desktop) */
    if (window.matchMedia('(min-width: 900px)').matches) {
      const track = document.querySelector('.rail-track');
      const amount = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      gsap.to(track, {
        x: function () { return -amount(); },
        ease: 'none',
        scrollTrigger: {
          trigger: '#panelists', start: 'top top',
          end: function () { return '+=' + amount(); },
          scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true
        }
      });
    }

    /* countdown digits pop (now in hero) */
    gsap.from('.ht-num', {
      y: 20, opacity: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07, delay: 1.0, clearProps: 'all'
    });
  }

  /* ================= custom cursor ================= */
  if (finePointer && !prefersReduced) {
    root.classList.add('has-cursor');
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    window.addEventListener('pointermove', function (e) { cx = e.clientX; cy = e.clientY; }, { passive: true });
    (function loop() {
      rx += (cx - rx) * 0.16; ry += (cy - ry) * 0.16;
      dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, .panel-card').forEach(function (el) {
      el.addEventListener('pointerenter', function () { ring.classList.add('is-hover'); });
      el.addEventListener('pointerleave', function () { ring.classList.remove('is-hover'); });
    });
  }

  /* ================= magnetic buttons ================= */
  if (finePointer && !prefersReduced && window.gsap) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.28,
          y: (e.clientY - r.top - r.height / 2) * 0.32,
          duration: 0.4, ease: 'power3.out'
        });
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      });
    });
  }

  /* ================= header on scroll ================= */
  const header = document.getElementById('site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ================= countdown ================= */
  const EVENT_TS = new Date('2026-06-18T16:30:00+01:00').getTime();
  const cdEls = {
    d: document.getElementById('cd-d'), h: document.getElementById('cd-h'),
    m: document.getElementById('cd-m'), s: document.getElementById('cd-s')
  };
  function pad(n) { return String(n).padStart(2, '0'); }
  function tickCd() {
    const diff = EVENT_TS - Date.now();
    if (diff <= 0) {
      document.getElementById('countdown').classList.add('cd-over');
      const live = document.getElementById('cd-live');
      if (live) live.hidden = false;
      return;
    }
    const s = Math.floor(diff / 1000);
    cdEls.d.textContent = pad(Math.floor(s / 86400));
    cdEls.h.textContent = pad(Math.floor(s / 3600) % 24);
    cdEls.m.textContent = pad(Math.floor(s / 60) % 60);
    cdEls.s.textContent = pad(s % 60);
    setTimeout(tickCd, 1000);
  }
  if (cdEls.d) tickCd();

  /* ================= QR ================= */
  const qrEl = document.getElementById('qr');
  if (qrEl && window.QRCode) {
    new QRCode(qrEl, {
      text: 'https://bit.ly/3RNkmQJ', width: 140, height: 140,
      colorDark: '#0A1230', colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  /* ================= anchor offset scroll ================= */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 56;
      window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });
})();
