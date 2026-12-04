/* PUTHH site content — Supporters, Testimonies, Meet the Team, Awards & Grants
   and the footer links.

   Every area works the same way:
   1. A bundled backup (static/supporters.json, static/content.json) renders
      first, so the page is never empty.
   2. Each published Google Sheet tab that has a link in static/config.js is
      then read through loadPublishedSheet() and drawn over the backup.

   The team edits the spreadsheet and the site picks the change up on the
   visitor's next page load — no developer, no deploy. Column layouts and
   editing rules: docs/content-updates.md; ready-made tabs to import:
   docs/templates/website-content.xlsx. Shared helpers (CSV parsing, caching,
   fetching, escaping, URL checks) are in static/sheet-utils.js. */

let SUPPORTERS = null;

function supporterCardHTML(entry) {
  const featured = entry.featured ? ' supporter-featured' : '';
  const logoSrc = resolveMediaUrl(entry.logo);
  const iconCls = entry.icon || 'fas fa-building';
  const logo = logoSrc
    ? `<img src="${logoSrc}" alt="${entry.name} logo" loading="lazy"
         onerror="const p=this.parentElement; this.remove(); p?.querySelector('.logo-fallback-icon')?.classList.remove('hidden');">`
    : '';
  const link = entry.url
    ? `<a href="${entry.url}" target="_blank" rel="noopener noreferrer">Visit website <i class="fas fa-arrow-up-right-from-square" style="font-size:.75em"></i></a>`
    : '';
  return `
    <div class="supporter-card${featured}">
      <div class="supporter-logo">
        ${logo}
        <i class="${iconCls} logo-fallback-icon${logoSrc ? ' hidden' : ''}" aria-hidden="true"></i>
      </div>
      <div class="supporter-card-text">
        <h4>${entry.name}</h4>
        ${link}
      </div>
    </div>`;
}

function renderSupporterGroup(gridId, entries) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = (entries || []).map(supporterCardHTML).join('');
}

// ===== Testimonies carousel =====
let carouselIndex = 0;
let carouselCount = 0;

function renderTestimonies(entries) {
  const track = document.getElementById('testimonyTrack');
  const dots = document.getElementById('testimonyDots');
  if (!track || !dots) return;
  carouselCount = (entries || []).length;
  track.innerHTML = (entries || []).map(t => {
    const photo = resolveMediaUrl(t.headshot) || 'static/assets/headshots/placeholder.svg';
    return `
    <div class="testimony-slide" role="group" aria-roledescription="slide">
      <div class="headshot-frame">
        <img src="${photo}" alt="${t.name}"
          onerror="this.onerror=null; this.src='static/assets/headshots/placeholder.svg';">
      </div>
      <p class="testimony-quote">${t.quote}</p>
      <div class="testimony-name">${t.name}</div>
      <div class="testimony-affiliation">${t.affiliation || ''}</div>
    </div>`;
  }).join('');
  dots.innerHTML = (entries || []).map((_, i) =>
    `<button class="carousel-dot${i === 0 ? ' active' : ''}" onclick="carouselGoTo(${i})" aria-label="Go to testimony ${i + 1}"></button>`).join('');
  carouselIndex = 0;
  carouselUpdate();
}

function carouselUpdate() {
  const track = document.getElementById('testimonyTrack');
  if (!track) return;
  track.style.transform = `translateX(-${carouselIndex * 100}%)`;
  document.querySelectorAll('#testimonyDots .carousel-dot').forEach((d, i) =>
    d.classList.toggle('active', i === carouselIndex));
}

function carouselMove(dir) {
  if (!carouselCount) return;
  carouselIndex = (carouselIndex + dir + carouselCount) % carouselCount;
  carouselUpdate();
}

function carouselGoTo(i) {
  carouselIndex = i;
  carouselUpdate();
}

