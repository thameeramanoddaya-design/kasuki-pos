/**
 * ============================================================================
 *  කසුකි POS — Google Sheets සම්පූර්ණ දත්ත ගබඩාව (Google Apps Script v3)
 *  නිව් කසුකි ෆැමිලි රෙස්ටුරන්ට්, ඉංගිරිය, ශ්‍රී ලංකාව
 * ============================================================================
 *
 *  ටැබ් 5ක් ස්වයංක්‍රීයව පාලනය කරයි:
 *    1. Menu             — මෙනු අයිතම, සිංහල/English නම්, මිල ගණන්, තොග තත්වය
 *    2. Sales            — සෑම බිල්පතක්ම සහ සම්පූර්ණ Items_JSON
 *    3. Returns          — ආපසු ගත් / රිටන් කළ ඇණවුම් සහ Refund විස්තර
 *    4. Category_Summary — කාණ්ඩය අනුව විකුණුනු, රිටන් සහ ශුද්ධ ආදායම (Auto!)
 *    5. Settings         — අවන්හලේ විස්තර සහ POS සැකසුම් (Cross-device)
 *
 *  DEPLOY කරන ආකාරය (~විනාඩි 1):
 *  1. Kasuki POS Database Sheet → Extensions → Apps Script.
 *  2. Default කේතය මකා මෙම සම්පූර්ණ කේතය Paste කර Save (Ctrl+S) කරන්න.
 *  3. Deploy → New deployment → Type: Web app
 *       - Execute as: Me
 *       - Who has access: Anyone
 *  4. Deploy කර ලැබෙන https://script.google.com/macros/s/.../exec URL එක
 *     POS → සැකසුම් තුළ Paste කර Save කරන්න (හෝ AI chat එකට එවන්න).
 * ============================================================================
 */

const SHEET_MENU = 'Menu';
const SHEET_SALES = 'Sales';
const SHEET_RETURNS = 'Returns';
const SHEET_SUMMARY = 'Category_Summary';
const SHEET_SETTINGS = 'Settings';

const SCRIPT_SECRET = '';

const CATEGORY_LABELS_SI = {
  'kottu': 'කොත්තු',
  'fried-rice': 'ෆ්‍රයිඩ් රයිස් සහ විශේෂ',
  'rice-curry': 'බත් සහ ව්‍යංජන',
  'noodles-soups': 'නූඩ්ල්ස් සහ සුප්',
  'bites-curries': 'බයිට්ස් සහ ව්‍යංජන',
  'desserts-beverages': 'අතුරුපස සහ බීම'
};

const MENU_HEADERS = [
  'ID', 'Category', 'Name_EN', 'Name_SI', 'Description', 'Available',
  'Size1_Key', 'Size1_Label', 'Size1_Price',
  'Size2_Key', 'Size2_Label', 'Size2_Price', 'Updated_At'
];

const SALES_HEADERS = [
  'Order_ID', 'Date', 'Time', 'ISO_Timestamp', 'Order_Type', 'Table_or_Token',
  'Customer_Name', 'Customer_Phone', 'Delivery_Address', 'Item_Count',
  'Items_Summary', 'Subtotal_LKR', 'Combo_Savings_LKR', 'Discount_Type',
  'Discount_Value', 'Discount_LKR', 'Delivery_Fee_LKR', 'Grand_Total_LKR',
  'Payment_Method', 'Cash_Received_LKR', 'Change_LKR', 'Items_JSON'
];

const RETURNS_HEADERS = [
  'Return_ID', 'Date', 'Time', 'ISO_Timestamp', 'Original_Order_ID',
  'Order_Type', 'Table_or_Token', 'Reason', 'Refund_Method',
  'Returned_Qty', 'Items_Summary', 'Refund_Total_LKR', 'Note', 'Items_JSON'
];

const SUMMARY_HEADERS = [
  'කාණ්ඩය (Category)', 'ආහාරය (සිංහල)', 'Food Item (EN)', 'ප්‍රමාණය (Size)',
  'විකුණුනු ගණන (Paid)', 'නොමිලේ (Combo Free)', 'ආපසු ගත් ගණන (Return)',
  'ශුද්ධ ගණන (Net Qty)', 'ශුද්ධ ආදායම (Net LKR)'
];

