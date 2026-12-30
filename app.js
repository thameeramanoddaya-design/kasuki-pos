/* ============================================================================
   කසුකි POS v2 — නිව් කසුකි ෆැමිලි රෙස්ටුරන්ට්, ඉංගිරිය
   සම්පූර්ණ සිංහල | Offline-First | Google Sheets Cross-Device Cloud Database
============================================================================ */

(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     CONFIGURATION — ඔබේ Google Apps Script Web App URL එක මෙහි දැමුවහොත්
     කිසිදු සැකසුමකින් තොරව ඕනෑම දුරකථනයකින් සෘජුවම සම්බන්ධ වේ!
  -------------------------------------------------------------------------- */
  const DEFAULT_SHEET_URL = '';

  const STORAGE_KEYS = {
    settings: 'kasuki_pos_settings_v2',
    menu: 'kasuki_pos_menu_v2',
    orders: 'kasuki_pos_orders_v1',
    returns: 'kasuki_pos_returns_v1',
    held: 'kasuki_pos_held_v1',
    token: 'kasuki_pos_token_v1',
    theme: 'kasuki_pos_theme_v1',
    lastSync: 'kasuki_pos_last_sync_v1'
  };

  const DEFAULT_SETTINGS = {
    businessName: 'නිව් කසුකි ෆැමිලි රෙස්ටුරන්ට්',
    address: 'පානදුර පාර, ඉංගිරිය, ශ්‍රී ලංකාව (12440)',
    phone: '077 454 6886 / 076 718 6886',
    email: 'madukachathuranga99@gmail.com',
    hours: 'දිනපතා පෙ.ව. 10:00 - ප.ව. 11:00',
    footer: 'අප වෙත පැමිණි ඔබට ස්තුතියි! නැවත එන්න.',
    paperWidth: '80mm',
    kotLang: 'both', // 'si' | 'both' | 'en'
    tableCount: 15,
    defaultDeliveryFee: 0,
    autoPrintBill: true,
    soundFx: true,
    sheetUrl: DEFAULT_SHEET_URL,
    sheetSecret: ''
  };

  const CATEGORIES = [
    { id: 'all', name: 'සියල්ල' },
    { id: 'combos', name: 'කොම්බෝ දීමනා', isCombo: true },
    { id: 'kottu', name: 'කොත්තු' },
    { id: 'fried-rice', name: 'ෆ්‍රයිඩ් රයිස් සහ විශේෂ' },
    { id: 'rice-curry', name: 'බත් සහ ව්‍යංජන' },
    { id: 'noodles-soups', name: 'නූඩ්ල්ස් සහ සුප්' },
    { id: 'bites-curries', name: 'බයිට්ස් සහ ව්‍යංජන' },
    { id: 'desserts-beverages', name: 'අතුරුපස සහ බීම' }
  ];

  const DEFAULT_MENU = [
    // කොත්තු
    { id: 'kt-chicken', category: 'kottu', nameEn: 'Chicken Kottu', nameSi: 'චිකන් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1100 }, { key: 'L', label: 'ලොකු', price: 1550 }] },
    { id: 'kt-egg', category: 'kottu', nameEn: 'Egg Kottu', nameSi: 'බිත්තර කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 900 }, { key: 'L', label: 'ලොකු', price: 1300 }] },
    { id: 'kt-mixed', category: 'kottu', nameEn: 'Mixed Kottu', nameSi: 'මික්ස් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1350 }, { key: 'L', label: 'ලොකු', price: 1950 }] },
    { id: 'kt-seafood', category: 'kottu', nameEn: 'Seafood Kottu', nameSi: 'සීෆුඩ් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1450 }, { key: 'L', label: 'ලොකු', price: 2050 }] },
    { id: 'kt-cheese-chicken', category: 'kottu', nameEn: 'Cheese Chicken Kottu', nameSi: 'චීස් චිකන් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1450 }, { key: 'L', label: 'ලොකු', price: 2000 }] },
    { id: 'kt-cheese-egg', category: 'kottu', nameEn: 'Cheese Egg Kottu', nameSi: 'චීස් බිත්තර කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1250 }, { key: 'L', label: 'ලොකු', price: 1750 }] },
    { id: 'kt-cheese-mixed', category: 'kottu', nameEn: 'Cheese Mixed Kottu', nameSi: 'චීස් මික්ස් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1700 }, { key: 'L', label: 'ලොකු', price: 2350 }] },
    { id: 'kt-cheese-seafood', category: 'kottu', nameEn: 'Cheese Seafood Kottu', nameSi: 'චීස් සීෆුඩ් කොත්තු', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1800 }, { key: 'L', label: 'ලොකු', price: 2450 }] },

    // ෆ්‍රයිඩ් රයිස් සහ විශේෂ රයිස්
    { id: 'fr-chicken', category: 'fried-rice', nameEn: 'Chicken Fried Rice', nameSi: 'චිකන් ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1050 }, { key: 'L', label: 'ලොකු', price: 1500 }] },
    { id: 'fr-egg', category: 'fried-rice', nameEn: 'Egg Fried Rice', nameSi: 'බිත්තර ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 850 }, { key: 'L', label: 'ලොකු', price: 1250 }] },
    { id: 'fr-mixed', category: 'fried-rice', nameEn: 'Mixed Fried Rice', nameSi: 'මික්ස් ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1350 }, { key: 'L', label: 'ලොකු', price: 1900 }] },
    { id: 'fr-seafood', category: 'fried-rice', nameEn: 'Seafood Fried Rice', nameSi: 'සීෆුඩ් ෆ්‍රයිඩ් රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1450 }, { key: 'L', label: 'ලොකු', price: 2050 }] },
    { id: 'fr-jeera', category: 'fried-rice', nameEn: 'Jeera Rice', nameSi: 'ජීරා රයිස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 850 }, { key: 'L', label: 'ලොකු', price: 1250 }] },
    { id: 'fr-biriyani', category: 'fried-rice', nameEn: 'Chicken Biriyani', nameSi: 'චිකන් බිරියානි', desc: 'චිකන් ලෙග්, බිත්තර, සලාද, රයිතා', available: true, sizes: [{ key: 'S', label: 'සම්පූර්ණ', price: 1450 }] },

    // බත් සහ ව්‍යංජන (දිවා ආහාර)
    { id: 'rc-fish', category: 'rice-curry', nameEn: 'Fish Rice & Curry', nameSi: 'මාළු බත් සහ ව්‍යංජන', desc: 'දිවා ආහාර විශේෂ', available: true, sizes: [{ key: 'S', label: 'පිඟාන', price: 650 }] },
    { id: 'rc-chicken', category: 'rice-curry', nameEn: 'Chicken Rice & Curry', nameSi: 'චිකන් බත් සහ ව්‍යංජන', desc: 'දිවා ආහාර විශේෂ', available: true, sizes: [{ key: 'S', label: 'පිඟාන', price: 750 }] },
    { id: 'rc-egg', category: 'rice-curry', nameEn: 'Egg Rice & Curry', nameSi: 'බිත්තර බත් සහ ව්‍යංජන', desc: 'දිවා ආහාර විශේෂ', available: true, sizes: [{ key: 'S', label: 'පිඟාන', price: 550 }] },
    { id: 'rc-veg', category: 'rice-curry', nameEn: 'Vegetable Rice & Curry', nameSi: 'එළවළු බත් සහ ව්‍යංජන', desc: 'දිවා ආහාර විශේෂ', available: true, sizes: [{ key: 'S', label: 'පිඟාන', price: 480 }] },

    // නූඩ්ල්ස් සහ සුප්
    { id: 'ns-chicken', category: 'noodles-soups', nameEn: 'Chicken Fried Noodles', nameSi: 'චිකන් ෆ්‍රයිඩ් නූඩ්ල්ස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1050 }, { key: 'L', label: 'ලොකු', price: 1500 }] },
    { id: 'ns-seafood', category: 'noodles-soups', nameEn: 'Seafood Fried Noodles', nameSi: 'සීෆුඩ් ෆ්‍රයිඩ් නූඩ්ල්ස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1450 }, { key: 'L', label: 'ලොකු', price: 2000 }] },
    { id: 'ns-mixed', category: 'noodles-soups', nameEn: 'Mixed Fried Noodles', nameSi: 'මික්ස් ෆ්‍රයිඩ් නූඩ්ල්ස්', desc: '', available: true, sizes: [{ key: 'R', label: 'කුඩා', price: 1350 }, { key: 'L', label: 'ලොකු', price: 1900 }] },
    { id: 'ns-soup', category: 'noodles-soups', nameEn: 'Hot and Sour Soup', nameSi: 'හොට් ඇන්ඩ් සවර් සුප්', desc: '', available: true, sizes: [{ key: 'S', label: 'කෝප්පය', price: 950 }] },

    // බයිට්ස් සහ ව්‍යංජන
    { id: 'bc-chili-chicken', category: 'bites-curries', nameEn: 'Chili Chicken', nameSi: 'චිලී චිකන්', desc: '', available: true, sizes: [{ key: 'S', label: 'එකක්', price: 1550 }] },
    { id: 'bc-devilled-chicken', category: 'bites-curries', nameEn: 'Devilled Chicken', nameSi: 'ඩෙවිල්ඩ් චිකන්', desc: '', available: true, sizes: [{ key: 'S', label: 'එකක්', price: 1650 }] },
    { id: 'bc-devilled-pork', category: 'bites-curries', nameEn: 'Devilled Pork', nameSi: 'ඩෙවිල්ඩ් පෝක්', desc: '', available: true, sizes: [{ key: 'S', label: 'එකක්', price: 1850 }] },
    { id: 'bc-devilled-fish', category: 'bites-curries', nameEn: 'Devilled Fish', nameSi: 'ඩෙවිල්ඩ් ෆිෂ්', desc: '', available: true, sizes: [{ key: 'S', label: 'එකක්', price: 1750 }] },
    { id: 'bc-hbc', category: 'bites-curries', nameEn: 'Hot Butter Cuttlefish', nameSi: 'හොට් බටර් කට්ල්ෆිෂ්', desc: 'විශේෂ ආහාරය', available: true, sizes: [{ key: 'S', label: 'එකක්', price: 2150 }] },

    // අතුරුපස සහ බීම
    { id: 'db-watalappan', category: 'desserts-beverages', nameEn: 'Watalappan', nameSi: 'වටලප්පන්', desc: '', available: true, sizes: [{ key: 'S', label: 'කප්', price: 380 }] },
    { id: 'db-fruit-salad', category: 'desserts-beverages', nameEn: 'Fruit Salad', nameSi: 'පළතුරු සලාද', desc: '', available: true, sizes: [{ key: 'S', label: 'කෝප්පය', price: 420 }] },
    { id: 'db-ice-cream', category: 'desserts-beverages', nameEn: 'Ice Cream', nameSi: 'අයිස් ක්‍රීම්', desc: '', available: true, sizes: [{ key: 'S', label: 'ස්කූප්', price: 400 }] },
    { id: 'db-soda', category: 'desserts-beverages', nameEn: 'Coca-Cola / Sprite', nameSi: 'කොකා-කෝලා / ස්ප්‍රයිට්', desc: '', available: true, sizes: [{ key: '500ml', label: '500ml', price: 250 }, { key: '1.5L', label: '1.5L', price: 600 }] },
    { id: 'db-juice', category: 'desserts-beverages', nameEn: 'Fresh Juice', nameSi: 'නැවුම් පළතුරු යුෂ', desc: '', available: true, sizes: [{ key: 'S', label: 'වීදුරුව', price: 450 }] },
    { id: 'db-water', category: 'desserts-beverages', nameEn: 'Mineral Water', nameSi: 'පානීය ජල බෝතලය', desc: '1L බෝතලය', available: true, sizes: [{ key: 'S', label: 'බෝතලය', price: 150 }] }
  ];

  const COMBO_OFFERS = [
    {
      id: 'combo-2lmix-1rck',
      title: 'ලොකු මික්ස් රයිස් 2ක් ගන්න — කුඩා චිකන් කොත්තු 1ක් නොමිලේ!',
      desc: 'මික්ස් ෆ්‍රයිඩ් රයිස් (ලොකු) × 2 සහ චිකන් කොත්තු (කුඩා) × 1 (රු. 0) ස්වයංක්‍රීයව එකතු වේ',
      tag: 'හොඳම දීමනාව',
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
    returns: loadJSON(STORAGE_KEYS.returns, []),
    heldOrders: loadJSON(STORAGE_KEYS.held, []),
    tokenState: loadJSON(STORAGE_KEYS.token, { date: getTodayStr(), next: 1 }),
    lastSync: localStorage.getItem(STORAGE_KEYS.lastSync) || '',
    theme: localStorage.getItem(STORAGE_KEYS.theme) || 'dark',

    orderMode: 'dine-in',
    tableNumber: 1,
    deliveryInfo: { name: '', phone: '', address: '', fee: 0 },
    cart: [],
    discountType: 'rs',
    discountValue: 0,
    activeHeldId: null,

    selectedCategory: 'all',
    searchQuery: '',
    isSyncing: false,
    deferredInstallPrompt: null,

    editingNoteIndex: null,
    checkoutMethod: 'cash',
    checkoutKotLang: 'both',
    previewOrder: null,
    previewDoc: 'bill',
    previewWidth: '80mm',
    previewKotLang: 'both',
    detailOrderId: null,
    draftReturnItems: [],
    draftReturnOrderId: ''
  };

  /* --------------------------------------------------------------------------
     HELPERS
  -------------------------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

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
    } catch {
      toast('ගබඩා ඉඩ පිරෙමින් පවතී — ඉක්මනින් Backup එකක් ගන්න.', 'warning');
    }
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
    return Math.round(Number(num) || 0).toLocaleString('en-LK');
  }

  function formatRs(num) {
    return `රු. ${formatMoney(num)}`;
  }

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getLocalDateFromISO(isoStr) {
    if (!isoStr) return getTodayStr();
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return getTodayStr();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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
    return c ? c.name : 'වෙනත්';
  }

  function modeLabel(mode) {
    if (mode === 'takeaway') return 'ගෙන යාම';
    if (mode === 'delivery') return 'ඩෙලිවරි';
    return 'මෙහි ආහාර';
  }

  function paymentLabel(method) {
    return method === 'card' ? 'කාඩ්පත්' : 'මුදල්';
  }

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
    } catch {}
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
    }, 2800);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  // URL parameter auto-connect (?sheet=https://...&secret=...)
  function applyUrlDatabaseParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const sheetParam = (params.get('sheet') || params.get('db') || '').trim();
      const secretParam = (params.get('secret') || '').trim();
      if (sheetParam && sheetParam.startsWith('https://script.google.com/')) {
        state.settings.sheetUrl = sheetParam;
        if (secretParam) state.settings.sheetSecret = secretParam;
        saveJSON(STORAGE_KEYS.settings, state.settings);
        // Clean URL bar so bookmarking stays neat while keeping config saved
        window.history.replaceState({}, document.title, window.location.pathname);
        toast('Google Sheet දත්ත ගබඩාව ස්වයංක්‍රීයව සම්බන්ධ විය!', 'success');
      }
    } catch {}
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
     THEME & STATUS
  -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = $('#meta-theme-color');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#191512' : '#ffffff');
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  }

  function applyPaperWidth(width) 
  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.msFullscreenElement ||
      document.documentElement.getAttribute('data-fullscreen') === 'true'
    );
  }

  function updateFullscreenUI() {
    const active = isFullscreenActive();
    const btn = $('#btn-fullscreen');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(active));
    btn.title = active ? 'Full Screen ඉවත් කරන්න (Esc)' : 'Full Screen මාරු කරන්න';
    btn.setAttribute('aria-label', btn.title);
  }

  async function toggleFullscreen() {
    const docEl = document.documentElement;
    try {
      if (!isFullscreenActive()) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        } else {
          docEl.setAttribute('data-fullscreen', 'true');
          updateFullscreenUI();
          toast('iPhone/iPad Safari හි Full Screen සඳහා Share → Add to Home Screen භාවිත කරන්න.', 'info');
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        docEl.removeAttribute('data-fullscreen');
        updateFullscreenUI();
      }
    } catch {
      toast('Full Screen මාරු කිරීමට නොහැකි විය.', 'warning');
    }
  }{
    document.documentElement.setAttribute('data-paper-width', width === '58mm' ? '58mm' : '80mm');
  }

  function updateHeaderBranding() {
    const short = (state.settings.businessName || 'නිව් කසුකි').replace('ෆැමිලි රෙස්ටුරන්ට්', '').trim();
    $('#header-brand-sub').textContent = `${short} · ඉංගිරිය`;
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
      label.textContent = 'Sync වෙමින්...';
    } else if (!hasUrl) {
      dot.classList.add('offline');
      label.textContent = online ? 'දේශීයව Save' : 'Offline';
    } else if (!online) {
      dot.classList.add('offline');
      label.textContent = 'Offline පෝලිම';
    } else if (pendingCount > 0) {
      dot.classList.add('offline');
      label.textContent = 'Sync අවශ්‍යයි';
    } else {
      dot.classList.add('online');
      label.textContent = 'Sheet සජීවී';
    }

    badge.textContent = String(pendingCount);
    badge.classList.toggle('hidden', pendingCount === 0);

    const rp = $('#report-pending-count');
    if (rp) rp.textContent = String(state.orders.filter((o) => !o.synced).length);
    const retPending = state.returns.filter((r) => !r.synced).length;
    const retp = $('#returns-pending-count');
    if (retp) retp.textContent = String(retPending);
    const totalPending = state.orders.filter((o) => !o.synced).length + retPending;
    badge.textContent = String(totalPending);
    badge.classList.toggle('hidden', totalPending === 0);
    const sp = $('#settings-pending-count');
    if (sp) sp.textContent = String(totalPending);

    const pill = $('#settings-sync-pill');
    if (pill) {
      if (!hasUrl) {
        pill.textContent = 'සම්බන්ධ නැත';
        pill.className = 'sync-pill';
      } else if (totalPending > 0) {
        pill.textContent = `${totalPending}ක් Sync නොවූ`;
        pill.className = 'sync-pill';
      } else {
        pill.textContent = online ? 'සම්බන්ධයි' : 'Offline';
        pill.className = online ? 'sync-pill connected' : 'sync-pill';
      }
    }

    const lastEl = $('#settings-last-sync');
    if (lastEl) lastEl.textContent = state.lastSync ? formatDateTime(state.lastSync) : 'තවම නැත';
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
    $$('.nav-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === viewName));
    $$('.view').forEach((sec) => sec.classList.toggle('active', sec.id === `view-${viewName}`));
    if (viewName === 'reports') renderReports();
    if (viewName === 'returns') renderReturns();
    if (viewName === 'menu') renderMenuManager();
    if (viewName === 'settings') populateSettingsForm();
  }

  /* --------------------------------------------------------------------------
     ORDER MODES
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
      lbl.textContent = 'මේසය';
      val.textContent = `මේසය ${state.tableNumber}`;
      cartBadge.textContent = 'මෙහි ආහාර';
      cartTarget.textContent = `මේසය ${state.tableNumber}`;
      delStrip.classList.add('hidden');
    } else if (state.orderMode === 'takeaway') {
      const tok = peekNextToken();
      lbl.textContent = 'ටෝකන්';
      val.textContent = tok;
      cartBadge.textContent = 'ගෙන යාම';
      cartTarget.textContent = `ටෝකන් ${tok}`;
      delStrip.classList.add('hidden');
    } else {
      const feeText = state.deliveryInfo.fee > 0 ? formatRs(state.deliveryInfo.fee) : 'නොමිලේ';
      lbl.textContent = 'ඩෙලිවරි';
      val.textContent = state.deliveryInfo.name ? `${state.deliveryInfo.name} (${feeText})` : `විස්තර දාන්න (${feeText})`;
      cartBadge.textContent = 'ඩෙලිවරි';
      cartTarget.textContent = state.deliveryInfo.name || 'පාරිභෝගිකයා';
      delStrip.classList.remove('hidden');
      $('#ds-name').textContent = state.deliveryInfo.name
        ? `${state.deliveryInfo.name} · ${state.deliveryInfo.phone || ''}`
        : 'පාරිභෝගික විස්තර අවශ්‍යයි';
      $('#ds-detail').textContent = state.deliveryInfo.address
        ? `${state.deliveryInfo.address} · ගාස්තුව: ${state.deliveryInfo.fee > 0 ? formatRs(state.deliveryInfo.fee) : 'නොමිලේ'}`
        : 'නම, දුරකථන, ලිපිනය සහ ගාස්තුව ඇතුළත් කරන්න';
    }
  }

  function openContextEditor() {
    if (state.orderMode === 'dine-in') {
      renderTableSelectorModal();
      openModal('modal-tables');
    } else if (state.orderMode === 'delivery') {
      openDeliveryModal();
    } else {
      toast(`ඊළඟ ටෝකන් අංකය: ${peekNextToken()}`);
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
        ? formatRs(calcTotals(held.cart, held.discountType, held.discountValue, 'dine-in', 0).grandTotal)
        : 'තිබේ';
      html += `
        <button type="button" class="${cls}" data-table="${t}">
          <span class="table-num">මේසය ${t}</span>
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
     MENU & COMBOS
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
      if (cItem.free) savings += sizeObj.price * cItem.qty;
      else paidTotal += sizeObj.price * cItem.qty;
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
              <span class="combo-save-pill">ඉතිරිය ${formatRs(savings)}</span>
            </div>
            <h3 class="combo-title">${escapeHtml(combo.title)}</h3>
            <p class="combo-desc">${escapeHtml(combo.desc)}</p>
          </div>
          <button type="button" class="combo-add-btn" data-combo-id="${escapeHtml(combo.id)}">
            <span>+ එකතු කරන්න</span>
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
      if (state.selectedCategory !== 'all' && item.category !== state.selectedCategory) return false;
      if (!q) return true;
      return (
        (item.nameSi || '').toLowerCase().includes(q) ||
        (item.nameEn || '').toLowerCase().includes(q) ||
        (item.desc || '').toLowerCase().includes(q) ||
        getCategoryName(item.category).toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>"${escapeHtml(state.searchQuery)}" සඳහා ආහාර හමු නොවීය.</p></div>`;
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
            <span class="single-add-label">+ එකතු කරන්න</span>
            <span class="size-price">${formatRs(s.price)}</span>
          </button>
        `;
      } else {
        buttonsHtml = `<div class="size-btn-row">` + item.sizes.map((s) => `
          <button type="button" class="size-btn" data-add-item="${escapeHtml(item.id)}" data-size="${escapeHtml(s.key)}">
            <span class="size-label">${escapeHtml(s.label)}</span>
            <span class="size-price">${formatMoney(s.price)}</span>
          </button>
        `).join('') + `</div>`;
      }

      return `
        <article class="menu-card ${soldOut ? 'sold-out' : ''}" data-card-id="${escapeHtml(item.id)}">
          <div class="menu-card-top">
            <span class="menu-card-cat">${escapeHtml(catName)}</span>
            <h3 class="menu-card-name sinhala-text">${escapeHtml(item.nameSi || item.nameEn)}</h3>
            <span class="menu-card-si">${escapeHtml(item.nameEn)}</span>
            ${item.desc ? `<span class="menu-card-desc">${escapeHtml(item.desc)}</span>` : ''}
            ${soldOut ? `<span class="menu-card-soldout-tag">අවසන්</span>` : ''}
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
     CART
  -------------------------------------------------------------------------- */
  function addToCart(menuId, sizeKey) {
    const item = state.menu.find((m) => m.id === menuId);
    if (!item || item.available === false) return;
    const sizeObj = item.sizes.find((s) => s.key === sizeKey) || item.sizes[0];
    if (!sizeObj) return;

    const existing = state.cart.find(
      (c) => c.menuId === item.id && c.sizeKey === sizeObj.key && !c.isFreeCombo && !c.note
    );
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        lineId: `${item.id}_${sizeObj.key}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        menuId: item.id,
        category: item.category,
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
      toast('කොම්බෝ අයිතම මෙනුවේ හමු නොවීය.', 'warning');
      return;
    }

    for (const r of resolved) {
      if (r.free) {
        state.cart.push({
          lineId: `free_${r.menuItem.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          menuId: r.menuItem.id,
          category: r.menuItem.category,
          nameEn: r.menuItem.nameEn,
          nameSi: r.menuItem.nameSi || r.menuItem.nameEn,
          sizeKey: r.sizeObj.key,
          sizeLabel: r.sizeObj.label,
          price: 0,
          originalPrice: Number(r.sizeObj.price) || 0,
          qty: r.qty,
          note: 'කොම්බෝ නොමිලේ',
          isFreeCombo: true,
          comboName: combo.title
        });
      } else {
        const existing = state.cart.find(
          (c) => c.menuId === r.menuItem.id && c.sizeKey === r.sizeObj.key && !c.isFreeCombo && !c.note
        );
        if (existing) existing.qty += r.qty;
        else {
          state.cart.push({
            lineId: `${r.menuItem.id}_${r.sizeObj.key}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            menuId: r.menuItem.id,
            category: r.menuItem.category,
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
    toast(`කොම්බෝ එකතු විය! ඉතිරිය ${formatRs(savings)}`, 'success');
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
    if (!silent) toast('ඇණවුම හිස් කරන ලදී');
  }

  function renderCart() {
    const container = $('#cart-items');
    const count = getCartItemCount();
    const totals = getCurrentTotals();

    $('#cart-item-count').textContent = `අයිතම ${count}`;
    $('#mcb-count').textContent = String(count);
    $('#mcb-total').textContent = formatRs(totals.grandTotal);

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <p>ඇණවුම හිස්ය</p>
          <small>බිල් කිරීම ආරම්භ කිරීමට ඕනෑම ආහාරයක් තෝරන්න.</small>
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
                <div class="ci-name sinhala-text">${escapeHtml(item.nameSi || item.nameEn)}</div>
                <div class="ci-meta">
                  <span class="ci-size-tag">${escapeHtml(item.sizeLabel)}</span>
                  ${item.isFreeCombo ? `<span class="ci-free-tag">නොමිලේ</span>` : `<span class="ci-unit">@ ${formatMoney(item.price)}</span>`}
                </div>
              </div>
              <div class="ci-line-total">
                ${item.isFreeCombo ? `රු. 0<s>${formatRs(origLine)}</s>` : formatRs(lineTotal)}
              </div>
            </div>
            ${item.note && !item.isFreeCombo ? `<div class="ci-note-pill">සටහන: ${escapeHtml(item.note)}</div>` : ''}
            <div class="ci-bottom">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="-1" aria-label="අඩු කරන්න">&minus;</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="1" aria-label="වැඩි කරන්න">+</button>
              </div>
              <div class="ci-actions">
                <button type="button" class="ci-action-btn" data-note-idx="${idx}">සටහන</button>
                <button type="button" class="ci-action-btn del" data-del-idx="${idx}">ඉවත්</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      $$('#cart-items [data-qty-idx]').forEach((btn) => btn.addEventListener('click', () => updateCartQty(Number(btn.dataset.qtyIdx), Number(btn.dataset.delta))));
      $$('#cart-items [data-note-idx]').forEach((btn) => btn.addEventListener('click', () => openNoteModal(Number(btn.dataset.noteIdx))));
      $$('#cart-items [data-del-idx]').forEach((btn) => btn.addEventListener('click', () => removeCartItem(Number(btn.dataset.delIdx))));
    }

    $('#sum-subtotal').textContent = formatRs(totals.subtotal);
    $('#row-combo-savings').classList.toggle('hidden', totals.comboSavings <= 0);
    $('#sum-combo-savings').textContent = `- ${formatRs(totals.comboSavings)}`;
    $('#row-discount').classList.toggle('hidden', totals.discountAmount <= 0);
    $('#sum-discount').textContent = `- ${formatRs(totals.discountAmount)}`;
    $('#row-delivery-fee').classList.toggle('hidden', state.orderMode !== 'delivery');
    $('#sum-delivery-fee').textContent = totals.deliveryFee > 0 ? formatRs(totals.deliveryFee) : 'නොමිලේ';
    $('#sum-grand-total').textContent = formatRs(totals.grandTotal);

    const hasItems = state.cart.length > 0;
    $('#btn-open-checkout').disabled = !hasItems;
    $('#btn-quick-kot').disabled = !hasItems;
    $('#btn-hold-order').disabled = !hasItems;
  }

  /* --------------------------------------------------------------------------
     COOKING NOTES & HELD ORDERS
  -------------------------------------------------------------------------- */
  function openNoteModal(idx) {
    const item = state.cart[idx];
    if (!item) return;
    state.editingNoteIndex = idx;
    $('#note-item-name').textContent = `${item.nameSi || item.nameEn} (${item.sizeLabel}) × ${item.qty}`;
    $('#note-custom-input').value = item.note || '';
    openModal('modal-note');
  }

  function holdCurrentOrder() {
    if (state.cart.length === 0) return;
    const heldId = state.activeHeldId || `HLD-${Date.now()}`;
    const label =
      state.orderMode === 'dine-in'
        ? `මේසය ${state.tableNumber}`
        : state.orderMode === 'takeaway'
        ? `ගෙන යාම ${peekNextToken()}`
        : `ඩෙලිවරි · ${state.deliveryInfo.name || 'පාරිභෝගිකයා'}`;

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

    state.heldOrders = state.heldOrders.filter(
      (h) => h.id !== heldId && !(record.orderMode === 'dine-in' && h.orderMode === 'dine-in' && Number(h.tableNumber) === Number(record.tableNumber))
    );
    state.heldOrders.unshift(record);
    saveJSON(STORAGE_KEYS.held, state.heldOrders);
    updateHeldBadge();
    clearCart(true);
    closeMobileCart();
    toast(`${label} ඇණවුම තබාගන්නා ලදී`, 'success');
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
    toast(`${held.label} නැවත විවෘත කළා`, 'success');
  }

  function renderHeldOrdersModal() {
    const list = $('#held-orders-list');
    if (state.heldOrders.length === 0) {
      list.innerHTML = `<div class="empty-state"><p>විවෘත / තබාගත් ඇණවුම් නොමැත.</p></div>`;
      return;
    }

    list.innerHTML = state.heldOrders.map((h) => {
      const totals = calcTotals(h.cart, h.discountType, h.discountValue, h.orderMode, h.deliveryInfo?.fee || 0);
      const qtyCount = h.cart.reduce((s, c) => s + c.qty, 0);
      return `
        <div class="held-item">
          <div class="held-info">
            <strong>${escapeHtml(h.label)}</strong>
            <span>අයිතම ${qtyCount} · ${formatRs(totals.grandTotal)} · ${formatTime(h.savedAt)}</span>
          </div>
          <div class="held-actions">
            <button type="button" class="btn btn-primary btn-sm" data-resume-held="${escapeHtml(h.id)}">විවෘත කරන්න</button>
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
     CHECKOUT & FINALIZE
  -------------------------------------------------------------------------- */
  function openCheckoutModal() {
    if (state.cart.length === 0) return;
    if (state.orderMode === 'delivery' && (!state.deliveryInfo.name || !state.deliveryInfo.phone)) {
      toast('කරුණාකර ඩෙලිවරි පාරිභෝගිකයාගේ නම සහ දුරකථන අංකය ඇතුළත් කරන්න.', 'warning');
      openDeliveryModal();
      return;
    }

    const totals = getCurrentTotals();
    const targetText =
      state.orderMode === 'dine-in'
        ? `මෙහි ආහාර · මේසය ${state.tableNumber}`
        : state.orderMode === 'takeaway'
        ? `ගෙන යාම · ටෝකන් ${peekNextToken()}`
        : `ඩෙලිවරි · ${state.deliveryInfo.name}`;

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
      lbl.textContent = 'තව අඩු මුදල';
      val.textContent = formatRs(Math.abs(change));
    } else {
      banner.classList.remove('short');
      lbl.textContent = 'ඉතිරි මුදල';
      val.textContent = formatRs(change);
    }
  }

  function buildOrderObjectFromCart(finalized = false) {
    const totals = getCurrentTotals();
    const token =
      state.orderMode === 'takeaway'
        ? finalized ? consumeNextToken() : peekNextToken()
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
    if (state.cart.length === 0) return;
    const totals = getCurrentTotals();
    if (state.checkoutMethod === 'cash') {
      const received = Number($('#chk-cash-received').value) || 0;
      if (received < totals.grandTotal) {
        toast('ලැබුණු මුදල මුළු ගාණට වඩා අඩුයි!', 'error');
        return;
      }
    }

    const order = buildOrderObjectFromCart(true);
    state.orders.unshift(order);
    saveJSON(STORAGE_KEYS.orders, state.orders);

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
    toast(`ඇණවුම ${order.tokenNumber || order.orderId.slice(-6)} Save විය!`, 'success');

    if (afterAction === 'bill') openPrintPreview(order, 'bill', state.checkoutKotLang);
    else if (afterAction === 'both') openPrintPreview(order, 'both', state.checkoutKotLang);

    if (getSheetEndpoint() && navigator.onLine) {
      syncSingleOrder(order);
    }
  }

  /* --------------------------------------------------------------------------
     THERMAL PRINTING (58mm / 80mm — BILL & KOT)
  -------------------------------------------------------------------------- */
  function buildBillHtml(order) {
    const s = state.settings;
    let targetLine = '';
    if (order.orderMode === 'dine-in') {
      targetLine = `<div class="rcpt-meta"><span>වර්ගය: <strong>මෙහි ආහාර</strong></span><span><strong>මේසය ${escapeHtml(order.tableNumber)}</strong></span></div>`;
    } else if (order.orderMode === 'takeaway') {
      targetLine = `<div class="rcpt-meta"><span>වර්ගය: <strong>ගෙන යාම</strong></span><span>ටෝකන්: <strong>${escapeHtml(order.tokenNumber)}</strong></span></div>`;
    } else {
      targetLine = `
        <div class="rcpt-meta"><span>වර්ගය: <strong>ඩෙලිවරි</strong></span><span>${order.deliveryFee > 0 ? formatRs(order.deliveryFee) : 'නොමිලේ'}</span></div>
        ${order.delivery ? `
          <div class="rcpt-sub"><strong>නම:</strong> ${escapeHtml(order.delivery.name)}</div>
          <div class="rcpt-sub"><strong>දුරකථන:</strong> ${escapeHtml(order.delivery.phone)}</div>
          <div class="rcpt-sub"><strong>ලිපිනය:</strong> ${escapeHtml(order.delivery.address)}</div>
        ` : ''}
      `;
    }

    const rowsHtml = order.items.map((item) => {
      const amt = item.isFreeCombo ? 'නොමිලේ' : formatMoney(item.price * item.qty);
      const sizeStr = item.sizeLabel ? ` (${item.sizeLabel})` : '';
      return `
        <tr>
          <td>
            <div class="rcpt-bold">${escapeHtml(item.nameSi || item.nameEn)}${escapeHtml(sizeStr)}</div>
            ${item.isFreeCombo ? `<div style="font-size:0.8em;">[කොම්බෝ නොමිලේ]</div>` : ''}
          </td>
          <td class="col-qty">${item.qty}</td>
          <td class="col-amt">${amt}</td>
        </tr>
      `;
    }).join('');

    const discLabel = order.discountType === 'pct' ? `වට්ටම (${order.discountValue}%)` : 'වට්ටම';

    return `
      <div class="rcpt-center">
        <h3 class="rcpt-title">${escapeHtml(s.businessName)}</h3>
        <div class="rcpt-sub">${escapeHtml(s.address)}</div>
        <div class="rcpt-sub">දුරකථන/WA: ${escapeHtml(s.phone)}</div>
        ${s.email ? `<div class="rcpt-sub">${escapeHtml(s.email)}</div>` : ''}
        ${s.hours ? `<div class="rcpt-sub">${escapeHtml(s.hours)}</div>` : ''}
      </div>
      <hr class="rcpt-rule-solid" />
      <div class="rcpt-meta">
        <span>බිල්: <strong>${escapeHtml(order.orderId.slice(-10))}</strong></span>
        <span>${escapeHtml(formatTime(order.timestamp))}</span>
      </div>
      <div class="rcpt-meta">
        <span>දිනය: ${escapeHtml(order.date || getLocalDateFromISO(order.timestamp))}</span>
        <span>ගෙවීම: <strong>${escapeHtml(paymentLabel(order.paymentMethod))}</strong></span>
      </div>
      ${targetLine}
      <hr class="rcpt-rule" />
      <table class="rcpt-items-table">
        <thead>
          <tr><th>ආහාරය</th><th class="col-qty">ගණන</th><th class="col-amt">මුදල</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <hr class="rcpt-rule" />
      <div class="rcpt-sum-row"><span>උප එකතුව</span><span>${formatRs(order.subtotal)}</span></div>
      ${order.comboSavings > 0 ? `<div class="rcpt-sum-row"><span>කොම්බෝ ඉතිරිය</span><span>- ${formatRs(order.comboSavings)}</span></div>` : ''}
      ${order.discountAmount > 0 ? `<div class="rcpt-sum-row"><span>${escapeHtml(discLabel)}</span><span>- ${formatRs(order.discountAmount)}</span></div>` : ''}
      ${order.orderMode === 'delivery' ? `<div class="rcpt-sum-row"><span>ඩෙලිවරි ගාස්තුව</span><span>${order.deliveryFee > 0 ? formatRs(order.deliveryFee) : 'නොමිලේ'}</span></div>` : ''}
      <div class="rcpt-sum-row grand"><span>මුළු එකතුව</span><span>${formatRs(order.grandTotal)}</span></div>
      ${order.paymentMethod === 'cash' ? `
        <div class="rcpt-sum-row"><span>ලැබුණු මුදල</span><span>${formatRs(order.cashReceived)}</span></div>
        <div class="rcpt-sum-row rcpt-bold"><span>ඉතිරි මුදල</span><span>${formatRs(order.change)}</span></div>
      ` : `<div class="rcpt-sum-row"><span>කාඩ්පත් ගෙවීම</span><span>${formatRs(order.grandTotal)}</span></div>`}
      <hr class="rcpt-rule" />
      <div class="rcpt-footer">
        <div class="rcpt-bold">${escapeHtml(s.footer)}</div>
        <div style="margin-top:3px;font-size:0.8em;">*** කසුකි POS ***</div>
      </div>
    `;
  }

  function buildKotHtml(order, lang = 'both') {
    let targetTitle = '';
    if (order.orderMode === 'dine-in') targetTitle = `මෙහි ආහාර · මේසය ${order.tableNumber}`;
    else if (order.orderMode === 'takeaway') targetTitle = `ගෙන යාම · ${order.tokenNumber || peekNextToken()}`;
    else targetTitle = `ඩෙලිවරි · ${order.delivery?.name || 'පාරිභෝගිකයා'}`;

    const itemsHtml = order.items.map((item) => {
      const nameSiHtml = `<div class="kot-name-si">${escapeHtml(item.nameSi || item.nameEn)} <span class="kot-size">[${escapeHtml(item.sizeLabel)}]</span></div>`;
      const nameEnHtml = `<div class="kot-name-en">${escapeHtml(item.nameEn)} <span class="kot-size">[${escapeHtml(item.sizeLabel)}]</span></div>`;
      const nameBlock = lang === 'en' ? nameEnHtml : lang === 'si' ? nameSiHtml : nameSiHtml + nameEnHtml;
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
        <span>ඇණවුම: ${escapeHtml(order.orderId === 'DRAFT-KOT' ? 'LIVE' : order.orderId.slice(-8))}</span>
        <span><strong>${escapeHtml(formatTime(order.timestamp))}</strong></span>
      </div>
      <div class="rcpt-meta">
        <span>දිනය: ${escapeHtml(order.date || getTodayStr())}</span>
        <span>අයිතම: <strong>${order.items.reduce((s, i) => s + i.qty, 0)}</strong></span>
      </div>
      <hr class="rcpt-rule-solid" />
      ${itemsHtml}
      <div class="rcpt-center" style="margin-top:10px;font-size:0.85em;font-weight:700;">--- කුස්සියේ ඇණවුම අවසන් ---</div>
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
      paper.innerHTML = buildKotHtml(order, state.previewKotLang) + `<div class="rcpt-page-break"></div>` + buildBillHtml(order);
    } else {
      paper.innerHTML = state.previewDoc === 'kot' ? buildKotHtml(order, state.previewKotLang) : buildBillHtml(order);
    }
  }

  function triggerPrint(mode = 'single') {
    const order = state.previewOrder;
    if (!order) return;
    applyPaperWidth(state.previewWidth);
    const area = $('#print-area');
    if (mode === 'both') {
      area.innerHTML = `<div class="thermal-paper width-${state.previewWidth}">${buildKotHtml(order, state.previewKotLang)}<div class="rcpt-page-break"></div>${buildBillHtml(order)}</div>`;
    } else {
      area.innerHTML = `<div class="thermal-paper width-${state.previewWidth}">${state.previewDoc === 'kot' ? buildKotHtml(order, state.previewKotLang) : buildBillHtml(order)}</div>`;
    }
    window.print();
  }

  /* --------------------------------------------------------------------------
     REPORTS + SOLD ITEMS BY CATEGORY (කාණ්ඩය අනුව විකුණුනු ආහාර)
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
          o.tableNumber ? `මේසය ${o.tableNumber} table ${o.tableNumber}` : '',
          o.delivery?.name,
          o.delivery?.phone,
          (o.items || []).map((i) => `${i.nameSi || ''} ${i.nameEn || ''}`).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function computeSoldItemsByCategory(orders, returnsList = []) {
    const catById = {};
    state.menu.forEach((m) => { catById[m.id] = m.category; });

    const catMap = new Map();
    let grandUnits = 0;

    function ensureEntry(it) {
      const catId = it.category || catById[it.menuId] || 'other';
      if (!catMap.has(catId)) {
        catMap.set(catId, {
          catId,
          catName: getCategoryName(catId),
          totalQty: 0,
          returnQty: 0,
          totalRev: 0,
          items: new Map()
        });
      }
      const catEntry = catMap.get(catId);
      const itemKey = `${it.menuId || it.nameEn}|${it.sizeLabel || ''}`;
      if (!catEntry.items.has(itemKey)) {
        catEntry.items.set(itemKey, {
          nameSi: it.nameSi || it.nameEn || '',
          nameEn: it.nameEn || '',
          sizeLabel: it.sizeLabel || '',
          paidQty: 0,
          freeQty: 0,
          returnQty: 0,
          totalQty: 0,
          rev: 0
        });
      }
      return { catEntry, itemEntry: catEntry.items.get(itemKey) };
    }

    orders.forEach((order) => {
      (order.items || []).forEach((it) => {
        const { catEntry, itemEntry } = ensureEntry(it);
        const qty = Number(it.qty) || 0;
        const rev = it.isFreeCombo ? 0 : (Number(it.price) || 0) * qty;
        grandUnits += qty;
        catEntry.totalQty += qty;
        catEntry.totalRev += rev;
        if (it.isFreeCombo) itemEntry.freeQty += qty;
        else itemEntry.paidQty += qty;
        itemEntry.totalQty += qty;
        itemEntry.rev += rev;
      });
    });

    returnsList.forEach((ret) => {
      (ret.items || []).forEach((it) => {
        const { catEntry, itemEntry } = ensureEntry(it);
        const qty = Number(it.qty) || 0;
        const rev = (Number(it.price) || 0) * qty;
        grandUnits -= qty;
        catEntry.returnQty += qty;
        catEntry.totalQty -= qty;
        catEntry.totalRev = Math.max(0, catEntry.totalRev - rev);
        itemEntry.returnQty += qty;
        itemEntry.totalQty -= qty;
        itemEntry.rev = Math.max(0, itemEntry.rev - rev);
      });
    });

    const orderedCats = [];
    CATEGORIES.filter((c) => c.id !== 'all' && !c.isCombo).forEach((c) => {
      if (catMap.has(c.id)) orderedCats.push(catMap.get(c.id));
    });
    catMap.forEach((val, key) => {
      if (!orderedCats.some((x) => x.catId === key)) orderedCats.push(val);
    });

    orderedCats.forEach((cat) => {
      cat.itemList = Array.from(cat.items.values()).sort((a, b) => b.totalQty - a.totalQty);
    });

    return { categories: orderedCats, grandUnits: Math.max(0, grandUnits) };
  }

  function renderSoldCategoryBreakdown(filteredOrders, filteredReturns = []) {
    const wrap = $('#sold-category-breakdown');
    const badge = $('#sold-total-units-badge');
    const { categories, grandUnits } = computeSoldItemsByCategory(filteredOrders, filteredReturns);

    badge.textContent = `ශුද්ධ ${grandUnits} ක් විකිණී ඇත`;

    if (categories.length === 0) {
      wrap.innerHTML = `<div class="sold-cat-empty" style="grid-column:1/-1;">මෙම දිනයේ තවම කිසිදු ආහාරයක් විකිණී නොමැත.</div>`;
      return;
    }

    wrap.innerHTML = categories.map((cat) => {
      const pct = grandUnits > 0 ? Math.max(0, Math.round((cat.totalQty / grandUnits) * 100)) : 0;
      return `
        <div class="sold-cat-card">
          <div class="sold-cat-head">
            <div>
              <h4 class="sold-cat-title">${escapeHtml(cat.catName)}</h4>
              <div class="sold-cat-sub">විකුණුම් වලින් ${pct}%${cat.returnQty > 0 ? ` · <span class="sold-return-tag">රිටන්: ${cat.returnQty}</span>` : ''}</div>
            </div>
            <div class="sold-cat-stats">
              <span class="sold-cat-qty">${Math.max(0, cat.totalQty)} ක්</span>
              <span class="sold-cat-rev">${formatRs(cat.totalRev)}</span>
            </div>
          </div>
          <div class="bd-track"><div class="bd-fill" style="width:${pct}%"></div></div>
          <div class="sold-item-list">
            ${cat.itemList.map((it) => `
              <div class="sold-item-row">
                <div class="sold-item-info">
                  <div class="sold-item-name sinhala-text">${escapeHtml(it.nameSi)}</div>
                  <div class="sold-item-meta">${escapeHtml(it.sizeLabel)}${it.freeQty > 0 ? ` · නොමිලේ: ${it.freeQty}` : ''}${it.returnQty > 0 ? ` · <span class="sold-return-tag">රිටන්: ${it.returnQty}</span>` : ''}</div>
                </div>
                <div class="sold-item-right">
                  <span class="sold-item-count">${Math.max(0, it.totalQty)} ක්</span>
                  <span class="sold-item-amt">${formatRs(it.rev)}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderReports() {
    updateSyncStatusUI();
    const dateInput = $('#report-date-filter');
    if (!dateInput.dataset.initialized) {
      dateInput.value = getTodayStr();
      dateInput.dataset.initialized = '1';
    }

    const filtered = getFilteredSales();
    const dateVal = dateInput.value;
    const dateReturns = state.returns.filter((r) => !dateVal || (r.date || getLocalDateFromISO(r.timestamp)) === dateVal);
    const totalSales = filtered.reduce((s, o) => s + (Number(o.grandTotal) || 0), 0);
    const totalReturns = dateReturns.reduce((s, r) => s + (Number(r.refundTotal) || 0), 0);
    const netSales = Math.max(0, totalSales - totalReturns);
    const totalOrders = filtered.length;
    const avgOrder = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
    const cashSales = filtered.filter((o) => o.paymentMethod === 'cash').reduce((s, o) => s + o.grandTotal, 0);
    const cardSales = filtered.filter((o) => o.paymentMethod === 'card').reduce((s, o) => s + o.grandTotal, 0);
    const pendingAll = state.orders.filter((o) => !o.synced).length + state.returns.filter((r) => !r.synced).length;

    $('#report-kpis').innerHTML = `
      <div class="kpi-card">
        <span class="kpi-label">මුළු විකුණුම්</span>
        <span class="kpi-value accent">${formatRs(totalSales)}</span>
        <span class="kpi-sub">බිල් ${totalOrders} · සාමාන්‍ය ${formatRs(avgOrder)}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">රිටන් / ආපසු</span>
        <span class="kpi-value ${totalReturns > 0 ? 'danger' : ''}">- ${formatRs(totalReturns)}</span>
        <span class="kpi-sub">රිටන් ${dateReturns.length}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">ශුද්ධ ආදායම (Net)</span>
        <span class="kpi-value success">${formatRs(netSales)}</span>
        <span class="kpi-sub">${dateVal || 'සියලු දින'}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">මුදල් / කාඩ්පත්</span>
        <span class="kpi-value">${formatRs(cashSales)}</span>
        <span class="kpi-sub">කාඩ්පත්: ${formatRs(cardSales)}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Sync නොවූ</span>
        <span class="kpi-value ${pendingAll > 0 ? 'warning' : 'success'}">${pendingAll}</span>
        <span class="kpi-sub">${pendingAll > 0 ? 'Sheet එකට යැවිය යුතුයි' : 'සියල්ල Save වී ඇත'}</span>
      </div>
    `;

    const modes = [
      { key: 'dine-in', label: 'මෙහි ආහාර', cls: '' },
      { key: 'takeaway', label: 'ගෙන යාම', cls: 'takeaway' },
      { key: 'delivery', label: 'ඩෙලිවරි', cls: 'delivery' }
    ];
    $('#report-breakdown').innerHTML = modes.map((m) => {
      const list = filtered.filter((o) => o.orderMode === m.key);
      const rev = list.reduce((s, o) => s + o.grandTotal, 0);
      const pct = totalSales > 0 ? Math.round((rev / totalSales) * 100) : 0;
      return `
        <div class="breakdown-card">
          <div class="bd-head">
            <span>${m.label}</span>
            <span class="pill pill-neutral">බිල් ${list.length} · ${pct}%</span>
          </div>
          <div class="bd-amount">${formatRs(rev)}</div>
          <div class="bd-track"><div class="bd-fill ${m.cls}" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');

    renderSoldCategoryBreakdown(filtered, dateReturns);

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
          ? `මෙහි ආහාර · මේසය ${o.tableNumber}`
          : o.orderMode === 'takeaway'
          ? `ගෙන යාම · ${o.tokenNumber}`
          : `ඩෙලිවරි · ${o.delivery?.name || 'පාරිභෝගිකයා'}`;
      const itemSummary = `අයිතම ${(o.items || []).reduce((s, i) => s + i.qty, 0)}`;
      const syncPill = o.synced
        ? `<span class="pill pill-success">Save වූ</span>`
        : `<span class="pill pill-warning">බලාපොරොත්තු</span>`;

      return `
        <tr>
          <td><strong class="mono">${escapeHtml(o.tokenNumber || o.orderId.slice(-8))}</strong><br><small style="color:var(--text-muted)">${escapeHtml(o.orderId)}</small></td>
          <td>${escapeHtml(formatDateTime(o.timestamp))}</td>
          <td>${escapeHtml(target)}</td>
          <td>${escapeHtml(itemSummary)}</td>
          <td><span class="pill pill-neutral">${escapeHtml(paymentLabel(o.paymentMethod))}</span></td>
          <td class="num mono"><strong>${formatMoney(o.grandTotal)}</strong></td>
          <td>${syncPill}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button type="button" class="ci-action-btn" data-view-order="${escapeHtml(o.orderId)}">බලන්න</button>
              <button type="button" class="ci-action-btn" data-reprint-bill="${escapeHtml(o.orderId)}">බිල්</button>
              <button type="button" class="ci-action-btn" data-reprint-kot="${escapeHtml(o.orderId)}">KOT</button>
              <button type="button" class="ci-action-btn del" data-return-order="${escapeHtml(o.orderId)}">රිටන්</button>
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
    $$('[data-return-order]').forEach((b) => b.addEventListener('click', () => openReturnModal(b.dataset.returnOrder)));
  }

  /* --------------------------------------------------------------------------
     RETURNS / REFUNDS MODULE (රිටන් සහ ආපසු ගෙවීම්)
  -------------------------------------------------------------------------- */
  function generateReturnId() {
    const d = new Date();
    const stamp =
      String(d.getFullYear()).slice(-2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0') + '-' +
      String(d.getHours()).padStart(2, '0') +
      String(d.getMinutes()).padStart(2, '0') +
      String(d.getSeconds()).padStart(2, '0');
    return `RET-${stamp}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
  }

  function getFilteredReturns() {
    const dateVal = $('#return-date-filter').value;
    const q = ($('#returns-search').value || '').trim().toLowerCase();
    const methodF = $('#returns-filter-method').value;

    return state.returns.filter((r) => {
      if (dateVal && (r.date || getLocalDateFromISO(r.timestamp)) !== dateVal) return false;
      if (methodF !== 'all' && r.refundMethod !== methodF) return false;
      if (q) {
        const hay = [
          r.returnId, r.originalOrderId, r.reason, r.note, r.targetLabel,
          (r.items || []).map((i) => `${i.nameSi || ''} ${i.nameEn || ''}`).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderReturns() {
    updateSyncStatusUI();
    const dateInput = $('#return-date-filter');
    if (!dateInput.dataset.initialized) {
      dateInput.value = getTodayStr();
      dateInput.dataset.initialized = '1';
    }

    const filtered = getFilteredReturns();
    const totalRefund = filtered.reduce((s, r) => s + (Number(r.refundTotal) || 0), 0);
    const totalCount = filtered.length;
    const totalUnits = filtered.reduce((s, r) => s + (r.items || []).reduce((a, i) => a + (Number(i.qty) || 0), 0), 0);
    const cashRefund = filtered.filter((r) => r.refundMethod === 'cash').reduce((s, r) => s + (Number(r.refundTotal) || 0), 0);
    const cardRefund = filtered.filter((r) => r.refundMethod === 'card').reduce((s, r) => s + (Number(r.refundTotal) || 0), 0);
    const pendingRet = state.returns.filter((r) => !r.synced).length;

    $('#returns-kpis').innerHTML = `
      <div class="kpi-card">
        <span class="kpi-label">මුළු ආපසු ගෙවීම්</span>
        <span class="kpi-value danger">${formatRs(totalRefund)}</span>
        <span class="kpi-sub">${dateInput.value || 'සියලු දින'}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">රිටන් ගණන</span>
        <span class="kpi-value">${totalCount}</span>
        <span class="kpi-sub">අයිතම ${totalUnits}ක් ආපසු</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">මුදල් ආපසු</span>
        <span class="kpi-value">${formatRs(cashRefund)}</span>
        <span class="kpi-sub">කාඩ්පත්: ${formatRs(cardRefund)}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Sync නොවූ රිටන්</span>
        <span class="kpi-value ${pendingRet > 0 ? 'warning' : 'success'}">${pendingRet}</span>
        <span class="kpi-sub">${pendingRet > 0 ? 'Sheet එකට යැවිය යුතුයි' : 'සියල්ල Save වී ඇත'}</span>
      </div>
    `;

    const tbody = $('#returns-table-body');
    const empty = $('#returns-empty-state');
    if (filtered.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    tbody.innerHTML = filtered.map((r) => {
      const itemsStr = (r.items || []).map((i) => `${i.qty}× ${i.nameSi || i.nameEn}`).join(', ');
      const syncPill = r.synced
        ? `<span class="pill pill-success">Save වූ</span>`
        : `<span class="pill pill-warning">බලාපොරොත්තු</span>`;
      return `
        <tr>
          <td><strong class="mono">${escapeHtml(r.returnId.slice(-8))}</strong><br><small style="color:var(--text-muted)">${escapeHtml(r.returnId)}</small></td>
          <td>${escapeHtml(formatDateTime(r.timestamp))}</td>
          <td class="mono">${escapeHtml(r.originalOrderId || 'Manual')}</td>
          <td>${escapeHtml(r.reason || '-')}${r.note ? `<br><small style="color:var(--text-muted)">${escapeHtml(r.note)}</small>` : ''}</td>
          <td>${escapeHtml(itemsStr)}</td>
          <td><span class="pill pill-neutral">${escapeHtml(paymentLabel(r.refundMethod))}</span></td>
          <td class="num mono" style="color:var(--danger);"><strong>- ${formatMoney(r.refundTotal)}</strong></td>
          <td>${syncPill}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button type="button" class="ci-action-btn" data-print-return="${escapeHtml(r.returnId)}">රිසිට්</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    $$('[data-print-return]').forEach((b) => b.addEventListener('click', () => {
      const ret = state.returns.find((r) => r.returnId === b.dataset.printReturn);
      if (ret) printReturnReceipt(ret);
    }));
  }

  function populateReturnManualSelectors() {
    const itemSel = $('#ret-manual-item');
    itemSel.innerHTML = state.menu.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.nameSi || m.nameEn)}</option>`).join('');
    updateReturnManualSizes();
  }

  function updateReturnManualSizes() {
    const item = state.menu.find((m) => m.id === $('#ret-manual-item').value);
    const sizeSel = $('#ret-manual-size');
    if (!item) { sizeSel.innerHTML = ''; return; }
    sizeSel.innerHTML = item.sizes.map((s) => `<option value="${escapeHtml(s.key)}">${escapeHtml(s.label)} — ${formatMoney(s.price)}</option>`).join('');
  }

  function openReturnModal(preselectOrderId = '') {
    populateReturnManualSelectors();
    const billSel = $('#ret-bill-select');
    const recent = state.orders.slice(0, 60);
    billSel.innerHTML = `<option value="">-- අතින් ආහාර තෝරන්න (Manual) --</option>` +
      recent.map((o) => `<option value="${escapeHtml(o.orderId)}">${escapeHtml(o.tokenNumber || o.orderId.slice(-8))} · ${formatRs(o.grandTotal)} · ${escapeHtml(formatDateTime(o.timestamp))}</option>`).join('');

    state.draftReturnOrderId = preselectOrderId || '';
    billSel.value = state.draftReturnOrderId;
    $('#ret-reason-input').value = '';
    $('#ret-note').value = '';
    $('#ret-refund-method').value = 'cash';

    if (preselectOrderId) {
      loadReturnItemsFromOrder(preselectOrderId);
    } else {
      state.draftReturnItems = [];
      $('#ret-manual-picker').classList.remove('hidden');
      renderReturnModalItems();
    }
    openModal('modal-return');
  }

  function loadReturnItemsFromOrder(orderId) {
    const ord = state.orders.find((o) => o.orderId === orderId);
    state.draftReturnOrderId = orderId;
    if (!ord) {
      state.draftReturnItems = [];
      $('#ret-manual-picker').classList.remove('hidden');
      renderReturnModalItems();
      return;
    }
    $('#ret-refund-method').value = ord.paymentMethod || 'cash';
    $('#ret-manual-picker').classList.add('hidden');
    state.draftReturnItems = (ord.items || []).filter((it) => !it.isFreeCombo).map((it) => ({
      menuId: it.menuId,
      category: it.category,
      nameSi: it.nameSi || it.nameEn,
      nameEn: it.nameEn,
      sizeKey: it.sizeKey,
      sizeLabel: it.sizeLabel,
      price: Number(it.price) || 0,
      qty: Number(it.qty) || 1,
      maxQty: Number(it.qty) || 1
    }));
    renderReturnModalItems();
  }

  function renderReturnModalItems() {
    const box = $('#ret-items-list');
    const total = state.draftReturnItems.reduce((s, it) => s + it.price * it.qty, 0);
    $('#ret-grand-total').textContent = formatRs(total);

    if (state.draftReturnItems.length === 0) {
      box.innerHTML = `<div class="empty-state" style="padding:18px;"><p>ආපසු ගන්නා ආහාර තෝරන්න.</p></div>`;
      return;
    }

    box.innerHTML = state.draftReturnItems.map((it, idx) => `
      <div class="return-item-row">
        <div class="return-item-info">
          <strong class="sinhala-text">${escapeHtml(it.nameSi)}</strong>
          <span>${escapeHtml(it.sizeLabel)} · ${formatRs(it.price)} × ${it.qty} = ${formatRs(it.price * it.qty)}</span>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-ret-idx="${idx}" data-delta="-1">&minus;</button>
          <span class="qty-val">${it.qty}</span>
          <button type="button" class="qty-btn" data-ret-idx="${idx}" data-delta="1">+</button>
        </div>
        <button type="button" class="ci-action-btn del" data-ret-del="${idx}">&times;</button>
      </div>
    `).join('');

    $$('[data-ret-idx]').forEach((b) => b.addEventListener('click', () => {
      const idx = Number(b.dataset.retIdx);
      const delta = Number(b.dataset.delta);
      const it = state.draftReturnItems[idx];
      if (!it) return;
      const next = it.qty + delta;
      if (it.maxQty && next > it.maxQty) { toast(`මුල් බිලේ උපරිම ගණන ${it.maxQty}කි.`, 'warning'); return; }
      if (next <= 0) state.draftReturnItems.splice(idx, 1);
      else it.qty = next;
      renderReturnModalItems();
    }));

    $$('[data-ret-del]').forEach((b) => b.addEventListener('click', () => {
      state.draftReturnItems.splice(Number(b.dataset.retDel), 1);
      renderReturnModalItems();
    }));
  }

  function buildReturnReceiptHtml(ret) {
    const s = state.settings;
    const rowsHtml = (ret.items || []).map((it) => `
      <tr>
        <td><div class="rcpt-bold">${escapeHtml(it.nameSi || it.nameEn)} (${escapeHtml(it.sizeLabel)})</div></td>
        <td class="col-qty">${it.qty}</td>
        <td class="col-amt">-${formatMoney(it.price * it.qty)}</td>
      </tr>
    `).join('');

    return `
      <div class="rcpt-center">
        <h3 class="rcpt-title">${escapeHtml(s.businessName)}</h3>
        <div class="rcpt-sub">${escapeHtml(s.address)}</div>
        <div class="rcpt-sub">දුරකථන/WA: ${escapeHtml(s.phone)}</div>
      </div>
      <div class="kot-header-box" style="margin-top:6px;">
        <h4>*** රිටන් රිසිට්පත ***</h4>
      </div>
      <div class="rcpt-meta"><span>රිටන්: <strong>${escapeHtml(ret.returnId.slice(-10))}</strong></span><span>${escapeHtml(formatTime(ret.timestamp))}</span></div>
      <div class="rcpt-meta"><span>දිනය: ${escapeHtml(ret.date)}</span><span>ක්‍රමය: <strong>${escapeHtml(paymentLabel(ret.refundMethod))}</strong></span></div>
      ${ret.originalOrderId ? `<div class="rcpt-sub"><strong>මුල් බිල:</strong> ${escapeHtml(ret.originalOrderId)}</div>` : ''}
      ${ret.reason ? `<div class="rcpt-sub"><strong>හේතුව:</strong> ${escapeHtml(ret.reason)}</div>` : ''}
      <hr class="rcpt-rule" />
      <table class="rcpt-items-table">
        <thead><tr><th>ආහාරය</th><th class="col-qty">ගණන</th><th class="col-amt">ආපසු</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <hr class="rcpt-rule" />
      <div class="rcpt-sum-row grand"><span>ආපසු ගෙවූ මුදල</span><span>- ${formatRs(ret.refundTotal)}</span></div>
      ${ret.note ? `<div class="rcpt-sub">සටහන: ${escapeHtml(ret.note)}</div>` : ''}
      <div class="rcpt-footer"><div class="rcpt-bold">කසුකි POS — Return Copy</div></div>
    `;
  }

  function printReturnReceipt(ret) {
    applyPaperWidth(state.settings.paperWidth);
    $('#print-area').innerHTML = `<div class="thermal-paper width-${state.settings.paperWidth}">${buildReturnReceiptHtml(ret)}</div>`;
    window.print();
  }

  async function saveReturn(shouldPrint = false) {
    if (state.draftReturnItems.length === 0) {
      toast('කරුණාකර ආපසු ගන්නා අවම වශයෙන් එක් ආහාරයක් තෝරන්න.', 'warning');
      return;
    }
    const reason = $('#ret-reason-input').value.trim() || 'පාරිභෝගිකයා අවලංගු කළා';
    const refundTotal = state.draftReturnItems.reduce((s, it) => s + it.price * it.qty, 0);
    const origOrder = state.orders.find((o) => o.orderId === state.draftReturnOrderId);

    const record = {
      returnId: generateReturnId(),
      date: getTodayStr(),
      timestamp: new Date().toISOString(),
      originalOrderId: state.draftReturnOrderId || '',
      orderMode: origOrder ? origOrder.orderMode : '',
      targetLabel: origOrder
        ? (origOrder.orderMode === 'dine-in' ? `Table ${origOrder.tableNumber}` : origOrder.tokenNumber || 'Delivery')
        : 'Manual',
      reason,
      refundMethod: $('#ret-refund-method').value || 'cash',
      returnedQty: state.draftReturnItems.reduce((s, i) => s + i.qty, 0),
      items: structuredCloneSafe(state.draftReturnItems),
      refundTotal,
      note: $('#ret-note').value.trim(),
      synced: false
    };

    state.returns.unshift(record);
    saveJSON(STORAGE_KEYS.returns, state.returns);
    closeModal('modal-return');
    updateSyncStatusUI();
    if (state.view === 'returns') renderReturns();
    if (state.view === 'reports') renderReports();
    toast(`රිටන් ${record.returnId.slice(-6)} සටහන් විය! (- ${formatRs(refundTotal)})`, 'success');

    if (shouldPrint) printReturnReceipt(record);
    if (getSheetEndpoint() && navigator.onLine) syncSingleReturn(record);
  }

  function exportReturnsCSV() {
    const rows = getFilteredReturns();
    if (rows.length === 0) { toast('Export කිරීමට රිටන් දත්ත නොමැත.', 'warning'); return; }
    const headers = ['රිටන් අංකය', 'දිනය', 'වේලාව', 'මුල් බිල', 'හේතුව', 'ක්‍රමය', 'ආපසු ගත් ගණන', 'ආහාර', 'ආපසු මුදල (LKR)', 'සටහන'];
    const lines = ['\uFEFF' + headers.join(',')];
    rows.forEach((r) => {
      const itemsStr = (r.items || []).map((i) => `${i.qty}x ${i.nameSi || i.nameEn} (${i.sizeLabel})`).join(' | ');
      lines.push([r.returnId, r.date, formatTime(r.timestamp), r.originalOrderId, r.reason, paymentLabel(r.refundMethod), r.returnedQty, itemsStr, r.refundTotal, r.note]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    });
    downloadFile(`kasuki-returns-${$('#return-date-filter').value || 'all'}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    toast('රිටන් CSV Export විය!', 'success');
  }

  async function syncSingleReturn(ret) {
    if (!getSheetEndpoint() || !navigator.onLine) return false;
    try {
      await postToSheet({ action: 'saveReturn', returnRecord: ret });
      const target = state.returns.find((r) => r.returnId === ret.returnId);
      if (target) target.synced = true;
      saveJSON(STORAGE_KEYS.returns, state.returns);
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      updateSyncStatusUI();
      if (state.view === 'returns') renderReturns();
      return true;
    } catch {
      updateSyncStatusUI();
      return false;
    }
  }

  async function syncOfflineReturns() {
    if (!getSheetEndpoint() || !navigator.onLine) {
      toast('Google Sheet URL එක සකසන්න හෝ අන්තර්ජාලය පරීක්ෂා කරන්න.', 'warning');
      return;
    }
    const pending = state.returns.filter((r) => !r.synced);
    if (pending.length === 0) { toast('සියලුම රිටන් දැනටමත් Sync වී ඇත!', 'success'); return; }
    state.isSyncing = true;
    updateSyncStatusUI();
    try {
      const res = await postToSheet({ action: 'syncReturns', returns: pending });
      const ids = new Set(res.syncedIds || pending.map((r) => r.returnId));
      state.returns.forEach((r) => { if (ids.has(r.returnId)) r.synced = true; });
      saveJSON(STORAGE_KEYS.returns, state.returns);
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      toast(`රිටන් ${ids.size}ක් Sheet එකට Sync විය!`, 'success');
    } catch (err) {
      toast(`රිටන් Sync දෝෂය: ${err.message}`, 'error');
    } finally {
      state.isSyncing = false;
      updateSyncStatusUI();
      if (state.view === 'returns') renderReturns();
    }
  }

  function openOrderDetail(orderId) {
    const o = state.orders.find((x) => x.orderId === orderId);
    if (!o) return;
    state.detailOrderId = o.orderId;
    $('#modal-detail-title').textContent = `ඇණවුම ${o.tokenNumber || o.orderId}`;
    $('#order-detail-body').innerHTML = `
      <div class="detail-kv-grid">
        <div><strong>බිල් අංකය:</strong> <span class="mono">${escapeHtml(o.orderId)}</span></div>
        <div><strong>වේලාව:</strong> ${escapeHtml(formatDateTime(o.timestamp))}</div>
        <div><strong>වර්ගය:</strong> ${escapeHtml(modeLabel(o.orderMode))}</div>
        <div><strong>ස්ථානය:</strong> ${escapeHtml(o.orderMode === 'dine-in' ? `මේසය ${o.tableNumber}` : o.orderMode === 'takeaway' ? o.tokenNumber : (o.delivery?.name || 'පාරිභෝගිකයා'))}</div>
        <div><strong>ගෙවීම:</strong> ${escapeHtml(paymentLabel(o.paymentMethod))}</div>
        <div><strong>තත්වය:</strong> ${o.synced ? 'Sheet එකේ Save වී ඇත' : 'Sync බලාපොරොත්තුවෙන්'}</div>
        ${o.delivery ? `<div style="grid-column:span 2;"><strong>ඩෙලිවරි:</strong> ${escapeHtml(o.delivery.name)} · ${escapeHtml(o.delivery.phone)} · ${escapeHtml(o.delivery.address)}</div>` : ''}
      </div>
      <div class="detail-items-list">
        ${(o.items || []).map((it) => `
          <div class="detail-item-row">
            <span><strong>${it.qty}×</strong> ${escapeHtml(it.nameSi || it.nameEn)} (${escapeHtml(it.sizeLabel)}) ${it.note ? `<small style="color:var(--warning)">[${escapeHtml(it.note)}]</small>` : ''}</span>
            <span class="mono">${it.isFreeCombo ? 'නොමිලේ' : formatRs(it.price * it.qty)}</span>
          </div>
        `).join('')}
      </div>
      <div class="totals-lines" style="margin-top:6px;">
        <div class="totals-line"><span>උප එකතුව</span><span class="mono">${formatRs(o.subtotal)}</span></div>
        ${o.discountAmount > 0 ? `<div class="totals-line discount"><span>වට්ටම</span><span class="mono">- ${formatRs(o.discountAmount)}</span></div>` : ''}
        ${o.deliveryFee > 0 ? `<div class="totals-line"><span>ඩෙලිවරි ගාස්තුව</span><span class="mono">${formatRs(o.deliveryFee)}</span></div>` : ''}
        <div class="totals-line grand-total"><span>මුළු එකතුව</span><span class="mono">${formatRs(o.grandTotal)}</span></div>
      </div>
    `;
    openModal('modal-order-detail');
  }

  function exportSalesCSV() {
    const rows = getFilteredSales();
    if (rows.length === 0) {
      toast('Export කිරීමට විකුණුම් දත්ත නොමැත.', 'warning');
      return;
    }
    const headers = ['බිල් අංකය', 'දිනය', 'වේලාව', 'වර්ගය', 'මේසය/ටෝකන්', 'පාරිභෝගිකයා', 'දුරකථන', 'ගෙවීම', 'උප එකතුව', 'වට්ටම', 'ඩෙලිවරි ගාස්තුව', 'මුළු එකතුව', 'ආහාර'];
    const csvLines = ['\uFEFF' + headers.join(',')];
    rows.forEach((o) => {
      const target = o.orderMode === 'dine-in' ? `මේසය ${o.tableNumber}` : o.orderMode === 'takeaway' ? o.tokenNumber : 'ඩෙලිවරි';
      const itemsStr = (o.items || []).map((i) => `${i.qty}x ${i.nameSi || i.nameEn} (${i.sizeLabel})`).join(' | ');
      const vals = [o.orderId, o.date, formatTime(o.timestamp), modeLabel(o.orderMode), target, o.delivery?.name || '', o.delivery?.phone || '', paymentLabel(o.paymentMethod), o.subtotal, o.discountAmount, o.deliveryFee, o.grandTotal, itemsStr]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`);
      csvLines.push(vals.join(','));
    });
    downloadFile(`kasuki-sales-${$('#report-date-filter').value || 'all'}.csv`, csvLines.join('\n'), 'text/csv;charset=utf-8');
    toast('බිල් CSV Export විය!', 'success');
  }

  function exportItemsCSV() {
    const filtered = getFilteredSales();
    const dateVal = $('#report-date-filter').value;
    const dateReturns = state.returns.filter((r) => !dateVal || (r.date || getLocalDateFromISO(r.timestamp)) === dateVal);
    const { categories } = computeSoldItemsByCategory(filtered, dateReturns);
    if (categories.length === 0) {
      toast('Export කිරීමට ආහාර දත්ත නොමැත.', 'warning');
      return;
    }
    const headers = ['කාණ්ඩය', 'ආහාරය (සිංහල)', 'Food Item (EN)', 'ප්‍රමාණය', 'මුදලට විකුණුනු ගණන', 'කොම්බෝ නොමිලේ', 'ආපසු ගත් ගණන (Return)', 'ශුද්ධ ගණන (Net Qty)', 'ශුද්ධ ආදායම (LKR)'];
    const csvLines = ['\uFEFF' + headers.join(',')];
    categories.forEach((cat) => {
      cat.itemList.forEach((it) => {
        const vals = [cat.catName, it.nameSi, it.nameEn, it.sizeLabel, it.paidQty, it.freeQty, it.returnQty, Math.max(0, it.totalQty), it.rev]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`);
        csvLines.push(vals.join(','));
      });
    });
    downloadFile(`kasuki-items-report-${dateVal || 'all'}.csv`, csvLines.join('\n'), 'text/csv;charset=utf-8');
    toast('ආහාර වාර්තා CSV Export විය!', 'success');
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
    $('#mgr-category-filter').innerHTML = `<option value="all">සියලු කාණ්ඩ</option>` + realCats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
    $('#item-category').innerHTML = realCats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
  }

  function renderMenuManager() {
    const q = ($('#mgr-search').value || '').trim().toLowerCase();
    const catF = $('#mgr-category-filter').value;
    const filtered = state.menu.filter((m) => {
      if (catF !== 'all' && m.category !== catF) return false;
      if (!q) return true;
      return (m.nameSi || '').toLowerCase().includes(q) || (m.nameEn || '').toLowerCase().includes(q);
    });

    $('#mgr-table-body').innerHTML = filtered.map((item) => {
      const priceStr = item.sizes.map((s) => `${s.label}: ${formatRs(s.price)}`).join(' · ');
      const statusPill = item.available !== false
        ? `<button type="button" class="pill pill-success" data-toggle-avail="${escapeHtml(item.id)}">තිබේ</button>`
        : `<button type="button" class="pill pill-danger" data-toggle-avail="${escapeHtml(item.id)}">අවසන්</button>`;
      return `
        <tr>
          <td class="sinhala-text"><strong>${escapeHtml(item.nameSi || item.nameEn)}</strong>${item.desc ? `<br><small style="color:var(--text-muted)">${escapeHtml(item.desc)}</small>` : ''}</td>
          <td>${escapeHtml(item.nameEn)}</td>
          <td>${escapeHtml(getCategoryName(item.category))}</td>
          <td class="mono">${escapeHtml(priceStr)}</td>
          <td>${statusPill}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button type="button" class="ci-action-btn" data-edit-item="${escapeHtml(item.id)}">වෙනස්</button>
              <button type="button" class="ci-action-btn del" data-delete-item="${escapeHtml(item.id)}">මකන්න</button>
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
      if (!confirm(`"${item.nameSi || item.nameEn}" මෙනුවෙන් ඉවත් කරන්නද?`)) return;
      state.menu = state.menu.filter((m) => m.id !== item.id);
      saveJSON(STORAGE_KEYS.menu, state.menu);
      renderMenuManager();
      renderMenuGrid();
      toast('ආහාරය මෙනුවෙන් ඉවත් කරන ලදී');
      if (getSheetEndpoint() && navigator.onLine) pushMenuToSheet(true);
    }));
  }

  function openMenuItemModal(itemId = null) {
    const isEdit = Boolean(itemId);
    const item = isEdit ? state.menu.find((m) => m.id === itemId) : null;
    $('#modal-item-title').textContent = isEdit ? 'ආහාරය සංස්කරණය කරන්න' : 'අලුත් ආහාරයක් එකතු කරන්න';
    $('#item-edit-id').value = item ? item.id : '';
    $('#item-name-si').value = item ? (item.nameSi || '') : '';
    $('#item-name-en').value = item ? item.nameEn : '';
    $('#item-category').value = item ? item.category : 'kottu';
    $('#item-desc').value = item ? (item.desc || '') : '';
    $('#item-available').checked = item ? item.available !== false : true;

    const isDual = !item || item.sizes.length >= 2;
    $('#item-size-mode').value = isDual ? 'dual' : 'single';
    toggleSizeModeFields();

    if (isDual) {
      $('#item-s1-label').value = item?.sizes[0]?.label || 'කුඩා';
      $('#item-s1-price').value = item?.sizes[0]?.price ?? '';
      $('#item-s2-label').value = item?.sizes[1]?.label || 'ලොකු';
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

  async function saveSettingsFromForm() {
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
    toast('සැකසුම් Save කරන ලදී!', 'success');

    if (getSheetEndpoint() && navigator.onLine) {
      try {
        await postToSheet({ action: 'saveSettings', settings: state.settings });
      } catch {}
      pullAllFromSheet(true);
    }
  }

  /* --------------------------------------------------------------------------
     GOOGLE SHEETS CLOUD DATABASE SYNC (Full Cross-Device!)
  -------------------------------------------------------------------------- */
  function getSheetEndpoint() {
    return (state.settings.sheetUrl || '').trim();
  }

  async function postToSheet(payload) {
    const url = getSheetEndpoint();
    if (!url) throw new Error('Google Apps Script URL එක සකසා නැත.');
    const body = JSON.stringify({ ...payload, secret: state.settings.sheetSecret || '' });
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
      throw new Error('Google Apps Script ප්‍රතිචාරය වැරදියි. Deploy → Who has access: "Anyone" තෝරන්න.');
    }
    if (!json.ok) throw new Error(json.error || 'Sheet API දෝෂයක්.');
    return json;
  }

  async function pullAllFromSheet(silent = false) {
    const url = getSheetEndpoint();
    if (!url) {
      if (!silent) toast('පළමුව සැකසුම් තුළ Google Sheet URL එක දාන්න.', 'warning');
      return false;
    }
    if (!navigator.onLine) {
      if (!silent) toast('අන්තර්ජාලය නැත — දේශීය දත්ත පෙන්වයි.', 'warning');
      return false;
    }

    state.isSyncing = true;
    updateSyncStatusUI();
    try {
      const secret = encodeURIComponent(state.settings.sheetSecret || '');
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}action=getAll&secret=${secret}`, { redirect: 'follow' });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Sheet දත්ත ලබාගත නොහැක.');

      // 1. Update Menu & Prices if sheet has menu items
      if (Array.isArray(data.menu) && data.menu.length > 0) {
        state.menu = data.menu;
        saveJSON(STORAGE_KEYS.menu, state.menu);
      }

      // 2. Merge Remote Sales with Local Unsynced Pending Orders (dedup by orderId)
      if (Array.isArray(data.sales)) {
        const mergedMap = new Map();
        // Local unsynced orders always win/stay preserved
        state.orders.filter((o) => !o.synced).forEach((o) => mergedMap.set(o.orderId, o));
        // Add all cloud orders from Google Sheet
        data.sales.forEach((o) => {
          if (!mergedMap.has(o.orderId)) mergedMap.set(o.orderId, { ...o, synced: true });
        });
        // Preserve any local synced orders not yet in top 500 window
        state.orders.forEach((o) => {
          if (!mergedMap.has(o.orderId)) mergedMap.set(o.orderId, o);
        });
        state.orders = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
        );
        saveJSON(STORAGE_KEYS.orders, state.orders);
      }

      // 2b. Merge Remote Returns with Local Unsynced Pending Returns (dedup by returnId)
      if (Array.isArray(data.returns)) {
        const retMap = new Map();
        state.returns.filter((r) => !r.synced).forEach((r) => retMap.set(r.returnId, r));
        data.returns.forEach((r) => {
          if (!retMap.has(r.returnId)) retMap.set(r.returnId, { ...r, synced: true });
        });
        state.returns.forEach((r) => {
          if (!retMap.has(r.returnId)) retMap.set(r.returnId, r);
        });
        state.returns = Array.from(retMap.values()).sort(
          (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
        );
        saveJSON(STORAGE_KEYS.returns, state.returns);
      }

      // 3. Apply shared Settings from sheet (preserving local sheetUrl/secret!)
      if (data.settings && typeof data.settings === 'object') {
        state.settings = {
          ...state.settings,
          ...data.settings,
          sheetUrl: state.settings.sheetUrl,
          sheetSecret: state.settings.sheetSecret
        };
        saveJSON(STORAGE_KEYS.settings, state.settings);
        updateHeaderBranding();
      }

      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);

      renderMenuGrid();
      renderComboShowcase();
      renderOrderContext();
      if (state.view === 'reports') renderReports();
      if (state.view === 'returns') renderReturns();
      if (state.view === 'menu') renderMenuManager();
      if (state.view === 'settings') populateSettingsForm();

      if (!silent) toast('Google Sheet එකෙන් සියලුම දත්ත යාවත්කාලීන විය!', 'success');
      return true;
    } catch (err) {
      if (!silent) toast(`Sheet යාවත්කාලීන දෝෂය: ${err.message}`, 'error');
      else console.warn('Auto pullAll failed:', err);
      return false;
    } finally {
      state.isSyncing = false;
      updateSyncStatusUI();
    }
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
    } catch {
      updateSyncStatusUI();
      return false;
    }
  }

  async function syncOfflineOrders() {
    if (!getSheetEndpoint()) {
      toast('පළමුව සැකසුම් තුළ Google Sheet URL එක දාන්න.', 'warning');
      switchView('settings');
      return;
    }
    if (!navigator.onLine) {
      toast('අන්තර්ජාලය නැත — ඇණවුම් Offline ලෙස සුරැකී ඇත.', 'warning');
      return;
    }
    const pending = state.orders.filter((o) => !o.synced);
    const pendingReturns = state.returns.filter((r) => !r.synced);
    if (pending.length === 0 && pendingReturns.length === 0) {
      toast('සියලුම දත්ත දැනටමත් Sync වී ඇත!', 'success');
      return;
    }
    state.isSyncing = true;
    updateSyncStatusUI();
    try {
      if (pending.length > 0) {
        const result = await postToSheet({ action: 'syncOrders', orders: pending });
        const syncedIds = new Set(result.syncedIds || pending.map((o) => o.orderId));
        state.orders.forEach((o) => { if (syncedIds.has(o.orderId)) o.synced = true; });
        saveJSON(STORAGE_KEYS.orders, state.orders);
      }
      if (pendingReturns.length > 0) {
        const retRes = await postToSheet({ action: 'syncReturns', returns: pendingReturns });
        const retIds = new Set(retRes.syncedIds || pendingReturns.map((r) => r.returnId));
        state.returns.forEach((r) => { if (retIds.has(r.returnId)) r.synced = true; });
        saveJSON(STORAGE_KEYS.returns, state.returns);
      }
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      toast('Offline දත්ත Google Sheet එකට Sync විය!', 'success');
    } catch (err) {
      toast(`Sync අසාර්ථකයි: ${err.message}`, 'error');
    } finally {
      state.isSyncing = false;
      updateSyncStatusUI();
      if (state.view === 'reports') renderReports();
      if (state.view === 'returns') renderReturns();
    }
  }

  async function testSheetConnection() {
    const rawUrl = $('#set-sheet-url').value.trim();
    const out = $('#sheet-test-output');
    out.classList.remove('hidden', 'ok', 'err');
    if (!rawUrl) {
      out.textContent = 'කරුණාකර Google Apps Script Web App URL එක ඇතුළත් කරන්න.';
      out.classList.add('err');
      return;
    }
    out.textContent = 'සම්බන්ධතාවය පරීක්ෂා කරමින්...';
    try {
      const secret = encodeURIComponent($('#set-sheet-secret').value.trim());
      const sep = rawUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${rawUrl}${sep}action=ping&secret=${secret}`, { redirect: 'follow' });
      const data = await res.json();
      if (data.ok) {
        out.textContent = `සාර්ථකව සම්බන්ධ විය! ගොනුව: "${data.sheetName || 'Kasuki POS'}" · බිල්: ${data.salesCount ?? 0} · මෙනු අයිතම: ${data.menuCount ?? 0}`;
        out.classList.add('ok');
      } else throw new Error(data.error || 'වැරදි ප්‍රතිචාරය');
    } catch (err) {
      out.textContent = `සම්බන්ධ වීම අසාර්ථකයි: ${err.message}`;
      out.classList.add('err');
    }
  }

  async function pushMenuToSheet(silent = false) {
    if (!getSheetEndpoint()) {
      if (!silent) toast('පළමුව Google Sheet URL එක සැකසුම් තුළ දාන්න.', 'warning');
      return false;
    }
    if (!navigator.onLine) {
      if (!silent) toast('අන්තර්ජාලය නැත — මෙනුව දේශීයව Save විය.', 'warning');
      return false;
    }
    try {
      if (!silent) toast('මෙනුව Google Sheet එකට යවමින්...');
      const res = await postToSheet({ action: 'saveMenu', menu: state.menu });
      state.lastSync = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.lastSync, state.lastSync);
      updateSyncStatusUI();
      toast(silent ? 'මිල ගණන් Google Sheet එකේ update විය!' : `අයිතම ${res.count ?? state.menu.length}ක් Google Sheet එකට යවන ලදී!`, 'success');
      return true;
    } catch (err) {
      if (!silent) toast(`මෙනුව යැවීම අසාර්ථකයි: ${err.message}`, 'error');
      return false;
    }
  }

  async function pullMenuFromSheet(silent = false) {
    const url = getSheetEndpoint();
    if (!url) {
      if (!silent) toast('පළමුව Google Sheet URL එක සැකසුම් තුළ දාන්න.', 'warning');
      return false;
    }
    if (!navigator.onLine) {
      if (!silent) toast('අන්තර්ජාලය නැත.', 'warning');
      return false;
    }
    try {
      if (!silent) toast('Google Sheet එකෙන් මෙනුව ගනිමින්...');
      const secret = encodeURIComponent(state.settings.sheetSecret || '');
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}action=getMenu&secret=${secret}`, { redirect: 'follow' });
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.menu) || data.menu.length === 0) {
        if (!silent) throw new Error(data.error || 'Sheet එකේ මෙනු අයිතම නොමැත.');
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
      if (!silent) toast(`අයිතම ${data.menu.length}ක් Sheet එකෙන් ලබාගන්නා ලදී!`, 'success');
      return true;
    } catch (err) {
      if (!silent) toast(`ලබාගැනීම අසාර්ථකයි: ${err.message}`, 'error');
      return false;
    }
  }

  function copyShareLink() {
    const url = getSheetEndpoint();
    if (!url) {
      toast('පළමුව Google Sheet URL එක දමා Save කරන්න.', 'warning');
      return;
    }
    const base = `${window.location.origin}${window.location.pathname}`;
    const secretPart = state.settings.sheetSecret ? `&secret=${encodeURIComponent(state.settings.sheetSecret)}` : '';
    const shareUrl = `${base}?sheet=${encodeURIComponent(url)}${secretPart}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        toast('වෙනත් දුරකථන Link එක Copy විය! ඕනෑම උපාංගයකින් open කරන්න.', 'success');
      }).catch(() => prompt('මෙම Link එක Copy කරගන්න:', shareUrl));
    } else {
      prompt('මෙම Link එක Copy කරගන්න:', shareUrl);
    }
  }

  /* --------------------------------------------------------------------------
     MOBILE CART & EVENTS
  -------------------------------------------------------------------------- */
  function openMobileCart() {
    $('#cart-pane').classList.add('open-mobile');
    $('#cart-backdrop').classList.remove('hidden');
  }
  function closeMobileCart() {
    $('#cart-pane').classList.remove('open-mobile');
    $('#cart-backdrop').classList.add('hidden');
  }

  
   function bindEvents() {
    $$('.nav-tab').forEach((tab) => tab.addEventListener('click', () => switchView(tab.dataset.view)));
    $('#btn-theme-toggle').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));

    // ... ඔයාගේ අනෙක් listeners ඔක්කොම මෙතන එහෙමම තියන්න ...

    $('#btn-fullscreen')?.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenUI);
    document.addEventListener('webkitfullscreenchange', updateFullscreenUI);
    document.addEventListener('MSFullscreenChange', updateFullscreenUI);
  }function bindEvents() {
    $$('.nav-tab').forEach((tab) => tab.addEventListener('click', () => switchView(tab.dataset.view)));
    $('#btn-theme-toggle').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));

    $('#btn-sync-status').addEventListener('click', () => {
      const pending = state.orders.filter((o) => !o.synced).length;
      if (!getSheetEndpoint()) {
        switchView('settings');
        toast('Google Sheet URL එක මෙහි ඇතුළත් කරන්න.');
      } else if (pending > 0) {
        syncOfflineOrders();
      } else {
        pullAllFromSheet(false);
      }
    });

    $('#btn-held-orders').addEventListener('click', () => {
      renderHeldOrdersModal();
      openModal('modal-held');
    });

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

    window.addEventListener('online', () => {
      updateSyncStatusUI();
      if (getSheetEndpoint()) {
        syncOfflineOrders().then(() => pullAllFromSheet(true));
      }
    });
    window.addEventListener('offline', updateSyncStatusUI);

    $$('.mode-btn').forEach((btn) => btn.addEventListener('click', () => setOrderMode(btn.dataset.mode)));
    $('#btn-order-context').addEventListener('click', openContextEditor);
    $('#btn-cart-meta').addEventListener('click', openContextEditor);
    $('#btn-edit-delivery').addEventListener('click', openDeliveryModal);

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

    $('#btn-add-featured-combo').addEventListener('click', () => addComboToCart(COMBO_OFFERS[0].id));

    $('#btn-clear-cart').addEventListener('click', () => {
      if (state.cart.length === 0) return;
      if (confirm('වත්මන් ඇණවුමේ සියලුම ආහාර ඉවත් කරන්නද?')) clearCart();
    });
    $('#btn-hold-order').addEventListener('click', holdCurrentOrder);
    $('#btn-quick-kot').addEventListener('click', () => {
      if (state.cart.length === 0) return;
      openPrintPreview(buildOrderObjectFromCart(false), 'kot', state.settings.kotLang);
    });
    $('#btn-open-checkout').addEventListener('click', openCheckoutModal);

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

    $('#mobile-cart-bar').addEventListener('click', openMobileCart);
    $('#btn-close-cart-mobile').addEventListener('click', closeMobileCart);
    $('#cart-backdrop').addEventListener('click', closeMobileCart);

    $$('[data-close]').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.close)));
    $$('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(bd.id); }));

    $$('#quick-delivery-fees .chip-btn').forEach((chip) => chip.addEventListener('click', () => { $('#del-fee').value = chip.dataset.fee; }));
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
      toast('ඩෙලිවරි විස්තර Save විය', 'success');
    });

    $$('#note-quick-chips .chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => {
        const inp = $('#note-custom-input');
        const parts = inp.value.split(',').map((s) => s.trim()).filter(Boolean);
        if (!parts.includes(chip.dataset.note)) parts.push(chip.dataset.note);
        inp.value = parts.join(', ');
      });
    });
    $('#btn-clear-note').addEventListener('click', () => { $('#note-custom-input').value = ''; });
    $('#btn-save-note').addEventListener('click', () => {
      if (state.editingNoteIndex === null) return;
      const item = state.cart[state.editingNoteIndex];
      if (item) item.note = $('#note-custom-input').value.trim();
      renderCart();
      closeModal('modal-note');
    });

    $('#pay-method-cash').addEventListener('click', () => setCheckoutPaymentMethod('cash'));
    $('#pay-method-card').addEventListener('click', () => setCheckoutPaymentMethod('card'));
    $('#chk-cash-received').addEventListener('input', updateChangeCalculation);
    $$('.tender-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const total = getCurrentTotals().grandTotal;
        $('#chk-cash-received').value = b.dataset.tender === 'exact' ? String(total) : b.dataset.tender;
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

    $$('#print-doc-toggle .seg-btn').forEach((b) => b.addEventListener('click', () => { state.previewDoc = b.dataset.doc; renderPrintPreview(false); }));
    $$('#print-width-toggle .seg-btn').forEach((b) => b.addEventListener('click', () => { state.previewWidth = b.dataset.width; renderPrintPreview(false); }));
    $$('#print-kot-lang-toggle .seg-btn').forEach((b) => b.addEventListener('click', () => { state.previewKotLang = b.dataset.lang; renderPrintPreview(false); }));
    $('#btn-print-now').addEventListener('click', () => triggerPrint('single'));
    $('#btn-print-both-now').addEventListener('click', () => triggerPrint('both'));

    // Reports
    $('#report-date-filter').addEventListener('change', renderReports);
    $('#btn-report-today').addEventListener('click', () => { $('#report-date-filter').value = getTodayStr(); renderReports(); });
    $('#btn-report-all-dates').addEventListener('click', () => { $('#report-date-filter').value = ''; renderReports(); });
    $('#btn-refresh-cloud-sales').addEventListener('click', () => pullAllFromSheet(false));
    $('#sales-search').addEventListener('input', renderReports);
    $('#sales-filter-mode').addEventListener('change', renderReports);
    $('#sales-filter-payment').addEventListener('change', renderReports);
    $('#sales-filter-sync').addEventListener('change', renderReports);
    $('#btn-export-csv').addEventListener('click', exportSalesCSV);
    $('#btn-export-items-csv').addEventListener('click', exportItemsCSV);
    $('#btn-sync-from-reports').addEventListener('click', syncOfflineOrders);

    // Returns View & Modal
    $('#return-date-filter').addEventListener('change', renderReturns);
    $('#btn-return-today').addEventListener('click', () => { $('#return-date-filter').value = getTodayStr(); renderReturns(); });
    $('#btn-return-all-dates').addEventListener('click', () => { $('#return-date-filter').value = ''; renderReturns(); });
    $('#returns-search').addEventListener('input', renderReturns);
    $('#returns-filter-method').addEventListener('change', renderReturns);
    $('#btn-export-returns-csv').addEventListener('click', exportReturnsCSV);
    $('#btn-sync-returns').addEventListener('click', syncOfflineReturns);
    $('#btn-new-return').addEventListener('click', () => openReturnModal(''));

    $('#ret-bill-select').addEventListener('change', (e) => loadReturnItemsFromOrder(e.target.value));
    $('#ret-manual-item').addEventListener('change', updateReturnManualSizes);
    $('#btn-ret-add-item').addEventListener('click', () => {
      const item = state.menu.find((m) => m.id === $('#ret-manual-item').value);
      if (!item) return;
      const size = item.sizes.find((s) => s.key === $('#ret-manual-size').value) || item.sizes[0];
      const existing = state.draftReturnItems.find((x) => x.menuId === item.id && x.sizeKey === size.key);
      if (existing) existing.qty += 1;
      else state.draftReturnItems.push({
        menuId: item.id, category: item.category, nameSi: item.nameSi || item.nameEn, nameEn: item.nameEn,
        sizeKey: size.key, sizeLabel: size.label, price: Number(size.price) || 0, qty: 1
      });
      renderReturnModalItems();
    });
    $$('#ret-reason-chips .chip-btn').forEach((chip) => chip.addEventListener('click', () => {
      $('#ret-reason-input').value = chip.dataset.reason;
    }));
    $('#btn-save-return-only').addEventListener('click', () => saveReturn(false));
    $('#btn-save-return-print').addEventListener('click', () => saveReturn(true));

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
      if (!confirm('මෙනුව මුල් ආහාර සහ මිල ගණන් වලට නැවත සකසන්නද?')) return;
      state.menu = structuredCloneSafe(DEFAULT_MENU);
      saveJSON(STORAGE_KEYS.menu, state.menu);
      renderMenuManager();
      renderMenuGrid();
      renderComboShowcase();
      toast('මුල් මෙනුව ප්‍රතිස්ථාපනය විය!', 'success');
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
            { key: 'R', label: $('#item-s1-label').value.trim() || 'කුඩා', price: Math.max(0, Number($('#item-s1-price').value) || 0) },
            { key: 'L', label: $('#item-s2-label').value.trim() || 'ලොකු', price: Math.max(0, Number($('#item-s2-price').value) || 0) }
          ]
        : [{ key: 'S', label: 'එකක්', price: Math.max(0, Number($('#item-price-single').value) || 0) }];

      const payload = {
        id: editId || `custom-${Date.now()}`,
        category: $('#item-category').value,
        nameSi: $('#item-name-si').value.trim(),
        nameEn: $('#item-name-en').value.trim() || $('#item-name-si').value.trim(),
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
      toast(editId ? 'ආහාරය යාවත්කාලීන විය!' : 'අලුත් ආහාරය එකතු විය!', 'success');
      if (getSheetEndpoint() && navigator.onLine) pushMenuToSheet(true);
    });

    // Settings
    $('#btn-save-settings').addEventListener('click', saveSettingsFromForm);
    $('#btn-test-sheet').addEventListener('click', testSheetConnection);
    $('#btn-sync-offline').addEventListener('click', syncOfflineOrders);
    $('#btn-settings-pull-all').addEventListener('click', () => pullAllFromSheet(false));
    $('#btn-settings-push-menu').addEventListener('click', () => pushMenuToSheet(false));
    $('#btn-copy-share-link').addEventListener('click', copyShareLink);

    $('#btn-export-backup').addEventListener('click', () => {
      const backup = {
        exportedAt: new Date().toISOString(),
        settings: state.settings,
        menu: state.menu,
        orders: state.orders,
        returns: state.returns,
        heldOrders: state.heldOrders,
        tokenState: state.tokenState
      };
      downloadFile(`kasuki-pos-backup-${getTodayStr()}.json`, JSON.stringify(backup, null, 2), 'application/json');
      toast('Backup ගොනුව බාගත විය!', 'success');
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
          if (Array.isArray(data.returns)) { state.returns = data.returns; saveJSON(STORAGE_KEYS.returns, state.returns); }
          if (Array.isArray(data.heldOrders)) { state.heldOrders = data.heldOrders; saveJSON(STORAGE_KEYS.held, state.heldOrders); }
          if (data.tokenState) { state.tokenState = data.tokenState; saveJSON(STORAGE_KEYS.token, state.tokenState); }
          populateSettingsForm();
          updateHeaderBranding();
          renderMenuGrid();
          renderComboShowcase();
          updateHeldBadge();
          updateSyncStatusUI();
          toast('Backup දත්ත සාර්ථකව ඇතුළත් විය!', 'success');
        } catch {
          toast('වලංගු නොවන Backup ගොනුවකි.', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('#btn-clear-orders').addEventListener('click', () => {
      if (!confirm('දේශීයව Save වී ඇති සියලුම විකුණුම් ඉතිහාසය මකන්නද? පළමුව Backup එකක් ගන්න!')) return;
      state.orders = [];
      saveJSON(STORAGE_KEYS.orders, state.orders);
      updateSyncStatusUI();
      if (state.view === 'reports') renderReports();
      toast('දේශීය විකුණුම් ඉතිහාසය මකන ලදී');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === 'Escape') {
        $$('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
        closeMobileCart();
        return;
      }
      if ((e.key === '/' && !inInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault(); switchView('billing'); $('#menu-search').focus();
      } else if (e.key === 'F2') {
        e.preventDefault(); switchView('billing'); setOrderMode('dine-in');
      } else if (e.key === 'F3') {
        e.preventDefault(); switchView('billing'); setOrderMode('takeaway');
      } else if (e.key === 'F4') {
        e.preventDefault(); switchView('billing'); setOrderMode('delivery');
      } else if (e.key === 'F8' && state.cart.length > 0) {
        e.preventDefault(); openPrintPreview(buildOrderObjectFromCart(false), 'kot', state.settings.kotLang);
      } else if (e.key === 'F9' && state.cart.length > 0) {
        e.preventDefault(); openCheckoutModal();
      }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              toast('අලුත් යාවත්කාලීනයක් සූදානම් — පිටුව Refresh කරන්න.', 'info');
            }
          });
        });
      }).catch(() => {});
    });
  }

  function init() {
    applyUrlDatabaseParams();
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

    // Auto-sync entire database (Menu, Prices, Sales, Returns, Settings) from ANY device!
    const runAutoSync = () => {
      if (!getSheetEndpoint() || !navigator.onLine || state.isSyncing) return;
      if (state.orders.some((o) => !o.synced) || state.returns.some((r) => !r.synced)) {
        syncOfflineOrders().then(() => pullAllFromSheet(true));
      } else {
        pullAllFromSheet(true);
      }
    };
    runAutoSync();
    // Auto-refresh every 60 seconds while app is visible
    setInterval(() => {
      if (document.visibilityState === 'visible') runAutoSync();
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
