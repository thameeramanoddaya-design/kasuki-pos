/**
 * ============================================================================
 *  KASUKI POS — Google Sheets Backend (Google Apps Script)
 *  For: New Kasuki Family Restaurant, Ingiriya, Sri Lanka
 * ============================================================================
 *
 *  SETUP INSTRUCTIONS (Takes ~3 minutes, 100% FREE):
 *  1. Create a new Google Sheet (e.g. "Kasuki POS Database").
 *  2. Open Extensions → Apps Script.
 *  3. Delete any default code and paste this entire file into Code.gs.
 *  4. Click Save (Ctrl+S).
 *  5. (Optional) Run `setupSheets()` once from the Run button to create
 *     and style the "Menu" and "Sales" tabs immediately.
 *  6. Click Deploy → New deployment.
 *     - Select type: Web app
 *     - Description: Kasuki POS API v1
 *     - Execute as: Me
 *     - Who has access: Anyone
 *  7. Click Deploy, authorize permissions, and copy the Web App URL
 *     (ends with /exec).
 *  8. Paste that URL into Kasuki POS → Settings → Google Sheets URL
 *     and click "Test Connection" → "Save Settings" → "Push Menu to Sheet"!
 *
 *  NOTE: Whenever you edit this script later, choose
 *  Deploy → Manage deployments → Edit → Version: New version → Deploy.
 * ============================================================================
 */

const SHEET_MENU = 'Menu';
const SHEET_SALES = 'Sales';

// Optional shared secret. Leave empty '' if you don't need one,
// or set a strong phrase and enter the exact same phrase in POS Settings.
const SCRIPT_SECRET = '';

const MENU_HEADERS = [
  'ID',
  'Category',
  'Name_EN',
  'Name_SI',
  'Description',
  'Available',
  'Size1_Key',
  'Size1_Label',
  'Size1_Price',
  'Size2_Key',
  'Size2_Label',
  'Size2_Price',
  'Updated_At'
];

const SALES_HEADERS = [
  'Order_ID',
  'Date',
  'Time',
  'ISO_Timestamp',
  'Order_Type',
  'Table_or_Token',
  'Customer_Name',
  'Customer_Phone',
  'Delivery_Address',
  'Item_Count',
  'Items_Summary',
  'Subtotal_LKR',
  'Combo_Savings_LKR',
  'Discount_Type',
  'Discount_Value',
  'Discount_LKR',
  'Delivery_Fee_LKR',
  'Grand_Total_LKR',
  'Payment_Method',
  'Cash_Received_LKR',
  'Change_LKR',
  'Items_JSON'
];

/* ----------------------------------------------------------------------------
 * ONE-TIME SHEET SETUP
 * -------------------------------------------------------------------------- */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
  ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
}

function ensureTab_(ss, name, headers, headerColor) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange
    .setBackground(headerColor)
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(10);
  sheet.setFrozenRows(1);
  return sheet;
}