function parseSupportersSheet(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) return null;
  const headers = rows[0];
  const iT = headerIndex(headers, 'Tab');
  const iN = headerIndex(headers, 'Entity Name');
  const iW = headerIndex(headers, 'Website Link');
  const iL = headerIndex(headers, 'Logo Link');
  if (iN < 0 || iT < 0) return null;
  const out = { partners: [], associations: [], contractors: [], unions: [], industryAllies: [], testimonies: SUPPORTERS?.testimonies || [] };
  for (const r of rows.slice(1)) {
    const name = String(r[iN] || '').trim();
    if (!name) continue;
    const entry = {
      name,
      url: String(r[iW] || '').trim() || null,
      logo: String(r[iL] || '').trim() || null,
      featured: false,
    };
    // The Tab cell may list several groups ("Committed Partners,
    // Associations") — the entry then appears in each of them.
    const tokens = String(r[iT] || '').split(/\s*(?:[,/&+;]|\band\b|\n)\s*/i);
    for (const token of tokens) {
      const t = token.trim().toLowerCase();
      if (!t) continue;
      if (t.startsWith('association')) out.associations.push(entry);
      else if (t.startsWith('contractor')) out.contractors.push(entry);
      else if (t.startsWith('union')) out.unions.push(entry);
      else if (t.startsWith('committed partner') || t.startsWith('partner')) out.partners.push(entry);
      else if (t.startsWith('industry all')) out.industryAllies.push(entry);
      // Unknown group names are ignored on purpose
    }
    // Blank Tab = staging row the team hasn't categorized yet — hidden
  }
  const total = out.partners.length + out.associations.length + out.contractors.length + out.unions.length + out.industryAllies.length;
  return total ? out : null;
}

function parseTestimoniesSheet(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) return null;
  const headers = rows[0];
  const iN = headerIndexAny(headers, ['Name']);
  const iR = headerIndexAny(headers, ['Role', 'Role/Title']);
  const iA = headerIndexAny(headers, ['Affiliation']);
  const iQ = headerIndexAny(headers, ['Quote', 'Testimony Text']);
  const iP = headerIndexAny(headers, ['Photo', 'Picture']);
  if (iN < 0 || iQ < 0) return null;
  const list = [];
  for (const r of rows.slice(1)) {
    const name = String(r[iN] || '').trim();
    const quote = String(r[iQ] || '').trim();
    if (!name || !quote) continue;
    const role = String(r[iR] || '').trim();
    const affiliation = String(r[iA] || '').trim();
    list.push({
      name,
      quote,
      affiliation: [role, affiliation].filter(Boolean).join(', '),
      headshot: String(r[iP] || '').trim() || null,
    });
  }
  return list.length ? list : null;
}

/* ===== Simple list tabs: Team, Awards & Grants, Links =====
   Shared shape: find the columns by their headers, skip the header row and
   drop rows whose required column is blank — so half-finished rows can stay
   in the sheet without appearing on the site. Rows keep their sheet order.

   Returns null when the header doesn't look like this tab at all (a renamed
   or missing required column), which makes the loader keep the last good
   copy on screen instead of wiping the area. */
function readListRows(text, spec, required) {
  const rows = parseCSV(text);
  if (!rows.length) return null;
  const idx = {};
  for (const [key, names] of Object.entries(spec)) {
    idx[key] = headerIndexAny(rows[0], names);
    if (idx[key] < 0 && required.includes(key)) return null;
  }
  return rows.slice(1)
    .map(r => Object.fromEntries(Object.keys(spec).map(k => [k, idx[k] < 0 ? '' : String(r[idx[k]] || '').trim()])))
    .filter(r => required.every(k => r[k]));
}

// Team — one row per person. "Section" groups people into labeled rows on the
// page (blank = the unlabeled top row). A new section name ("Alumni", …)
// simply makes a new row, with no code change.
function parseTeamSheet(text) {
  return readListRows(text, {
    section: ['Section'],
    name: ['Name'],
    role: ['Role'],
    affiliation: ['Affiliation'],
    photo: ['Photo', 'Picture'],
    bio: ['Bio'],
  }, ['name']);
}

