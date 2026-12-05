/**
 * Visit log for kamelgazzah.github.io/dna — paste into Extensions > Apps Script of a Google Sheet.
 * Receives one POST per page view from js/track.js and appends a row to the "Visites" sheet.
 * Deployment steps: see tracking/README.md
 */
const SHEET_NAME = 'Visites';
const TIMEZONE = 'Africa/Tunis';
const RETENTION_DAYS = 365;            // rows older than this are deleted by purgeOld()

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out('bad json'); }

  // Accept only page names of this site (blocks most junk sent to the public URL)
  const page = String(d.page || '');
  if (!/^[\w-]+\.html$/.test(page)) return out('ignored');

  const sheet = getSheet();
  const now = new Date();
  sheet.appendRow([
    Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd'),
    Utilities.formatDate(now, TIMEZONE, 'HH:mm:ss'),
    clean(d.ip, 45),
    page,
    clean(d.title, 200),
    clean(d.lang, 10),
    clean(d.ref, 300)
  ]);
  return out('ok');
}

/** Deletes rows older than RETENTION_DAYS. Run it once a month with a time-driven trigger. */
function purgeOld() {
  const sheet = getSheet();
  const last = sheet.getLastRow();
  if (last < 2) return;
  const limit = new Date(Date.now() - RETENTION_DAYS * 24 * 3600 * 1000);
  const dates = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (let i = dates.length - 1; i >= 0; i--) {
    const v = dates[i][0];
    const day = v instanceof Date ? v : new Date(String(v));
    if (!isNaN(day) && day < limit) sheet.deleteRow(i + 2);
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Date', 'Heure', 'IP', 'Page', 'Titre', 'Langue', 'Provenance']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Truncate, and neutralise values a spreadsheet would run as formulas (= + - @)
function clean(v, max) {
  const s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function out(text) {
  return ContentService.createTextOutput(text);
}
