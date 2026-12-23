/* PUTHH shared sheet helpers — used by every page that reads a published
   Google Sheet tab (static/content.js on the main page, the survey page).

   Classic script: each function below is a global, so page code can call it
   directly. The file can also be loaded from Node (tools/) for offline
   checks — see the export at the bottom. */

const SHEET_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// Minimal RFC-4180-ish CSV parser: quoted fields, "" escapes, CRLF.
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const pushField = () => { row.push(field); field = ''; };
  const pushRow = () => {
    pushField();
    if (row.length > 1 || String(row[0] || '').trim() !== '') rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') pushField();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      pushRow();
    } else field += c;
  }
  if (field !== '' || row.length) pushRow();
  return rows;
}

// Normalized header lookup: "Entity Name" → "entityname"
function headerIndex(headers, name) {
  const want = String(name).toLowerCase().replace(/[^a-z]/g, '');
  return headers.findIndex(h => String(h).toLowerCase().replace(/[^a-z]/g, '') === want);
}

// First matching column among several accepted header spellings, so
// "Quote"/"Testimony Text", "Photo"/"Picture", "Role"/"Role/Title" all work.
function headerIndexAny(headers, names) {
  for (const n of names) {
    const i = headerIndex(headers, n);
    if (i >= 0) return i;
  }
  return -1;
}

/* Find the header row of a tab. Tabs may start with a title row and a
   one-line instruction (see the "Start Here" layout), so the header is not
   always row 1: return the first row, within the first `scanLimit` rows, in
   which every required column can be found (each entry of `required` lists
   the accepted spellings of one column). Returns -1 when no row qualifies.
   Title and instruction rows hold a single cell, so rows with one cell never
   count as the header. */
function findHeaderRow(rows, required, scanLimit = 12) {
  const limit = Math.min(rows.length, scanLimit);
  for (let i = 0; i < limit; i++) {
    if (rows[i].length < 2) continue;
    if (required.every(names => headerIndexAny(rows[i], names) >= 0)) return i;
  }
  return -1;
}

/* `maxAgeMs` Infinity accepts a copy of any age (a last resort when the tab cannot be fetched). */
function readSheetCache(key, maxAgeMs = SHEET_CACHE_TTL) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return (Date.now() - parsed.t < maxAgeMs) ? parsed.data : null;
  } catch { return null; }
}

function writeSheetCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), data })); } catch { }
}

async function fetchPublishedCSV(url) {
  const sep = url.includes('?') ? '&' : '?';
  const res = await fetch(url + sep + 't=' + Date.now(), { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/* Resolve a logo/photo reference into a usable URL. Accepts:
   - full URLs (http/https) — Drive share links are converted to direct
     image URLs so pasting "Copy link" from Drive just works
   - repo-relative paths starting with logos/, headshots/ or static/assets/
   - bare filenames (assumed under static/assets/logos/)
   `width` is the Drive thumbnail width in pixels (default 400). */
function resolveMediaUrl(value, width) {
  const s = String(value || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) {
    const size = '&sz=w' + (Number(width) > 0 ? Math.round(Number(width)) : 400);
    const fileMatch = s.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
    if (fileMatch) return 'https://drive.google.com/thumbnail?id=' + fileMatch[1] + size;
    const idMatch = s.match(/[?&]id=([^&]+)/i);
    if (idMatch && /drive\.google\.com/i.test(s)) return 'https://drive.google.com/thumbnail?id=' + idMatch[1] + size;
    return s;
  }
  if (/^static\/assets\//i.test(s)) return s;
  if (/^(logos|headshots)\//i.test(s)) return 'static/assets/' + s;
  return 'static/assets/logos/' + s;
}

/* Escape text that came from a sheet before it goes into HTML, so a stray
   <, > or quote in a name or bio can't break the page. */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/* Only links the site should follow: http(s) pages, mailto:/tel:/sms: and —
   when `allowRelative` is set — paths inside the site such as
   questionnaire/. Anything else (javascript:, data:, …) returns '' so the
   link is simply not drawn. */
function safeUrl(value, { allowRelative = false } = {}) {
  const s = String(value || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:|sms:)/i.test(s)) return s;
  if (allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(s) && !s.startsWith('//') && !s.startsWith('\\')) return s;
  return '';
}

/* Plain text with blank lines between paragraphs → escaped <p> elements.
   A single line break inside a paragraph becomes a <br>. */
function paragraphsHTML(text) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => `<p>${esc(s).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SHEET_CACHE_TTL, parseCSV, headerIndex, headerIndexAny, findHeaderRow,
    readSheetCache, writeSheetCache, fetchPublishedCSV,
    resolveMediaUrl, esc, safeUrl, paragraphsHTML,
  };
}
