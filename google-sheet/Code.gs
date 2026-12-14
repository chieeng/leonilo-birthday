// Saves replies from the birthday website into this Google Sheet.
// Paste this into Extensions > Apps Script. The steps are in README.md.

const SHEET_NAME = 'Guests';
const MAX_ROWS = 1000; // stops a prankster from filling the sheet

function doPost(e) {
  const input = (e && e.parameter) || {};
  const id = String(input.id || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);
  const name = clean(input.name, 40);
  const people = Math.floor(Number(input.people));
  if (!id || !name || !(people >= 1 && people <= 30)) return answer(false);

  // One reply at a time, so two guests never write to the same row.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return answer(false);
  try {
    const sheet = guestSheet();
    const last = sheet.getLastRow();
    const ids = last > 1 ? sheet.getRange(2, 4, last - 1, 1).getValues().map(row => row[0]) : [];
    const found = ids.indexOf(id);
    if (found < 0 && ids.length >= MAX_ROWS) return answer(false);
    // A guest who replies again from the same phone, with the same name, updates their own row.
    const row = found < 0 ? last + 1 : found + 2;
    sheet.getRange(row, 1, 1, 4).setValues([[name, people, new Date(), id]]);
    SpreadsheetApp.flush();
    return answer(true);
  } finally {
    lock.releaseLock();
  }
}

function guestSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME, 0);
    sheet.getRange(1, 1, 1, 4).setValues([['Name', 'People', 'Replied', 'Reply ID']]).setFontWeight('bold');
    sheet.getRange(1, 6, 1, 2).setValues([['Total people', '=SUM(B2:B)']]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Text that starts with one of these could run as a formula in the sheet.
function clean(value, length) {
  const text = String(value || '').replace(/\s+/g, ' ').trim().slice(0, length);
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}

function answer(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