const SETTINGS_HEADERS = ['Key', 'Value', 'Updated_At'];

/* ----------------------------------------------------------------------------
 * SETUP
 * -------------------------------------------------------------------------- */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
  ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
  ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
  ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
  ensureTab_(ss, SHEET_SETTINGS, SETTINGS_HEADERS, '#334155');
}

function ensureTab_(ss, name, headers, headerColor) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground(headerColor)
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(10);
  sheet.setFrozenRows(1);
  return sheet;
}

/* ----------------------------------------------------------------------------
 * HTTP GET
 * -------------------------------------------------------------------------- */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (!isAuthorized_(params.secret || '')) {
      return jsonResponse_({ ok: false, error: 'Unauthorized: invalid API passkey.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
    const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
    const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
    const settingsSheet = ensureTab_(ss, SHEET_SETTINGS, SETTINGS_HEADERS, '#334155');
    ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');

    const action = params.action || 'ping';

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        sheetName: ss.getName(),
        salesCount: Math.max(0, salesSheet.getLastRow() - 1),
        returnsCount: Math.max(0, returnsSheet.getLastRow() - 1),
        menuCount: Math.max(0, menuSheet.getLastRow() - 1),
        serverTime: new Date().toISOString()
      });
    }

    if (action === 'getAll') {
      return jsonResponse_({
        ok: true,
        sheetName: ss.getName(),
        menu: readMenuFromSheet_(menuSheet),
        sales: readFullSales_(salesSheet, params.date || '', 500),
        returns: readFullReturns_(returnsSheet, params.date || '', 500),
        settings: readSettingsFromSheet_(settingsSheet),
        serverTime: new Date().toISOString()
      });
    }

    if (action === 'getMenu') {
      const menu = readMenuFromSheet_(menuSheet);
      return jsonResponse_({ ok: true, count: menu.length, menu: menu });
    }

    if (action === 'getSales') {
      const sales = readFullSales_(salesSheet, params.date || '', 500);
      return jsonResponse_({ ok: true, count: sales.length, sales: sales });
    }

    if (action === 'getReturns') {
      const returnsList = readFullReturns_(returnsSheet, params.date || '', 500);
      return jsonResponse_({ ok: true, count: returnsList.length, returns: returnsList });
    }

    if (action === 'getSettings') {
      return jsonResponse_({ ok: true, settings: readSettingsFromSheet_(settingsSheet) });
    }

    return jsonResponse_({ ok: false, error: 'Unknown GET action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

/* ----------------------------------------------------------------------------
 * HTTP POST
 * -------------------------------------------------------------------------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const payload = JSON.parse(raw);

    if (!isAuthorized_(payload.secret || '')) {
      return jsonResponse_({ ok: false, error: 'Unauthorized: invalid API passkey.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const action = payload.action || '';

    if (action === 'saveOrder' && payload.order) {
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      const summarySheet = ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
      const result = appendOrdersDeduplicated_(salesSheet, [payload.order]);
      if (result.added > 0) rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet);
      return jsonResponse_({ ok: true, added: result.added, skippedDuplicates: result.skipped, syncedIds: result.syncedIds });
    }

    if (action === 'syncOrders' && Array.isArray(payload.orders)) {
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      const summarySheet = ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
      const result = appendOrdersDeduplicated_(salesSheet, payload.orders);
      if (result.added > 0) rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet);
      return jsonResponse_({ ok: true, added: result.added, skippedDuplicates: result.skipped, syncedIds: result.syncedIds });
    }

    if (action === 'saveReturn' && payload.returnRecord) {
      const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      const summarySheet = ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
      const result = appendReturnsDeduplicated_(returnsSheet, [payload.returnRecord]);
      if (result.added > 0) rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet);
      return jsonResponse_({ ok: true, added: result.added, skippedDuplicates: result.skipped, syncedIds: result.syncedIds });
    }

    if (action === 'syncReturns' && Array.isArray(payload.returns)) {
      const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      const summarySheet = ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
      const result = appendReturnsDeduplicated_(returnsSheet, payload.returns);
      if (result.added > 0) rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet);
      return jsonResponse_({ ok: true, added: result.added, skippedDuplicates: result.skipped, syncedIds: result.syncedIds });
    }

    if (action === 'saveMenu' && Array.isArray(payload.menu)) {
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
      const summarySheet = ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
      writeMenuToSheet_(menuSheet, payload.menu);
      rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet);
      return jsonResponse_({ ok: true, count: payload.menu.length });
    }

    if (action === 'saveSettings' && payload.settings) {
      const settingsSheet = ensureTab_(ss, SHEET_SETTINGS, SETTINGS_HEADERS, '#334155');
      writeSettingsToSheet_(settingsSheet, payload.settings);
      return jsonResponse_({ ok: true });
    }

    if (action === 'rebuildSummary') {
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const returnsSheet = ensureTab_(ss, SHEET_RETURNS, RETURNS_HEADERS, '#dc2626');
      const summarySheet = ensureTab_(ss, SHEET_SUMMARY, SUMMARY_HEADERS, '#059669');
      const count = rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet);
      return jsonResponse_({ ok: true, rows: count });
    }

    return jsonResponse_({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ----------------------------------------------------------------------------
 * SALES HELPERS
 * -------------------------------------------------------------------------- */
function appendOrdersDeduplicated_(sheet, orders) {
  const existingIds = {};
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < idValues.length; i++) {
      const id = String(idValues[i][0] || '').trim();
      if (id) existingIds[id] = true;
    }
  }

  const rowsToAdd = [];
  const syncedIds = [];
  let skipped = 0;
  const tz = Session.getScriptTimeZone() || 'Asia/Colombo';

  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    if (!o || !o.orderId) continue;
    const oid = String(o.orderId).trim();
    syncedIds.push(oid);
    if (existingIds[oid]) { skipped++; continue; }
    existingIds[oid] = true;

    const items = Array.isArray(o.items) ? o.items : [];
    const itemCount = items.reduce(function(sum, it) { return sum + (Number(it.qty) || 0); }, 0);
    const itemsSummary = items.map(function(it) {
      const sz = it.sizeLabel ? ' (' + it.sizeLabel + ')' : '';
      const free = it.isFreeCombo ? ' [FREE]' : '';
      const note = it.note && !it.isFreeCombo ? ' {' + it.note + '}' : '';
      return (it.qty || 1) + 'x ' + (it.nameSi || it.nameEn) + sz + free + note;
    }).join(' | ');

    const target = o.orderMode === 'dine-in'
      ? 'Table ' + (o.tableNumber || '')
      : o.orderMode === 'takeaway'
      ? (o.tokenNumber || '')
      : 'Delivery';

    const dt = o.timestamp ? new Date(o.timestamp) : new Date();
    rowsToAdd.push([
      oid,
      o.date || Utilities.formatDate(dt, tz, 'yyyy-MM-dd'),
      Utilities.formatDate(dt, tz, 'hh:mm a'),
      o.timestamp || dt.toISOString(),
      o.orderMode || 'dine-in',
      target,
      (o.delivery && o.delivery.name) || '',
      (o.delivery && o.delivery.phone) || '',
      (o.delivery && o.delivery.address) || '',
      itemCount,
      itemsSummary,
      Number(o.subtotal) || 0,
      Number(o.comboSavings) || 0,
      o.discountType || 'rs',
      Number(o.discountValue) || 0,
      Number(o.discountAmount) || 0,
      Number(o.deliveryFee) || 0,
      Number(o.grandTotal) || 0,
      o.paymentMethod || 'cash',
      Number(o.cashReceived) || 0,
      Number(o.change) || 0,
      JSON.stringify(items)
    ]);
  }

  if (rowsToAdd.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAdd.length, SALES_HEADERS.length).setValues(rowsToAdd);
  }
  return { added: rowsToAdd.length, skipped: skipped, syncedIds: syncedIds };
}

