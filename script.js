/* ============================================================
   SmartCart – Stage 6 JavaScript
   Cart management, product filtering, UI interactions
   IBM Case Study Prototype — Live Recommendation Engine
   ============================================================ */

'use strict';

/* =====================================================
   PRODUCT CATALOG
   Real product data used across pages
   ===================================================== */
const PRODUCTS = [
  // Home (includes products from recommendations.json)
  { id: 1,  name: 'GREEN REGENCY TEACUP AND SAUCER',    category: 'Home',        emoji: '☕', price: 18.99, desc: 'Classic fine china teacup and saucer in vintage green glaze.' },
  { id: 2,  name: 'PINK REGENCY TEACUP AND SAUCER',     category: 'Home',        emoji: '🫖', price: 18.99, desc: 'Elegant porcelain teacup and saucer in soft pastel pink.' },
  { id: 3,  name: 'ROSES REGENCY TEACUP AND SAUCER',    category: 'Home',        emoji: '🌸', price: 19.99, desc: 'Victorian floral rose pattern teacup with gilded saucer trim.' },
  { id: 4,  name: 'SET OF 6 SPICE TINS PANTRY DESIGN',  category: 'Home',        emoji: '🧂', price: 16.99, desc: 'Set of 6 retro spice storage tins in vintage pantry design.' },
  { id: 5,  name: 'GARDENERS KNEELING PAD CUP OF TEA',  category: 'Home',        emoji: '🌿', price: 14.99, desc: 'High-density memory foam knee pad with whimsical tea illustration.' },
  // Gifts
  { id: 6,  name: 'WOODEN HEART CHRISTMAS SCANDINAVIAN',category: 'Gifts',       emoji: '❤️', price: 12.99, desc: 'Handcrafted Scandinavian rustic wooden heart ornament.' },
  { id: 7,  name: 'WOODEN STAR CHRISTMAS SCANDINAVIAN', category: 'Gifts',       emoji: '⭐', price: 12.99, desc: 'Nordic style hanging wooden star holiday decoration.' },
  { id: 8,  name: 'DOLLY GIRL LUNCH BOX',               category: 'Gifts',       emoji: '🎀', price: 14.49, desc: 'Vintage illustrated metal tin lunch box with latch clasp.' },
  { id: 9,  name: 'SPACEBOY LUNCH BOX',                 category: 'Gifts',       emoji: '🚀', price: 14.49, desc: 'Retro sci-fi space astronaut themed tin lunch box.' },
  // Accessories
  { id: 10, name: 'JUMBO BAG RED RETROSPOT',            category: 'Accessories', emoji: '👜', price: 9.99,  desc: 'Extra large heavy-duty reusable tote in classic red polka dots.' },
  { id: 11, name: 'JUMBO STORAGE BAG SUKI',             category: 'Accessories', emoji: '🎒', price: 9.99,  desc: 'Heavy duty oversized zippered laundry and household storage bag.' },
  { id: 12, name: 'CHARLOTTE BAG PINK POLKADOT',        category: 'Accessories', emoji: '🛍️', price: 8.99,  desc: 'Quilted retro shopping and daily carry tote with pink spot print.' },
  { id: 13, name: 'STRAWBERRY CHARLOTTE BAG',           category: 'Accessories', emoji: '🍓', price: 8.99,  desc: 'Sweet fruit print carryall shopping shoulder bag.' },
  { id: 14, name: 'RED RETROSPOT CHARLOTTE BAG',        category: 'Accessories', emoji: '🍒', price: 8.99,  desc: 'Classic red spot pattern shoulder carry shopping bag.' },
  // Electronics
  { id: 15, name: 'ALARM CLOCK BAKELIKE GREEN',         category: 'Electronics', emoji: '⏰', price: 22.99, desc: 'Vintage twin-bell retro bedside mechanical style alarm clock.' },
  { id: 16, name: 'ALARM CLOCK BAKELIKE RED',           category: 'Electronics', emoji: '🔴', price: 22.99, desc: 'Classic retro red bedside alarm clock with silent sweep movement.' },
  { id: 17, name: 'ALARM CLOCK BAKELIKE PINK',          category: 'Electronics', emoji: '💖', price: 22.99, desc: 'Charming pastel pink retro morning bedside alarm clock.' },
  // Stationery
  { id: 18, name: 'LUNCH BAG RED RETROSPOT',            category: 'Stationery',  emoji: '🥪', price: 7.99,  desc: 'Insulated thermal lunch bag with zipper in iconic red spot pattern.' },
  { id: 19, name: 'LUNCH BAG SPACEBOY DESIGN',          category: 'Stationery',  emoji: '🛰️', price: 8.49,  desc: 'Fun astronaut print insulated lunch bag with handle.' },
  { id: 20, name: 'LUNCH BAG WOODLAND',                category: 'Stationery',  emoji: '🌲', price: 8.49,  desc: 'Woodland creatures pattern lunch bag with thermal foil lining.' },
];



