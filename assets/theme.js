/* ==========================================================================
   KATYURI HERITAGE EDITORIAL — LUXURY CHOREOGRAPHY & STOREFRONT SCRIPT
   Scroll reveals, hero parallax, header glass elevation, 3D pillar tilt,
   ambient luxury cursor ring, drawers, & Shopify AJAX bag.
   ========================================================================== */

(function () {
  const doc = document;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. HEADER SCROLL GLASS ELEVATION & HERO PARALLAX
     ------------------------------------------------------------------------ */
  const headerWrapper = doc.querySelector('.k-header-wrapper');
  let ticking = false;

  function onScrollFrame() {
    const y = window.scrollY || window.pageYOffset;
    if (headerWrapper) {
      headerWrapper.classList.toggle('is-scrolled', y > 24);
    }
    if (!prefersReducedMotion) {
      const heroMedia = doc.querySelector('.k-hero__media');
      if (heroMedia && y < 900) {
        heroMedia.style.setProperty('--k-hero-parallax', `${(y * 0.22).toFixed(1)}px`);
      }
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScrollFrame);
      ticking = true;
    }
  }, { passive: true });
  onScrollFrame();

  /* ------------------------------------------------------------------------
     2. STAGGERED SCROLL REVEALS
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
     3. RESTRAINED 3D SCULPTURAL TILT ON EDITORIAL PILLARS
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
     4. AMBIENT LUXURY CURSOR RING (Desktop pointer: fine)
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
     5. DRAWERS (Mobile menu, Search, Cart Bag)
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
     6. SHOPIFY AJAX BAG QUICK-ADD & QUANTITY CONTROLS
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
})();
