/* ==========================================================================
   KATYURI HERITAGE EDITORIAL — LUXURY CHOREOGRAPHY & SCROLL CINEMA SCRIPT
   Scroll-scrubbed hero video (Blob RAM cache + seeked-safe RAF loop),
   timed editorial chapters, scroll reveals, 3D tilt, cursor ring & bag.
   ========================================================================== */

(function () {
  const doc = document;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. CINEMATIC SCROLL-SCRUBBED VIDEO + TIMED TEXT CHAPTERS
     ------------------------------------------------------------------------ */
  const cinemaRoot = doc.querySelector('[data-cinema-stage]');
  if (cinemaRoot) {
    const video = cinemaRoot.querySelector('.k-cinema__video');
    const chapters = Array.from(cinemaRoot.querySelectorAll('.k-cinema__chapter'));
    const dots = Array.from(cinemaRoot.querySelectorAll('.k-cinema__dot-btn'));
    const progressFill = cinemaRoot.querySelector('.k-cinema__progress-fill');
    const hudCounter = cinemaRoot.querySelector('[data-cinema-counter]');
    const skipBtn = cinemaRoot.querySelector('[data-cinema-skip]');

    const INTRO_REST_TIME = 1.65; // Glowing "KATYURI · TIMELESS ELEGANCE" frame
    let targetProgress = 0;
    let smoothProgress = 0;
    let videoDuration = 25;
    let rafId = 0;
    let introPlayed = false;

    function computeScrollProgress() {
      const rect = cinemaRoot.getBoundingClientRect();
      const scrollable = cinemaRoot.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    }

    function getTargetVideoTime(p) {
      const maxT = Math.max(2, videoDuration - 0.08);
      if (p <= 0.005 && !introPlayed) return INTRO_REST_TIME;
      return Math.min(maxT, INTRO_REST_TIME * (1 - Math.min(1, p / 0.12)) + p * maxT);
    }

    function updateChapters(p) {
      let activeIdx = 0;

      chapters.forEach((ch, idx) => {
        const start = parseFloat(ch.getAttribute('data-start') || '0');
        const end = parseFloat(ch.getAttribute('data-end') || '1');
        const holdEnd = ch.hasAttribute('data-hold-end');

        let opacity = 0;
        let translateY = 26;
        let scale = 0.985;

        if (p >= start && (p <= end || (holdEnd && p >= end))) {
          const span = Math.max(0.01, end - start);
          const local = Math.min(1, (p - start) / span);
          const fadeIn = Math.min(1, local / 0.22);
          const fadeOut = holdEnd ? 1 : Math.min(1, (1 - local) / 0.22);
          opacity = Math.min(fadeIn, fadeOut);
          translateY = (1 - fadeIn) * 28 - (holdEnd ? 0 : (1 - fadeOut) * 16);
          scale = 0.985 + fadeIn * 0.015;
          activeIdx = idx;
        }

        if (opacity > 0.02) {
          ch.classList.add('is-visible');
          if (ch.hasAttribute('data-interactive') && opacity > 0.4) {
            ch.classList.add('is-interactive');
          } else {
            ch.classList.remove('is-interactive');
          }
          ch.style.opacity = opacity.toFixed(3);
          ch.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        } else {
          ch.classList.remove('is-visible', 'is-interactive');
          ch.style.opacity = '0';
        }
      });

      dots.forEach((d, idx) => {
        d.classList.toggle('is-active', idx === activeIdx);
      });

      if (hudCounter) {
        const num = String(activeIdx + 1).padStart(2, '0');
        const total = String(chapters.length).padStart(2, '0');
        hudCounter.textContent = `CHAPTER ${num} / ${total}`;
      }
    }

    function tickCinema() {
      rafId = 0;
      targetProgress = computeScrollProgress();
      smoothProgress += (targetProgress - smoothProgress) * 0.16;

      if (Math.abs(targetProgress - smoothProgress) < 0.0005) {
        smoothProgress = targetProgress;
      }

      if (progressFill) {
        progressFill.style.transform = `scaleX(${smoothProgress.toFixed(4)})`;
      }

      let needsMoreFrames = Math.abs(targetProgress - smoothProgress) > 0.0005;

      if (video && !prefersReducedMotion) {
        const subtleScale = 1.02 + Math.sin(smoothProgress * Math.PI) * 0.025;
        video.style.setProperty('--k-cinema-scale', subtleScale.toFixed(4));

        const targetTime = getTargetVideoTime(smoothProgress);
        const diff = Math.abs((video.currentTime || 0) - targetTime);

        if (video.readyState >= 1) {
          if (diff > 0.03) {
            if (!video.seeking) {
              try {
                video.currentTime = targetTime;
              } catch (_) {}
            }
            needsMoreFrames = true;
          }
        } else {
          needsMoreFrames = true;
        }
      }

      updateChapters(smoothProgress);

      if (needsMoreFrames) {
        rafId = window.requestAnimationFrame(tickCinema);
      }
    }

    function startCinemaLoop() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tickCinema);
      }
    }

    if (video) {
      if (prefersReducedMotion) {
        video.setAttribute('autoplay', '');
        video.setAttribute('loop', '');
        video.play().catch(() => {});
      } else {
        video.muted = true;
        video.playsInline = true;

        const primeVideo = () => {
          if (video.duration && isFinite(video.duration)) {
            videoDuration = video.duration;
          }
          // Play briefly to unlock hardware decoder, then settle on glowing intro or scroll time
          const p = computeScrollProgress();
          if (p < 0.01 && !introPlayed) {
            introPlayed = true;
            video.play().then(() => {
              setTimeout(() => {
                if (computeScrollProgress() < 0.02) {
                  video.pause();
                  if (video.currentTime < 1.2) {
                    video.currentTime = INTRO_REST_TIME;
                  }
                } else {
                  video.pause();
                  startCinemaLoop();
                }
              }, 1450);
            }).catch(() => {
              video.currentTime = INTRO_REST_TIME;
            });
          } else {
            video.pause();
            startCinemaLoop();
          }
        };

        if (video.readyState >= 1) {
          primeVideo();
        } else {
          video.addEventListener('loadedmetadata', primeVideo, { once: true });
        }

        video.addEventListener('seeked', () => {
          const t = getTargetVideoTime(smoothProgress);
          if (Math.abs(video.currentTime - t) > 0.04) {
            startCinemaLoop();
          }
        });

        // Preload entire MP4 into a Blob URL in memory for instant 60fps bi-directional scrubbing
        const srcEl = video.querySelector('source');
        const mp4Url = (srcEl && srcEl.src) || video.currentSrc;
        if (mp4Url && window.fetch && window.URL && window.URL.createObjectURL) {
          fetch(mp4Url)
            .then((res) => (res.ok ? res.blob() : null))
            .then((blob) => {
              if (!blob) return;
              const blobUrl = URL.createObjectURL(blob);
              const resumeTime = video.currentTime || INTRO_REST_TIME;
              video.src = blobUrl;
              video.load();
              video.addEventListener('loadeddata', () => {
                if (video.duration && isFinite(video.duration)) {
                  videoDuration = video.duration;
                }
                const p = computeScrollProgress();
                video.currentTime = p > 0.01 ? getTargetVideoTime(p) : resumeTime;
                video.pause();
                startCinemaLoop();
              }, { once: true });
            })
            .catch(() => {});
        }
      }
    }

    window.addEventListener('scroll', () => {
      if (video && !video.paused && computeScrollProgress() > 0.01) {
        video.pause();
      }
      startCinemaLoop();
    }, { passive: true });
    window.addEventListener('resize', startCinemaLoop, { passive: true });

    dots.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetP = parseFloat(btn.getAttribute('data-seek') || '0');
        const scrollable = cinemaRoot.offsetHeight - window.innerHeight;
        const top = cinemaRoot.offsetTop + scrollable * targetP;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });

    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const after = cinemaRoot.offsetTop + cinemaRoot.offsetHeight;
        window.scrollTo({ top: after, behavior: 'smooth' });
      });
    }

    updateChapters(0);
    startCinemaLoop();
  }

  /* ------------------------------------------------------------------------
     2. HEADER SCROLL GLASS ELEVATION & STATIC HERO PARALLAX
     ------------------------------------------------------------------------ */
  const headerWrapper = doc.querySelector('.k-header-wrapper');
  let headerTicking = false;

  function onScrollFrame() {
    const y = window.scrollY || window.pageYOffset;
    if (headerWrapper) {
      const cinemaEl = doc.querySelector('[data-cinema-stage]');
      let overCinema = false;
      if (cinemaEl && cinemaEl.offsetHeight > 0) {
        const rect = cinemaEl.getBoundingClientRect();
        const headerH = headerWrapper.offsetHeight || 78;
        overCinema = rect.top <= headerH + 40 && rect.bottom > headerH + 12;
      }
      headerWrapper.classList.toggle('is-over-cinema', overCinema);
      headerWrapper.classList.toggle('is-scrolled', !overCinema && y > 24);
    }
    if (!prefersReducedMotion) {
      const heroMedia = doc.querySelector('.k-hero__media');
      if (heroMedia && y < 900) {
        heroMedia.style.setProperty('--k-hero-parallax', `${(y * 0.22).toFixed(1)}px`);
      }
    }
    headerTicking = false;
  }

  window.KatyuriSyncHeader = onScrollFrame;

  window.addEventListener('scroll', () => {
    if (!headerTicking) {
      window.requestAnimationFrame(onScrollFrame);
      headerTicking = true;
    }
  }, { passive: true });
  onScrollFrame();

  /* ------------------------------------------------------------------------
     3. STAGGERED SCROLL REVEALS
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function initReveals(scope = doc) {
    const nodes = scope.querySelectorAll('[data-reveal]');
    if (!nodes.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-reveal-delay') || '0';
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }

    nodes.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        revealObserver.observe(el);
      }
    });
  }

  window.KatyuriRefreshReveals = initReveals;
  initReveals();

  /* ------------------------------------------------------------------------
     4. RESTRAINED 3D SCULPTURAL TILT ON EDITORIAL PILLARS
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    doc.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.k-pillar-card');
      doc.querySelectorAll('.k-pillar-card.is-tilting').forEach((other) => {
        if (other !== card) {
          other.classList.remove('is-tilting');
          other.style.transform = '';
        }
      });
      if (!card) return;
      card.classList.add('is-tilting');
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * 4.5).toFixed(2);
      const ry = (nx * 4.5).toFixed(2);
      card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });

    doc.addEventListener('mouseleave', () => {
      doc.querySelectorAll('.k-pillar-card.is-tilting').forEach((c) => {
        c.classList.remove('is-tilting');
        c.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. AMBIENT LUXURY CURSOR RING (Desktop pointer: fine)
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cursor = doc.createElement('div');
    cursor.className = 'k-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="k-cursor__label">VIEW</span>';
    doc.body.appendChild(cursor);

    const labelEl = cursor.querySelector('.k-cursor__label');
    let targetX = -100, targetY = -100;
    let curX = -100, curY = -100;
    let cursorStarted = false;

    function animateCursor() {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      window.requestAnimationFrame(animateCursor);
    }

    doc.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!cursorStarted) {
        curX = targetX;
        curY = targetY;
        cursorStarted = true;
        cursor.classList.add('is-active');
        window.requestAnimationFrame(animateCursor);
      }

      const pillar = e.target.closest('.k-pillar-card');
      const prodMedia = e.target.closest('.k-product-card__media');
      const actionBtn = e.target.closest('a, button, .k-filter-pill');

      if (pillar) {
        cursor.classList.add('is-hover-card');
        cursor.classList.remove('is-hover-link');
        labelEl.textContent = 'EXPLORE';
      } else if (prodMedia && !e.target.closest('.k-product-card__actions')) {
        cursor.classList.add('is-hover-card');
        cursor.classList.remove('is-hover-link');
        labelEl.textContent = 'VIEW';
      } else if (actionBtn) {
        cursor.classList.remove('is-hover-card');
        cursor.classList.add('is-hover-link');
      } else {
        cursor.classList.remove('is-hover-card', 'is-hover-link');
      }
    }, { passive: true });

    doc.addEventListener('mouseleave', () => cursor.classList.remove('is-active'));
    doc.addEventListener('mouseenter', () => {
      if (cursorStarted) cursor.classList.add('is-active');
    });
  }

  /* ------------------------------------------------------------------------
     6. DRAWERS (Mobile menu, Search, Cart Bag)
     ------------------------------------------------------------------------ */
  function openDrawer(drawerId) {
    const el = doc.getElementById(drawerId);
    if (!el) return;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    doc.body.style.overflow = 'hidden';
    const focusTarget = el.querySelector('input, button, a');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 140);
  }

  function closeDrawer(el) {
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    doc.body.style.overflow = '';
  }

  doc.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-drawer-open]');
    if (opener) {
      e.preventDefault();
      openDrawer(opener.getAttribute('data-drawer-open'));
      return;
    }

    const closer = e.target.closest('[data-drawer-close]');
    if (closer) {
      e.preventDefault();
      closeDrawer(closer.closest('.k-drawer'));
      return;
    }

    if (e.target.classList.contains('k-drawer__backdrop')) {
      closeDrawer(e.target.closest('.k-drawer'));
    }
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      doc.querySelectorAll('.k-drawer.is-open').forEach(closeDrawer);
    }
  });

  /* ------------------------------------------------------------------------
     7. SHOPIFY AJAX BAG QUICK-ADD & QUANTITY CONTROLS
     ------------------------------------------------------------------------ */
  async function refreshCartDrawer() {
    if (!window.KatyuriRoutes) return;
    try {
      const res = await fetch(`${window.KatyuriRoutes.cart_url}?view=drawer`);
      if (!res.ok) return;
      const html = await res.text();
      const body = doc.getElementById('KatyuriCartDrawerBody');
      if (body) body.innerHTML = html;

      const cartJson = await (await fetch(`${window.KatyuriRoutes.cart_url}.js`)).json();
      doc.querySelectorAll('[data-cart-count]').forEach((badge) => {
        badge.textContent = cartJson.item_count;
        badge.setAttribute('data-count', cartJson.item_count);
        badge.classList.add('is-bumping');
        setTimeout(() => badge.classList.remove('is-bumping'), 350);
      });
    } catch (err) {
      console.warn('Katyuri cart refresh:', err);
    }
  }

  doc.addEventListener('click', async (e) => {
    const quickAdd = e.target.closest('[data-quick-add]');
    if (!quickAdd || !window.KatyuriRoutes) return;

    const variantId = quickAdd.getAttribute('data-variant-id');
    if (!variantId) return;
    e.preventDefault();

    quickAdd.disabled = true;
    try {
      const res = await fetch(`${window.KatyuriRoutes.cart_add_url}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: Number(variantId), quantity: 1 })
      });
      if (res.ok) {
        quickAdd.classList.add('is-added');
        setTimeout(() => quickAdd.classList.remove('is-added'), 1400);
        await refreshCartDrawer();
        openDrawer('KatyuriCartDrawer');
      }
    } finally {
      quickAdd.disabled = false;
    }
  });

  doc.addEventListener('click', async (e) => {
    const qtyBtn = e.target.closest('[data-cart-change]');
    if (!qtyBtn || !window.KatyuriRoutes) return;
    e.preventDefault();
    const key = qtyBtn.getAttribute('data-key');
    const quantity = Number(qtyBtn.getAttribute('data-qty'));

    await fetch(`${window.KatyuriRoutes.cart_change_url}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity })
    });
    await refreshCartDrawer();
  });

  doc.addEventListener('click', (e) => {
    const thumb = e.target.closest('[data-pdp-thumb]');
    if (!thumb) return;
    const mainImg = doc.getElementById('KatyuriPdpMainImg');
    if (!mainImg) return;
    mainImg.src = thumb.getAttribute('data-src');
    doc.querySelectorAll('[data-pdp-thumb]').forEach((t) => t.classList.remove('is-active'));
    thumb.classList.add('is-active');
  });

  /* ------------------------------------------------------------------------
     8. FAQ ACCORDION & SOCIAL SHARE
     ------------------------------------------------------------------------ */
  doc.addEventListener('click', (e) => {
    const faqBtn = e.target.closest('[data-faq-toggle]');
    if (faqBtn) {
      const expanded = faqBtn.getAttribute('aria-expanded') === 'true';
      const panel = faqBtn.nextElementSibling;
      faqBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (panel) panel.classList.toggle('is-open', !expanded);
      return;
    }

    const shareNative = e.target.closest('[data-share-native]');
    if (shareNative) {
      const title = shareNative.getAttribute('data-title') || doc.title;
      const url = window.location.href;
      if (navigator.share) {
        navigator.share({ title, url }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          shareNative.textContent = 'Copied';
          setTimeout(() => (shareNative.textContent = 'Share'), 1800);
        });
      }
      return;
    }

    const shareCopy = e.target.closest('[data-share-copy]');
    if (shareCopy && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        shareCopy.textContent = 'Link Copied';
        setTimeout(() => (shareCopy.textContent = 'Copy Link'), 1800);
      });
    }
  });

  /* ------------------------------------------------------------------------
     9. CONSENT-AWARE ANALYTICS & COOKIE CONSENT BANNER
     ------------------------------------------------------------------------ */
  const CONSENT_KEY = 'katyuri_cookie_consent_v1';
  let analyticsInitialized = false;

  function loadAnalyticsScripts() {
    if (analyticsInitialized) return;
    analyticsInitialized = true;

    // Vercel Web Analytics (safe on Vercel deployments; skipped cleanly on localhost)
    if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      const va = doc.createElement('script');
      va.defer = true;
      va.src = '/_vercel/insights/script.js';
      doc.head.appendChild(va);
    }

    // Optional Google Analytics 4 if window.KATYURI_GA_ID is configured
    if (window.KATYURI_GA_ID && !window.gtag) {
      const gs = doc.createElement('script');
      gs.async = true;
      gs.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(window.KATYURI_GA_ID)}`;
      doc.head.appendChild(gs);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', window.KATYURI_GA_ID, { anonymize_ip: true });
    }
  }

  window.KatyuriAnalytics = {
    hasConsent() {
      try {
        const raw = localStorage.getItem(CONSENT_KEY);
        return raw ? Boolean(JSON.parse(raw).analytics) : false;
      } catch (_) {
        return false;
      }
    },
    track(eventName, params = {}) {
      if (!this.hasConsent()) return;
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      }
      if (typeof window.va === 'function') {
        window.va('event', { name: eventName, data: params });
      }
      window.dispatchEvent(new CustomEvent('katyuri:analytics', { detail: { eventName, params } }));
    }
  };

  const cookieBanner = doc.getElementById('KatyuriCookieBanner');
  if (cookieBanner) {
    const prefsPanel = doc.getElementById('KatyuriCookiePrefs');
    const analyticsToggle = doc.getElementById('KatyuriAnalyticsToggle');

    function hideCookieBanner() {
      cookieBanner.classList.remove('is-visible');
      cookieBanner.setAttribute('aria-hidden', 'true');
    }

    function showCookieBanner() {
      cookieBanner.classList.add('is-visible');
      cookieBanner.setAttribute('aria-hidden', 'false');
    }

    function saveConsent(analyticsAllowed) {
      try {
        localStorage.setItem(
          CONSENT_KEY,
          JSON.stringify({ essential: true, analytics: Boolean(analyticsAllowed), updatedAt: new Date().toISOString() })
        );
      } catch (_) {}
      if (analyticsAllowed) {
        loadAnalyticsScripts();
        window.KatyuriAnalytics.track('page_view', { page_path: location.pathname });
      }
      hideCookieBanner();
    }

    let existingConsent = null;
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (raw) existingConsent = JSON.parse(raw);
    } catch (_) {}

    if (!existingConsent) {
      setTimeout(showCookieBanner, 900);
    } else if (existingConsent.analytics) {
      loadAnalyticsScripts();
      window.KatyuriAnalytics.track('page_view', { page_path: location.pathname });
    }

    doc.addEventListener('click', (e) => {
      if (e.target.closest('[data-cookie-open]')) {
        e.preventDefault();
        if (analyticsToggle && existingConsent) {
          analyticsToggle.checked = Boolean(existingConsent.analytics);
        }
        showCookieBanner();
        return;
      }
      if (e.target.closest('[data-cookie-accept]')) {
        saveConsent(true);
        return;
      }
      if (e.target.closest('[data-cookie-essential]')) {
        saveConsent(false);
        return;
      }
      if (e.target.closest('[data-cookie-manage]')) {
        if (prefsPanel) prefsPanel.classList.toggle('is-open');
        return;
      }
      if (e.target.closest('[data-cookie-save]')) {
        saveConsent(analyticsToggle ? analyticsToggle.checked : false);
      }
    });
  }
})();
