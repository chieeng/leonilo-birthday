// Saves replies from the birthday website into this Google Sheet.
// Paste this into Extensions > Apps Script. The steps are in README.md.

const SHEET_NAME = 'Guests';
const MAX_ROWS = 1000; // stops a prankster from filling the sheet

// Anyone can read the total and the places, but never the names.
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  return answer(true, summary(sheet));
}

function doPost(e) {
  const input = (e && e.parameter) || {};
  const id = String(input.id || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);
  const name = clean(input.name, 40);
  const place = clean(input.place, 40);
  const people = Math.floor(Number(input.people));
  if (!id || !/[a-zA-Z\u00C0-\u024F].*[a-zA-Z\u00C0-\u024F]/.test(name) || !place || !(people >= 1 && people <= 30)) return answer(false);

  // One reply at a time, so two guests never write to the same row.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return answer(false);
  try {
    const sheet = guestSheet();
    const last = sheet.getLastRow();
    const rows = last > 1 ? sheet.getRange(2, 1, last - 1, 4).getValues() : [];
    const ids = rows.map(row => row[3]);
    const found = ids.indexOf(id);
    // A name already sent from another phone is a repeat, not a new guest.
    const key = text => String(text).toLowerCase().replace(/[^a-z\u00C0-\u024F]/g, '');
    if (rows.some((row, i) => i !== found && key(row[0]) === key(name))) return answer(false, { reason: 'taken' });
    if (found < 0 && ids.length >= MAX_ROWS) return answer(false);
    // A guest who replies again from the same phone updates their own row.
    const row = found < 0 ? last + 1 : found + 2;
    sheet.getRange(1, 5).setValue('From').setFontWeight('bold');
    sheet.getRange(row, 1, 1, 5).setValues([[name, people, new Date(), id, place]]);
    SpreadsheetApp.flush();
    return answer(true, summary(sheet));
  } finally {
    lock.releaseLock();
  }
}

function summary(sheet) {
  const last = sheet ? sheet.getLastRow() : 0;
  const rows = last > 1 ? sheet.getRange(2, 1, last - 1, 5).getValues() : [];
  const guests = rows.filter(row => row[0] && Number(row[1]) > 0);
  // Places with the most people come first.
  const totals = {};
  guests.forEach(row => {
    if (row[4]) totals[row[4]] = (totals[row[4]] || 0) + Number(row[1]);
  });
  return {
    people: guests.reduce((sum, row) => sum + Number(row[1]), 0),
    places: Object.keys(totals).sort((a, b) => totals[b] - totals[a])
  };
}

function guestSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME, 0);
    sheet.getRange(1, 1, 1, 4).setValues([['Name', 'People', 'Replied', 'Reply ID']]).setFontWeight('bold');
    sheet.getRange(1, 7, 1, 2).setValues([['Total people', '=SUM(B2:B)']]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Text that starts with one of these could run as a formula in the sheet.
function clean(value, length) {
  const text = String(value || '').replace(/\s+/g, ' ').trim().slice(0, length);
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}

function answer(ok, extra) {
  return ContentService.createTextOutput(JSON.stringify(Object.assign({ ok: ok }, extra))).setMimeType(ContentService.MimeType.JSON);
}