function readFullSales_(sheet, dateFilter, limit) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const data = sheet.getRange(2, 1, lastRow - 1, SALES_HEADERS.length).getValues();
  const out = [];
  const tz = Session.getScriptTimeZone() || 'Asia/Colombo';

  for (let i = data.length - 1; i >= 0; i--) {
    const r = data[i];
    const orderId = String(r[0] || '').trim();
    if (!orderId) continue;

    let rowDate = r[1] instanceof Date ? Utilities.formatDate(r[1], tz, 'yyyy-MM-dd') : String(r[1] || '');
    if (dateFilter && rowDate !== dateFilter) continue;

    let items = [];
    try {
      const parsed = JSON.parse(String(r[21] || '[]'));
      if (Array.isArray(parsed)) items = parsed;
    } catch (_) { items = []; }

    const mode = String(r[4] || 'dine-in');
    const target = String(r[5] || '');
    let tableNum = null, tokenNum = '';
    if (mode === 'dine-in') {
      const m = target.match(/\d+/);
      tableNum = m ? Number(m[0]) : 1;
    } else if (mode === 'takeaway') {
      tokenNum = target;
    }

    const delivery = mode === 'delivery'
      ? { name: String(r[6] || ''), phone: String(r[7] || ''), address: String(r[8] || ''), fee: Number(r[16]) || 0 }
      : null;

    const ts = r[3] instanceof Date ? r[3].toISOString() : String(r[3] || new Date().toISOString());
    out.push({
      orderId: orderId,
      date: rowDate,
      timestamp: ts,
      orderMode: mode,
      tableNumber: tableNum,
      tokenNumber: tokenNum,
      delivery: delivery,
      items: items,
      subtotal: Number(r[11]) || 0,
      comboSavings: Number(r[12]) || 0,
      discountType: String(r[13] || 'rs'),
      discountValue: Number(r[14]) || 0,
      discountAmount: Number(r[15]) || 0,
      deliveryFee: Number(r[16]) || 0,
      grandTotal: Number(r[17]) || 0,
      paymentMethod: String(r[18] || 'cash'),
      cashReceived: Number(r[19]) || 0,
      change: Number(r[20]) || 0,
      synced: true
    });
    if (out.length >= (limit || 500)) break;
  }
  return out;
}