/* =====================================================
   CART MANAGEMENT  (localStorage)
   ===================================================== */
const CART_KEY = 'smartcart_items';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = PRODUCTS.find(p => p.id === productId);
    if (product) cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  showToast(`✅ Added to cart!`, 'success');
}

function addToCartByName(productName) {
  const upper = productName.trim().toUpperCase();
  const match = PRODUCTS.find(p => p.name.toUpperCase() === upper);
  if (match) {
    addToCart(match.id);
  } else {
    const cart = getCart();
    const existing = cart.find(i => i.name.toUpperCase() === upper);
    if (existing) {
      existing.qty += 1;
    } else {
      let emoji = '🎁';
      if (upper.includes('TEACUP') || upper.includes('MUG') || upper.includes('COFFEE')) emoji = '☕';
      else if (upper.includes('CHRISTMAS') || upper.includes('HEART') || upper.includes('STAR')) emoji = '⭐';
      else if (upper.includes('CAKESTAND') || upper.includes('CAKE')) emoji = '🎂';
      else if (upper.includes('BAG') || upper.includes('STORAGE')) emoji = '👜';

      cart.push({
        id: Date.now(),
        name: productName.trim(),
        category: 'Gifts & Home',
        emoji: emoji,
        price: 14.99,
        desc: 'Market Basket recommendation from Online Retail dataset',
        qty: 1
      });
    }
    saveCart(cart);
    showToast(`✅ Added "${productName}" to cart!`, 'success');
  }
}

function removeFromCart(productId) {
  const cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
}

function updateQty(productId, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const filtered = cart.filter(i => i.id !== productId);
    saveCart(filtered);
  } else {
    saveCart(cart);
  }
}

function clearCart() {
  saveCart([]);
}

function getCartTotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}

function getCartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

/* =====================================================
   CART BADGE (nav)
   ===================================================== */
function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

/* =====================================================
   TOAST NOTIFICATIONS
   ===================================================== */
function showToast(msg, type = 'info', duration = 2500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = '0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* =====================================================
   ACTIVE NAV LINK
   ===================================================== */
function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* =====================================================
   HAMBURGER MENU
   ===================================================== */
function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
}

/* =====================================================
   PRODUCTS PAGE
   ===================================================== */
function initProductsPage() {
  const grid   = document.getElementById('productsGrid');
  const search = document.getElementById('searchInput');
  const tabs   = document.querySelectorAll('.filter-tab');
  const countEl= document.getElementById('resultsCount');
  if (!grid) return;

  let activeCategory = 'All';
  let searchQuery    = '';

  function renderProducts() {
    let filtered = PRODUCTS;
    if (activeCategory !== 'All') {
      filtered = filtered.filter(p => p.category === activeCategory);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (countEl) {
      countEl.textContent = `${filtered.length} product${filtered.length !== 1 ? 's' : ''}`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-icon">🔍</div>
          <h3>No products found</h3>
          <p>Try clearing your search or choosing another category.</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map(p => `
      <article class="product-card" data-id="${p.id}" aria-label="${p.name}">
        <div class="product-card-top">
          <span class="product-emoji" aria-hidden="true">${p.emoji}</span>
          <span class="product-category-badge">${p.category}</span>
        </div>
        <div class="product-card-body">
          <h3 class="product-name">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
        </div>
        <div class="product-card-footer">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <button class="btn btn-primary btn-sm btn-add-cart" data-id="${p.id}" aria-label="Add ${p.name} to cart">
            🛒 Add
          </button>
        </div>
      </article>`).join('');

    // Attach Add to Cart event listeners
    grid.querySelectorAll('.btn-add-cart').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = parseInt(this.dataset.id);
        addToCart(id);
        this.classList.add('added');
        this.textContent = '✓ Added';
        setTimeout(() => {
          this.classList.remove('added');
          this.innerHTML = '🛒 Add';
        }, 1200);
      });
    });
  }

  if (search) {
    search.addEventListener('input', e => { searchQuery = e.target.value; renderProducts(); });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.category;
      renderProducts();
    });
  });

  renderProducts();
}

