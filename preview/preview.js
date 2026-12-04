(function () {
  const BASE_URL = 'https://katyurijewels.vercel.app';

  const ROUTE_META = {
    home: {
      path: '/',
      title: 'KATYURI — Fine Silver Jewellery | Handcrafted in Ranikhet, Kumaon',
      description: 'Discover Katyuri Fine Silver Jewellery by Shri Ganesh Jewellers. Handcrafted 925 hallmarked Kumaoni chokers, chandbali jhumkas, kadas, and heirloom bridal pieces.'
    },
    shop: {
      path: '/shop',
      title: 'Shop Fine 925 Silver Jewellery — KATYURI',
      description: 'Explore handcrafted 925 sterling silver necklaces, chandbali jhumkas, kadas, and pendants from the House of Katyuri.'
    },
    'our-story': {
      path: '/our-story',
      title: 'Our Story — Heritage of Kumaon | KATYURI',
      description: 'Learn about the royal lineage of Kumaon and Shri Ganesh Jewellers in Ranikhet behind Katyuri Fine Silver Jewellery.'
    },
    showroom: {
      path: '/showroom',
      title: 'Ranikhet Showroom — Private Appointments | KATYURI',
      description: 'Visit the Katyuri flagship salon by Shri Ganesh Jewellers in Ranikhet, Uttarakhand for bridal trousseaus and bespoke silverwork.'
    },
    faq: {
      path: '/faq',
      title: 'Frequently Asked Questions | KATYURI',
      description: 'Answers about 925 sterling hallmarking, insured Pan-India shipping, bespoke sizing, silver care, and returns at Katyuri.'
    },
    contact: {
      path: '/contact',
      title: 'Contact House Concierge | KATYURI',
      description: 'Reach out to the Katyuri Ranikhet concierge for custom orders, bridal commissions, or sizing assistance.'
    },
    'privacy-policy': {
      path: '/privacy-policy',
      title: 'Privacy Policy | KATYURI Fine Silver Jewellery',
      description: 'Privacy Policy detailing data protection, order privacy, and cookie preferences at Katyuri Fine Silver Jewellery.'
    },
    'terms-and-conditions': {
      path: '/terms-and-conditions',
      title: 'Terms & Conditions | KATYURI Fine Silver Jewellery',
      description: 'Terms and conditions covering 925 hallmark authenticity, insured shipping, returns, and bespoke commissions.'
    }
  };

  const CATALOG = [
    {
      id: 'ranikhet-choker',
      title: 'Ranikhet Polki Choker',
      price: 24999,
      category: 'necklaces',
      image: '/assets/product-ranikhet-choker.jpg',
      alt: 'Ranikhet Polki Choker in 925 silver with uncut stones and freshwater pearl drops',
      description: 'Handcrafted in 925 hallmarked fine silver with uncut polki stones and freshwater pearl drops, inspired by the royal court ornaments of Kumaon.'
    },
    {
      id: 'chandbali-jhumka',
      title: 'Kumaon Chandbali Jhumka',
      price: 18500,
      category: 'earrings',
      image: '/assets/product-chandbali-jhumka.jpg',
      alt: 'Kumaon Chandbali Jhumka antique silver earrings with emerald cabochons and pearls',
      description: 'Sculpted crescent chandbalis anchored with delicate silver ghungroo and emerald cabochon accents — light enough for effortless evening wear.'
    },
    {
      id: 'imperial-kada',
      title: 'The Imperial Silver Kada',
      price: 29999,
      category: 'rings',
      image: '/assets/product-imperial-kada.jpg',
      alt: 'The Imperial Silver Kada sculptural engraved pure silver cuff bracelet',
      description: 'Solid hand-chased pure silver cuff featuring architectural relief motifs echoed from Ranikhet stone temples.'
    },
    {
      id: 'himalayan-pendant',
      title: 'Himalayan Dragonfly Pendant',
      price: 14999,
      category: 'pendants',
      image: '/assets/product-himalayan-pendant.jpg',
      alt: 'Himalayan Dragonfly Pendant in oxidized silver filigree with uncut stone',
      description: 'Fine oxidized silver filigree dragonfly pendant suspended from an artisanal chain, celebrating quiet strength and natural grace.'
    }
  ];

  const EXTRA_PIECES = [
    {
      id: 'almora-collar',
      title: 'Almora Heritage Collar',
      price: 38500,
      category: 'necklaces',
      image: '/assets/pillar-objects-of-desire.jpg',
      alt: 'Almora Heritage Collar silver necklace resting inside a dark leather box',
      description: 'Statement 925 sterling collar necklace with antique patina and hand-set mountain stones.'
    },
    {
      id: 'nanda-temple-ring',
      title: 'Nanda Temple Signet Ring',
      price: 9999,
      category: 'rings',
      image: '/assets/pillar-crafted-in-kumaon.jpg',
      alt: 'Nanda Temple Signet Ring and hammered silver bangles with white jasmine',
      description: 'Heirloom engraved silver ring finished in a soft brushed satin patina.'
    }
  ];

  const ALL_PRODUCTS = [...CATALOG, ...EXTRA_PIECES];
  let cart = [];
  let activeCategory = 'all';
  let searchQuery = '';

  const formatINR = (num) => '₹' + Number(num).toLocaleString('en-IN');

  function updateSEO(meta) {
    if (!meta) return;
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const canonicalUrl = `${BASE_URL}${meta.path === '/' ? '/' : meta.path}`;
    const canEl = document.querySelector('link[rel="canonical"]');
    if (canEl) canEl.setAttribute('href', canonicalUrl);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
    if (twTitle) twTitle.setAttribute('content', meta.title);
    if (twDesc) twDesc.setAttribute('content', meta.description);
  }

  function showToast(msg) {
    const t = document.getElementById('PreviewToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-visible');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('is-visible'), 2600);
  }

  function renderCard(p, index) {
    return `
      <article class="k-product-card" data-reveal data-reveal-delay="${(index % 4) * 90}">
        <div class="k-product-card__media">
          <a href="/shop?piece=${p.id}" data-product-id="${p.id}" style="display:block;width:100%;height:100%;" aria-label="View ${p.title}">
            <img src="${p.image}" alt="${p.alt}" loading="lazy" decoding="async">
          </a>
          <div class="k-product-card__actions">
            <button type="button" class="k-card-glass-btn" data-quick-view="${p.id}">Quick View</button>
            <button type="button" class="k-card-glass-btn k-card-glass-btn--primary" data-preview-add="${p.id}">Add to Bag</button>
          </div>
        </div>
        <div class="k-product-card__meta">
          <div>
            <a href="/shop?piece=${p.id}" data-product-id="${p.id}" class="k-product-card__title">${p.title}</a>
            <div class="k-product-card__price">${formatINR(p.price)}</div>
          </div>
          <button type="button" class="k-product-card__bag" data-preview-add="${p.id}" aria-label="Add ${p.title} to bag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
          </button>
        </div>
      </article>
    `;
  }

  function renderHomeGrid() {
    const el = document.getElementById('PreviewHomeGrid');
    if (el) {
      el.innerHTML = CATALOG.map(renderCard).join('');
      if (window.KatyuriRefreshReveals) window.KatyuriRefreshReveals(el);
    }
  }

  function renderShopGrid() {
    const el = document.getElementById('PreviewShopGrid');
    const titleEl = document.getElementById('PreviewShopTitle');
    const countEl = document.getElementById('PreviewPieceCount');
    const sortVal = document.getElementById('PreviewSortSelect')?.value || 'featured';
    if (!el) return;

    const labels = {
      all: 'All Jewellery',
      necklaces: 'Necklaces',
      earrings: 'Earrings',
      rings: 'Rings & Cuffs',
      pendants: 'Pendants'
    };
    if (titleEl) {
      titleEl.textContent = searchQuery ? `Search: "${searchQuery}"` : (labels[activeCategory] || 'All Jewellery');
    }

    let items = ALL_PRODUCTS.filter((p) => {
      const catOk = activeCategory === 'all' || p.category === activeCategory;
      const qOk = !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.includes(searchQuery.toLowerCase());
      return catOk && qOk;
    });

    if (sortVal === 'price-asc') items.sort((a, b) => a.price - b.price);
    if (sortVal === 'price-desc') items.sort((a, b) => b.price - a.price);

    if (countEl) countEl.textContent = `${items.length} ${items.length === 1 ? 'Piece' : 'Pieces'}`;
    el.innerHTML = items.length
      ? items.map(renderCard).join('')
      : `<p style="grid-column:1/-1;text-align:center;color:var(--k-ink-muted);padding:3rem 0;">No creations matched your selection.</p>`;

    if (window.KatyuriRefreshReveals) window.KatyuriRefreshReveals(el);

    document.querySelectorAll('#PreviewFilterPills .k-filter-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.getAttribute('data-filter') === activeCategory);
    });
  }

  function openQuickView(id) {
    const p = ALL_PRODUCTS.find((item) => item.id === id);
    const modal = document.getElementById('PreviewQuickModal');
    if (!p || !modal) return;
    const imgEl = document.getElementById('QuickModalImg');
    imgEl.src = p.image;
    imgEl.alt = p.alt;
    document.getElementById('QuickModalTitle').textContent = p.title;
    document.getElementById('QuickModalPrice').textContent = formatINR(p.price);
    document.getElementById('QuickModalDesc').textContent = p.description;
    document.getElementById('QuickModalAdd').setAttribute('data-preview-add', p.id);
    document.getElementById('QuickModalFullLink').setAttribute('data-product-id', p.id);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('view_item', { item_id: p.id, item_name: p.title, price: p.price });
  }

  function closeQuickView() {
    const modal = document.getElementById('PreviewQuickModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openProduct(id, push = true) {
    closeQuickView();
    const p = ALL_PRODUCTS.find((item) => item.id === id);
    if (!p) return;
    const shareUrl = encodeURIComponent(`${BASE_URL}/shop?piece=${p.id}`);
    const shareTitle = encodeURIComponent(`${p.title} — KATYURI Fine Silver Jewellery`);
    const container = document.getElementById('PreviewPdpContainer');
    container.innerHTML = `
      <div style="margin-bottom:1.5rem;">
        <a href="/shop" data-route="shop" data-category="all" class="k-micro-link k-micro-link--plain">&larr; Back to Collection</a>
      </div>
      <div class="k-pdp__grid">
        <div class="k-pdp__gallery">
          <div class="k-pdp__main-img">
            <img src="${p.image}" alt="${p.alt}">
          </div>
        </div>
        <div class="k-pdp__info">
          <p class="k-page-eyebrow">KATYURI FINE SILVER</p>
          <h1 class="k-pdp__title">${p.title}</h1>
          <div class="k-pdp__price">${formatINR(p.price)}</div>
          <p class="k-pdp__desc">${p.description}</p>
          <button type="button" class="k-btn-primary" data-preview-add="${p.id}">Add to Bag</button>
          <div class="k-pdp__specs">
            <div class="k-pdp__spec-row"><span>Purity</span><span>925 Sterling Silver &middot; Hallmarked</span></div>
            <div class="k-pdp__spec-row"><span>Provenance</span><span>Handcrafted in Kumaon by Shri Ganesh Jewellers</span></div>
            <div class="k-pdp__spec-row"><span>Delivery</span><span>Complimentary insured delivery across India</span></div>
          </div>
          <div class="k-share-bar" aria-label="Share this piece">
            <span class="k-share-label">Share</span>
            <button type="button" class="k-share-btn" data-share-native data-title="${p.title}">Share</button>
            <a class="k-share-btn" target="_blank" rel="noopener" href="https://wa.me/?text=${shareTitle}%20${shareUrl}">WhatsApp</a>
            <a class="k-share-btn" target="_blank" rel="noopener" href="https://pinterest.com/pin/create/button/?url=${shareUrl}&description=${shareTitle}">Pinterest</a>
            <button type="button" class="k-share-btn" data-share-copy>Copy Link</button>
          </div>
        </div>
      </div>
    `;
    updateSEO({
      path: `/shop?piece=${p.id}`,
      title: `${p.title} (${formatINR(p.price)}) — KATYURI Fine Silver Jewellery`,
      description: p.description
    });
    if (push && window.history?.pushState) {
      window.history.pushState({ route: 'product', productId: p.id }, '', `/shop?piece=${p.id}`);
    }
    switchView('product', false);
    if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('view_item', { item_id: p.id, item_name: p.title, price: p.price });
  }

  function switchView(name, updateHistory = true) {
    document.querySelectorAll('.k-view').forEach((v) => v.classList.remove('is-active'));
    const target = document.getElementById(`view-${name}`);
    if (target) {
      target.classList.add('is-active');
      if (window.KatyuriRefreshReveals) window.KatyuriRefreshReveals(target);
      if (window.KatyuriSyncHeader) window.KatyuriSyncHeader();
    }
    if (name !== 'product' && ROUTE_META[name]) {
      const meta = { ...ROUTE_META[name] };
      if (name === 'shop' && activeCategory !== 'all') {
        meta.path = `/shop?category=${activeCategory}`;
      }
      updateSEO(meta);
      if (updateHistory && window.history?.pushState) {
        window.history.pushState({ route: name, category: activeCategory }, '', meta.path);
      }
      if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('page_view', { page_path: meta.path, page_title: meta.title });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCart() {
    const body = document.getElementById('PreviewCartBody');
    const foot = document.getElementById('PreviewCartFoot');
    const badge = document.getElementById('PreviewCartBadge');

    const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

    if (badge) {
      badge.textContent = totalCount;
      badge.setAttribute('data-count', totalCount);
      badge.classList.add('is-bumping');
      setTimeout(() => badge.classList.remove('is-bumping'), 350);
    }

    if (!cart.length) {
      body.innerHTML = `<p style="color:var(--k-ink-muted);padding:2rem 0;">Your shopping bag is currently empty.</p>`;
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = `<div class="k-cart-items">${cart.map((item) => `
      <div class="k-cart-item">
        <img class="k-cart-item__img" src="${item.image}" alt="${item.alt}">
        <div>
          <div class="k-cart-item__title">${item.title}</div>
          <div class="k-cart-item__price">${formatINR(item.price * item.qty)}</div>
          <div class="k-cart-item__controls">
            <div class="k-qty-box">
              <button type="button" data-preview-qty="${item.id}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" data-preview-qty="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" data-preview-remove="${item.id}" style="background:none;border:none;font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--k-ink-muted);text-decoration:underline;">Remove</button>
          </div>
        </div>
      </div>
    `).join('')}</div>`;

    foot.innerHTML = `
      <div class="k-cart-subtotal-row">
        <span>Subtotal</span>
        <strong>${formatINR(totalPrice)}</strong>
      </div>
      <p class="k-cart-note">Complimentary insured shipping across India on all heirloom orders.</p>
      <button type="button" class="k-btn-primary" id="PreviewCheckoutBtn">Proceed to Checkout</button>
    `;
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-modal-close]')) {
      e.preventDefault();
      closeQuickView();
      return;
    }

    const qvBtn = e.target.closest('[data-quick-view]');
    if (qvBtn) {
      e.preventDefault();
      openQuickView(qvBtn.getAttribute('data-quick-view'));
      return;
    }

    const routeLink = e.target.closest('[data-route]');
    if (routeLink) {
      e.preventDefault();
      const route = routeLink.getAttribute('data-route');
      const cat = routeLink.getAttribute('data-category');
      if (cat) {
        activeCategory = cat;
        searchQuery = '';
      }
      if (route === 'shop') renderShopGrid();
      switchView(route);
      return;
    }

    const filterPill = e.target.closest('[data-filter]');
    if (filterPill) {
      e.preventDefault();
      activeCategory = filterPill.getAttribute('data-filter');
      searchQuery = '';
      renderShopGrid();
      const path = activeCategory === 'all' ? '/shop' : `/shop?category=${activeCategory}`;
      if (window.history?.pushState) window.history.pushState({ route: 'shop', category: activeCategory }, '', path);
      return;
    }

    const pdpLink = e.target.closest('[data-product-id]');
    if (pdpLink) {
      e.preventDefault();
      openProduct(pdpLink.getAttribute('data-product-id'));
      return;
    }

    const addBtn = e.target.closest('[data-preview-add]');
    if (addBtn) {
      e.preventDefault();
      const id = addBtn.getAttribute('data-preview-add');
      const p = ALL_PRODUCTS.find((item) => item.id === id);
      if (!p) return;
      const existing = cart.find((i) => i.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ ...p, qty: 1 });
      closeQuickView();
      renderCart();
      if (addBtn.classList.contains('k-product-card__bag')) {
        addBtn.classList.add('is-added');
        setTimeout(() => addBtn.classList.remove('is-added'), 1100);
      }
      if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('add_to_cart', { item_id: p.id, item_name: p.title, price: p.price });
      const drawer = document.getElementById('KatyuriCartDrawer');
      drawer?.classList.add('is-open');
      drawer?.setAttribute('aria-hidden', 'false');
      return;
    }

    const qtyBtn = e.target.closest('[data-preview-qty]');
    if (qtyBtn) {
      const id = qtyBtn.getAttribute('data-preview-qty');
      const delta = Number(qtyBtn.getAttribute('data-delta'));
      const item = cart.find((i) => i.id === id);
      if (item) {
        item.qty += delta;
        if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
        renderCart();
      }
      return;
    }

    const remBtn = e.target.closest('[data-preview-remove]');
    if (remBtn) {
      const id = remBtn.getAttribute('data-preview-remove');
      cart = cart.filter((i) => i.id !== id);
      renderCart();
      return;
    }

    if (e.target.id === 'PreviewCheckoutBtn') {
      if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('begin_checkout', { items: cart.length });
      showToast('Shopify checkout activates once uploaded to your store');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeQuickView();
  });

  document.getElementById('PreviewSortSelect')?.addEventListener('change', renderShopGrid);

  document.getElementById('PreviewSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    searchQuery = document.getElementById('PreviewSearchInput').value.trim();
    activeCategory = 'all';
    document.getElementById('KatyuriSearchDrawer')?.classList.remove('is-open');
    document.body.style.overflow = '';
    renderShopGrid();
    switchView('shop');
  });

  /* Form Validation & Feedback: Newsletter */
  document.getElementById('PreviewNewsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('PreviewNewsletterEmail');
    const status = document.getElementById('PreviewNewsletterStatus');
    const email = (input?.value || '').trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      if (status) {
        status.textContent = 'Please enter a valid email address.';
        status.style.color = '#8F2D2D';
      }
      input?.focus();
      return;
    }

    e.target.reset();
    if (status) {
      status.textContent = 'Thank you for joining the House of Katyuri.';
      status.style.color = 'var(--k-ink-muted)';
    }
    showToast('Welcome to the House of Katyuri');
    if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('newsletter_signup', { method: 'footer' });
  });

  /* Form Validation & Feedback: Contact Concierge */
  document.getElementById('PreviewContactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('PreviewName');
    const emailEl = document.getElementById('PreviewEmail');
    const msgEl = document.getElementById('PreviewMessage');
    const statusEl = document.getElementById('PreviewContactStatus');

    const name = (nameEl?.value || '').trim();
    const email = (emailEl?.value || '').trim();
    const msg = (msgEl?.value || '').trim();

    if (name.length < 2) {
      statusEl.className = 'k-form-status is-error';
      statusEl.textContent = 'Please enter your full name.';
      nameEl?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusEl.className = 'k-form-status is-error';
      statusEl.textContent = 'Please enter a valid email address.';
      emailEl?.focus();
      return;
    }
    if (msg.length < 10) {
      statusEl.className = 'k-form-status is-error';
      statusEl.textContent = 'Please include a brief message (at least 10 characters).';
      msgEl?.focus();
      return;
    }

    e.target.reset();
    statusEl.className = 'k-form-status is-success';
    statusEl.textContent = 'Thank you for reaching out. Our Ranikhet concierge will respond within one business day.';
    showToast('Inquiry received by Ranikhet concierge');
    if (window.KatyuriAnalytics) window.KatyuriAnalytics.track('contact_submit', { status: 'success' });
  });

  /* Initial route hydration for direct Vercel paths */
  function hydrateRouteFromUrl() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const params = new URLSearchParams(window.location.search);
    const piece = params.get('piece');
    const cat = params.get('category');

    if (piece && ALL_PRODUCTS.some((p) => p.id === piece)) {
      openProduct(piece, false);
      return;
    }

    const pathMap = {
      '/': 'home',
      '/shop': 'shop',
      '/our-story': 'our-story',
      '/showroom': 'showroom',
      '/faq': 'faq',
      '/contact': 'contact',
      '/privacy-policy': 'privacy-policy',
      '/terms-and-conditions': 'terms-and-conditions'
    };

    const route = pathMap[path] || 'home';
    if (route === 'shop') {
      activeCategory = cat || 'all';
      renderShopGrid();
    }
    if (route !== 'home') {
      switchView(route, false);
    } else {
      updateSEO(ROUTE_META.home);
    }
  }

  window.addEventListener('popstate', hydrateRouteFromUrl);

  renderHomeGrid();
  renderShopGrid();
  renderCart();
  hydrateRouteFromUrl();
})();