/* ----------------------------------------------------------------------------
 * RETURNS / REFUNDS HELPERS
 * -------------------------------------------------------------------------- */
function appendReturnsDeduplicated_(sheet, returnsList) {
  const existingIds = {};
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < idValues.length; i++) {
      const id = String(idValues[i][0] || '').trim();
      if (id) existingIds[id] = true;
    }
  }

  const rowsToAdd = [];
  const syncedIds = [];
  let skipped = 0;
  const tz = Session.getScriptTimeZone() || 'Asia/Colombo';

  for (let i = 0; i < returnsList.length; i++) {
    const ret = returnsList[i];
    if (!ret || !ret.returnId) continue;
    const rid = String(ret.returnId).trim();
    syncedIds.push(rid);
    if (existingIds[rid]) { skipped++; continue; }
    existingIds[rid] = true;

    const items = Array.isArray(ret.items) ? ret.items : [];
    const totalQty = items.reduce(function(sum, it) { return sum + (Number(it.qty) || 0); }, 0);
    const itemsSummary = items.map(function(it) {
      const sz = it.sizeLabel ? ' (' + it.sizeLabel + ')' : '';
      return (it.qty || 1) + 'x ' + (it.nameSi || it.nameEn) + sz;
    }).join(' | ');

    const dt = ret.timestamp ? new Date(ret.timestamp) : new Date();
    rowsToAdd.push([
      rid,
      ret.date || Utilities.formatDate(dt, tz, 'yyyy-MM-dd'),
      Utilities.formatDate(dt, tz, 'hh:mm a'),
      ret.timestamp || dt.toISOString(),
      ret.originalOrderId || '',
      ret.orderMode || '',
      ret.targetLabel || '',
      ret.reason || '',
      ret.refundMethod || 'cash',
      totalQty,
      itemsSummary,
      Number(ret.refundTotal) || 0,
      ret.note || '',
      JSON.stringify(items)
    ]);
  }

  if (rowsToAdd.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAdd.length, RETURNS_HEADERS.length).setValues(rowsToAdd);
  }
  return { added: rowsToAdd.length, skipped: skipped, syncedIds: syncedIds };
}