// Awards & Grants — "Type" is the group label the card sits under ("Award",
// "Grant", or any new name).
function parseAwardsSheet(text) {
  return readListRows(text, {
    type: ['Type'],
    year: ['Year'],
    title: ['Title'],
    from: ['From', 'Awarded By', 'Organization', 'Issuer'],
    description: ['Description'],
    link: ['Link', 'URL'],
  }, ['title']);
}

// Links — "Name" is the key the site knows (instagram, linkedin, …) and
// "URL" is where it points. Returned as { name: url }.
function parseLinksSheet(text) {
  const rows = readListRows(text, { name: ['Name'], url: ['URL', 'Link'] }, ['name', 'url']);
  if (!rows) return null;
  return Object.fromEntries(rows.map(r => [r.name.toLowerCase(), r.url]));
}


function renderSupporterGroups() {
  // Committed Partners first everywhere; featured first, rest alphabetical.
  // NOTE: keep supporters.json entries alphabetized by name within each
  // group — these renderers enforce order, but the JSON should match.
  const sortWithFeatured = (list) => {
    const feat = (list || []).filter(x => x.featured);
    const rest = (list || []).filter(x => !x.featured).sort((a, b) => a.name.localeCompare(b.name));
    return [...feat, ...rest];
  };
  const sortAlpha = (list) => (list || []).slice().sort((a, b) => a.name.localeCompare(b.name));

  const partners = sortWithFeatured(SUPPORTERS.partners);
  renderSupporterGroup('partnersGrid', partners);
  renderSupporterGroup('associationsGrid', sortWithFeatured(SUPPORTERS.associations));
  renderSupporterGroup('contractorsGrid', sortAlpha(SUPPORTERS.contractors));
  renderSupporterGroup('unionsGrid', sortWithFeatured(SUPPORTERS.unions));
  renderSupporterGroup('industryAlliesGrid', sortAlpha(SUPPORTERS.industryAllies));
  updateSupportersGroupVisibility();
  initSupporterLogoLightbox();
}

// Groups with no entries (e.g. Industry Allies before the sheet fills in)
// hide their nav item, landing card, and panel entirely.
function updateSupportersGroupVisibility() {
  const setEmpty = (id, empty) => {
    const el = document.getElementById(id);
    if (el) el.style.display = empty ? 'none' : '';
  };
  const alliesEmpty = !(SUPPORTERS.industryAllies || []).length;
  setEmpty('navIndustryAllies', alliesEmpty);
  setEmpty('overviewIndustryAllies', alliesEmpty);
  setEmpty('supporters-industry-allies', alliesEmpty);
}

/* ===== Published-sheet loader (shared by every tab) =====
   Reads one published Google Sheet tab and hands the result to `apply`:
     1. the visitor's last good copy at once (if there is one), then
     2. the fresh tab, when it differs from that copy.
   Every page load re-checks the tab, so an edit shows up on the next page
   load instead of up to 10 minutes later. A tab that can't be reached, or
   that doesn't parse, leaves the page exactly as it is. */
async function loadPublishedSheet(key, url, parse, apply) {
  if (!url) return;
  const cached = readSheetCache(key);
  if (cached) apply(cached);
  try {
    const parsed = parse(await fetchPublishedCSV(url));
    if (!parsed) throw new Error('sheet did not look like this tab');
    const changed = JSON.stringify(parsed) !== JSON.stringify(cached);
    writeSheetCache(key, parsed);
    if (!cached || changed) apply(parsed);
  } catch (e) {
    if (!cached) console.warn(`Sheet "${key}" unavailable — keeping the bundled content.`, e);
  }
}

function sheetUrl(configKey) {
  return (typeof PUTHH_CONFIG !== 'undefined' && PUTHH_CONFIG[configKey]) || '';
}

/* Sheet overlay for the supporters groups. A group is replaced only when the
   sheet has at least one usable row for it — groups the team hasn't filled
   in yet keep the bundled JSON content. */
function applySupportersSheet(parsed) {
  const merged = { ...SUPPORTERS };
  for (const g of ['partners', 'associations', 'contractors', 'unions', 'industryAllies']) {
    if ((parsed[g] || []).length) merged[g] = parsed[g];
  }
  if (JSON.stringify(merged) === JSON.stringify(SUPPORTERS)) return;
  SUPPORTERS = merged;
  renderSupporterGroups();
}

