/* ==========================================================================
   Pratik Ghimire & Nisha Marattha — Shubh Aarambh Interactive Script
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- State & Helpers ---------- */
  const NEPALI_DIGITS = { '0': '०', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९' };
  const toNe = (str) => String(str).replace(/[0-9]/g, (d) => NEPALI_DIGITS[d]);
  const isNepali = () => document.body.classList.contains('lang-ne');

  /* ---------- 1. 3D Wax-Seal Envelope Reveal + Sparkles + Doves + Audio ---------- */
  const overlay = $('#envelopeOverlay');
  const trigger = $('#envelopeTrigger');
  const heroSec = $('#hero');
  const heroDoves = $('#heroDoves');
  const bgm = $('#bgm');
  const musicBtn = $('#musicToggle');
  let envOpened = false;

  document.body.classList.add('locked');

  function spawnEnvelopeSparkles() {
    const host = $('#envSparkles');
    if (!host) return;
    for (let i = 0; i < 38; i++) {
      const s = document.createElement('span');
      s.className = 'env-spark';
      const sz = 4 + Math.random() * 7;
      s.style.width = sz + 'px';
      s.style.height = sz + 'px';
      s.style.left = (44 + Math.random() * 12) + '%';
      s.style.top = (40 + Math.random() * 10) + '%';
      host.appendChild(s);

      const angle = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 230;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 40;
      const anim = s.animate(
        [
          { transform: 'translate(0, 0) scale(0.2)', opacity: 0 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.45}px) scale(1.25)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.4)`, opacity: 0 }
        ],
        {
          duration: 850 + Math.random() * 550,
          delay: 260 + Math.random() * 340,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }
      );
      anim.onfinish = () => s.remove();
    }
  }

  function triggerDoves() {
    if (!heroDoves) return;
    heroDoves.classList.remove('soaring');
    void heroDoves.offsetWidth;
    heroDoves.classList.add('soaring');
  }

  function startHeroChoreography() {
    if (heroSec) heroSec.classList.add('hero-animated');
    triggerDoves();
    // Gentle periodic encore flight while the hero is visible
    setInterval(() => {
      if (window.scrollY < window.innerHeight * 0.65 && document.visibilityState === 'visible') {
        triggerDoves();
      }
    }, 11500);
  }

  function openEnvelope() {
    if (envOpened) return;
    envOpened = true;

    trigger.classList.add('opening');
    spawnEnvelopeSparkles();

    // Start background wedding music smoothly
    if (bgm) {
      bgm.volume = 0;
      const p = bgm.play();
      if (p && typeof p.then === 'function') {
        p.then(() => fadeAudio(0.55, 1200)).catch(() => {
          if (musicBtn) musicBtn.classList.add('muted');
        });
      }
    }

    if (musicBtn) {
      musicBtn.hidden = false;
      musicBtn.classList.remove('muted');
    }

    startRosePetals();

    // Let 3D flap lift + golden sunbeam burst play out (Row 1 Frames 2-7 -> Row 2 Hero)
    setTimeout(() => {
      overlay.classList.add('opened');
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
      startHeroChoreography();
      initScrollObservers();
    }, 1150);

    setTimeout(() => {
      overlay.style.display = 'none';
    }, 2050);
  }

  if (trigger) {
    trigger.addEventListener('click', openEnvelope);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openEnvelope();
      }
    });
  }

  /* Allow ?open=1 deep-link to jump straight into the unveiled invitation */
  if (new URLSearchParams(window.location.search).get('open') === '1') {
    envOpened = true;
    if (overlay) overlay.style.display = 'none';
    document.body.classList.remove('locked');
    if (musicBtn) {
      musicBtn.hidden = false;
      musicBtn.classList.add('muted');
    }
    if (heroSec) heroSec.classList.add('hero-animated');
    if (heroDoves) heroDoves.classList.add('soaring');
    $$('.reveal').forEach((el) => el.classList.add('in'));
    initScrollObservers();
  }

  function fadeAudio(target, ms) {
    if (!bgm) return;
    const start = bgm.volume;
    const t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / ms);
      bgm.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  if (musicBtn && bgm) {
    musicBtn.addEventListener('click', () => {
      if (bgm.paused) {
        bgm.play().then(() => fadeAudio(0.55, 500)).catch(() => {});
        musicBtn.classList.remove('muted');
      } else {
        bgm.pause();
        musicBtn.classList.add('muted');
      }
    });
  }

  /* ---------- 2. Ambient Drifting Rose Petals ---------- */
  const PETAL_GRADIENTS = [
    'linear-gradient(135deg, #e76574, #9c1a28)',
    'linear-gradient(135deg, #f29ca8, #c4364a)',
    'linear-gradient(135deg, #d84355, #7b0f1d)',
    'linear-gradient(135deg, #f5c3cb, #d96c7e)'
  ];
  let petalsActive = false;

  function startRosePetals() {
    if (petalsActive) return;
    petalsActive = true;
    const layer = $('#petalLayer');
    if (!layer) return;
    for (let i = 0; i < 16; i++) spawnPetal(layer, true);
  }

  function spawnPetal(layer, initial) {
    const el = document.createElement('span');
    el.className = 'rose-petal';
    const w = 9 + Math.random() * 9;
    const h = w * (0.68 + Math.random() * 0.25);
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.left = (Math.random() * 100) + '%';
    el.style.background = PETAL_GRADIENTS[(Math.random() * PETAL_GRADIENTS.length) | 0];
    el.style.opacity = (0.45 + Math.random() * 0.42).toFixed(2);
    layer.appendChild(el);

    const dur = 8200 + Math.random() * 6800;
    const drift = (Math.random() * 140) - 70;
    const rot = (Math.random() * 540) - 270;
    const startY = initial ? -(Math.random() * 100) : -8;

    const anim = el.animate(
      [
        { transform: `translate3d(0, ${startY}vh, 0) rotate(0deg)` },
        { transform: `translate3d(${drift}px, 112vh, 0) rotate(${rot}deg)` }
      ],
      {
        duration: dur,
        delay: initial ? Math.random() * 3200 : 0,
        easing: 'cubic-bezier(0.32, 0.08, 0.62, 0.96)'
      }
    );
    anim.onfinish = () => {
      el.remove();
      spawnPetal(layer, false);
    };
  }

  /* ---------- 3. Scroll Reveal + Scroll-Driven Smooth Royal Farman Unfurl ---------- */
  let syncRoyalScrollTarget = () => {};
  let scrollObserversInited = false;

  function initScrollObservers() {
    if (scrollObserversInited) {
      syncRoyalScrollTarget(true);
      return;
    }
    scrollObserversInited = true;

    const reveals = $$('.reveal');
    const royalScroll = $('#royalScroll');

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('in'));
    }

    if (royalScroll) {
      const mask = $('.scroll-paper-mask', royalScroll);
      const paper = $('.scroll-paper', royalScroll);
      if (mask && paper) {
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let currentP = reducedMotion ? 1 : 0;
        let targetP = currentP;
        let rafId = 0;

        function computeTargetProgress() {
          if (reducedMotion) return 1;
          const vh = window.innerHeight || 800;
          const top = royalScroll.getBoundingClientRect().top;
          const startTop = vh * 0.76;
          const endTop = vh * 0.10;
          const raw = (startTop - top) / Math.max(240, startTop - endTop);
          return Math.max(0, Math.min(1, raw));
        }

        function applyScrollProgress(p) {
          const fullH = Math.ceil(paper.scrollHeight);
          mask.style.height = (p * fullH).toFixed(2) + 'px';
          royalScroll.classList.toggle('unfurled', p > 0.04);
        }

        function tickScroll() {
          rafId = 0;
          const diff = targetP - currentP;
          if (Math.abs(diff) < 0.0012) {
            currentP = targetP;
            applyScrollProgress(currentP);
            return;
          }
          currentP += diff * 0.15;
          applyScrollProgress(currentP);
          rafId = requestAnimationFrame(tickScroll);
        }

        syncRoyalScrollTarget = function (immediate) {
          targetP = computeTargetProgress();
          if (immediate) {
            currentP = targetP;
            if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
            applyScrollProgress(currentP);
            return;
          }
          if (!rafId) rafId = requestAnimationFrame(tickScroll);
        };

        syncRoyalScrollTarget(true);
        window.addEventListener('scroll', () => syncRoyalScrollTarget(false), { passive: true });
        window.addEventListener('resize', () => syncRoyalScrollTarget(true), { passive: true });
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => syncRoyalScrollTarget(true));
        }
      }
    }
  }

  /* ---------- 4. Save The Date Pull-Down Reveal + Confetti + Countdown ---------- */
  (function initSaveTheDate() {
    const cover = $('#stdCover');
    const canvas = $('#confettiCanvas');
    if (!cover) return;

    let revealed = false;
    let dragging = false;
    let startY = 0;
    let movedY = 0;

    function triggerReveal() {
      if (revealed) return;
      revealed = true;
      cover.classList.remove('dragging');
      cover.classList.add('revealed');
      launchConfetti(canvas);
    }

    cover.addEventListener('pointerdown', (e) => {
      if (revealed) return;
      dragging = true;
      startY = e.clientY;
      movedY = 0;
      cover.classList.add('dragging');
      try { cover.setPointerCapture(e.pointerId); } catch (_) {}
    });

    cover.addEventListener('pointermove', (e) => {
      if (!dragging || revealed) return;
      movedY = Math.max(0, e.clientY - startY);
      cover.style.transform = `translateY(${movedY}px)`;
      if (movedY > 92) {
        dragging = false;
        triggerReveal();
      }
    });

    cover.addEventListener('pointerup', (e) => {
      if (!dragging || revealed) return;
      dragging = false;
      cover.classList.remove('dragging');
      try { cover.releasePointerCapture(e.pointerId); } catch (_) {}
      // Allow either dragging down OR simple tap/click to reveal cleanly!
      if (movedY > 45 || movedY < 10) {
        triggerReveal();
      } else {
        cover.style.transform = '';
      }
    });

    cover.addEventListener('pointercancel', () => {
      dragging = false;
      cover.classList.remove('dragging');
      if (!revealed) cover.style.transform = '';
    });

    cover.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerReveal();
      }
    });
  })();

  function launchConfetti(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * (window.devicePixelRatio || 1);
    canvas.height = rect.height * (window.devicePixelRatio || 1);
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

    const colors = ['#f7d36f', '#ff7b8a', '#ffffff', '#e5a93c', '#ff9db3', '#7be3b5', '#ffd89b'];
    const pieces = Array.from({ length: 72 }, () => ({
      x: rect.width * (0.15 + Math.random() * 0.7),
      y: rect.height * (0.2 + Math.random() * 0.25),
      vx: (Math.random() - 0.5) * 6.4,
      vy: -3.2 - Math.random() * 4.5,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.24,
      color: colors[(Math.random() * colors.length) | 0],
      alpha: 1
    }));

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = false;
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.vx *= 0.99;
        p.rot += p.vrot;
        if (frame > 55) p.alpha = Math.max(0, p.alpha - 0.018);
        if (p.alpha > 0.02 && p.y < rect.height + 24) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      if (alive && frame < 140) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, rect.width, rect.height);
    }
    requestAnimationFrame(tick);
  }

  /* Live Countdown to 5 Dec 2026 (19 Mangsir 2083 BS) across Hero & Save-the-Date */
  const cdContainers = $$('.countdown[data-target], #mainCountdown[data-target]');
  function updateCountdown() {
    if (!cdContainers.length) return;
    const now = new Date();
    const fmt = (v, pad) => {
      const str = pad ? String(v).padStart(2, '0') : String(v);
      return isNepali() ? toNe(str) : str;
    };

    cdContainers.forEach((container) => {
      const target = new Date(container.dataset.target);
      let diff = Math.max(0, target - now);
      const d = Math.floor(diff / 86400000); diff -= d * 86400000;
      const h = Math.floor(diff / 3600000); diff -= h * 3600000;
      const m = Math.floor(diff / 60000); diff -= m * 60000;
      const s = Math.floor(diff / 1000);

      const set = (k, val) => {
        const el = container.querySelector(`[data-cd="${k}"]`);
        if (el) el.textContent = val;
      };
      set('days', fmt(d, false));
      set('hours', fmt(h, true));
      set('mins', fmt(m, true));
      set('secs', fmt(s, true));
    });
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- 5. Photo Memories — Click/Swipe Stacked Deck + Lightbox ---------- */
  const PHOTO_SRCS = [];
  let currentPhotoIdx = 0;

  (function initPhotoMemories() {
    const deck = $('#stackDeck');
    const counter = $('#memoriesCounter');
    const dotsWrap = $('#memoriesDots');
    if (!deck) return;

    const cards = $$('.polaroid-card', deck);
    const total = cards.length;
    let busy = false;

    cards.forEach((card, i) => {
      const img = card.querySelector('img');
      PHOTO_SRCS.push(img ? img.getAttribute('src') : '');

      if (dotsWrap) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'm-dot' + (i === 0 ? ' on' : '');
        dot.setAttribute('aria-label', `Go to photo ${i + 1}`);
        dot.addEventListener('click', () => {
          if (busy || i === currentPhotoIdx) return;
          currentPhotoIdx = i;
          layoutDeck();
        });
        dotsWrap.appendChild(dot);
      }
    });

    const dots = dotsWrap ? $$('.m-dot', dotsWrap) : [];

    function updateCounter() {
      if (!counter) return;
      const cur = String(currentPhotoIdx + 1).padStart(2, '0');
      const tot = String(total).padStart(2, '0');
      counter.textContent = isNepali() ? `${toNe(cur)} / ${toNe(tot)}` : `${cur} / ${tot}`;
    }

    function layoutDeck() {
      cards.forEach((card, i) => {
        card.classList.remove(
          'stack-0', 'stack-1', 'stack-2', 'stack-3', 'stack-4',
          'stack-hidden', 'is-top', 'fling-left', 'fling-right'
        );
        const pos = (i - currentPhotoIdx + total) % total;
        if (pos < 5) card.classList.add('stack-' + pos);
        else card.classList.add('stack-hidden');
        if (pos === 0) card.classList.add('is-top');
      });
      dots.forEach((d, i) => d.classList.toggle('on', i === currentPhotoIdx));
      updateCounter();
    }

    function advanceCard(dir) {
      if (busy || total < 2) return;
      busy = true;
      const top = cards[currentPhotoIdx];
      top.style.transform = '';
      top.classList.add(dir === 'right' ? 'fling-right' : 'fling-left');
      setTimeout(() => {
        currentPhotoIdx = (currentPhotoIdx + 1) % total;
        top.classList.remove('fling-left', 'fling-right');
        layoutDeck();
        busy = false;
      }, 360);
    }

    layoutDeck();
    window.refreshMemoriesCounter = updateCounter;

    // Pointer drag + Click-to-Next interaction (matching previous website!)
    let startX = 0, startY = 0, dragging = false, lastPointerAdvance = 0;

    deck.addEventListener('pointerdown', (e) => {
      // Ignore clicks on the fullscreen zoom button
      if (e.target.closest('.card-zoom-btn')) return;
      if (!cards[currentPhotoIdx] || busy) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      try { deck.setPointerCapture(e.pointerId); } catch (_) {}
    });

    deck.addEventListener('pointermove', (e) => {
      if (!dragging || busy) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        cards[currentPhotoIdx].style.transform =
          `translateX(calc(-50% + ${dx}px)) rotate(${dx * 0.055}deg)`;
      }
    });

    deck.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const top = cards[currentPhotoIdx];
      top.style.transform = '';
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      try { deck.releasePointerCapture(e.pointerId); } catch (_) {}

      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        lastPointerAdvance = Date.now();
        advanceCard(dx < 0 ? 'left' : 'right');
      } else if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {
        // Click / Tap brings the next photo immediately!
        lastPointerAdvance = Date.now();
        advanceCard('left');
      }
    });

    deck.addEventListener('click', (e) => {
      if (e.target.closest('.card-zoom-btn') || busy) return;
      if (Date.now() - lastPointerAdvance < 350) return;
      advanceCard('left');
    });

    deck.addEventListener('pointercancel', () => {
      dragging = false;
      if (cards[currentPhotoIdx]) cards[currentPhotoIdx].style.transform = '';
    });

    // Fullscreen Lightbox (Shubh Aarambh dark viewer)
    const lb = $('#photoLightbox');
    const lbImg = $('#lbImg');
    const lbCounter = $('#lbCounter');
    let lbIdx = 0;

    function renderLightbox() {
      if (!lbImg || !lbCounter) return;
      lbImg.src = PHOTO_SRCS[lbIdx];
      const text = `${lbIdx + 1} / ${total}`;
      lbCounter.textContent = isNepali() ? toNe(text) : text;
    }

    function openLightbox(idx) {
      lbIdx = idx;
      renderLightbox();
      lb.hidden = false;
      document.body.classList.add('locked');
    }

    function closeLightbox() {
      lb.hidden = true;
      document.body.classList.remove('locked');
    }

    $$('.card-zoom-btn', deck).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(Number(btn.dataset.zoom || 0));
      });
    });

    $('#lbClose')?.addEventListener('click', closeLightbox);
    $('#lbPrev')?.addEventListener('click', () => {
      lbIdx = (lbIdx - 1 + total) % total;
      renderLightbox();
    });
    $('#lbNext')?.addEventListener('click', () => {
      lbIdx = (lbIdx + 1) % total;
      renderLightbox();
    });

    lb?.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lb || lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') { lbIdx = (lbIdx - 1 + total) % total; renderLightbox(); }
      if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % total; renderLightbox(); }
    });
  })();

  /* ---------- 6. Wedding Functions — Interactive 3D Flipbook (Reception Only) ---------- */
  const EVENTS = [
    {
      numEn: 'EVENT · 01',
      numNe: 'कार्यक्रम · ०१',
      art: 'assets/art/event-reception.jpg',
      titleEn: 'Reception Party',
      titleNe: 'प्रीतिभोज समारोह',
      poeticEn: 'An elegant evening to greet the newlyweds, share laughter and celebrate with a festive feast.',
      poeticNe: 'नवदम्पतीलाई आशिर्वाद दिन र सँगै खुसी साट्न आयोजित भव्य प्रीतिभोज साँझ।',
      dateAdEn: 'SUN, 6 DEC 2026',
      dateAdNe: 'आइतवार, २० मंसिर २०८३',
      dateBsEn: '20 Mangsir 2083 (B.S.) · 2083/08/20',
      dateBsNe: '२०८३/०८/२० · ६ डिसेम्बर २०२६',
      timeEn: '6:00 PM onwards',
      timeNe: 'साँझ ६:०० बजेदेखि',
      venueEn: 'Hotel The Narayani (Gaindakot 2, Nawalpur)',
      venueNe: 'होटल द नारायणी (गैंडाकोट २, नवलपुर)',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Hotel+The+Narayani+Gaindakot+2+Nawalpur',
      ics: {
        title: 'Pratik & Nisha — Reception Party',
        start: '20261206T180000',
        end: '20261206T223000',
        location: 'Hotel The Narayani, Gaindakot 2, Nawalpur',
        desc: 'Reception Party celebrating Pratik Ghimire & Nisha Marattha (20 Mangsir 2083 BS).'
      }
    }
  ];

  // Book states: 0 = cover, 1..3 = events[0..2], 4 = back cover
  let bookState = 0;

  (function initFlipbook() {
    const coverEl = $('#bookCover');
    const spreadEl = $('#bookSpread');
    const spreadCard = $('#spreadCard');
    const backEl = $('#bookBack');
    const counterEl = $('#bookCounter');
    const prevCircle = $('#bookNavPrev');
    const nextCircle = $('#bookNavNext');
    const spreadPrev = $('#spreadPrevBtn');
    const spreadNext = $('#spreadNextBtn');
    const calBtn = $('#evCalBtn');

    function downloadIcs(ev) {
      const icsText = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//PratikWedsNisha//WeddingInvitation//EN',
        'BEGIN:VEVENT',
        `DTSTART:${ev.ics.start}`,
        `DTEND:${ev.ics.end}`,
        `SUMMARY:${ev.ics.title}`,
        `LOCATION:${ev.ics.location}`,
        `DESCRIPTION:${ev.ics.desc}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = ev.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
    }

    function renderBook(animateFlip) {
      const ne = isNepali();
      coverEl.classList.toggle('active', bookState === 0);
      spreadEl.classList.toggle('active', bookState >= 1 && bookState <= EVENTS.length);
      backEl.classList.toggle('active', bookState === EVENTS.length + 1);

      if (bookState >= 1 && bookState <= EVENTS.length) {
        const idx = bookState - 1;
        const ev = EVENTS[idx];

        if (animateFlip && spreadCard) {
          spreadCard.classList.remove('flipping');
          void spreadCard.offsetWidth;
          spreadCard.classList.add('flipping');
        }

        $('#evNumber').textContent = ne ? ev.numNe : ev.numEn;
        $('#evArt').src = ev.art;
        $('#evArt').alt = ev.titleEn;
        $('#evPoetic').textContent = ne ? ev.poeticNe : ev.poeticEn;
        $('#evTitle').textContent = ne ? ev.titleNe : ev.titleEn;
        $('#evDateAd').textContent = ne ? ev.dateAdNe : ev.dateAdEn;
        $('#evDateBs').textContent = ne ? ev.dateBsNe : ev.dateBsEn;
        $('#evTime').textContent = ne ? ev.timeNe : ev.timeEn;
        $('#evVenue').textContent = ne ? ev.venueNe : ev.venueEn;
        $('#evDirBtn').href = ev.mapUrl;

        spreadPrev.textContent = idx === 0
          ? (ne ? '‹ बन्द' : '‹ Close')
          : (ne ? '‹ अघिल्लो' : '‹ Previous');
        spreadNext.textContent = idx === EVENTS.length - 1
          ? (ne ? 'समाप्त ›' : 'End ›')
          : (ne ? 'अर्को ›' : 'Next ›');
      }

      if (counterEl) {
        const tot = String(EVENTS.length).padStart(2, '0');
        const displayNum = bookState === 0
          ? '01'
          : bookState > EVENTS.length
            ? tot
            : String(bookState).padStart(2, '0');
        counterEl.textContent = ne ? `${toNe(displayNum)} / ${toNe(tot)}` : `${displayNum} / ${tot}`;
      }
    }

    function goNext() {
      bookState = bookState >= EVENTS.length + 1 ? 0 : bookState + 1;
      renderBook(true);
    }

    function goPrev() {
      bookState = bookState <= 0 ? EVENTS.length : bookState - 1;
      renderBook(true);
    }

    coverEl?.addEventListener('click', () => { bookState = 1; renderBook(true); });
    coverEl?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bookState = 1; renderBook(true); } });
    backEl?.addEventListener('click', () => { bookState = 0; renderBook(false); });
    backEl?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bookState = 0; renderBook(false); } });

    prevCircle?.addEventListener('click', goPrev);
    nextCircle?.addEventListener('click', goNext);
    spreadPrev?.addEventListener('click', goPrev);
    spreadNext?.addEventListener('click', goNext);

    calBtn?.addEventListener('click', () => {
      if (bookState >= 1 && bookState <= EVENTS.length) {
        downloadIcs(EVENTS[bookState - 1]);
      }
    });

    window.refreshFlipbook = () => renderBook(false);
    renderBook(false);
  })();

  /* ---------- 7. The Venue (Reception Venue Only) ---------- */
  const RECEPTION_VENUE = {
    img: 'assets/media/hotel_the_narayani.jpg',
    badgeEn: 'Reception Party · 20 Mangsir 2083 · 6 Dec 2026',
    badgeNe: 'प्रीतिभोज समारोह · २० मंसिर २०८३ · ६ डिसेम्बर २०२६',
    nameEn: 'Hotel The Narayani',
    nameNe: 'होटल द नारायणी',
    addrEn: 'Gaindakot 2, Nawalpur',
    addrNe: 'गैंडाकोट २, नवलपुर',
    dir: 'https://www.google.com/maps/dir/?api=1&destination=Hotel+The+Narayani+Gaindakot+2+Nawalpur',
    map: 'https://www.google.com/maps/search/?api=1&query=Hotel+The+Narayani+Gaindakot+2+Nawalpur',
    embed: 'https://maps.google.com/maps?q=Hotel+The+Narayani+Gaindakot+2+Nawalpur&t=&z=14&ie=UTF8&iwloc=&output=embed'
  };

  function renderVenue() {
    const ne = isNepali();
    const imgEl = $('#venueImg');
    const badgeEl = $('#venueBadge');
    const nameEl = $('#venueName');
    const addrEl = $('#venueAddr');
    const dirEl = $('#venueDirLink');
    const mapEl = $('#venueMapLink');
    const iframeEl = $('#venueIframe');

    if (imgEl) { imgEl.src = RECEPTION_VENUE.img; imgEl.alt = RECEPTION_VENUE.nameEn; }
    if (badgeEl) badgeEl.textContent = ne ? RECEPTION_VENUE.badgeNe : RECEPTION_VENUE.badgeEn;
    if (nameEl) nameEl.textContent = ne ? RECEPTION_VENUE.nameNe : RECEPTION_VENUE.nameEn;
    if (addrEl) addrEl.textContent = ne ? RECEPTION_VENUE.addrNe : RECEPTION_VENUE.addrEn;
    if (dirEl) dirEl.href = RECEPTION_VENUE.dir;
    if (mapEl) mapEl.href = RECEPTION_VENUE.map;
    if (iframeEl && iframeEl.src !== RECEPTION_VENUE.embed) iframeEl.src = RECEPTION_VENUE.embed;
  }
  renderVenue();

  /* ---------- 8. Guestbook Wishes (localStorage) ---------- */
  (function initGuestbook() {
    const form = $('#gbForm');
    const thanks = $('#gbThanks');
    const toggle = $('#gbToggle');
    const list = $('#gbList');
    if (!form) return;

    const STORAGE_KEY = 'pratik_nisha_shubh_aarambh_wishes';
    const read = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (_) { return []; } };
    const write = (arr) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch (_) {} };
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function renderWishes() {
      const items = read();
      if (!items.length) {
        list.innerHTML = isNepali()
          ? '<p class="gb-empty">अहिलेसम्म कुनै सन्देश छैन — दम्पतीलाई शुभकामना दिने पहिलो बन्नुहोस्।</p>'
          : '<p class="gb-empty">No blessings yet — be the first to wish Pratik &amp; Nisha.</p>';
        return;
      }
      list.innerHTML = items.slice().reverse().map((m) =>
        `<div class="gb-item"><div class="gb-item-name">${esc(m.name)}</div><div class="gb-item-msg">&ldquo;${esc(m.msg)}&rdquo;</div></div>`
      ).join('');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const msg = String(fd.get('msg') || '').trim();
      if (!name || !msg) return;
      const items = read();
      items.push({ name, msg, t: Date.now() });
      write(items);
      form.reset();
      form.hidden = true;
      thanks.hidden = false;
      if (!list.hidden) renderWishes();
    });

    toggle.addEventListener('click', () => {
      const showing = list.hidden;
      list.hidden = !showing;
      updateGuestbookToggleLabel();
      if (showing) renderWishes();
    });

    function updateGuestbookToggleLabel() {
      const isHidden = list.hidden;
      toggle.innerHTML = isHidden
        ? '<span class="l-en">See Messages</span><span class="l-ne">सन्देशहरू हेर्नुहोस्</span>'
        : '<span class="l-en">Hide Messages</span><span class="l-ne">सन्देशहरू लुकाउनुहोस्</span>';
    }

    window.refreshGuestbook = () => {
      updateGuestbookToggleLabel();
      if (!list.hidden) renderWishes();
    };
  })();

  /* ---------- 9. Language Switcher (EN / ने) ---------- */
  (function initLanguage() {
    const btns = $$('.lang-btn');
    function setLang(lang) {
      const ne = lang === 'ne';
      document.body.classList.toggle('lang-ne', ne);
      btns.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
      document.title = ne
        ? 'प्रतिक र निशा · शुभ विवाह · १९ मंसिर २०८३'
        : 'Pratik & Nisha · Shubh Vivah · 19 Mangsir 2083';

      const nameInput = $('#gbNameInput');
      const msgInput = $('#gbMsgInput');
      if (nameInput) nameInput.placeholder = ne ? 'पूरा नाम' : 'Full name';
      if (msgInput) msgInput.placeholder = ne ? 'प्रतिक र निशाका लागि शुभकामना लेख्नुहोस्...' : 'Write a blessing for Pratik & Nisha…';

      updateCountdown();
      renderVenue();
      syncRoyalScrollTarget(true);
      if (window.refreshMemoriesCounter) window.refreshMemoriesCounter();
      if (window.refreshFlipbook) window.refreshFlipbook();
      if (window.refreshGuestbook) window.refreshGuestbook();
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });
  })();
})();