function readFullReturns_(sheet, dateFilter, limit) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const data = sheet.getRange(2, 1, lastRow - 1, RETURNS_HEADERS.length).getValues();
  const out = [];
  const tz = Session.getScriptTimeZone() || 'Asia/Colombo';

  for (let i = data.length - 1; i >= 0; i--) {
    const r = data[i];
    const rid = String(r[0] || '').trim();
    if (!rid) continue;
    const rowDate = r[1] instanceof Date ? Utilities.formatDate(r[1], tz, 'yyyy-MM-dd') : String(r[1] || '');
    if (dateFilter && rowDate !== dateFilter) continue;

    let items = [];
    try {
      const parsed = JSON.parse(String(r[13] || '[]'));
      if (Array.isArray(parsed)) items = parsed;
    } catch (_) { items = []; }

    const ts = r[3] instanceof Date ? r[3].toISOString() : String(r[3] || new Date().toISOString());
    out.push({
      returnId: rid,
      date: rowDate,
      timestamp: ts,
      originalOrderId: String(r[4] || ''),
      orderMode: String(r[5] || ''),
      targetLabel: String(r[6] || ''),
      reason: String(r[7] || ''),
      refundMethod: String(r[8] || 'cash'),
      returnedQty: Number(r[9]) || 0,
      items: items,
      refundTotal: Number(r[11]) || 0,
      note: String(r[12] || ''),
      synced: true
    });
    if (out.length >= (limit || 500)) break;
  }
  return out;
}

/* ----------------------------------------------------------------------------
 * CATEGORY SUMMARY TAB (Sales minus Returns = Net Qty & Net Revenue!)
 * -------------------------------------------------------------------------- */
function rebuildCategorySummary_(salesSheet, returnsSheet, menuSheet, summarySheet) {
  const menuItems = readMenuFromSheet_(menuSheet);
  const catById = {};
  for (let i = 0; i < menuItems.length; i++) {
    catById[menuItems[i].id] = menuItems[i].category;
  }

  const agg = {};
  function getEntry(it) {
    const catId = it.category || catById[it.menuId] || 'other';
    const catSi = CATEGORY_LABELS_SI[catId] || catId;
    const key = catId + '|' + (it.menuId || it.nameEn) + '|' + (it.sizeLabel || '');
    if (!agg[key]) {
      agg[key] = {
        cat: catSi,
        nameSi: it.nameSi || it.nameEn || '',
        nameEn: it.nameEn || '',
        size: it.sizeLabel || '',
        paidQty: 0,
        freeQty: 0,
        returnQty: 0,
        grossRev: 0,
        refundRev: 0
      };
    }
    return agg[key];
  }

  // 1. Add all Sales
  const salesLast = salesSheet.getLastRow();
  if (salesLast > 1) {
    const jsonCol = salesSheet.getRange(2, 22, salesLast - 1, 1).getValues();
    for (let i = 0; i < jsonCol.length; i++) {
      let items = [];
      try { items = JSON.parse(String(jsonCol[i][0] || '[]')); } catch (_) { continue; }
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        if (!it) continue;
        const e = getEntry(it);
        const qty = Number(it.qty) || 0;
        if (it.isFreeCombo) e.freeQty += qty;
        else {
          e.paidQty += qty;
          e.grossRev += (Number(it.price) || 0) * qty;
        }
      }
    }
  }

  // 2. Subtract all Returns
  const retLast = returnsSheet.getLastRow();
  if (retLast > 1) {
    const retJsonCol = returnsSheet.getRange(2, 14, retLast - 1, 1).getValues();
    for (let i = 0; i < retJsonCol.length; i++) {
      let items = [];
      try { items = JSON.parse(String(retJsonCol[i][0] || '[]')); } catch (_) { continue; }
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        if (!it) continue;
        const e = getEntry(it);
        const qty = Number(it.qty) || 0;
        e.returnQty += qty;
        e.refundRev += (Number(it.price) || 0) * qty;
      }
    }
  }

  const rows = Object.keys(agg).map(function(k) {
    const a = agg[k];
    const netQty = a.paidQty + a.freeQty - a.returnQty;
    const netRev = Math.max(0, a.grossRev - a.refundRev);
    return [a.cat, a.nameSi, a.nameEn, a.size, a.paidQty, a.freeQty, a.returnQty, netQty, netRev];
  });

  rows.sort(function(a, b) {
    if (a[0] !== b[0]) return a[0].localeCompare(b[0]);
    return b[7] - a[7];
  });

  const oldLast = summarySheet.getLastRow();
  if (oldLast > 1) {
    summarySheet.getRange(2, 1, oldLast - 1, SUMMARY_HEADERS.length).clearContent();
  }
  if (rows.length > 0) {
    summarySheet.getRange(2, 1, rows.length, SUMMARY_HEADERS.length).setValues(rows);
  }
  return rows.length;
}