// The testimonies tab replaces the whole set.
function applyTestimoniesSheet(list) {
  renderTestimonies(list);
  initTestimonyLightbox();
}

function loadSupportersFromSheet() {
  return loadPublishedSheet('supportersSheet:v2', sheetUrl('SUPPORTERS_SHEET_URL'), parseSupportersSheet, applySupportersSheet);
}

function loadTestimoniesFromSheet() {
  return loadPublishedSheet('testimoniesSheet:v1', sheetUrl('TESTIMONIES_SHEET_URL'), parseTestimoniesSheet, applyTestimoniesSheet);
}

function loadTeamFromSheet() {
  return loadPublishedSheet('contentSheet:team', sheetUrl('TEAM_SHEET_URL'), parseTeamSheet, renderTeam);
}

function loadAwardsFromSheet() {
  return loadPublishedSheet('contentSheet:awards', sheetUrl('AWARDS_SHEET_URL'), parseAwardsSheet, renderAwards);
}

function loadLinksFromSheet() {
  return loadPublishedSheet('contentSheet:links', sheetUrl('LINKS_SHEET_URL'), parseLinksSheet, renderSocialLinks);
}

/* ===== Meet the Team ===== */
const PLACEHOLDER_HEADSHOT = 'static/assets/headshots/placeholder.svg';

// Same card as before, drawn from data. "View Full Bio" (and the click and
// keyboard activation that open the bio panel) only exist for a person whose
// Bio cell has text.
function teamCardHTML(p) {
  const photo = resolveMediaUrl(p.photo) || PLACEHOLDER_HEADSHOT;
  const bio = paragraphsHTML(p.bio);
  const hasBio = !!bio;
  return `
      <div class="team-card${hasBio ? '" onclick="openBioModal(this)" role="button" tabindex="0" title="Click to view full bio"' : ' team-card--plain"'}>
        <div class="headshot-frame">
          <img src="${esc(photo)}" alt="${esc(p.name)}"
            onerror="this.onerror=null; this.src='${PLACEHOLDER_HEADSHOT}';">
          ${hasBio ? '<div class="headshot-overlay-badge"><i class="fas fa-expand"></i> Full Bio</div>' : ''}
        </div>
        <div class="team-info">
          <h4>${esc(p.name)}</h4>
          ${p.role ? `<p class="team-role">${esc(p.role)}</p>` : ''}
          ${p.affiliation ? `<p class="team-bio">${esc(p.affiliation)}</p>` : ''}
          ${hasBio ? `
          <button type="button" class="bio-btn-full" onclick="event.stopPropagation(); openBioModal(this);">
            <span>View Full Bio</span>
          </button>
          <div class="bio-content" style="display:none;">${bio}</div>` : ''}
        </div>
      </div>`;
}

// People are grouped by their Section in order of first appearance; a blank
// section is the unlabeled top row.
function renderTeam(people) {
  const wrap = document.getElementById('teamRows');
  if (!wrap) return;
  const rows = new Map();
  for (const p of people || []) {
    const label = p.section || '';
    if (!rows.has(label)) rows.set(label, []);
    rows.get(label).push(p);
  }
  wrap.innerHTML = [...rows].map(([label, members]) => `
      ${label ? `<div class="team-row-label">${esc(label)}</div>` : ''}
      <div class="team-row">${members.map(teamCardHTML).join('')}</div>`).join('');
  initTeamHeadshotBlur();
}

// A focused card opens its bio with Enter or Space, like a real button.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target;
  if (card instanceof Element && card.matches('.team-card[role="button"]')) {
    e.preventDefault();
    openBioModal(card);
  }
});

