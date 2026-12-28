/* ============================================================================
   KASUKI POS — New Kasuki Family Restaurant (Ingiriya, Sri Lanka)
   Modular Vanilla JS Single-Page App | Offline-First | Google Sheets Sync
============================================================================ */

(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     CONSTANTS & DEFAULT DATA
  -------------------------------------------------------------------------- */
  const STORAGE_KEYS = {
    settings: 'kasuki_pos_settings_v1',
    menu: 'kasuki_pos_menu_v1',
    orders: 'kasuki_pos_orders_v1',
    held: 'kasuki_pos_held_v1',
    token: 'kasuki_pos_token_v1',
    theme: 'kasuki_pos_theme_v1',
    lastSync: 'kasuki_pos_last_sync_v1'
  };

  const DEFAULT_SETTINGS = {
    businessName: 'New Kasuki Family Restaurant',
    address: 'Panadura Road, Ingiriya, Sri Lanka (12440)',
    phone: '077 454 6886 / 076 718 6886',
    email: 'madukachathuranga99@gmail.com',
    hours: 'Daily 10:00 AM - 11:00 PM',
    footer: 'Thank you for dining with us! Please visit again.',
    paperWidth: '80mm',
    kotLang: 'both', // 'en' | 'si' | 'both'
    tableCount: 15,
    defaultDeliveryFee: 0,
    autoPrintBill: true,
    soundFx: true,
    sheetUrl: '',
    sheetSecret: ''
  };

  const CATEGORIES = [
    { id: 'all', name: 'All' },
    { id: 'combos', name: 'Combos', isCombo: true },
    { id: 'kottu', name: 'Kottu' },
    { id: 'fried-rice', name: 'Fried Rice & Special Rice' },
    { id: 'rice-curry', name: 'Rice & Curry (Lunch)' },
    { id: 'noodles-soups', name: 'Noodles & Soups' },
    { id: 'bites-curries', name: 'Bites & Curries' },
    { id: 'desserts-beverages', name: 'Desserts & Beverages' }
  ];

  const DEFAULT_MENU = [
    // Kottu
    { id: 'kt-chicken', category: 'kottu', nameEn: 'Chicken Kottu', nameSi: 'චිකන් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1100 }, { key: 'L', label: 'Large', price: 1550 }] },
    { id: 'kt-egg', category: 'kottu', nameEn: 'Egg Kottu', nameSi: 'බිත්තර කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 900 }, { key: 'L', label: 'Large', price: 1300 }] },
    { id: 'kt-mixed', category: 'kottu', nameEn: 'Mixed Kottu', nameSi: 'මික්ස් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1350 }, { key: 'L', label: 'Large', price: 1950 }] },
    { id: 'kt-seafood', category: 'kottu', nameEn: 'Seafood Kottu', nameSi: 'සීෆුඩ් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1450 }, { key: 'L', label: 'Large', price: 2050 }] },
    { id: 'kt-cheese-chicken', category: 'kottu', nameEn: 'Cheese Chicken Kottu', nameSi: 'චීස් චිකන් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1450 }, { key: 'L', label: 'Large', price: 2000 }] },
    { id: 'kt-cheese-egg', category: 'kottu', nameEn: 'Cheese Egg Kottu', nameSi: 'චීස් බිත්තර කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1250 }, { key: 'L', label: 'Large', price: 1750 }] },
    { id: 'kt-cheese-mixed', category: 'kottu', nameEn: 'Cheese Mixed Kottu', nameSi: 'චීස් මික්ස් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1700 }, { key: 'L', label: 'Large', price: 2350 }] },
    { id: 'kt-cheese-seafood', category: 'kottu', nameEn: 'Cheese Seafood Kottu', nameSi: 'චීස් සීෆුඩ් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1800 }, { key: 'L', label: 'Large', price: 2450 }] },

    // Fried Rice & Special Rice
    { id: 'fr-chicken', category: 'fried-rice', nameEn: 'Chicken Fried Rice', nameSi: 'චිකන් ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1050 }, { key: 'L', label: 'Large', price: 1500 }] },
    { id: 'fr-egg', category: 'fried-rice', nameEn: 'Egg Fried Rice', nameSi: 'බිත්තර ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 850 }, { key: 'L', label: 'Large', price: 1250 }] },
    { id: 'fr-mixed', category: 'fried-rice', nameEn: 'Mixed Fried Rice', nameSi: 'මික්ස් ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1350 }, { key: 'L', label: 'Large', price: 1900 }] },
    { id: 'fr-seafood', category: 'fried-rice', nameEn: 'Seafood Fried Rice', nameSi: 'සීෆුඩ් ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1450 }, { key: 'L', label: 'Large', price: 2050 }] },
    { id: 'fr-jeera', category: 'fried-rice', nameEn: 'Jeera Rice', nameSi: 'ජීරා රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 850 }, { key: 'L', label: 'Large', price: 1250 }] },
    { id: 'fr-biriyani', category: 'fried-rice', nameEn: 'Chicken Biriyani', nameSi: 'චිකන් බිරියානි', desc: 'Chicken Leg, Egg, Salad, Raita', available: true, sizes: [{ key: 'S', label: 'Full', price: 1450 }] },

    // Rice & Curry (Lunch)
    { id: 'rc-fish', category: 'rice-curry', nameEn: 'Fish Rice & Curry', nameSi: 'මාළු බත් සහ ව්‍යංජන', desc: 'Lunch Special', available: true, sizes: [{ key: 'S', label: 'Plate', price: 650 }] },
    { id: 'rc-chicken', category: 'rice-curry', nameEn: 'Chicken Rice & Curry', nameSi: 'චිකන් බත් සහ ව්‍යංජන', desc: 'Lunch Special', available: true, sizes: [{ key: 'S', label: 'Plate', price: 750 }] },
    { id: 'rc-egg', category: 'rice-curry', nameEn: 'Egg Rice & Curry', nameSi: 'බිත්තර බත් සහ ව්‍යංජන', desc: 'Lunch Special', available: true, sizes: [{ key: 'S', label: 'Plate', price: 550 }] },
    { id: 'rc-veg', category: 'rice-curry', nameEn: 'Vegetable Rice & Curry', nameSi: 'එළවළු බත් සහ ව්‍යංජන', desc: 'Lunch Special', available: true, sizes: [{ key: 'S', label: 'Plate', price: 480 }] },

    // Noodles & Soups
    { id: 'ns-chicken', category: 'noodles-soups', nameEn: 'Chicken Fried Noodles', nameSi: 'චිකන් ෆ්‍රයිඩ් නූඩ්ල්ස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1050 }, { key: 'L', label: 'Large', price: 1500 }] },
    { id: 'ns-seafood', category: 'noodles-soups', nameEn: 'Seafood Fried Noodles', nameSi: 'සීෆුඩ් ෆ්‍රයිඩ් නූඩ්ල්ස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1450 }, { key: 'L', label: 'Large', price: 2000 }] },
    { id: 'ns-mixed', category: 'noodles-soups', nameEn: 'Mixed Fried Noodles', nameSi: 'මික්ස් ෆ්‍රයිඩ් නූඩ්ල්ස්', desc: '', available: true, sizes: [{ key: 'R', label: 'Regular', price: 1350 }, { key: 'L', label: 'Large', price: 1900 }] },
    { id: 'ns-soup', category: 'noodles-soups', nameEn: 'Hot and Sour Soup', nameSi: 'හොට් ඇන්ඩ් සවර් සුප්', desc: '', available: true, sizes: [{ key: 'S', label: 'Bowl', price: 950 }] },

    // Bites & Curries
    { id: 'bc-chili-chicken', category: 'bites-curries', nameEn: 'Chili Chicken', nameSi: 'චිලී චිකන්', desc: '', available: true, sizes: [{ key: 'S', label: 'Portion', price: 1550 }] },
    { id: 'bc-devilled-chicken', category: 'bites-curries', nameEn: 'Devilled Chicken', nameSi: 'ඩෙවිල්ඩ් චිකන්', desc: '', available: true, sizes: [{ key: 'S', label: 'Portion', price: 1650 }] },
    { id: 'bc-devilled-pork', category: 'bites-curries', nameEn: 'Devilled Pork', nameSi: 'ඩෙවිල්ඩ් පෝක්', desc: '', available: true, sizes: [{ key: 'S', label: 'Portion', price: 1850 }] },
    { id: 'bc-devilled-fish', category: 'bites-curries', nameEn: 'Devilled Fish', nameSi: 'ඩෙවිල්ඩ් ෆිෂ්', desc: '', available: true, sizes: [{ key: 'S', label: 'Portion', price: 1750 }] },
    { id: 'bc-hbc', category: 'bites-curries', nameEn: 'Hot Butter Cuttlefish', nameSi: 'හොට් බටර් කට්ල්ෆිෂ්', desc: 'House Signature', available: true, sizes: [{ key: 'S', label: 'Portion', price: 2150 }] },

    // Desserts & Beverages
    { id: 'db-watalappan', category: 'desserts-beverages', nameEn: 'Watalappan', nameSi: 'වටලප්පන්', desc: '', available: true, sizes: [{ key: 'S', label: 'Cup', price: 380 }] },
    { id: 'db-fruit-salad', category: 'desserts-beverages', nameEn: 'Fruit Salad', nameSi: 'පළතුරු සලාද', desc: '', available: true, sizes: [{ key: 'S', label: 'Bowl', price: 420 }] },
    { id: 'db-ice-cream', category: 'desserts-beverages', nameEn: 'Ice Cream', nameSi: 'අයිස් ක්‍රීම්', desc: '', available: true, sizes: [{ key: 'S', label: 'Scoop', price: 400 }] },
    { id: 'db-soda', category: 'desserts-beverages', nameEn: 'Coca-Cola / Sprite', nameSi: 'කොකා-කෝලා / ස්ප්‍රයිට්', desc: '', available: true, sizes: [{ key: '500ml', label: '500ml', price: 250 }, { key: '1.5L', label: '1.5L', price: 600 }] },
    { id: 'db-juice', category: 'desserts-beverages', nameEn: 'Fresh Juice', nameSi: 'නැවුම් පළතුරු යුෂ', desc: '', available: true, sizes: [{ key: 'S', label: 'Glass', price: 450 }] },
    { id: 'db-water', category: 'desserts-beverages', nameEn: 'Mineral Water', nameSi: 'පානීය ජල බෝතලය', desc: '1L Bottle', available: true, sizes: [{ key: 'S', label: 'Bottle', price: 150 }] }
  ];

  const COMBO_OFFERS = [
    {
      id: 'combo-2lmix-1rck',
      title: 'Buy 2 Large Mix Rice + 1 Regular Chicken Kottu FREE',
      desc: 'Adds 2 × Mixed Fried Rice (Large) and 1 × Chicken Kottu (Regular) at Rs. 0',
      tag: 'BEST DEAL',
      items: [
        { menuId: 'fr-mixed', sizeKey: 'L', qty: 2, free: false },
        { menuId: 'kt-chicken', sizeKey: 'R', qty: 1, free: true }
      ]
    }
  ];

  /* --------------------------------------------------------------------------
     STATE
  -------------------------------------------------------------------------- */
  const state = {
    view: 'billing',
    settings: loadJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS, true),
    menu: loadJSON(STORAGE_KEYS.menu, DEFAULT_MENU),
    orders: loadJSON(STORAGE_KEYS.orders, []),
    heldOrders: loadJSON(STORAGE_KEYS.held, []),
    tokenState: loadJSON(STORAGE_KEYS.token, { date: getTodayStr(), next: 1 }),
    lastSync: localStorage.getItem(STORAGE_KEYS.lastSync) || '',
    theme: localStorage.getItem(STORAGE_KEYS.theme) || 'dark',

    // Active POS Cart
    orderMode: 'dine-in', // 'dine-in' | 'takeaway' | 'delivery'
    tableNumber: 1,
    deliveryInfo: { name: '', phone: '', address: '', fee: 0 },
    cart: [],
    discountType: 'rs', // 'rs' | 'pct'
    discountValue: 0,
    activeHeldId: null,

    // UI Filters
    selectedCategory: 'all',
    searchQuery: '',
    isSyncing: false,
    deferredInstallPrompt: null,

    // Modal Context
    editingNoteIndex: null,
    checkoutMethod: 'cash',
    checkoutKotLang: 'both',
    previewOrder: null,
    previewDoc: 'bill', // 'bill' | 'kot'
    previewWidth: '80mm',
    previewKotLang: 'both',
    detailOrderId: null
  };

  /* --------------------------------------------------------------------------
     HELPERS & UTILITIES
  -------------------------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function loadJSON(key, fallback, mergeDefaults = false) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredCloneSafe(fallback);
      const parsed = JSON.parse(raw);
      if (mergeDefaults && typeof fallback === 'object' && !Array.isArray(fallback)) {
        return { ...fallback, ...parsed };
      }
      return parsed;
    } catch {
      return structuredCloneSafe(fallback);
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn('localStorage save failed:', err);
      toast('Storage almost full — export a backup soon.', 'warning');
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(num) {
    const n = Math.round(Number(num) || 0);
    return n.toLocaleString('en-LK');
  }

  function formatRs(num) {
    return `Rs. ${formatMoney(num)}`;
  }

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getLocalDateFromISO(isoStr) {
    if (!isoStr) return getTodayStr();
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return getTodayStr();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatTime(isoStr) {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function formatDateTime(isoStr) {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    return `${getLocalDateFromISO(isoStr)} ${formatTime(isoStr)}`;
  }

  function ensureDailyToken() {
    const today = getTodayStr();
    if (state.tokenState.date !== today) {
      state.tokenState = { date: today, next: 1 };
      saveJSON(STORAGE_KEYS.token, state.tokenState);
    }
  }

  function formatToken(num) {
    return `#${String(num).padStart(3, '0')}`;
  }

  function peekNextToken() {
    ensureDailyToken();
    return formatToken(state.tokenState.next);
  }

  function consumeNextToken() {
    ensureDailyToken();
    const current = formatToken(state.tokenState.next);
    state.tokenState.next += 1;
    saveJSON(STORAGE_KEYS.token, state.tokenState);
    return current;
  }

  function generateOrderId() {
    const d = new Date();
    const stamp =
      String(d.getFullYear()).slice(-2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0') +
      '-' +
      String(d.getHours()).padStart(2, '0') +
      String(d.getMinutes()).padStart(2, '0') +
      String(d.getSeconds()).padStart(2, '0');
    const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
    return `KSK-${stamp}-${rand}`;
  }

  function getCategoryName(catId) {
    const c = CATEGORIES.find((x) => x.id === catId);
    return c ? c.name : catId;
  }

  function modeLabel(mode) {
    if (mode === 'takeaway') return 'Takeaway';
    if (mode === 'delivery') return 'Delivery';
    return 'Dine-In';
  }

  // Subtle Web Audio API click beep (no external mp3 files needed!)
  let audioCtx = null;
  function playTapSound(pitch = 620) {
    if (!state.settings.soundFx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.055);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch {
      // Ignore audio block errors on iOS before gesture
    }
  }

  function toast(message, type = 'info') {
    const wrap = $('#toast-container');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = '180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 2600);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  /* --------------------------------------------------------------------------
     CALCULATIONS
  -------------------------------------------------------------------------- */
  function calcTotals(cart, discountType, discountValue, mode, deliveryFee) {
    let subtotal = 0;
    let comboSavings = 0;

    cart.forEach((item) => {
      const qty = Number(item.qty) || 1;
      const unitPrice = Number(item.price) || 0;
      subtotal += unitPrice * qty;
      if (item.isFreeCombo && item.originalPrice) {
        comboSavings += Number(item.originalPrice) * qty;
      }
    });

    const dVal = Math.max(0, Number(discountValue) || 0);
    let discountAmount = 0;
    if (discountType === 'pct') {
      discountAmount = Math.round(subtotal * Math.min(dVal, 100) / 100);
    } else {
      discountAmount = Math.min(subtotal, Math.round(dVal));
    }

    const fee = mode === 'delivery' ? Math.max(0, Math.round(Number(deliveryFee) || 0)) : 0;
    const grandTotal = Math.max(0, subtotal - discountAmount + fee);

    return { subtotal, comboSavings, discountAmount, deliveryFee: fee, grandTotal };
  }

  function getCurrentTotals() {
    return calcTotals(
      state.cart,
      state.discountType,
      state.discountValue,
      state.orderMode,
      state.deliveryInfo.fee
    );
  }

  function getCartItemCount() {
    return state.cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  }

  /* --------------------------------------------------------------------------
     THEME & HEADER SYNC
  -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = $('#meta-theme-color');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#191512' : '#ffffff');
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  }

  function applyPaperWidth(width) {
    const w = width === '58mm' ? '58mm' : '80mm';
    document.documentElement.setAttribute('data-paper-width', w);
  }

  function updateHeaderBranding() {
    $('#header-brand-sub').textContent = `${state.settings.businessName.replace('Family Restaurant', '').trim()} · Ingiriya`;
    applyPaperWidth(state.settings.paperWidth);
  }

  function updateSyncStatusUI() {
    const online = navigator.onLine;
    const hasUrl = Boolean((state.settings.sheetUrl || '').trim());
    const pendingCount = state.orders.filter((o) => !o.synced).length;

    const dot = $('#network-dot');
    const label = $('#sync-status-label');
    const badge = $('#pending-sync-badge');

    dot.className = 'status-dot';
    if (state.isSyncing) {
      dot.classList.add('syncing');
      label.textContent = 'Syncing...';
    } else if (!hasUrl) {
      dot.classList.add('offline');
      label.textContent = online ? 'Local Mode' : 'Offline Mode';
    } else if (!online) {
      dot.classList.add('offline');
      label.textContent = 'Offline Queue';
    } else if (pendingCount > 0) {
      dot.classList.add('offline');
      label.textContent = 'Sync Pending';
    } else {
      dot.classList.add('online');
      label.textContent = 'Sheets Live';
    }

    badge.textContent = String(pendingCount);
    badge.classList.toggle('hidden', pendingCount === 0);

    const rp = $('#report-pending-count');
    if (rp) rp.textContent = String(pendingCount);
    const sp = $('#settings-pending-count');
    if (sp) sp.textContent = String(pendingCount);

    const pill = $('#settings-sync-pill');
    if (pill) {
      if (!hasUrl) {
        pill.textContent = 'Not Configured';
        pill.className = 'sync-pill';
      } else if (pendingCount > 0) {
        pill.textContent = `${pendingCount} Pending`;
        pill.className = 'sync-pill';
      } else {
        pill.textContent = online ? 'Connected' : 'Offline';
        pill.className = online ? 'sync-pill connected' : 'sync-pill';
      }
    }

    const lastEl = $('#settings-last-sync');
    if (lastEl) lastEl.textContent = state.lastSync ? formatDateTime(state.lastSync) : 'Never';
  }

  function updateHeldBadge() {
    const count = state.heldOrders.length;
    const badge = $('#held-count-badge');
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle('hidden', count === 0);
    }
  }

  /* --------------------------------------------------------------------------
     NAVIGATION
  -------------------------------------------------------------------------- */
  function switchView(viewName) {
    state.view = viewName;
    $$('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    $$('.view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    if (viewName === 'reports') renderReports();
    if (viewName === 'menu') renderMenuManager();
    if (viewName === 'settings') populateSettingsForm();
  }

  /* --------------------------------------------------------------------------
     ORDER MODES (DINE-IN, TAKEAWAY, DELIVERY)
  -------------------------------------------------------------------------- */
  function setOrderMode(mode) {
    state.orderMode = mode;
    $$('.mode-btn').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (mode === 'delivery' && !state.deliveryInfo.name && state.settings.defaultDeliveryFee > 0) {
      state.deliveryInfo.fee = Number(state.settings.defaultDeliveryFee) || 0;
    }

    renderOrderContext();
    renderCart();
    playTapSound(520);
  }

  function renderOrderContext() {
    const lbl = $('#context-label');
    const val = $('#context-value');
    const cartBadge = $('#cart-mode-badge');
    const cartTarget = $('#cart-target-text');
    const delStrip = $('#delivery-strip');

    if (state.orderMode === 'dine-in') {
      lbl.textContent = 'TABLE';
      val.textContent = `Table ${state.tableNumber}`;
      cartBadge.textContent = 'Dine-In';
      cartTarget.textContent = `Table ${state.tableNumber}`;
      delStrip.classList.add('hidden');
    } else if (state.orderMode === 'takeaway') {
      const tok = peekNextToken();
      lbl.textContent = 'TOKEN';
      val.textContent = tok;
      cartBadge.textContent = 'Takeaway';
      cartTarget.textContent = `Token ${tok}`;
      delStrip.classList.add('hidden');
    } else {
      const feeText = state.deliveryInfo.fee > 0 ? `Rs. ${formatMoney(state.deliveryInfo.fee)}` : 'Free';
      lbl.textContent = 'DELIVERY';
      val.textContent = state.deliveryInfo.name ? `${state.deliveryInfo.name} (${feeText})` : `Set Customer (${feeText})`;
      cartBadge.textContent = 'Delivery';
      cartTarget.textContent = state.deliveryInfo.name || 'Add Customer';
      delStrip.classList.remove('hidden');
      $('#ds-name').textContent = state.deliveryInfo.name
        ? `${state.deliveryInfo.name} · ${state.deliveryInfo.phone || ''}`
        : 'Customer details required';
      $('#ds-detail').textContent = state.deliveryInfo.address
        ? `${state.deliveryInfo.address} · Fee: ${state.deliveryInfo.fee > 0 ? formatRs(state.deliveryInfo.fee) : 'Free Delivery'}`
        : 'Tap Edit to enter name, phone, address & fee';
    }
  }

  function openContextEditor() {
    if (state.orderMode === 'dine-in') {
      renderTableSelectorModal();
      openModal('modal-tables');
    } else if (state.orderMode === 'delivery') {
      openDeliveryModal();
    } else {
      toast(`Next Takeaway Token: ${peekNextToken()} (auto-increments on checkout)`);
    }
  }

  function renderTableSelectorModal() {
    const grid = $('#table-selector-grid');
    const totalTables = Math.max(1, Math.min(50, Number(state.settings.tableCount) || 15));
    let html = '';

    for (let t = 1; t <= totalTables; t++) {
      const held = state.heldOrders.find((h) => h.orderMode === 'dine-in' && Number(h.tableNumber) === t);
      const isSelected = state.tableNumber === t;
      const cls = ['table-tile', isSelected ? 'selected' : '', held ? 'occupied' : ''].filter(Boolean).join(' ');
      const statusText = held
        ? `${formatRs(calcTotals(held.cart, held.discountType, held.discountValue, 'dine-in', 0).grandTotal)}`
        : 'Available';
      html += `
        <button type="button" class="${cls}" data-table="${t}">
          <span class="table-num">T${t}</span>
          <span class="table-status">${escapeHtml(statusText)}</span>
        </button>
      `;
    }

    grid.innerHTML = html;
    $$('#table-selector-grid .table-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const t = Number(tile.dataset.table);
        const held = state.heldOrders.find((h) => h.orderMode === 'dine-in' && Number(h.tableNumber) === t);
        if (held && state.cart.length === 0) {
          resumeHeldOrder(held.id);
        } else {
          state.tableNumber = t;
          renderOrderContext();
        }
        closeModal('modal-tables');
        playTapSound(580);
      });
    });
  }

  function openDeliveryModal() {
    $('#del-name').value = state.deliveryInfo.name || '';
    $('#del-phone').value = state.deliveryInfo.phone || '';
    $('#del-address').value = state.deliveryInfo.address || '';
    $('#del-fee').value = state.deliveryInfo.fee ?? state.settings.defaultDeliveryFee ?? 0;
    openModal('modal-delivery');
  }

  /* --------------------------------------------------------------------------
     MENU RENDERING & COMBOS
  -------------------------------------------------------------------------- */
  function renderCategoryBar() {
    const bar = $('#category-bar');
    bar.innerHTML = CATEGORIES.map((cat) => {
      const active = state.selectedCategory === cat.id ? 'active' : '';
      const comboCls = cat.isCombo ? 'combo-pill' : '';
      return `<button type="button" class="cat-pill ${comboCls} ${active}" data-cat="${escapeHtml(cat.id)}" role="tab" aria-selected="${active ? 'true' : 'false'}">${escapeHtml(cat.name)}</button>`;
    }).join('');

    $$('#category-bar .cat-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.selectedCategory = pill.dataset.cat;
        renderCategoryBar();
        renderComboShowcase();
        renderMenuGrid();
        playTapSound(480);
      });
    });
  }

  function computeComboPricing(combo) {
    let paidTotal = 0;
    let savings = 0;
    const resolved = [];

    for (const cItem of combo.items) {
      const menuItem = state.menu.find((m) => m.id === cItem.menuId);
      if (!menuItem) continue;
      const sizeObj = menuItem.sizes.find((s) => s.key === cItem.sizeKey) || menuItem.sizes[0];
      if (!sizeObj) continue;
      if (cItem.free) {
        savings += sizeObj.price * cItem.qty;
      } else {
        paidTotal += sizeObj.price * cItem.qty;
      }
      resolved.push({ menuItem, sizeObj, qty: cItem.qty, free: cItem.free });
    }

    return { paidTotal, savings, resolved };
  }

  function renderComboShowcase() {
    const wrap = $('#combo-showcase');
    const q = state.searchQuery.trim().toLowerCase();
    const show = state.selectedCategory === 'combos' || (state.selectedCategory === 'all' && !q);

    if (!show) {
      wrap.innerHTML = '';
      return;
    }

    wrap.innerHTML = COMBO_OFFERS.map((combo) => {
      const { paidTotal, savings } = computeComboPricing(combo);
      return `
        <div class="combo-card">
          <div class="combo-info">
            <div class="combo-badge-row">
              <span class="combo-tag">${escapeHtml(combo.tag)}</span>
              <span class="combo-save-pill">SAVE ${formatRs(savings)}</span>
            </div>
            <h3 class="combo-title">${escapeHtml(combo.title)}</h3>
            <p class="combo-desc">${escapeHtml(combo.desc)}</p>
          </div>
          <button type="button" class="combo-add-btn" data-combo-id="${escapeHtml(combo.id)}">
            <span>+ Add Combo</span>
            <small class="mono">${formatRs(paidTotal)}</small>
          </button>
        </div>
      `;
    }).join('');

    $$('.combo-add-btn').forEach((btn) => {
      btn.addEventListener('click', () => addComboToCart(btn.dataset.comboId));
    });
  }

  function renderMenuGrid() {
    const grid = $('#menu-grid');
    if (state.selectedCategory === 'combos') {
      grid.innerHTML = '';
      return;
    }

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = state.menu.filter((item) => {
      if (state.selectedCategory !== 'all' && item.category !== state.selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        (item.nameSi || '').toLowerCase().includes(q) ||
        (item.desc || '').toLowerCase().includes(q) ||
        getCategoryName(item.category).toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p>No menu items found for "${escapeHtml(state.searchQuery)}"</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map((item) => {
      const catName = getCategoryName(item.category);
      const soldOut = item.available === false;
      let buttonsHtml = '';

      if (item.sizes.length === 1) {
        const s = item.sizes[0];
        buttonsHtml = `
          <button type="button" class="single-add-btn" data-add-item="${escapeHtml(item.id)}" data-size="${escapeHtml(s.key)}">
            <span class="single-add-label">+ Add</span>
            <span class="size-price">${formatRs(s.price)}</span>
          </button>
        `;
      } else {
        buttonsHtml = `<div class="size-btn-row">` + item.sizes.map((s) => {
          return `
            <button type="button" class="size-btn" data-add-item="${escapeHtml(item.id)}" data-size="${escapeHtml(s.key)}">
              <span class="size-label">${escapeHtml(s.label)}</span>
              <span class="size-price">${formatMoney(s.price)}</span>
            </button>
          `;
        }).join('') + `</div>`;
      }

      return `
        <article class="menu-card ${soldOut ? 'sold-out' : ''}" data-card-id="${escapeHtml(item.id)}">
          <div class="menu-card-top">
            <span class="menu-card-cat">${escapeHtml(catName)}</span>
            <h3 class="menu-card-name">${escapeHtml(item.nameEn)}</h3>
            <span class="menu-card-si">${escapeHtml(item.nameSi || '')}</span>
            ${item.desc ? `<span class="menu-card-desc">${escapeHtml(item.desc)}</span>` : ''}
            ${soldOut ? `<span class="menu-card-soldout-tag">Sold Out</span>` : ''}
          </div>
          ${buttonsHtml}
        </article>
      `;
    }).join('');

    $$('#menu-grid [data-add-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.addItem, btn.dataset.size);
        const card = btn.closest('.menu-card');
        if (card) {
          card.classList.remove('added-flash');
          void card.offsetWidth;
          card.classList.add('added-flash');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     CART OPERATIONS
  -------------------------------------------------------------------------- */
  function addToCart(menuId, sizeKey) {
    const item = state.menu.find((m) => m.id === menuId);
    if (!item || item.available === false) return;
    const sizeObj = item.sizes.find((s) => s.key === sizeKey) || item.sizes[0];
    if (!sizeObj) return;

    // Merge with existing regular non-free line with empty note
    const existing = state.cart.find(
      (c) =>
        c.menuId === item.id &&
        c.sizeKey === sizeObj.key &&
        !c.isFreeCombo &&
        !c.note
    );

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        lineId: `${item.id}_${sizeObj.key}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        menuId: item.id,
        nameEn: item.nameEn,
        nameSi: item.nameSi || item.nameEn,
        sizeKey: sizeObj.key,
        sizeLabel: sizeObj.label,
        price: Number(sizeObj.price) || 0,
        originalPrice: Number(sizeObj.price) || 0,
        qty: 1,
        note: '',
        isFreeCombo: false,
        comboName: ''
      });
    }

    renderCart();
    playTapSound(680);
  }

  function addComboToCart(comboId) {
    const combo = COMBO_OFFERS.find((c) => c.id === comboId);
    if (!combo) return;
    const { resolved, savings } = computeComboPricing(combo);

    if (resolved.length === 0) {
      toast('Combo items not found in menu. Reset default menu to restore.', 'warning');
      return;
    }

    for (const r of resolved) {
      if (r.free) {
        state.cart.push({
          lineId: `free_${r.menuItem.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          menuId: r.menuItem.id,
          nameEn: r.menuItem.nameEn,
          nameSi: r.menuItem.nameSi || r.menuItem.nameEn,
          sizeKey: r.sizeObj.key,
          sizeLabel: r.sizeObj.label,
          price: 0,
          originalPrice: Number(r.sizeObj.price) || 0,
          qty: r.qty,
          note: 'FREE COMBO',
          isFreeCombo: true,
          comboName: combo.title
        });
      } else {
        const existing = state.cart.find(
          (c) =>
            c.menuId === r.menuItem.id &&
            c.sizeKey === r.sizeObj.key &&
            !c.isFreeCombo &&
            !c.note
        );
        if (existing) {
          existing.qty += r.qty;
        } else {
          state.cart.push({
            lineId: `${r.menuItem.id}_${r.sizeObj.key}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            menuId: r.menuItem.id,
            nameEn: r.menuItem.nameEn,
            nameSi: r.menuItem.nameSi || r.menuItem.nameEn,
            sizeKey: r.sizeObj.key,
            sizeLabel: r.sizeObj.label,
            price: Number(r.sizeObj.price) || 0,
            originalPrice: Number(r.sizeObj.price) || 0,
            qty: r.qty,
            note: '',
            isFreeCombo: false,
            comboName: combo.title
          });
        }
      }
    }

    renderCart();
    playTapSound(760);
    toast(`Combo added! Saved ${formatRs(savings)}`, 'success');
  }

  function updateCartQty(idx, delta) {
    const item = state.cart[idx];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart.splice(idx, 1);
    renderCart();
    playTapSound(delta > 0 ? 640 : 420);
  }

  function removeCartItem(idx) {
    state.cart.splice(idx, 1);
    renderCart();
    playTapSound(360);
  }

  function clearCart(silent = false) {
    state.cart = [];
    state.discountValue = 0;
    state.discountType = 'rs';
    state.activeHeldId = null;
    if (state.orderMode === 'delivery') {
      state.deliveryInfo = { name: '', phone: '', address: '', fee: Number(state.settings.defaultDeliveryFee) || 0 };
    }
    const discInput = $('#cart-discount-input');
    if (discInput) discInput.value = '0';
    $$('#disc-type-rs, #disc-type-pct').forEach((b) => b.classList.toggle('active', b.dataset.disc === 'rs'));
    renderOrderContext();
    renderCart();
    if (!silent) toast('Order cleared');
  }

  function renderCart() {
    const container = $('#cart-items');
    const count = getCartItemCount();
    const totals = getCurrentTotals();

    $('#cart-item-count').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
    $('#mcb-count').textContent = String(count);
    $('#mcb-total').textContent = formatRs(totals.grandTotal);

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <p>Order is empty</p>
          <small>Tap any item or combo on the menu to begin billing.</small>
        </div>
      `;
    } else {
      container.innerHTML = state.cart.map((item, idx) => {
        const lineTotal = item.price * item.qty;
        const origLine = (item.originalPrice || item.price) * item.qty;
        return `
          <div class="cart-item ${item.isFreeCombo ? 'is-free' : ''}">
            <div class="ci-top">
              <div class="ci-info">
                <div class="ci-name">${escapeHtml(item.nameEn)}</div>
                <div class="ci-meta">
                  <span class="ci-size-tag">${escapeHtml(item.sizeLabel)}</span>
                  ${item.isFreeCombo ? `<span class="ci-free-tag">FREE COMBO</span>` : `<span class="ci-unit">@ ${formatMoney(item.price)}</span>`}
                </div>
              </div>
              <div class="ci-line-total">
                ${item.isFreeCombo ? `Rs. 0<s>${formatRs(origLine)}</s>` : formatRs(lineTotal)}
              </div>
            </div>
            ${item.note && !item.isFreeCombo ? `<div class="ci-note-pill">Note: ${escapeHtml(item.note)}</div>` : ''}
            <div class="ci-bottom">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <div class="ci-actions">
                <button type="button" class="ci-action-btn" data-note-idx="${idx}">Note</button>
                <button type="button" class="ci-action-btn del" data-del-idx="${idx}" aria-label="Remove item">Remove</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      $$('#cart-items [data-qty-idx]').forEach((btn) => {
        btn.addEventListener('click', () => updateCartQty(Number(btn.dataset.qtyIdx), Number(btn.dataset.delta)));
      });
      $$('#cart-items [data-note-idx]').forEach((btn) => {
        btn.addEventListener('click', () => openNoteModal(Number(btn.dataset.noteIdx)));
      });
      $$('#cart-items [data-del-idx]').forEach((btn) => {
        btn.addEventListener('click', () => removeCartItem(Number(btn.dataset.delIdx)));
      });
    }

    $('#sum-subtotal').textContent = formatRs(totals.subtotal);
    $('#row-combo-savings').classList.toggle('hidden', totals.comboSavings <= 0);
    $('#sum-combo-savings').textContent = `- ${formatRs(totals.comboSavings)}`;
    $('#row-discount').classList.toggle('hidden', totals.discountAmount <= 0);
    $('#sum-discount').textContent = `- ${formatRs(totals.discountAmount)}`;
    $('#row-delivery-fee').classList.toggle('hidden', state.orderMode !== 'delivery');
    $('#sum-delivery-fee').textContent = totals.deliveryFee > 0 ? formatRs(totals.deliveryFee) : 'FREE';
    $('#sum-grand-total').textContent = formatRs(totals.grandTotal);

    const hasItems = state.cart.length > 0;
    $('#btn-open-checkout').disabled = !hasItems;
    $('#btn-quick-kot').disabled = !hasItems;
    $('#btn-hold-order').disabled = !hasItems;
  }

  /* --------------------------------------------------------------------------
     COOKING NOTES MODAL
  -------------------------------------------------------------------------- */
  function openNoteModal(idx) {
    const item = state.cart[idx];
    if (!item) return;
    state.editingNoteIndex = idx;
    $('#note-item-name').textContent = `${item.nameEn} (${item.sizeLabel}) × ${item.qty}`;
    $('#note-custom-input').value = item.note || '';
    openModal('modal-note');
  }

  /* --------------------------------------------------------------------------
     HOLD / PARK ORDERS (Table Management)
  -------------------------------------------------------------------------- */
  function holdCurrentOrder() {
    if (state.cart.length === 0) return;
    const heldId = state.activeHeldId || `HLD-${Date.now()}`;
    const label =
      state.orderMode === 'dine-in'
        ? `Table ${state.tableNumber}`
        : state.orderMode === 'takeaway'
        ? `Takeaway ${peekNextToken()}`
        : `Delivery · ${state.deliveryInfo.name || 'Customer'}`;

    const record = {
      id: heldId,
      label,
      orderMode: state.orderMode,
      tableNumber: state.tableNumber,
      deliveryInfo: structuredCloneSafe(state.deliveryInfo),
      cart: structuredCloneSafe(state.cart),
      discountType: state.discountType,
      discountValue: state.discountValue,
      savedAt: new Date().toISOString()
    };

    // Replace existing held order for same ID or same dine-in table
    state.heldOrders = state.heldOrders.filter(
      (h) => h.id !== heldId && !(record.orderMode === 'dine-in' && h.orderMode === 'dine-in' && Number(h.tableNumber) === Number(record.tableNumber))
    );
    state.heldOrders.unshift(record);
    saveJSON(STORAGE_KEYS.held, state.heldOrders);
    updateHeldBadge();
    clearCart(true);
    closeMobileCart();
    toast(`Order held under ${label}`, 'success');
  }

  function resumeHeldOrder(heldId) {
    const idx = state.heldOrders.findIndex((h) => h.id === heldId);
    if (idx === -1) return;
    const held = state.heldOrders[idx];

    state.orderMode = held.orderMode;
    state.tableNumber = held.tableNumber || 1;
    state.deliveryInfo = structuredCloneSafe(held.deliveryInfo || { name: '', phone: '', address: '', fee: 0 });
    state.cart = structuredCloneSafe(held.cart || []);
    state.discountType = held.discountType || 'rs';
    state.discountValue = held.discountValue || 0;
    state.activeHeldId = held.id;

    state.heldOrders.splice(idx, 1);
    saveJSON(STORAGE_KEYS.held, state.heldOrders);
    updateHeldBadge();

    $('#cart-discount-input').value = String(state.discountValue);
    $$('#disc-type-rs, #disc-type-pct').forEach((b) => b.classList.toggle('active', b.dataset.disc === state.discountType));

    setOrderMode(state.orderMode);
    switchView('billing');
    closeModal('modal-held');
    toast(`Resumed ${held.label}`, 'success');
  }

  function renderHeldOrdersModal() {
    const list = $('#held-orders-list');
    if (state.heldOrders.length === 0) {
      list.innerHTML = `<div class="empty-state"><p>No held / open table orders right now.</p></div>`;
      return;
    }

    list.innerHTML = state.heldOrders.map((h) => {
      const totals = calcTotals(h.cart, h.discountType, h.discountValue, h.orderMode, h.deliveryInfo?.fee || 0);
      const qtyCount = h.cart.reduce((s, c) => s + c.qty, 0);
      return `
        <div class="held-item">
          <div class="held-info">
            <strong>${escapeHtml(h.label)}</strong>
            <span>${qtyCount} items · ${formatRs(totals.grandTotal)} · ${formatTime(h.savedAt)}</span>
          </div>
          <div class="held-actions">
            <button type="button" class="btn btn-primary btn-sm" data-resume-held="${escapeHtml(h.id)}">Resume</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-del-held="${escapeHtml(h.id)}">&times;</button>
          </div>
        </div>
      `;
    }).join('');

    $$('[data-resume-held]').forEach((b) => b.addEventListener('click', () => resumeHeldOrder(b.dataset.resumeHeld)));
    $$('[data-del-held]').forEach((b) => b.addEventListener('click', () => {
      state.heldOrders = state.heldOrders.filter((h) => h.id !== b.dataset.delHeld);
      saveJSON(STORAGE_KEYS.held, state.heldOrders);
      updateHeldBadge();
      renderHeldOrdersModal();
    }));
  }

  /* --------------------------------------------------------------------------
     CHECKOUT & ORDER COMPLETION
  -------------------------------------------------------------------------- */
  function openCheckoutModal() {
    if (state.cart.length === 0) return;

    if (state.orderMode === 'delivery' && (!state.deliveryInfo.name || !state.deliveryInfo.phone)) {
      toast('Please enter Delivery customer name & phone first.', 'warning');
      openDeliveryModal();
      return;
    }

    const totals = getCurrentTotals();
    const targetText =
      state.orderMode === 'dine-in'
        ? `Dine-In · Table ${state.tableNumber}`
        : state.orderMode === 'takeaway'
        ? `Takeaway · Token ${peekNextToken()}`
        : `Delivery · ${state.deliveryInfo.name}`;

    $('#chk-order-badge').textContent = targetText;
    $('#chk-grand-total').textContent = formatRs(totals.grandTotal);
    $('#chk-card-amount').textContent = formatRs(totals.grandTotal);

    state.checkoutMethod = 'cash';
    state.checkoutKotLang = state.settings.kotLang || 'both';
    setCheckoutPaymentMethod('cash');
    $('#chk-cash-received').value = String(totals.grandTotal);
    updateChangeCalculation();

    $$('#chk-kot-lang-group .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.kotLang === state.checkoutKotLang);
    });

    openModal('modal-checkout');
    setTimeout(() => {
      const inp = $('#chk-cash-received');
      if (inp && state.checkoutMethod === 'cash') inp.select();
    }, 60);
  }

  function setCheckoutPaymentMethod(method) {
    state.checkoutMethod = method;
    $('#pay-method-cash').classList.toggle('active', method === 'cash');
    $('#pay-method-card').classList.toggle('active', method === 'card');
    $('#cash-tender-section').classList.toggle('hidden', method !== 'cash');
    $('#card-section').classList.toggle('hidden', method !== 'card');
    updateChangeCalculation();
  }

  function updateChangeCalculation() {
    const totals = getCurrentTotals();
    const received = Number($('#chk-cash-received').value) || 0;
    const change = received - totals.grandTotal;
    const banner = $('#chk-change-banner');
    const lbl = $('#chk-change-label');
    const val = $('#chk-change-value');

    if (change < 0) {
      banner.classList.add('short');
      lbl.textContent = 'Short Amount';
      val.textContent = formatRs(Math.abs(change));
    } else {
      banner.classList.remove('short');
      lbl.textContent = 'Balance / Change';
      val.textContent = formatRs(change);
    }
  }

  function buildOrderObjectFromCart(finalized = false) {
    const totals = getCurrentTotals();
    const token =
      state.orderMode === 'takeaway'
        ? finalized
          ? consumeNextToken()
          : peekNextToken()
        : '';

    const cashReceived = state.checkoutMethod === 'cash'
      ? Math.max(0, Number($('#chk-cash-received').value) || totals.grandTotal)
      : totals.grandTotal;
    const change = state.checkoutMethod === 'cash' ? Math.max(0, cashReceived - totals.grandTotal) : 0;

    return {
      orderId: finalized ? generateOrderId() : 'DRAFT-KOT',
      date: getTodayStr(),
      timestamp: new Date().toISOString(),
      orderMode: state.orderMode,
      tableNumber: state.orderMode === 'dine-in' ? state.tableNumber : null,
      tokenNumber: token,
      delivery: state.orderMode === 'delivery' ? structuredCloneSafe(state.deliveryInfo) : null,
      items: structuredCloneSafe(state.cart),
      subtotal: totals.subtotal,
      comboSavings: totals.comboSavings,
      discountType: state.discountType,
      discountValue: Number(state.discountValue) || 0,
      discountAmount: totals.discountAmount,
      deliveryFee: totals.deliveryFee,
      grandTotal: totals.grandTotal,
      paymentMethod: state.checkoutMethod,
      cashReceived,
      change,
      synced: false
    };
  }

  async function finalizeOrder(afterAction) {
    // afterAction: 'none' | 'bill' | 'both'
    if (state.cart.length === 0) return;

    const totals = getCurrentTotals();
    if (state.checkoutMethod === 'cash') {
      const received = Number($('#chk-cash-received').value) || 0;
      if (received < totals.grandTotal) {
        toast('Cash received is less than total amount!', 'error');
        return;
      }
    }

    const order = buildOrderObjectFromCart(true);

    // Save locally immediately (offline-first!)
    state.orders.unshift(order);
    saveJSON(STORAGE_KEYS.orders, state.orders);

    // If this order was resumed from held orders, make sure it's cleared
    if (state.activeHeldId) {
      state.heldOrders = state.heldOrders.filter((h) => h.id !== state.activeHeldId);
      saveJSON(STORAGE_KEYS.held, state.heldOrders);
      updateHeldBadge();
    }

    closeModal('modal-checkout');
    closeMobileCart();
    clearCart(true);
    updateSyncStatusUI();
    playTapSound(860);
    toast(`Order ${order.tokenNumber || order.orderId.slice(-6)} saved!`, 'success');

    // Open Print Preview / Print
    if (afterAction === 'bill') {
      openPrintPreview(order, 'bill', state.checkoutKotLang);
    } else if (afterAction === 'both') {
      openPrintPreview(order, 'both', state.checkoutKotLang);
    }

    // Attempt background Google Sheets sync
    if (state.settings.sheetUrl && navigator.onLine) {
      syncSingleOrder(order);
    }
  }

  /* --------------------------------------------------------------------------
     THERMAL PRINTING (58mm / 80mm — BILL & KOT IN EN / SI / BOTH)
  -------------------------------------------------------------------------- */
  function buildBillHtml(order) {
    const s = state.settings;
    let targetLine = '';
    if (order.orderMode === 'dine-in') {
      targetLine = `<div class="rcpt-meta"><span>Type: <strong>DINE-IN</strong></span><span><strong>Table ${escapeHtml(order.tableNumber)}</strong></span></div>`;
    } else if (order.orderMode === 'takeaway') {
      targetLine = `<div class="rcpt-meta"><span>Type: <strong>TAKEAWAY</strong></span><span>Token: <strong>${escapeHtml(order.tokenNumber)}</strong></span></div>`;
    } else {
      targetLine = `
        <div class="rcpt-meta"><span>Type: <strong>DELIVERY</strong></span><span>${order.deliveryFee > 0 ? formatRs(order.deliveryFee) : 'FREE DEL.'}</span></div>
        ${order.delivery ? `
          <div class="rcpt-sub"><strong>Customer:</strong> ${escapeHtml(order.delivery.name)}</div>
          <div class="rcpt-sub"><strong>Tel:</strong> ${escapeHtml(order.delivery.phone)}</div>
          <div class="rcpt-sub"><strong>Addr:</strong> ${escapeHtml(order.delivery.address)}</div>
        ` : ''}
      `;
    }

    const rowsHtml = order.items.map((item) => {
      const amt = item.isFreeCombo ? 'FREE' : formatMoney(item.price * item.qty);
      const sizeStr = item.sizeLabel ? ` (${item.sizeLabel})` : '';
      return `
        <tr>
          <td>
            <div class="rcpt-bold">${escapeHtml(item.nameEn)}${escapeHtml(sizeStr)}</div>
            ${item.isFreeCombo ? `<div style="font-size:0.8em;">[Combo Free Item]</div>` : ''}
          </td>
          <td class="col-qty">${item.qty}</td>
          <td class="col-amt">${amt}</td>
        </tr>
      `;
    }).join('');

    const discLabel = order.discountType === 'pct' ? `Discount (${order.discountValue}%)` : 'Discount';

    return `
      <div class="rcpt-center">
        <h3 class="rcpt-title">${escapeHtml(s.businessName)}</h3>
        <div class="rcpt-sub">${escapeHtml(s.address)}</div>
        <div class="rcpt-sub">Tel/WA: ${escapeHtml(s.phone)}</div>
        ${s.email ? `<div class="rcpt-sub">${escapeHtml(s.email)}</div>` : ''}
        ${s.hours ? `<div class="rcpt-sub">${escapeHtml(s.hours)}</div>` : ''}
      </div>
      <hr class="rcpt-rule-solid" />
      <div class="rcpt-meta">
        <span>Bill: <strong>${escapeHtml(order.orderId.slice(-10))}</strong></span>
        <span>${escapeHtml(formatTime(order.timestamp))}</span>
      </div>
      <div class="rcpt-meta">
        <span>Date: ${escapeHtml(order.date || getLocalDateFromISO(order.timestamp))}</span>
        <span>Pay: <strong>${order.paymentMethod.toUpperCase()}</strong></span>
      </div>
      ${targetLine}
      <hr class="rcpt-rule" />
      <table class="rcpt-items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th class="col-qty">Qty</th>
            <th class="col-amt">LKR</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <hr class="rcpt-rule" />
      <div class="rcpt-sum-row"><span>Subtotal</span><span>${formatRs(order.subtotal)}</span></div>
      ${order.comboSavings > 0 ? `<div class="rcpt-sum-row"><span>Combo Savings</span><span>- ${formatRs(order.comboSavings)}</span></div>` : ''}
      ${order.discountAmount > 0 ? `<div class="rcpt-sum-row"><span>${escapeHtml(discLabel)}</span><span>- ${formatRs(order.discountAmount)}</span></div>` : ''}
      ${order.orderMode === 'delivery' ? `<div class="rcpt-sum-row"><span>Delivery Fee</span><span>${order.deliveryFee > 0 ? formatRs(order.deliveryFee) : 'Rs. 0 (FREE)'}</span></div>` : ''}
      <div class="rcpt-sum-row grand"><span>TOTAL</span><span>${formatRs(order.grandTotal)}</span></div>
      ${order.paymentMethod === 'cash' ? `
        <div class="rcpt-sum-row"><span>Cash Received</span><span>${formatRs(order.cashReceived)}</span></div>
        <div class="rcpt-sum-row rcpt-bold"><span>Balance / Change</span><span>${formatRs(order.change)}</span></div>
      ` : `<div class="rcpt-sum-row"><span>Paid by Card</span><span>${formatRs(order.grandTotal)}</span></div>`}
      <hr class="rcpt-rule" />
      <div class="rcpt-footer">
        <div class="rcpt-bold">${escapeHtml(s.footer)}</div>
        <div style="margin-top:3px;font-size:0.8em;">*** Powered by Kasuki POS ***</div>
      </div>
    `;
  }

  function buildKotHtml(order, lang = 'both') {
    let targetTitle = '';
    if (order.orderMode === 'dine-in') {
      targetTitle = `DINE-IN · TABLE ${order.tableNumber}`;
    } else if (order.orderMode === 'takeaway') {
      targetTitle = `TAKEAWAY · ${order.tokenNumber || peekNextToken()}`;
    } else {
      targetTitle = `DELIVERY · ${order.delivery?.name || 'Customer'}`;
    }

    const itemsHtml = order.items.map((item) => {
      const nameEnHtml = `<div class="kot-name-en">${escapeHtml(item.nameEn)} <span class="kot-size">[${escapeHtml(item.sizeLabel)}]</span></div>`;
      const nameSiHtml = `<div class="kot-name-si">${escapeHtml(item.nameSi || item.nameEn)} <span class="kot-size">[${escapeHtml(item.sizeLabel)}]</span></div>`;
      let nameBlock = '';
      if (lang === 'en') nameBlock = nameEnHtml;
      else if (lang === 'si') nameBlock = nameSiHtml;
      else nameBlock = nameEnHtml + nameSiHtml;

      return `
        <div class="kot-item">
          <div class="kot-qty">${item.qty}</div>
          <div class="kot-names">
            ${nameBlock}
            ${item.note ? `<div class="kot-note">★ ${escapeHtml(item.note)}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="kot-header-box">
        <h4>*** KOT ***</h4>
        <div style="font-size:0.85em;font-weight:700;">${escapeHtml(state.settings.businessName)}</div>
      </div>
      <div class="kot-target-big">${escapeHtml(targetTitle)}</div>
      <div class="rcpt-meta">
        <span>Order: ${escapeHtml(order.orderId === 'DRAFT-KOT' ? 'LIVE' : order.orderId.slice(-8))}</span>
        <span><strong>${escapeHtml(formatTime(order.timestamp))}</strong></span>
      </div>
      <div class="rcpt-meta">
        <span>Date: ${escapeHtml(order.date || getTodayStr())}</span>
        <span>Items: <strong>${order.items.reduce((s, i) => s + i.qty, 0)}</strong></span>
      </div>
      <hr class="rcpt-rule-solid" />
      ${itemsHtml}
      <div class="rcpt-center" style="margin-top:10px;font-size:0.85em;font-weight:700;">--- END OF KITCHEN ORDER ---</div>
    `;
  }

  function openPrintPreview(order, doc = 'bill', kotLang = null) {
    state.previewOrder = order;
    state.previewDoc = doc === 'both' ? 'kot' : doc;
    state.previewWidth = state.settings.paperWidth || '80mm';
    state.previewKotLang = kotLang || state.settings.kotLang || 'both';

    renderPrintPreview(doc === 'both');
    openModal('modal-print');
  }

  function renderPrintPreview(showBoth = false) {
    const order = state.previewOrder;
    if (!order) return;

    const paper = $('#print-preview-paper');
    paper.className = `thermal-paper width-${state.previewWidth}`;
    applyPaperWidth(state.previewWidth);

    $$('#print-doc-toggle .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.doc === state.previewDoc));
    $$('#print-width-toggle .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.width === state.previewWidth));
    $$('#print-kot-lang-toggle .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.previewKotLang));
    $('#print-kot-lang-toggle').classList.toggle('hidden', state.previewDoc !== 'kot' && !showBoth);

    if (showBoth) {
      paper.innerHTML =
        buildKotHtml(order, state.previewKotLang) +
        `<div class="rcpt-page-break"></div>` +
        buildBillHtml(order);
    } else if (state.previewDoc === 'kot') {
      paper.innerHTML = buildKotHtml(order, state.previewKotLang);
    } else {
      paper.innerHTML = buildBillHtml(order);
    }
  }

  function triggerPrint(mode = 'single') {
    const order = state.previewOrder;
    if (!order) return;
    applyPaperWidth(state.previewWidth);
    const area = $('#print-area');
    if (mode === 'both') {
      area.innerHTML = `
        <div class="thermal-paper width-${state.previewWidth}">
          ${buildKotHtml(order, state.previewKotLang)}
          <div class="rcpt-page-break"></div>
          ${buildBillHtml(order)}
        </div>
      `;
    } else {
      area.innerHTML = `
        <div class="thermal-paper width-${state.previewWidth}">
          ${state.previewDoc === 'kot' ? buildKotHtml(order, state.previewKotLang) : buildBillHtml(order)}
        </div>
      `;
    }
    window.print();
  }

  /* --------------------------------------------------------------------------
     REPORTS & SALES HISTORY
  -------------------------------------------------------------------------- */
  function getFilteredSales() {
    const dateVal = $('#report-date-filter').value;
    const q = ($('#sales-search').value || '').trim().toLowerCase();
    const modeF = $('#sales-filter-mode').value;
    const payF = $('#sales-filter-payment').value;
    const syncF = $('#sales-filter-sync').value;

    return state.orders.filter((o) => {
      if (dateVal && (o.date || getLocalDateFromISO(o.timestamp)) !== dateVal) return false;
      if (modeF !== 'all' && o.orderMode !== modeF) return false;
      if (payF !== 'all' && o.paymentMethod !== payF) return false;
      if (syncF === 'synced' && !o.synced) return false;
      if (syncF === 'pending' && o.synced) return false;
      if (q) {
        const hay = [
          o.orderId,
          o.tokenNumber,
          o.tableNumber ? `table ${o.tableNumber}` : '',
          o.delivery?.name,
          o.delivery?.phone,
          o.items.map((i) => `${i.nameEn} ${i.nameSi || ''}`).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderReports() {
    updateSyncStatusUI();
    const dateInput = $('#report-date-filter');
    if (!dateInput.dataset.initialized) {
      dateInput.value = getTodayStr();
      dateInput.dataset.initialized = '1';
    }

    const filtered = getFilteredSales();
    const totalSales = filtered.reduce((s, o) => s + (Number(o.grandTotal) || 0), 0);
    const totalOrders = filtered.length;
    const avgOrder = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
    const cashSales = filtered.filter((o) => o.paymentMethod === 'cash').reduce((s, o) => s + o.grandTotal, 0);
    const cardSales = filtered.filter((o) => o.paymentMethod === 'card').reduce((s, o) => s + o.grandTotal, 0);
    const pendingAll = state.orders.filter((o) => !o.synced).length;

    $('#report-kpis').innerHTML = `
      <div class="kpi-card">
        <span class="kpi-label">Total Sales</span>
        <span class="kpi-value accent">${formatRs(totalSales)}</span>
        <span class="kpi-sub">${dateInput.value || 'All Dates'}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Orders</span>
        <span class="kpi-value">${totalOrders}</span>
        <span class="kpi-sub">Avg ${formatRs(avgOrder)} / order</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Cash Sales</span>
        <span class="kpi-value success">${formatRs(cashSales)}</span>
        <span class="kpi-sub">${filtered.filter((o) => o.paymentMethod === 'cash').length} orders</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Card Sales</span>
        <span class="kpi-value">${formatRs(cardSales)}</span>
        <span class="kpi-sub">${filtered.filter((o) => o.paymentMethod === 'card').length} orders</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Offline Pending</span>
        <span class="kpi-value ${pendingAll > 0 ? 'warning' : 'success'}">${pendingAll}</span>
        <span class="kpi-sub">${pendingAll > 0 ? 'Awaiting Sheets sync' : 'All synced'}</span>
      </div>
    `;

    // Mode Breakdown
    const modes = [
      { key: 'dine-in', label: 'Dine-In', cls: '' },
      { key: 'takeaway', label: 'Takeaway', cls: 'takeaway' },
      { key: 'delivery', label: 'Delivery', cls: 'delivery' }
    ];
    $('#report-breakdown').innerHTML = modes.map((m) => {
      const list = filtered.filter((o) => o.orderMode === m.key);
      const rev = list.reduce((s, o) => s + o.grandTotal, 0);
      const pct = totalSales > 0 ? Math.round((rev / totalSales) * 100) : 0;
      return `
        <div class="breakdown-card">
          <div class="bd-head">
            <span>${m.label}</span>
            <span class="pill pill-neutral">${list.length} orders · ${pct}%</span>
          </div>
          <div class="bd-amount">${formatRs(rev)}</div>
          <div class="bd-track"><div class="bd-fill ${m.cls}" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');

    // Table
    const tbody = $('#sales-table-body');
    const empty = $('#sales-empty-state');
    if (filtered.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    tbody.innerHTML = filtered.map((o) => {
      const target =
        o.orderMode === 'dine-in'
          ? `Dine-In · T${o.tableNumber}`
          : o.orderMode === 'takeaway'
          ? `Takeaway · ${o.tokenNumber}`
          : `Delivery · ${o.delivery?.name || 'Customer'}`;
      const itemSummary = `${o.items.reduce((s, i) => s + i.qty, 0)} items`;
      const syncPill = o.synced
        ? `<span class="pill pill-success">Synced</span>`
        : `<span class="pill pill-warning">Pending</span>`;

      return `
        <tr>
          <td><strong class="mono">${escapeHtml(o.tokenNumber || o.orderId.slice(-8))}</strong><br><small style="color:var(--text-muted)">${escapeHtml(o.orderId)}</small></td>
          <td>${escapeHtml(formatDateTime(o.timestamp))}</td>
          <td>${escapeHtml(target)}</td>
          <td>${escapeHtml(itemSummary)}</td>
          <td><span class="pill pill-neutral">${escapeHtml(o.paymentMethod.toUpperCase())}</span></td>
          <td class="num mono"><strong>${formatMoney(o.grandTotal)}</strong></td>
          <td>${syncPill}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button type="button" class="ci-action-btn" data-view-order="${escapeHtml(o.orderId)}">View</button>
              <button type="button" class="ci-action-btn" data-reprint-bill="${escapeHtml(o.orderId)}">Bill</button>
              <button type="button" class="ci-action-btn" data-reprint-kot="${escapeHtml(o.orderId)}">KOT</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    $$('[data-view-order]').forEach((b) => b.addEventListener('click', () => openOrderDetail(b.dataset.viewOrder)));
    $$('[data-reprint-bill]').forEach((b) => b.addEventListener('click', () => {
      const ord = state.orders.find((o) => o.orderId === b.dataset.reprintBill);
      if (ord) openPrintPreview(ord, 'bill');
    }));
    $$('[data-reprint-kot]').forEach((b) => b.addEventListener('click', () => {
      const ord = state.orders.find((o) => o.orderId === b.dataset.reprintKot);
      if (ord) openPrintPreview(ord, 'kot');
    }));
  }

  function openOrderDetail(orderId) {
    const o = state.orders.find((x) => x.orderId === orderId);
    if (!o) return;
    state.detailOrderId = o.orderId;
    $('#modal-detail-title').textContent = `Order ${o.tokenNumber || o.orderId}`;
    $('#order-detail-body').innerHTML = `
      <div class="detail-kv-grid">
        <div><strong>Order ID:</strong> <span class="mono">${escapeHtml(o.orderId)}</span></div>
        <div><strong>Time:</strong> ${escapeHtml(formatDateTime(o.timestamp))}</div>
        <div><strong>Order Type:</strong> ${escapeHtml(modeLabel(o.orderMode))}</div>
        <div><strong>Target:</strong> ${escapeHtml(o.orderMode === 'dine-in' ? `Table ${o.tableNumber}` : o.orderMode === 'takeaway' ? o.tokenNumber : (o.delivery?.name || 'Customer'))}</div>
        <div><strong>Payment:</strong> ${escapeHtml(o.paymentMethod.toUpperCase())}</div>
        <div><strong>Sync Status:</strong> ${o.synced ? 'Synced to Sheets' : 'Pending Offline Sync'}</div>
        ${o.delivery ? `<div style="grid-column:span 2;"><strong>Delivery:</strong> ${escapeHtml(o.delivery.name)} · ${escapeHtml(o.delivery.phone)} · ${escapeHtml(o.delivery.address)}</div>` : ''}
      </div>
      <div class="detail-items-list">
        ${o.items.map((it) => `
          <div class="detail-item-row">
            <span><strong>${it.qty}×</strong> ${escapeHtml(it.nameEn)} (${escapeHtml(it.sizeLabel)}) ${it.note ? `<small style="color:var(--warning)">[${escapeHtml(it.note)}]</small>` : ''}</span>
            <span class="mono">${it.isFreeCombo ? 'FREE' : formatRs(it.price * it.qty)}</span>
          </div>
        `).join('')}
      </div>
      <div class="totals-lines" style="margin-top:6px;">
        <div class="totals-line"><span>Subtotal</span><span class="mono">${formatRs(o.subtotal)}</span></div>
        ${o.discountAmount > 0 ? `<div class="totals-line discount"><span>Discount</span><span class="mono">- ${formatRs(o.discountAmount)}</span></div>` : ''}
        ${o.deliveryFee > 0 ? `<div class="totals-line"><span>Delivery Fee</span><span class="mono">${formatRs(o.deliveryFee)}</span></div>` : ''}
        <div class="totals-line grand-total"><span>Grand Total</span><span class="mono">${formatRs(o.grandTotal)}</span></div>
      </div>
    `;
    openModal('modal-order-detail');
  }

  function exportSalesCSV() {
    const rows = getFilteredSales();
    if (rows.length === 0) {
      toast('No orders to export for this filter.', 'warning');
      return;
    }
    const headers = ['OrderID', 'Date', 'Time', 'OrderType', 'TableOrToken', 'Customer', 'Phone', 'PaymentMethod', 'Subtotal', 'Discount', 'DeliveryFee', 'GrandTotal', 'Items', 'Synced'];
    const csvLines = [headers.join(',')];
    rows.forEach((o) => {
      const target = o.orderMode === 'dine-in' ? `Table ${o.tableNumber}` : o.orderMode === 'takeaway' ? o.tokenNumber : 'Delivery';
      const itemsStr = o.items.map((i) => `${i.qty}x ${i.nameEn} (${i.sizeLabel})`).join(' | ');
      const vals = [
        o.orderId,
        o.date,
        formatTime(o.timestamp),
        modeLabel(o.orderMode),
        target,
        o.delivery?.name || '',
        o.delivery?.phone || '',
        o.paymentMethod,
        o.subtotal,
        o.discountAmount,
        o.deliveryFee,
        o.grandTotal,
        itemsStr,
        o.synced ? 'Yes' : 'No'
      ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`);
      csvLines.push(vals.join(','));
    });

    downloadFile(`kasuki-sales-${$('#report-date-filter').value || 'all'}.csv`, csvLines.join('\n'), 'text/csv;charset=utf-8');
    toast('CSV exported!', 'success');
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* --------------------------------------------------------------------------
     MENU MANAGER
  -------------------------------------------------------------------------- */
  function populateCategorySelects() {
    const realCats = CATEGORIES.filter((c) => c.id !== 'all' && !c.isCombo);
    const filterSel = $('#mgr-category-filter');
    filterSel.innerHTML = `<option value="all">All Categories</option>` + realCats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
    const modalSel = $('#item-category');
    modalSel.innerHTML = realCats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
  }

  function renderMenuManager() {
    const q = ($('#mgr-search').value || '').trim().toLowerCase();
    const catF = $('#mgr-category-filter').value;
    const filtered = state.menu.filter((m) => {
      if (catF !== 'all' && m.category !== catF) return false;
      if (!q) return true;
      return m.nameEn.toLowerCase().includes(q) || (m.nameSi || '').toLowerCase().includes(q);
    });

    $('#mgr-table-body').innerHTML = filtered.map((item) => {
      const priceStr = item.sizes.map((s) => `${s.label}: ${formatRs(s.price)}`).join(' · ');
      const statusPill = item.available !== false
        ? `<button type="button" class="pill pill-success" data-toggle-avail="${escapeHtml(item.id)}">Available</button>`
        : `<button type="button" class="pill pill-danger" data-toggle-avail="${escapeHtml(item.id)}">Sold Out</button>`;
      return `
        <tr>
          <td><strong>${escapeHtml(item.nameEn)}</strong>${item.desc ? `<br><small style="color:var(--text-muted)">${escapeHtml(item.desc)}</small>` : ''}</td>
          <td class="sinhala-text">${escapeHtml(item.nameSi || '')}</td>
          <td>${escapeHtml(getCategoryName(item.category))}</td>
          <td class="mono">${escapeHtml(priceStr)}</td>
          <td>${statusPill}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button type="button" class="ci-action-btn" data-edit-item="${escapeHtml(item.id)}">Edit</button>
              <button type="button" class="ci-action-btn del" data-delete-item="${escapeHtml(item.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    $$('[data-toggle-avail]').forEach((b) => b.addEventListener('click', () => {
      const item = state.menu.find((m) => m.id === b.dataset.toggleAvail);
      if (!item) return;
      item.available = item.available === false ? true : false;
      saveJSON(STORAGE_KEYS.menu, state.menu);
      renderMenuManager();
      renderMenuGrid();
      if (getSheetEndpoint() && navigator.onLine) pushMenuToSheet(true);
    }));

    $$('[data-edit-item]').forEach((b) => b.addEventListener('click', () => openMenuItemModal(b.dataset.editItem)));
    $$('[data-delete-item]').forEach((b) => b.addEventListener('click', () => {
      const item = state.menu.find((m) => m.id === b.dataset.deleteItem);
      if (!item) return;
      if (!confirm(`Delete "${item.nameEn}" from menu?`)) return;
      state.menu = state.menu.filter((m) => m.id !== item.id);
      saveJSON(STORAGE_KEYS.menu, state.menu);
      renderMenuManager();
      renderMenuGrid();
      toast('Menu item deleted');
      if (getSheetEndpoint() && navigator.onLine) pushMenuToSheet(true);
    }));
  }

  function openMenuItemModal(itemId = null) {
    const isEdit = Boolean(itemId);
    const item = isEdit ? state.menu.find((m) => m.id === itemId) : null;
    $('#modal-item-title').textContent = isEdit ? 'Edit Menu Item' : 'Add Menu Item';
    $('#item-edit-id').value = item ? item.id : '';
    $('#item-name-en').value = item ? item.nameEn : '';
    $('#item-name-si').value = item ? (item.nameSi || '') : '';
    $('#item-category').value = item ? item.category : 'kottu';
    $('#item-desc').value = item ? (item.desc || '') : '';
    $('#item-available').checked = item ? item.available !== false : true;

    const isDual = !item || item.sizes.length >= 2;
    $('#item-size-mode').value = isDual ? 'dual' : 'single';
    toggleSizeModeFields();

    if (isDual) {
      $('#item-s1-label').value = item?.sizes[0]?.label || 'Regular';
      $('#item-s1-price').value = item?.sizes[0]?.price ?? '';
      $('#item-s2-label').value = item?.sizes[1]?.label || 'Large';
      $('#item-s2-price').value = item?.sizes[1]?.price ?? '';
    } else {
      $('#item-price-single').value = item?.sizes[0]?.price ?? '';
    }

    openModal('modal-menu-item');
  }

  function toggleSizeModeFields() {
    const isDual = $('#item-size-mode').value === 'dual';
    $('#size-fields-dual').classList.toggle('hidden', !isDual);
    $('#size-fields-single').classList.toggle('hidden', isDual);
  }

  /* --------------------------------------------------------------------------
     SETTINGS
  -------------------------------------------------------------------------- */
  function populateSettingsForm() {
    const s = state.settings;
    $('#set-biz-name').value = s.businessName;
    $('#set-biz-address').value = s.address;
    $('#set-biz-phone').value = s.phone;
    $('#set-biz-email').value = s.email;
    $('#set-biz-hours').value = s.hours;
    $('#set-biz-footer').value = s.footer;
    ensureDailyToken();
    $('#set-next-token').value = state.tokenState.next;
    $('#set-paper-width').value = s.paperWidth;
    $('#set-kot-lang').value = s.kotLang;
    $('#set-table-count').value = s.tableCount;
    $('#set-default-delivery-fee').value = s.defaultDeliveryFee;
    $('#set-auto-print').checked = Boolean(s.autoPrintBill);
    $('#set-sound-fx').checked = Boolean(s.soundFx);
    $('#set-sheet-url').value = s.sheetUrl || '';
    $('#set-sheet-secret').value = s.sheetSecret || '';
    updateSyncStatusUI();
  }

  function saveSettingsFromForm() {
    state.settings = {
      ...state.settings,
      businessName: $('#set-biz-name').value.trim() || DEFAULT_SETTINGS.businessName,
      address: $('#set-biz-address').value.trim() || DEFAULT_SETTINGS.address,
      phone: $('#set-biz-phone').value.trim() || DEFAULT_SETTINGS.phone,
      email: $('#set-biz-email').value.trim(),
      hours: $('#set-biz-hours').value.trim(),
      footer: $('#set-biz-footer').value.trim() || DEFAULT_SETTINGS.footer,
      paperWidth: $('#set-paper-width').value === '58mm' ? '58mm' : '80mm',
      kotLang: $('#set-kot-lang').value || 'both',
      tableCount: Math.max(1, Math.min(50, Number($('#set-table-count').value) || 15)),
      defaultDeliveryFee: Math.max(0, Number($('#set-default-delivery-fee').value) || 0),
      autoPrintBill: $('#set-auto-print').checked,
      soundFx: $('#set-sound-fx').checked,
      sheetUrl: $('#set-sheet-url').value.trim(),
      sheetSecret: $('#set-sheet-secret').value.trim()
    };
    const nextTok = Math.max(1, parseInt($('#set-next-token').value, 10) || 1);
    state.tokenState = { date: getTodayStr(), next: nextTok };

    saveJSON(STORAGE_KEYS.settings, state.settings);
    saveJSON(STORAGE_KEYS.token, state.tokenState);
    updateHeaderBranding();
    renderOrderContext();
    updateSyncStatusUI();
    toast('Settings saved!', 'success');
  }

  /* --------------------------------------------------------------------------
     GOOGLE SHEETS API SYNC (Google Apps Script Web App)
  -------------------------------------------------------------------------- */
  function getSheetEndpoint() {
    return (state.settings.sheetUrl || '').trim();
  }

  async function postToSheet(payload) {
    const url = getSheetEndpoint();
    if (!url) throw new Error('Google Apps Script URL is not configured.');

    const body = JSON.stringify({
      ...payload,
      secret: state.settings.sheetSecret || ''
    });

    // Using text/plain avoids CORS preflight OPTIONS failure on Google Apps Script Web Apps
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow'
    });

    const text = await res.text();
    let json = {};
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error('Unexpected response from Google Apps Script. Ensure Web App access is "Anyone".');
    }
    if (!json.ok) {
      throw new Error(json.error || 'Apps Script returned an error.');
    }
    return json;
  }

  async function syncSingleOrder(order) {
    if (!getSheetEndpoint() || !navigator.onLine) return false;
    try {
      await postToSheet({ action: 'saveOrder', order });
      const target = state.orders.find((o) => o.orderId === order.orderId);
      if (target) target.synced = true;
      saveJSON(STORAGE_KEYS.orders, state.orders);
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      updateSyncStatusUI();
      if (state.view === 'reports') renderReports();
      return true;
    } catch (err) {
      console.warn('Single order sync failed (queued offline):', err);
      updateSyncStatusUI();
      return false;
    }
  }

  async function syncOfflineOrders() {
    const url = getSheetEndpoint();
    if (!url) {
      toast('Add your Google Apps Script Web App URL in Settings first.', 'warning');
      switchView('settings');
      return;
    }
    if (!navigator.onLine) {
      toast('No internet connection — orders remain safely saved offline.', 'warning');
      return;
    }

    const pending = state.orders.filter((o) => !o.synced);
    if (pending.length === 0) {
      toast('All orders are already synced!', 'success');
      return;
    }

    state.isSyncing = true;
    updateSyncStatusUI();
    try {
      const result = await postToSheet({ action: 'syncOrders', orders: pending });
      const syncedIds = new Set(result.syncedIds || pending.map((o) => o.orderId));
      state.orders.forEach((o) => {
        if (syncedIds.has(o.orderId)) o.synced = true;
      });
      saveJSON(STORAGE_KEYS.orders, state.orders);
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      toast(`Synced ${syncedIds.size} order(s) to Google Sheets!`, 'success');
    } catch (err) {
      toast(`Sync failed: ${err.message}`, 'error');
    } finally {
      state.isSyncing = false;
      updateSyncStatusUI();
      if (state.view === 'reports') renderReports();
    }
  }

  async function testSheetConnection() {
    // Use current input value even before clicking Save
    const rawUrl = $('#set-sheet-url').value.trim();
    const out = $('#sheet-test-output');
    out.classList.remove('hidden', 'ok', 'err');
    if (!rawUrl) {
      out.textContent = 'Please paste your Google Apps Script Web App URL first.';
      out.classList.add('err');
      return;
    }
    out.textContent = 'Testing connection...';
    try {
      const secret = encodeURIComponent($('#set-sheet-secret').value.trim());
      const sep = rawUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${rawUrl}${sep}action=ping&secret=${secret}`, { redirect: 'follow' });
      const data = await res.json();
      if (data.ok) {
        out.textContent = `Connected! Sheet: "${data.sheetName || 'Kasuki POS'}" · Sales rows: ${data.salesCount ?? 0} · Menu items: ${data.menuCount ?? 0}`;
        out.classList.add('ok');
      } else {
        throw new Error(data.error || 'Invalid response');
      }
    } catch (err) {
      out.textContent = `Connection failed: ${err.message}`;
      out.classList.add('err');
    }
  }

  async function pushMenuToSheet(silent = false) {
    if (!getSheetEndpoint()) {
      if (!silent) toast('Configure Google Apps Script URL in Settings first.', 'warning');
      return false;
    }
    if (!navigator.onLine) {
      if (!silent) toast('Offline — menu saved locally. Push again when online.', 'warning');
      return false;
    }
    try {
      if (!silent) toast('Uploading menu to Google Sheets...');
      const res = await postToSheet({ action: 'saveMenu', menu: state.menu });
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      updateSyncStatusUI();
      if (!silent) {
        toast(`Uploaded ${res.count ?? state.menu.length} menu items to Google Sheets!`, 'success');
      } else {
        toast('Menu & prices updated in Google Sheets!', 'success');
      }
      return true;
    } catch (err) {
      if (!silent) toast(`Menu upload failed: ${err.message}`, 'error');
      else console.warn('Auto menu push failed:', err);
      return false;
    }
  }

  async function pullMenuFromSheet(silent = false) {
    const url = getSheetEndpoint();
    if (!url) {
      if (!silent) toast('Configure Google Apps Script URL in Settings first.', 'warning');
      return false;
    }
    if (!navigator.onLine) {
      if (!silent) toast('Offline — using saved local menu.', 'warning');
      return false;
    }
    try {
      if (!silent) toast('Fetching menu from Google Sheets...');
      const secret = encodeURIComponent(state.settings.sheetSecret || '');
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}action=getMenu&secret=${secret}`, { redirect: 'follow' });
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.menu) || data.menu.length === 0) {
        if (!silent) throw new Error(data.error || 'No menu items found in sheet.');
        return false;
      }
      state.menu = data.menu;
      saveJSON(STORAGE_KEYS.menu, state.menu);
      renderMenuGrid();
      renderComboShowcase();
      if (state.view === 'menu') renderMenuManager();
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      updateSyncStatusUI();
      if (!silent) {
        toast(`Pulled ${data.menu.length} menu items from Google Sheets!`, 'success');
      }
      return true;
    } catch (err) {
      if (!silent) toast(`Pull menu failed: ${err.message}`, 'error');
      else console.warn('Auto menu pull failed:', err);
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     MOBILE CART DRAWER
  -------------------------------------------------------------------------- */
  function openMobileCart() {
    $('#cart-pane').classList.add('open-mobile');
    $('#cart-backdrop').classList.remove('hidden');
  }

  function closeMobileCart() {
    $('#cart-pane').classList.remove('open-mobile');
    $('#cart-backdrop').classList.add('hidden');
  }

  /* --------------------------------------------------------------------------
     EVENT WIRING
  -------------------------------------------------------------------------- */
  function bindEvents() {
    // Primary Nav
    $$('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });

    // Topbar Utilities
    $('#btn-theme-toggle').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    $('#btn-sync-status').addEventListener('click', () => {
      const pending = state.orders.filter((o) => !o.synced).length;
      if (!getSheetEndpoint()) {
        switchView('settings');
        toast('Configure Google Sheets URL to enable cloud sync.');
      } else if (pending > 0) {
        syncOfflineOrders();
      } else {
        toast('Google Sheets is up to date!', 'success');
      }
    });

    $('#btn-held-orders').addEventListener('click', () => {
      renderHeldOrdersModal();
      openModal('modal-held');
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      $('#btn-install-pwa').classList.remove('hidden');
    });

    $('#btn-install-pwa').addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      $('#btn-install-pwa').classList.add('hidden');
    });

    // Network online/offline listeners
    window.addEventListener('online', () => {
      updateSyncStatusUI();
      const pending = state.orders.filter((o) => !o.synced).length;
      if (pending > 0 && getSheetEndpoint()) {
        toast('Back online — syncing pending orders...');
        syncOfflineOrders();
      }
    });
    window.addEventListener('offline', updateSyncStatusUI);

    // Order Mode Buttons
    $$('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => setOrderMode(btn.dataset.mode));
    });
    $('#btn-order-context').addEventListener('click', openContextEditor);
    $('#btn-cart-meta').addEventListener('click', openContextEditor);
    $('#btn-edit-delivery').addEventListener('click', openDeliveryModal);

    // Search
    const searchInput = $('#menu-search');
    const clearSearchBtn = $('#btn-clear-search');
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
      renderComboShowcase();
      renderMenuGrid();
    });
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      clearSearchBtn.classList.add('hidden');
      renderComboShowcase();
      renderMenuGrid();
      searchInput.focus();
    });

    // Featured Combo Quick Button
    $('#btn-add-featured-combo').addEventListener('click', () => {
      addComboToCart(COMBO_OFFERS[0].id);
    });

    // Cart Controls
    $('#btn-clear-cart').addEventListener('click', () => {
      if (state.cart.length === 0) return;
      if (confirm('Clear all items in the current order?')) clearCart();
    });
    $('#btn-hold-order').addEventListener('click', holdCurrentOrder);
    $('#btn-quick-kot').addEventListener('click', () => {
      if (state.cart.length === 0) return;
      const draftOrder = buildOrderObjectFromCart(false);
      openPrintPreview(draftOrder, 'kot', state.settings.kotLang);
    });
    $('#btn-open-checkout').addEventListener('click', openCheckoutModal);

    // Discount Controls
    $$('#disc-type-rs, #disc-type-pct').forEach((b) => {
      b.addEventListener('click', () => {
        state.discountType = b.dataset.disc;
        $$('#disc-type-rs, #disc-type-pct').forEach((x) => x.classList.toggle('active', x.dataset.disc === state.discountType));
        renderCart();
      });
    });
    $('#cart-discount-input').addEventListener('input', (e) => {
      state.discountValue = Math.max(0, Number(e.target.value) || 0);
      renderCart();
    });

    // Mobile Cart Sheet
    $('#mobile-cart-bar').addEventListener('click', openMobileCart);
    $('#btn-close-cart-mobile').addEventListener('click', closeMobileCart);
    $('#cart-backdrop').addEventListener('click', closeMobileCart);

    // Generic Modal Close Buttons & Backdrop click
    $$('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    $$('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Delivery Form
    $$('#quick-delivery-fees .chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => {
        $('#del-fee').value = chip.dataset.fee;
      });
    });
    $('#form-delivery').addEventListener('submit', (e) => {
      e.preventDefault();
      state.deliveryInfo = {
        name: $('#del-name').value.trim(),
        phone: $('#del-phone').value.trim(),
        address: $('#del-address').value.trim(),
        fee: Math.max(0, Number($('#del-fee').value) || 0)
      };
      renderOrderContext();
      renderCart();
      closeModal('modal-delivery');
      toast('Delivery info saved', 'success');
    });

    // Note Modal
    $$('#note-quick-chips .chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => {
        const inp = $('#note-custom-input');
        const val = chip.dataset.note;
        const parts = inp.value.split(',').map((s) => s.trim()).filter(Boolean);
        if (!parts.includes(val)) parts.push(val);
        inp.value = parts.join(', ');
      });
    });
    $('#btn-clear-note').addEventListener('click', () => {
      $('#note-custom-input').value = '';
    });
    $('#btn-save-note').addEventListener('click', () => {
      if (state.editingNoteIndex === null) return;
      const item = state.cart[state.editingNoteIndex];
      if (item) item.note = $('#note-custom-input').value.trim();
      renderCart();
      closeModal('modal-note');
    });

    // Checkout Modal
    $('#pay-method-cash').addEventListener('click', () => setCheckoutPaymentMethod('cash'));
    $('#pay-method-card').addEventListener('click', () => setCheckoutPaymentMethod('card'));
    $('#chk-cash-received').addEventListener('input', updateChangeCalculation);
    $$('.tender-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const t = b.dataset.tender;
        const total = getCurrentTotals().grandTotal;
        $('#chk-cash-received').value = t === 'exact' ? String(total) : t;
        updateChangeCalculation();
        playTapSound(560);
      });
    });
    $$('#chk-kot-lang-group .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.checkoutKotLang = b.dataset.kotLang;
        $$('#chk-kot-lang-group .seg-btn').forEach((x) => x.classList.toggle('active', x.dataset.kotLang === state.checkoutKotLang));
      });
    });
    $('#btn-complete-only').addEventListener('click', () => finalizeOrder('none'));
    $('#btn-complete-bill').addEventListener('click', () => finalizeOrder('bill'));
    $('#btn-complete-kot-bill').addEventListener('click', () => finalizeOrder('both'));

    // Print Preview Modal
    $$('#print-doc-toggle .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.previewDoc = b.dataset.doc;
        renderPrintPreview(false);
      });
    });
    $$('#print-width-toggle .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.previewWidth = b.dataset.width;
        renderPrintPreview(false);
      });
    });
    $$('#print-kot-lang-toggle .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.previewKotLang = b.dataset.lang;
        renderPrintPreview(false);
      });
    });
    $('#btn-print-now').addEventListener('click', () => triggerPrint('single'));
    $('#btn-print-both-now').addEventListener('click', () => triggerPrint('both'));

    // Reports View
    $('#report-date-filter').addEventListener('change', renderReports);
    $('#btn-report-today').addEventListener('click', () => {
      $('#report-date-filter').value = getTodayStr();
      renderReports();
    });
    $('#btn-report-all-dates').addEventListener('click', () => {
      $('#report-date-filter').value = '';
      renderReports();
    });
    $('#sales-search').addEventListener('input', renderReports);
    $('#sales-filter-mode').addEventListener('change', renderReports);
    $('#sales-filter-payment').addEventListener('change', renderReports);
    $('#sales-filter-sync').addEventListener('change', renderReports);
    $('#btn-export-csv').addEventListener('click', exportSalesCSV);
    $('#btn-sync-from-reports').addEventListener('click', syncOfflineOrders);

    // Order Detail Modal Reprints
    $('#btn-detail-print-bill').addEventListener('click', () => {
      const o = state.orders.find((x) => x.orderId === state.detailOrderId);
      if (o) { closeModal('modal-order-detail'); openPrintPreview(o, 'bill'); }
    });
    $('#btn-detail-print-kot').addEventListener('click', () => {
      const o = state.orders.find((x) => x.orderId === state.detailOrderId);
      if (o) { closeModal('modal-order-detail'); openPrintPreview(o, 'kot'); }
    });

    // Menu Manager
    $('#mgr-search').addEventListener('input', renderMenuManager);
    $('#mgr-category-filter').addEventListener('change', renderMenuManager);
    $('#btn-add-menu-item').addEventListener('click', () => openMenuItemModal(null));
    $('#item-size-mode').addEventListener('change', toggleSizeModeFields);
    $('#btn-reset-menu').addEventListener('click', () => {
      if (!confirm('Reset the menu back to default New Kasuki Family Restaurant items and placeholder LKR prices?')) return;
      state.menu = structuredCloneSafe(DEFAULT_MENU);
      saveJSON(STORAGE_KEYS.menu, state.menu);
      renderMenuManager();
      renderMenuGrid();
      renderComboShowcase();
      toast('Default menu restored!', 'success');
      if (getSheetEndpoint() && navigator.onLine) pushMenuToSheet(true);
    });
    $('#btn-pull-menu-sheet').addEventListener('click', () => pullMenuFromSheet(false));
    $('#btn-push-menu-sheet').addEventListener('click', () => pushMenuToSheet(false));

    $('#form-menu-item').addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = $('#item-edit-id').value;
      const isDual = $('#item-size-mode').value === 'dual';
      const sizes = isDual
        ? [
            { key: 'R', label: $('#item-s1-label').value.trim() || 'Regular', price: Math.max(0, Number($('#item-s1-price').value) || 0) },
            { key: 'L', label: $('#item-s2-label').value.trim() || 'Large', price: Math.max(0, Number($('#item-s2-price').value) || 0) }
          ]
        : [{ key: 'S', label: 'Regular', price: Math.max(0, Number($('#item-price-single').value) || 0) }];

      const payload = {
        id: editId || `custom-${Date.now()}`,
        category: $('#item-category').value,
        nameEn: $('#item-name-en').value.trim(),
        nameSi: $('#item-name-si').value.trim() || $('#item-name-en').value.trim(),
        desc: $('#item-desc').value.trim(),
        available: $('#item-available').checked,
        sizes
      };

      if (editId) {
        const idx = state.menu.findIndex((m) => m.id === editId);
        if (idx >= 0) state.menu[idx] = payload;
      } else {
        state.menu.push(payload);
      }

      saveJSON(STORAGE_KEYS.menu, state.menu);
      closeModal('modal-menu-item');
      renderMenuManager();
      renderMenuGrid();
      renderComboShowcase();
      toast(editId ? 'Menu item updated!' : 'Menu item added!', 'success');
      if (getSheetEndpoint() && navigator.onLine) pushMenuToSheet(true);
    });

    // Settings
    $('#btn-save-settings').addEventListener('click', saveSettingsFromForm);
    $('#btn-test-sheet').addEventListener('click', testSheetConnection);
    $('#btn-sync-offline').addEventListener('click', syncOfflineOrders);
    $('#btn-settings-pull-menu').addEventListener('click', () => pullMenuFromSheet(false));
    $('#btn-settings-push-menu').addEventListener('click', () => pushMenuToSheet(false));

    $('#btn-export-backup').addEventListener('click', () => {
      const backup = {
        exportedAt: new Date().toISOString(),
        settings: state.settings,
        menu: state.menu,
        orders: state.orders,
        heldOrders: state.heldOrders,
        tokenState: state.tokenState
      };
      downloadFile(`kasuki-pos-backup-${getTodayStr()}.json`, JSON.stringify(backup, null, 2), 'application/json');
      toast('Backup JSON downloaded!', 'success');
    });

    $('#input-import-backup').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (data.settings) { state.settings = { ...DEFAULT_SETTINGS, ...data.settings }; saveJSON(STORAGE_KEYS.settings, state.settings); }
          if (Array.isArray(data.menu)) { state.menu = data.menu; saveJSON(STORAGE_KEYS.menu, state.menu); }
          if (Array.isArray(data.orders)) { state.orders = data.orders; saveJSON(STORAGE_KEYS.orders, state.orders); }
          if (Array.isArray(data.heldOrders)) { state.heldOrders = data.heldOrders; saveJSON(STORAGE_KEYS.held, state.heldOrders); }
          if (data.tokenState) { state.tokenState = data.tokenState; saveJSON(STORAGE_KEYS.token, state.tokenState); }
          populateSettingsForm();
          updateHeaderBranding();
          renderMenuGrid();
          renderComboShowcase();
          updateHeldBadge();
          updateSyncStatusUI();
          toast('Backup imported successfully!', 'success');
        } catch {
          toast('Invalid backup JSON file.', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('#btn-clear-orders').addEventListener('click', () => {
      if (!confirm('Delete ALL locally stored sales history? Export a CSV or JSON backup first!')) return;
      state.orders = [];
      saveJSON(STORAGE_KEYS.orders, state.orders);
      updateSyncStatusUI();
      if (state.view === 'reports') renderReports();
      toast('Local sales history cleared');
    });

    // Desktop Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === 'Escape') {
        $$('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
        closeMobileCart();
        return;
      }
      if ((e.key === '/' && !inInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        switchView('billing');
        $('#menu-search').focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        switchView('billing');
        setOrderMode('dine-in');
      } else if (e.key === 'F3') {
        e.preventDefault();
        switchView('billing');
        setOrderMode('takeaway');
      } else if (e.key === 'F4') {
        e.preventDefault();
        switchView('billing');
        setOrderMode('delivery');
      } else if (e.key === 'F8' && state.cart.length > 0) {
        e.preventDefault();
        openPrintPreview(buildOrderObjectFromCart(false), 'kot', state.settings.kotLang);
      } else if (e.key === 'F9' && state.cart.length > 0) {
        e.preventDefault();
        openCheckoutModal();
      }
    });
  }

  /* --------------------------------------------------------------------------
     SERVICE WORKER REGISTRATION
  -------------------------------------------------------------------------- */
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              toast('Update ready — refresh to get latest Kasuki POS.', 'info');
            }
          });
        });
      }).catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    });
  }

  /* --------------------------------------------------------------------------
     INIT
  -------------------------------------------------------------------------- */
  function init() {
    applyTheme(state.theme);
    updateHeaderBranding();
    ensureDailyToken();
    populateCategorySelects();
    renderCategoryBar();
    renderComboShowcase();
    renderMenuGrid();
    renderOrderContext();
    renderCart();
    updateHeldBadge();
    updateSyncStatusUI();
    bindEvents();
    registerServiceWorker();

    // Auto-sync latest prices/menu and any queued offline orders on startup
    if (getSheetEndpoint() && navigator.onLine) {
      pullMenuFromSheet(true);
      if (state.orders.some((o) => !o.synced)) {
        syncOfflineOrders();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