/* ----------------------------------------------------------------------------
 * MENU & SETTINGS HELPERS
 * -------------------------------------------------------------------------- */
function writeMenuToSheet_(sheet, menuItems) {
  const now = new Date().toISOString();
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, MENU_HEADERS.length).clearContent();
  const rows = menuItems.map(function(item) {
    const s1 = (item.sizes && item.sizes[0]) || { key: 'S', label: 'කුඩා', price: 0 };
    const s2 = (item.sizes && item.sizes[1]) || null;
    return [
      item.id || '', item.category || 'kottu', item.nameEn || '', item.nameSi || '',
      item.desc || '', item.available === false ? 'FALSE' : 'TRUE',
      s1.key || 'S', s1.label || 'කුඩා', Number(s1.price) || 0,
      s2 ? (s2.key || 'L') : '', s2 ? (s2.label || 'ලොකු') : '', s2 ? (Number(s2.price) || 0) : '',
      now
    ];
  });
  if (rows.length > 0) sheet.getRange(2, 1, rows.length, MENU_HEADERS.length).setValues(rows);
}

function readMenuFromSheet_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const data = sheet.getRange(2, 1, lastRow - 1, MENU_HEADERS.length).getValues();
  const menu = [];
  for (let i = 0; i < data.length; i++) {
    const r = data[i];
    const id = String(r[0] || '').trim();
    const nameEn = String(r[2] || '').trim();
    if (!id || !nameEn) continue;
    const sizes = [];
    const s1Price = Number(r[8]);
    if (!isNaN(s1Price) && r[8] !== '') sizes.push({ key: String(r[6] || 'S').trim(), label: String(r[7] || 'කුඩා').trim(), price: s1Price });
    const s2Label = String(r[10] || '').trim();
    const s2Price = Number(r[11]);
    if (s2Label && !isNaN(s2Price) && r[11] !== '') sizes.push({ key: String(r[9] || 'L').trim(), label: s2Label, price: s2Price });
    if (sizes.length === 0) sizes.push({ key: 'S', label: 'කුඩා', price: 0 });
    const availRaw = String(r[5] || 'TRUE').toUpperCase();
    menu.push({
      id: id,
      category: String(r[1] || 'kottu').trim(),
      nameEn: nameEn,
      nameSi: String(r[3] || nameEn).trim(),
      desc: String(r[4] || '').trim(),
      available: availRaw !== 'FALSE' && availRaw !== '0' && availRaw !== 'NO',
      sizes: sizes
    });
  }
  return menu;
}

function writeSettingsToSheet_(sheet, settings) {
  const now = new Date().toISOString();
  const allowedKeys = [
    'businessName', 'address', 'phone', 'email', 'hours', 'footer',
    'paperWidth', 'kotLang', 'tableCount', 'defaultDeliveryFee', 'autoPrintBill', 'soundFx'
  ];
  const rows = allowedKeys.map(function(k) { return [k, settings[k] !== undefined ? String(settings[k]) : '', now]; });
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, SETTINGS_HEADERS.length).clearContent();
  sheet.getRange(2, 1, rows.length, SETTINGS_HEADERS.length).setValues(rows);
}

function readSettingsFromSheet_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null;
  const data = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  const out = {};
  for (let i = 0; i < data.length; i++) {
    const k = String(data[i][0] || '').trim();
    const v = String(data[i][1] ?? '');
    if (!k) continue;
    if (k === 'tableCount' || k === 'defaultDeliveryFee') out[k] = Number(v) || 0;
    else if (k === 'autoPrintBill' || k === 'soundFx') out[k] = v.toLowerCase() === 'true';
    else out[k] = v;
  }
  return Object.keys(out).length > 0 ? out : null;
}

function isAuthorized_(provided) {
  if (!SCRIPT_SECRET) return true;
  return String(provided || '') === String(SCRIPT_SECRET);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