/* =====================================================
   CART PAGE
   ===================================================== */
function initCartPage() {
  const cartWrap    = document.getElementById('cartItems');
  const emptyMsg    = document.getElementById('emptyCart');
  const subtotalEl  = document.getElementById('cartSubtotal');
  const taxEl       = document.getElementById('cartTax');
  const totalEl     = document.getElementById('cartTotal');
  const countEl     = document.getElementById('cartItemCount');
  const clearBtn    = document.getElementById('clearCartBtn');

  if (!cartWrap) return;

  // Global renderCart helper for Cart page
  window.renderCartView = function () {
    const cart = getCart();

    if (cart.length === 0) {
      cartWrap.innerHTML = '';
      if (emptyMsg) emptyMsg.style.display = 'block';
      if (clearBtn) clearBtn.disabled = true;
    } else {
      if (emptyMsg) emptyMsg.style.display = 'none';
      if (clearBtn) clearBtn.disabled = false;

      cartWrap.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-item-emoji">${item.emoji}</div>
          <div class="cart-item-info">
            <div class="cart-item-category">${item.category}</div>
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-control">
              <button class="qty-btn qty-dec" data-id="${item.id}" aria-label="Decrease quantity">−</button>
              <div class="qty-value">${item.qty}</div>
              <button class="qty-btn qty-inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
            </div>
            <div class="cart-item-total">$${(item.price * item.qty).toFixed(2)}</div>
            <button class="btn-remove" data-id="${item.id}" aria-label="Remove ${item.name}">✕</button>
          </div>
        </div>`).join('');

      // Qty and remove buttons
      cartWrap.querySelectorAll('.qty-inc').forEach(btn =>
        btn.addEventListener('click', () => { updateQty(parseInt(btn.dataset.id), 1); window.renderCartView(); }));
      cartWrap.querySelectorAll('.qty-dec').forEach(btn =>
        btn.addEventListener('click', () => { updateQty(parseInt(btn.dataset.id), -1); window.renderCartView(); }));
      cartWrap.querySelectorAll('.btn-remove').forEach(btn =>
        btn.addEventListener('click', () => { removeFromCart(parseInt(btn.dataset.id)); window.renderCartView(); showToast('🗑️ Item removed', 'info'); }));
    }

    // Summary
    const subtotal = getCartTotal();
    const tax      = subtotal * 0.08;
    const total    = subtotal + tax;
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (taxEl)      taxEl.textContent      = `$${tax.toFixed(2)}`;
    if (totalEl)    totalEl.textContent    = `$${total.toFixed(2)}`;
    if (countEl)    countEl.textContent    = getCartCount();

    // Refresh recommendations whenever cart renders
    renderRecommendations();
  };

  if (clearBtn) {
    clearBtn.onclick = () => {
      if (confirm('Clear all items from your cart?')) {
        clearCart();
        window.renderCartView();
        showToast('🗑️ Cart cleared', 'info');
      }
    };
  }

  // Initial cart render
  window.renderCartView();
  // Load recommendations data asynchronously
  loadRecommendations();
}

/* =====================================================
   CSV PARSER UTILITY
   RFC 4180 compliant parser for comma-separated values
   ===================================================== */
function _parseCSVLine(line) {
  const fields = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      fields.push(cur.trim()); cur = '';
    } else { cur += ch; }
  }
  fields.push(cur.trim());
  return fields;
}

/* =====================================================
   RECOMMENDATIONS ENGINE  (Stage 6 & 7)
   Reads data/recommendations.json and data/association_rules.csv
   and renders top-3 product suggestions for cart items.
   ===================================================== */

let _jsonRecommendations = [];
let _allRules = [];
let _recsLoading = false;
let _recsLoaded = false;

/**
 * Fetch data/recommendations.json and data/association_rules.csv
 * to provide dynamic co-purchase recommendations.
 */
async function loadRecommendations() {
  const recCards = document.getElementById('recCards');
  if (!recCards) return; // not on cart page

  if (_recsLoaded) {
    renderRecommendations();
    return;
  }

  _recsLoading = true;

  // 1. Fetch data/recommendations.json (primary query output from Stage 5)
  try {
    const jsonRes = await fetch('data/recommendations.json');
    if (jsonRes.ok) {
      const data = await jsonRes.json();
      if (data && Array.isArray(data.recommendations)) {
        _jsonRecommendations = data.recommendations;
      }
    } else {
      console.warn('SmartCart: recommendations.json returned status', jsonRes.status);
    }
  } catch (e) {
    console.error('SmartCart: Could not load data/recommendations.json (ensure local HTTP server is running).', e);
  }

  // 2. Fetch data/association_rules.csv for all catalog rules
  try {
    const csvRes = await fetch('data/association_rules.csv');
    if (csvRes.ok) {
      const text = await csvRes.text();
      const lines = text.trim().split('\n');
      _allRules = lines.slice(1).map(line => {
        const f = _parseCSVLine(line);
        if (f.length < 5) return null;
        return {
          antecedents: f[0].trim(),
          consequents: f[1].trim(),
          support:     parseFloat(f[2]),
          confidence:  parseFloat(f[3]),
          lift:        parseFloat(f[4]),
        };
      }).filter(r => r && r.antecedents && r.consequents && !isNaN(r.lift));
    } else {
      console.warn('SmartCart: association_rules.csv returned status', csvRes.status);
    }
  } catch (err) {
    console.error('SmartCart: Could not load data/association_rules.csv (ensure local HTTP server is running).', err);
  }

  _recsLoading = false;
  _recsLoaded = true;
  renderRecommendations();
}

/**
 * Helper to escape HTML characters in dynamic names
 */
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Given the current cart, find top-3 recommendations.
 * - Looks for rules where any cart product name appears in the antecedents.
 * - Excludes products already in the cart.
 * - Sorts by lift desc, confidence desc.
 * - Deduplicates by consequent product name.
 */
function renderRecommendations() {
  const recCards = document.getElementById('recCards');
  if (!recCards) return;

  const cart = getCart();

  // If cart is empty
  if (cart.length === 0) {
    recCards.innerHTML = '<p class="rec-empty">No recommendations available for this product yet.</p>';
    return;
  }

  // If recommendations data is currently being fetched
  if (_recsLoading && !_recsLoaded && _jsonRecommendations.length === 0 && _allRules.length === 0) {
    recCards.innerHTML = '<p class="rec-loading">Analysing your cart…</p>';
    return;
  }

  // Names of products currently in the cart (normalized to trimmed uppercase)
  const cartNames = new Set(cart.map(i => i.name.trim().toUpperCase()));
  const candidates = [];

  // 1. Match from recommendations.json
  if (_jsonRecommendations && _jsonRecommendations.length > 0) {
    _jsonRecommendations.forEach(rec => {
      const prodName = (rec.product || '').trim().toUpperCase();
      const recName = (rec.recommended_product || '').trim();
      if (cartNames.has(prodName) && !cartNames.has(recName.toUpperCase())) {
        candidates.push({
          name:       recName,
          support:    rec.support,
          confidence: rec.confidence,
          lift:       rec.lift,
        });
      }
    });
  }

  // 2. Match from all association rules
  if (_allRules && _allRules.length > 0) {
    _allRules.forEach(rule => {
      const ants = rule.antecedents.split(',').map(a => a.trim().toUpperCase());
      const matches = ants.some(ant => cartNames.has(ant));
      if (!matches) return;

      const cons = rule.consequents.split(',').map(c => c.trim());
      cons.forEach(con => {
        if (!con) return;
        const conUpper = con.toUpperCase();
        // Exclude products already in the cart
        if (cartNames.has(conUpper)) return;

        candidates.push({
          name:       con,
          support:    rule.support,
          confidence: rule.confidence,
          lift:       rule.lift,
        });
      });
    });
  }

  // Sort by lift desc, then confidence desc
  candidates.sort((a, b) => b.lift - a.lift || b.confidence - a.confidence);

  // Deduplicate by product name
  const seen = new Set();
  const top = [];
  for (const c of candidates) {
    const key = c.name.toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      top.push(c);
    }
    if (top.length === 3) break;
  }

  if (top.length === 0) {
    recCards.innerHTML = '<p class="rec-empty">No recommendations available for this product yet.</p>';
    return;
  }

  // Get price for display
  function priceFor(name) {
    const upper = name.toUpperCase();
    const match = PRODUCTS.find(p => p.name.toUpperCase() === upper);
    return match ? `$${match.price.toFixed(2)}` : '$14.99';
  }

  // Get emoji for display
  function emojiFor(name) {
    const upper = name.toUpperCase();
    const match = PRODUCTS.find(p => p.name.toUpperCase() === upper);
    if (match) return match.emoji;
    if (upper.includes('TEACUP') || upper.includes('MUG') || upper.includes('COFFEE')) return '☕';
    if (upper.includes('CHRISTMAS') || upper.includes('HEART') || upper.includes('STAR')) return '⭐';
    if (upper.includes('CAKESTAND') || upper.includes('CAKE')) return '🎂';
    if (upper.includes('BAG') || upper.includes('STORAGE')) return '👜';
    return '🎁';
  }

  recCards.innerHTML = top.map(rec => `
    <div class="rec-card" data-name="${escapeHtml(rec.name)}">
      <div class="rec-card-emoji" aria-hidden="true">${emojiFor(rec.name)}</div>
      <div class="rec-card-body">
        <div class="rec-card-name">${escapeHtml(rec.name)}</div>
        <div class="rec-card-price">${priceFor(rec.name)}</div>
        <div class="rec-card-metrics">
          <span class="metric-chip chip-confidence" title="Confidence">Conf ${(rec.confidence * 100).toFixed(0)}%</span>
          <span class="metric-chip chip-lift" title="Lift">Lift ${rec.lift.toFixed(2)}×</span>
          <span class="metric-chip chip-support" title="Support">Sup ${(rec.support * 100).toFixed(1)}%</span>
        </div>
      </div>
      <button class="btn-rec-add" data-name="${escapeHtml(rec.name)}" aria-label="Add ${escapeHtml(rec.name)} to cart">
        + Add to Cart
      </button>
    </div>`).join('');

  // Attach Add to Cart button listeners on recommendation cards
  recCards.querySelectorAll('.btn-rec-add').forEach(btn => {
    btn.addEventListener('click', function () {
      const name = this.dataset.name;
      addToCartByName(name);
      // Re-render cart and refresh recommendations
      if (typeof window.renderCartView === 'function') {
        window.renderCartView();
      }
    });
  });
}

/* =====================================================
   DASHBOARD PAGE  (Stage 7 — Live from association_rules.csv)
   ===================================================== */

async function initDashboardPage() {
  const tbody = document.getElementById('rulesTableBody');
  if (!tbody) return;   // not on dashboard page

  /* ── Real values baked in from analysis (never change these) ─── */
  const REAL = {
    transactions:  19960,
    uniqueProducts: 4026,
    frequentItemsets: 400,
    totalRules: 184,
  };

  // Populate stat cards
  const _set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  _set('statTransactions',  REAL.transactions.toLocaleString());
  _set('statProducts',      REAL.uniqueProducts.toLocaleString());
  _set('statItemsets',      REAL.frequentItemsets.toLocaleString());
  _set('statRules',         REAL.totalRules.toLocaleString());

  // Animate stat cards in
  document.querySelectorAll('.stat-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 80 + i * 100);
  });

  /* ── Fetch association_rules.csv ───────────────────────────── */
  let allRules = [];
  try {
    const res = await fetch('data/association_rules.csv');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const lines = text.trim().split('\n');
    allRules = lines.slice(1).map(line => {
      const f = _parseCSVLine(line);
      if (f.length < 5) return null;
      return {
        antecedents: f[0].trim(),
        consequents: f[1].trim(),
        support:     parseFloat(f[2]),
        confidence:  parseFloat(f[3]),
        lift:        parseFloat(f[4]),
      };
    }).filter(r => r && !isNaN(r.lift));
  } catch (err) {
    console.error('SmartCart Dashboard: Could not load association_rules.csv. Run a local HTTP server.', err);
    tbody.innerHTML = `<tr><td colspan="6" class="table-loading" style="color:#e8453c;">
      ⚠️ Could not load data/association_rules.csv — please open via a local HTTP server (e.g. <code>python -m http.server 8080</code>).
    </td></tr>`;
    return;
  }

  /* ── Sort by lift descending and take top 10 ─────────────────── */
  const top10 = [...allRules].sort((a, b) => b.lift - a.lift).slice(0, 10);

  /* ── Populate table ──────────────────────────────────────────── */
  tbody.innerHTML = top10.map((r, i) => `
    <tr class="rule-row ${i === 0 ? 'rule-top' : ''}">
      <td class="rule-rank">${i + 1}</td>
      <td class="rule-ant"><span class="rule-item-tag">${escapeHtml(r.antecedents)}</span></td>
      <td class="rule-con"><span class="rule-item-tag">${escapeHtml(r.consequents)}</span></td>
      <td><span class="metric-chip chip-support">Sup ${(r.support * 100).toFixed(2)}%</span></td>
      <td><span class="metric-chip chip-confidence">Conf ${(r.confidence * 100).toFixed(1)}%</span></td>
      <td><span class="metric-chip chip-lift chip-lift-bold">Lift ${r.lift.toFixed(2)}×</span></td>
    </tr>`).join('');

  /* ── Side-panel live averages ─────────────────────────────────── */
  if (allRules.length > 0) {
    const avgSup  = allRules.reduce((s, r) => s + r.support, 0) / allRules.length;
    const avgConf = allRules.reduce((s, r) => s + r.confidence, 0) / allRules.length;
    const maxLift = Math.max(...allRules.map(r => r.lift));
    _set('avgSupport',    `${(avgSup * 100).toFixed(2)}%`);
    _set('avgConfidence', `${(avgConf * 100).toFixed(1)}%`);
    _set('maxLift',       `${maxLift.toFixed(2)}×`);
  }

  /* ── Bar Chart (top 8 rules by lift) ─────────────────────────── */
  const chartCanvas = document.getElementById('liftChart');
  if (!chartCanvas || typeof Chart === 'undefined') return;

  const top8 = top10.slice(0, 8);

  // Shorten labels to keep chart readable
  function shortLabel(s) {
    return s.length > 28 ? s.substring(0, 26) + '…' : s;
  }

  const labels  = top8.map(r => shortLabel(r.antecedents));
  const lifts   = top8.map(r => r.lift);
  const confs   = top8.map(r => r.confidence * 100);

  const PALETTE = [
    'rgba(99,102,241,0.85)', 'rgba(139,92,246,0.85)', 'rgba(236,72,153,0.85)',
    'rgba(59,130,246,0.85)', 'rgba(16,185,129,0.85)', 'rgba(245,158,11,0.85)',
    'rgba(239,68,68,0.85)',  'rgba(20,184,166,0.85)',
  ];

  new Chart(chartCanvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Lift Score',
          data: lifts,
          backgroundColor: PALETTE,
          borderColor: PALETTE.map(c => c.replace('0.85', '1')),
          borderWidth: 1.5,
          borderRadius: 6,
          yAxisID: 'y',
        },
        {
          label: 'Confidence (%)',
          data: confs,
          type: 'line',
          borderColor: 'rgba(251,191,36,0.9)',
          backgroundColor: 'rgba(251,191,36,0.12)',
          borderWidth: 2,
          pointRadius: 5,
          pointBackgroundColor: '#fbbf24',
          tension: 0.35,
          yAxisID: 'y2',
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: {
            color: '#e2e8f0',
            font: { family: 'Inter', size: 12 },
          },
        },
        tooltip: {
          backgroundColor: '#1e293b',
          titleColor: '#f8fafc',
          bodyColor: '#94a3b8',
          borderColor: 'rgba(99,102,241,0.4)',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            afterBody: (items) => {
              const idx = items[0]?.dataIndex;
              if (idx === undefined) return;
              const r = top8[idx];
              return [`Support: ${(r.support * 100).toFixed(2)}%`];
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: '#94a3b8', font: { family: 'Inter', size: 10 }, maxRotation: 30 },
          grid:  { color: 'rgba(255,255,255,0.05)' },
        },
        y: {
          title: { display: true, text: 'Lift', color: '#94a3b8', font: { family: 'Inter', size: 11 } },
          ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } },
          grid:  { color: 'rgba(255,255,255,0.07)' },
          beginAtZero: true,
        },
        y2: {
          position: 'right',
          title: { display: true, text: 'Confidence (%)', color: '#fbbf24', font: { family: 'Inter', size: 11 } },
          ticks: { color: '#fbbf24', font: { family: 'Inter', size: 11 }, callback: v => v + '%' },
          grid:  { drawOnChartArea: false },
          beginAtZero: false,
          min: 0,
          max: 100,
        },
      },
    },
  });
}

/* =====================================================
   HERO METRIC BAR ANIMATION (index.html)
   ===================================================== */
function initMetricBars() {
  const bars = document.querySelectorAll('.metric-bar[data-width]');
  if (!bars.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.dataset.width;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(bar => { bar.style.width = '0%'; observer.observe(bar); });
}

/* =====================================================
   INIT — runs on every page
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  setActiveNav();
  initHamburger();
  initProductsPage();
  initCartPage();
  initDashboardPage();
  initMetricBars();
});