/* ----------------------------------------------------------------------------
 * HTTP GET HANDLER (Ping, Pull Menu, Read Sales Summary)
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
    const action = params.action || 'ping';

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        sheetName: ss.getName(),
        salesCount: Math.max(0, salesSheet.getLastRow() - 1),
        menuCount: Math.max(0, menuSheet.getLastRow() - 1),
        serverTime: new Date().toISOString()
      });
    }

    if (action === 'getMenu') {
      const menu = readMenuFromSheet_(menuSheet);
      return jsonResponse_({ ok: true, count: menu.length, menu: menu });
    }

    if (action === 'getSales') {
      const rows = readRecentSales_(salesSheet, params.date || '');
      return jsonResponse_({ ok: true, count: rows.length, sales: rows });
    }

    return jsonResponse_({ ok: false, error: 'Unknown GET action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

/* ----------------------------------------------------------------------------
 * HTTP POST HANDLER (Save Single Order, Batch Sync Offline Orders, Save Menu)
 * -------------------------------------------------------------------------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    // Wait up to 15 seconds so concurrent rush-hour devices never collide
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
      const result = appendOrdersDeduplicated_(salesSheet, [payload.order]);
      return jsonResponse_({
        ok: true,
        added: result.added,
        skippedDuplicates: result.skipped,
        syncedIds: result.syncedIds
      });
    }

    if (action === 'syncOrders' && Array.isArray(payload.orders)) {
      const salesSheet = ensureTab_(ss, SHEET_SALES, SALES_HEADERS, '#191512');
      const result = appendOrdersDeduplicated_(salesSheet, payload.orders);
      return jsonResponse_({
        ok: true,
        added: result.added,
        skippedDuplicates: result.skipped,
        syncedIds: result.syncedIds
      });
    }

    if (action === 'saveMenu' && Array.isArray(payload.menu)) {
      const menuSheet = ensureTab_(ss, SHEET_MENU, MENU_HEADERS, '#f97316');
      writeMenuToSheet_(menuSheet, payload.menu);
      return jsonResponse_({ ok: true, count: payload.menu.length });
    }

    return jsonResponse_({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ----------------------------------------------------------------------------
 * SALES HELPERS (with Order_ID Deduplication)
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

  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    if (!o || !o.orderId) continue;
    const oid = String(o.orderId).trim();
    syncedIds.push(oid);

    if (existingIds[oid]) {
      skipped++;
      continue;
    }
    existingIds[oid] = true;

    const items = Array.isArray(o.items) ? o.items : [];
    const itemCount = items.reduce(function(sum, it) {
      return sum + (Number(it.qty) || 0);
    }, 0);
    const itemsSummary = items.map(function(it) {
      const sz = it.sizeLabel ? ' (' + it.sizeLabel + ')' : '';
      const free = it.isFreeCombo ? ' [FREE]' : '';
      const note = it.note && !it.isFreeCombo ? ' {' + it.note + '}' : '';
      return (it.qty || 1) + 'x ' + it.nameEn + sz + free + note;
    }).join(' | ');

    const target = o.orderMode === 'dine-in'
      ? 'Table ' + (o.tableNumber || '')
      : o.orderMode === 'takeaway'
      ? (o.tokenNumber || '')
      : 'Delivery';

    const dt = o.timestamp ? new Date(o.timestamp) : new Date();
    const timeStr = Utilities.formatDate(dt, Session.getScriptTimeZone() || 'Asia/Colombo', 'hh:mm a');
    const dateStr = o.date || Utilities.formatDate(dt, Session.getScriptTimeZone() || 'Asia/Colombo', 'yyyy-MM-dd');

    rowsToAdd.push([
      oid,
      dateStr,
      timeStr,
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

function readRecentSales_(sheet, dateFilter) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const data = sheet.getRange(2, 1, lastRow - 1, SALES_HEADERS.length).getValues();
  const out = [];
  for (let i = data.length - 1; i >= 0; i--) {
    const r = data[i];
    const rowDate = String(r[1] || '');
    if (dateFilter && rowDate !== dateFilter) continue;
    out.push({
      orderId: String(r[0]),
      date: rowDate,
      time: String(r[2]),
      timestamp: String(r[3]),
      orderMode: String(r[4]),
      target: String(r[5]),
      customerName: String(r[6]),
      customerPhone: String(r[7]),
      deliveryAddress: String(r[8]),
      itemCount: Number(r[9]) || 0,
      itemsSummary: String(r[10]),
      grandTotal: Number(r[17]) || 0,
      paymentMethod: String(r[18])
    });
    if (out.length >= 250) break;
  }
  return out;
}

/* ----------------------------------------------------------------------------
 * MENU HELPERS
 * -------------------------------------------------------------------------- */
function writeMenuToSheet_(sheet, menuItems) {
  const now = new Date().toISOString();
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, MENU_HEADERS.length).clearContent();
  }

  const rows = menuItems.map(function(item) {
    const s1 = (item.sizes && item.sizes[0]) || { key: 'S', label: 'Regular', price: 0 };
    const s2 = (item.sizes && item.sizes[1]) || null;
    return [
      item.id || '',
      item.category || 'kottu',
      item.nameEn || '',
      item.nameSi || '',
      item.desc || '',
      item.available === false ? 'FALSE' : 'TRUE',
      s1.key || 'S',
      s1.label || 'Regular',
      Number(s1.price) || 0,
      s2 ? (s2.key || 'L') : '',
      s2 ? (s2.label || 'Large') : '',
      s2 ? (Number(s2.price) || 0) : '',
      now
    ];
  });

  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, MENU_HEADERS.length).setValues(rows);
  }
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
    if (!isNaN(s1Price) && r[8] !== '') {
      sizes.push({
        key: String(r[6] || 'S').trim(),
        label: String(r[7] || 'Regular').trim(),
        price: s1Price
      });
    }
    const s2Label = String(r[10] || '').trim();
    const s2Price = Number(r[11]);
    if (s2Label && !isNaN(s2Price) && r[11] !== '') {
      sizes.push({
        key: String(r[9] || 'L').trim(),
        label: s2Label,
        price: s2Price
      });
    }
    if (sizes.length === 0) {
      sizes.push({ key: 'S', label: 'Regular', price: 0 });
    }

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

/* ----------------------------------------------------------------------------
 * UTILITY HELPERS
 * -------------------------------------------------------------------------- */
function isAuthorized_(provided) {
  if (!SCRIPT_SECRET) return true;
  return String(provided || '') === String(SCRIPT_SECRET);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