/* ===== Awards & Grants ===== */
// One card per entry. "Type" is the group label shown above the row
// ("Award", "Grant", or any new name the sheet uses).
function awardCardHTML(a) {
  const icon = /^grant/i.test(a.type || '') ? 'fa-hand-holding-dollar' : 'fa-medal';
  const link = safeUrl(a.link);
  return `
      <div class="award-card">
        <span class="award-icon"><i class="fas ${icon}" aria-hidden="true"></i></span>
        ${a.year ? `<span class="award-year">${esc(a.year)}</span>` : ''}
        <h4>${esc(a.title)}</h4>
        ${a.from ? `<div class="award-from">${esc(a.from)}</div>` : ''}
        ${a.description ? `<p class="award-desc">${esc(a.description)}</p>` : ''}
        ${link ? `<a class="award-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Learn more <i class="fas fa-arrow-right" aria-hidden="true"></i></a>` : ''}
      </div>`;
}

function renderAwards(list) {
  const wrap = document.getElementById('awardsGroups');
  if (!wrap) return;
  const groups = new Map();
  for (const a of list || []) {
    const label = a.type || '';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(a);
  }
  wrap.innerHTML = [...groups].map(([label, items]) => `
      ${label ? `<div class="team-row-label">${esc(label)}</div>` : ''}
      <div class="award-row">${items.map(awardCardHTML).join('')}</div>`).join('');

  // Nothing to show yet → hide the menu item, landing card and page, so
  // nothing leads to an empty page (same rule as an empty supporters group).
  const empty = !(list || []).length;
  for (const id of ['navAwards', 'overviewAwards', 'about-awards']) {
    const el = document.getElementById(id);
    if (el) el.style.display = empty ? 'none' : '';
  }
}

/* ===== Footer links ===== */
// "Name" values the footer knows, in the order the icons appear.
const SOCIAL_ICONS = {
  instagram: { icon: 'fa-brands fa-instagram', label: 'Instagram' },
  linkedin: { icon: 'fa-brands fa-linkedin-in', label: 'LinkedIn' },
  facebook: { icon: 'fa-brands fa-facebook-f', label: 'Facebook' },
  x: { icon: 'fa-brands fa-x-twitter', label: 'X' },
  youtube: { icon: 'fa-brands fa-youtube', label: 'YouTube' },
  tiktok: { icon: 'fa-brands fa-tiktok', label: 'TikTok' },
};

// Draws one round icon per network that has a link; a network with a blank
// or unusable link simply doesn't appear. The © year is always current.
function renderSocialLinks(links) {
  const wrap = document.getElementById('footerSocial');
  if (!wrap) return;
  wrap.innerHTML = Object.entries(SOCIAL_ICONS).map(([name, s]) => {
    const url = safeUrl(links?.[name]);
    if (!url) return '';
    return `<a class="footer-social-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)} (opens in a new tab)"><i class="${s.icon}" aria-hidden="true"></i></a>`;
  }).join('');
  document.querySelector('.footer-bottom')?.classList.toggle('no-social', !wrap.children.length);
  const year = document.querySelector('[data-footer-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

/* ===== Startup: bundled backups first, then every linked tab ===== */
// Backup copy of Team / Awards & Grants / Links (static/content.json).
let CONTENT = { team: [], awards: [], links: {} };

async function loadBundledContent() {
  try {
    const r = await fetch('static/supporters.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    SUPPORTERS = await r.json();
  } catch (e) {
    console.error('Failed to load supporters.json', e);
    SUPPORTERS = { partners: [], associations: [], contractors: [], unions: [], industryAllies: [], testimonies: [] };
  }

  renderSupporterGroups();
  renderTestimonies(SUPPORTERS.testimonies || []);
  initTestimonyLightbox();

  try {
    const r = await fetch('static/content.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    CONTENT = await r.json();
  } catch (e) {
    console.error('Failed to load content.json', e);
  }
  renderTeam(CONTENT.team || []);
  renderAwards(CONTENT.awards || []);
  renderSocialLinks(CONTENT.links || {});
}

window.addEventListener('load', () => {
  loadBundledContent().then(() => Promise.all([
    loadSupportersFromSheet(),
    loadTestimoniesFromSheet(),
    loadTeamFromSheet(),
    loadAwardsFromSheet(),
    loadLinksFromSheet(),
  ]));
});
