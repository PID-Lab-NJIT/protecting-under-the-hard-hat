/* PUTHH survey from the spreadsheet — the four survey tabs (Survey Questions, Survey Choices,
   Survey Scoring, Survey Text) turned into the survey's data, and the rules that the survey page
   and the offline checks share: which questions are visible, the score of every screen, and the
   wording of the results page with its numbers filled in.

    A survey is built only from four tabs that all make sense: anything that would break the flow
   (an ID used twice, a rule naming a question or an answer that is not there, a branch nobody
   offers) is refused with a message naming the tab and row, and the page keeps its built-in copy.
   Unfinished rows simply wait in the tab.

   Classic script: the functions are globals for static/script.js. The file can also be loaded
   from Node — see the export at the bottom. It needs the helpers of sheet-utils.js (loaded
   before it in the page). Tab layouts: docs/content-updates.md */

const EVERYONE = 'Everyone';
const SURVEY_SHEET_TIMEOUT = 6000;   // ms to wait for the spreadsheet before the built-in copy is used

/* ---- reading a tab ---------------------------------------------------------------------------- */

const tabKey = h => String(h).replace(/ ▾/g, '').replace(/ \*/g, '').trim();   // header, marks stripped
const isBlank = v => v === undefined || v === null || String(v).trim() === '';
const isYes = v => /^yes$/i.test(String(v || '').trim());
const ID_PATTERN = /^[A-Za-z0-9_-]+$/;   // IDs also end up in column names and page markup

/* sheet-utils.js: its functions are globals in the page; under Node they are required */
const sheet = typeof module !== 'undefined' && module.exports ? require('./sheet-utils.js') : globalThis;

/* The rows of one tab as objects keyed by their header (marks stripped), blank rows left out.
   `__row` is the row number in the tab, for messages. Throws when the header row is missing. */
function tabRecords(csv, required, tab) {
  const rows = sheet.parseCSV(String(csv || ''));
  const headerRow = sheet.findHeaderRow(rows, required);
  if (headerRow < 0) throw new Error(`${tab} has no header row with the columns ${required.map(r => r[0]).join(', ')}`);
  const headers = rows[headerRow].map(tabKey);
  const records = [];
  for (let r = headerRow + 1; r < rows.length; r++) {
    if (!rows[r].some(v => !isBlank(v))) continue;
    const record = { __row: r + 1 };
    headers.forEach((h, i) => { if (h) record[h] = String(rows[r][i] ?? '').trim(); });
    records.push(record);
  }
  return records;
}

/* ---- the four tabs → the survey's data --------------------------------------------------------- */

/* Throws one Error listing every problem found (the survey then runs on its built-in copy).
   `base` holds what the tabs do not: the survey's title, version and settings. */
function surveyFromTabs(tabs, base = {}) {
  const problems = [];
  const bad = (tab, row, message) => problems.push(`${tab}${row ? `, row ${row}` : ''}: ${message}`);
  const read = (csv, required, tab) => {
    try { return tabRecords(csv, required, tab); }
    catch (e) { bad(tab, null, String(e.message).replace(`${tab} has `, 'has ')); return []; }
  };

  // ---- Survey Questions: one row per question
  const QUESTIONS = 'Survey Questions';
  const qRows = read(tabs.questions, [['Question ID'], ['Type'], ['Who gets it'], ['Question (English)']], QUESTIONS);
  const branchNames = [...new Set(qRows.map(r => r['Who gets it']).filter(v => !isBlank(v) && v.toLowerCase() !== EVERYONE.toLowerCase()))];

  // "Ask only if · question / answer / value" (and "Or also if") → { q, not, values }, or null when not filled in
  const readRule = (rec, prefix, row) => {
    const q = rec[`${prefix} · question`], value = rec[`${prefix} · value`];
    if (isBlank(q)) {
      if (!isBlank(value)) bad(QUESTIONS, row, `"${prefix} · value" is filled in but "${prefix} · question" is not`);
      return null;
    }
    const values = String(value || '').split(',').map(s => s.trim()).filter(Boolean);
    return values.length ? { q, not: /\bnot\b/i.test(rec[`${prefix} · answer`] || ''), values } : null;   // not finished: always asked
  };

  const questions = [];
  const byId = new Map();
  const numbers = new Set();
  qRows.forEach(rec => {
    const row = rec.__row, id = rec['Question ID'];
    if (isBlank(id)) {
      if (!isBlank(rec['Question (English)'])) bad(QUESTIONS, row, 'a question needs its Question ID');
      return;
    }
    if (!ID_PATTERN.test(id)) return bad(QUESTIONS, row, `the Question ID "${id}" may only use letters, digits, - and _`);
    if (byId.has(id)) return bad(QUESTIONS, row, `the Question ID "${id}" is used twice`);
    let type = String(rec['Type'] || '').trim().toLowerCase();
    if (!type) type = 'single';
    if (type !== 'single choice' && type !== 'multiple choice') return bad(QUESTIONS, row, `the Type "${rec['Type']}" is not Single choice or Multiple choice`);
    let number = isBlank(rec['#']) ? Math.max(0, ...numbers) + 1 : Number(rec['#']);
    if (!Number.isInteger(number) || number < 1) return bad(QUESTIONS, row, `the number "#" (${rec['#']}) is not a whole number from 1 up`);
    if (numbers.has(number)) return bad(QUESTIONS, row, `the number "#" (${number}) is used twice; numbers name the columns of the responses file`);
    numbers.add(number);
    const who = isBlank(rec['Who gets it']) ? EVERYONE : rec['Who gets it'];
    const q = {
      questionNumber: number, id, text: rec['Question (English)'], type: type === 'single choice' ? 'single' : 'multiple',
      required: isYes(rec['Must answer']),
      branch: who.toLowerCase() === EVERYONE.toLowerCase() ? EVERYONE : who,
      rules: [readRule(rec, 'Ask only if', row), readRule(rec, 'Or also if', row)].filter(Boolean),
      rec
    };
    questions.push(q);
    byId.set(id, q);
  });

  // ---- Survey Scoring: one row per score band. A screen with one line has one row; a screen with
  // bands has several, and every row whose range holds the person's score applies.
  const SCORING = 'Survey Scoring';
  const FROM = ['From (score at or above)', 'Line (matched at or above)'];   // the column now, and before bands
  const bandRows = read(tabs.scoring, [['Screen'], FROM], SCORING);
  const screensOf = new Map();                           // the rows of each screen, and what the screen is
  bandRows.forEach(rec => {
    const row = rec.__row, id = rec['Screen'];
    const fromCell = rec[FROM[0]] !== undefined ? rec[FROM[0]] : rec[FROM[1]];
    if (isBlank(id)) return;
    if (isBlank(fromCell)) return console.warn(`${SCORING}, row ${row}: the screen "${id}" has no "From" score yet, so this row cannot match.`);
    const from = Number(fromCell);
    if (!Number.isInteger(from) || from < 0) return bad(SCORING, row, `the score "${fromCell}" is not a whole number from 0 up`);
    const upToCell = rec['Up to (blank = no limit)'];
    const upTo = isBlank(upToCell) ? null : Number(upToCell);
    if (upTo !== null && (!Number.isInteger(upTo) || upTo < from)) return bad(SCORING, row, `"Up to" ("${upToCell}") is not a whole number at or above the score "${fromCell}"`);
    if (!screensOf.has(id)) screensOf.set(id, { rows: [], name: id, branch: EVERYONE, counted: '', max: null });
    const screen = screensOf.get(id);
    screen.rows.push(rec);
    // what a screen is may be written on any of its rows; the first row that says it counts
    if (screen.name === id && !isBlank(rec['Full name'])) screen.name = rec['Full name'];
    if (screen.branch === EVERYONE && !isBlank(rec['Given in branch'])) screen.branch = rec['Given in branch'];
    if (!screen.counted && !isBlank(rec['Counted answers'])) screen.counted = rec['Counted answers'];
    if (screen.max === null && !isBlank(rec['Highest possible'])) screen.max = Number(rec['Highest possible']);
  });
  const scoring = bandRows.filter(rec => screensOf.get(rec['Screen'])?.rows.includes(rec)).map(rec => {
    const screen = screensOf.get(rec['Screen']);
    return {
      id: rec['Screen'], category: (rec['Category'] || '').trim(), name: screen.name, branch: screen.branch, counted: screen.counted, max: screen.max,
      from: Number(rec[FROM[0]] !== undefined ? rec[FROM[0]] : rec[FROM[1]]), upTo: isBlank(rec['Up to (blank = no limit)']) ? null : Number(rec['Up to (blank = no limit)']),
      topic: (rec['National topic'] || '').trim(), listColumn: (rec["Column in the team's list"] || '').trim(),
      text: (rec['Sentence'] || '').trim() || `reason.${rec['Screen']}`,     // a blank Sentence means the text named reason.<Screen>
      note: rec['Note'] || ''
    };
  });

  // ---- Survey Choices: one row per answer, grouped under its question in row order
  const CHOICES = 'Survey Choices';
  const options = new Map(questions.map(q => [q.id, []]));
  const everyAnswer = new Map(questions.map(q => [q.id, new Set()]));
  read(tabs.choices, [['Question ID'], ['Answer ID'], ['Answer (English)'], ['Screen'], ['Points']], CHOICES).forEach(rec => {
    const row = rec.__row, q = byId.get(rec['Question ID']);
    if (!q) return;                                            // an answer still waiting for its question
    const aid = rec['Answer ID'], label = rec['Answer (English)'];
    if (isBlank(aid)) return bad(CHOICES, row, `the answer "${label}" of ${q.id} has no Answer ID`);
    if (!ID_PATTERN.test(aid)) return bad(CHOICES, row, `the Answer ID "${aid}" may only use letters, digits, - and _`);
    if (everyAnswer.get(q.id).has(aid)) return bad(CHOICES, row, `the Answer ID "${aid}" is used twice for ${q.id}`);
    everyAnswer.get(q.id).add(aid);
    if (isBlank(label)) return;                                // a blank English answer hides the answer
    const screen = rec['Screen'], points = rec['Points'];
    let value = null, counted = (rec['Screen'] || '').trim();
    if (!isBlank(counted)) {
      value = isBlank(points) ? 0 : Number(points);
      if (!Number.isFinite(value) || value < 0) return bad(CHOICES, row, `the Points "${points}" of the answer "${aid}" are not a number from 0 up`);
      if (!screensOf.has(counted)) {
        console.warn(`${CHOICES}, row ${row}: the answer "${aid}" counts for the screen "${counted}", which the ${SCORING} tab does not list yet; it adds nothing for now.`);
        counted = ''; value = null;
      }
    } else if (!isBlank(points)) {
      console.warn(`${CHOICES}, row ${row}: the answer "${aid}" has Points but no Screen; they add nothing.`);
    }
    options.get(q.id).push({
      id: aid, label, exclusive: isYes(rec['None of these']), screen: counted || null, points: value,
      es: rec['Answer (Spanish)'], pt: rec['Answer (Portuguese)']
    });
  });

  // ---- the rules, checked against the questions and answers they name
  questions.forEach(q => q.rules.forEach(rule => {
    const row = q.rec.__row;
    const target = byId.get(rule.q);
    if (!target) return bad(QUESTIONS, row, `"${q.id}" waits for the question "${rule.q}", which is not in the tab`);
    rule.values.forEach(v => { if (!everyAnswer.get(rule.q).has(v)) bad(QUESTIONS, row, `"${q.id}" waits for the answer "${v}" of ${rule.q}, which is not in ${CHOICES}`); });
    rule.q = target.id;                                        // as written in the question's own row
  }));

  // ---- questions whose text or answers are blank stay out of the survey
  const shown = questions.filter(q => !isBlank(q.text) && options.get(q.id).length);
  // the branch question: the first question whose answers are the names used in "Who gets it"
  const branchQuestion = branchNames.length
    ? shown.find(q => branchNames.every(name => options.get(q.id).some(o => o.label.toLowerCase() === name.toLowerCase())))
    : null;
  if (branchNames.length && !branchQuestion) {
    bad(QUESTIONS, null, `"Who gets it" names branches that no question offers as answers: ${branchNames.join(', ')}`);
  }

  // one rule [question, not, values] → the page's condition. "Is" one answer is "equals" and "is"
  // several is "anyOf"; "is not" is always "not anyOf", which holds for one answer and for a list
  // of answers alike (a plain "notEquals" would compare a list of answers with a word).
  const oneCondition = ([q, not, values]) => not ? { not: { questionId: q, anyOf: values } }
    : values.length > 1 ? { questionId: q, anyOf: values } : { questionId: q, equals: values[0] };
  // the rules of a question; two on the same question (Ask only if + Or also if) become one
  const condition = (rules) => {
    const [a, b] = rules;
    if (!b) return a ? oneCondition(a) : null;
    if (a[0] === b[0] && a[1] === b[1]) return oneCondition([a[0], a[1], [...a[2], ...b[2].filter(v => !a[2].includes(v))]]);
    return { or: [oneCondition(a), oneCondition(b)] };
  };

  const data = shown.map(q => {
    const conds = [];
    // a branch is spelled as the branch question's answer spells it, whatever the letter case in the tab
    const branchAnswers = branchQuestion ? options.get(branchQuestion.id).filter(o => o.label.toLowerCase() === q.branch.toLowerCase()) : [];
    const branch = q.branch === EVERYONE || !branchAnswers.length ? q.branch : branchAnswers[0].label;
    if (branchQuestion && q !== branchQuestion && q.branch !== EVERYONE) {
      conds.push({ questionId: branchQuestion.id, anyOf: branchAnswers.map(o => o.id) });
    }
    const rule = condition(q.rules.map(r => [r.q, r.not, r.values]));
    if (rule) conds.push(rule);
    const opts = options.get(q.id);
    const i18n = {};
    [['es', 'Question (Spanish)', 'es'], ['pt', 'Question (Portuguese)', 'pt']].forEach(([lang, textKey, optKey]) => {
      const text = q.rec[textKey], labels = {};
      opts.forEach(o => { if (!isBlank(o[optKey])) labels[o.id] = o[optKey]; });
      if (!isBlank(text) || Object.keys(labels).length) i18n[lang] = { ...(isBlank(text) ? {} : { text }), ...(Object.keys(labels).length ? { options: labels } : {}) };
    });
    return {
      questionNumber: q.questionNumber, id: q.id, text: q.text, type: q.type, required: q.required, branch,
      ...(conds.length ? { showIf: conds.length > 1 ? { and: conds } : conds[0] } : {}),
      ...(opts.some(o => o.exclusive) ? { exclusiveOptionIds: opts.filter(o => o.exclusive).map(o => o.id) } : {}),
      options: opts.map(o => ({ id: o.id, label: o.label, ...(o.exclusive ? { exclusive: true } : {}), ...(o.screen ? { screen: o.screen, points: o.points } : {}) })),
      ...(Object.keys(i18n).length ? { i18n } : {})
    };
  });

  // ---- Survey Text: the wording of the results page
  const TEXT = 'Survey Text';
  const texts = {};
  read(tabs.texts, [['Text ID'], ['English']], TEXT).forEach(rec => {
    if (isBlank(rec['Text ID']) || isBlank(rec['English'])) return;   // not finished; a blank English text keeps the built-in wording
    if (texts[rec['Text ID']]) return bad(TEXT, rec.__row, `the Text ID "${rec['Text ID']}" is used twice`);
    texts[rec['Text ID']] = { where: rec['Where it shows'] || '', en: rec['English'], es: rec['Spanish'] || '', pt: rec['Portuguese'] || '' };
  });
  scoring.forEach(band => {
    if (!texts[band.text]) console.warn(`${TEXT}: there is no row yet for the sentence "${band.text}" (${band.id}${band.category ? `, ${band.category}` : ''}); its section opens without a line.`);
  });

  if (problems.length) throw new Error(`The survey tabs of the spreadsheet have ${problems.length} problem(s):\n${problems.join('\n')}`);
  return {
    config: { title: base.title || 'Survey', version: base.version || '1.0', settings: base.settings || {}, questions: data },
    scoring,
    texts
  };
}

/* ---- rules the survey page and the offline checks share --------------------------------------- */

/* Visibility rules for branching. A question whose show-if names another question is asked only
   once that question is answered; while it is not, the rule is "not met" for isVisible and "may
   still be met" for isPotentiallyVisible (the progress total) — also under a "not". */
function evalShowIf(cond, answers, whenUnanswered) {
  if (!cond) return true;
  if (Array.isArray(cond.and)) return cond.and.every(c => evalShowIf(c, answers, whenUnanswered));
  if (Array.isArray(cond.or)) return cond.or.some(c => evalShowIf(c, answers, whenUnanswered));
  if (cond.not) return evalShowIf(cond.not, answers, false) === false && !hasAnswer(cond.not, answers) ? whenUnanswered : !evalShowIf(cond.not, answers, false);

  const qid = cond.questionId || cond.q;
  if (!qid) return true;
  const a = answers[qid];
  if (a === undefined || a === null || (Array.isArray(a) && a.length === 0)) return whenUnanswered;
  const arr = Array.isArray(a) ? a : [a];
  if (cond.equals !== undefined) return a === cond.equals;
  if (Array.isArray(cond.anyOf)) return arr.some(v => cond.anyOf.includes(v));
  if (cond.notEquals !== undefined) return a !== cond.notEquals;
  if (cond.contains !== undefined) return arr.includes(cond.contains);
  return true;
}

function hasAnswer(cond, answers) {
  const a = answers[cond && (cond.questionId || cond.q)];
  return a !== undefined && a !== null && (!Array.isArray(a) || a.length > 0);
}

function isVisible(question, answers) {
  return evalShowIf(question.showIf, answers, false);
}

function isPotentiallyVisible(question, answers) {
  return evalShowIf(question.showIf, answers, true);
}

function visibleQuestionIds(questions, answers) {
  return questions.filter(q => isVisible(q, answers)).map(q => q.id);
}

/* The score of every screen, in the order of the Survey Scoring tab. The points of the picked
   answers add up; at the line or above the screen matches. `score` is null when none of the
   screen's questions was answered, so an unasked screen never reads as a score of 0. */
/* The score of every screen for the answers given so far: one entry per screen, even when the
   screen has several bands. `score` is null when none of the screen's questions were answered;
   `bands` holds the rows of the Survey Scoring tab whose From..Up to holds the score, in the
   tab's order; `line` is the lowest From of the screen. */
function screenScores(questions, scoring, answers) {
  const rows = Array.isArray(scoring) ? scoring : [];
  const screens = [];
  rows.forEach(row => {
    if (!screens.some(s => s.id === row.id)) screens.push({ id: row.id, name: row.name || row.id, line: Infinity, max: null, score: null, matched: false, bands: [] });
    const screen = screens.find(s => s.id === row.id);
    screen.line = Math.min(screen.line, Number(row.from) || 0);
    if (row.max !== null && row.max !== undefined) screen.max = row.max;
  });
  screens.forEach(screen => {
    let score = 0, answered = false;
    (questions || []).forEach(q => {
      const picked = answers[q.id];
      const ids = picked === undefined || picked === null ? [] : Array.isArray(picked) ? picked : [picked];
      (q.options || []).forEach(o => {
        if (o.screen !== screen.id) return;
        if (ids.length) answered = true;
        if (ids.includes(o.id)) score += Number(o.points) || 0;
      });
    });
    screen.score = answered ? score : null;
    if (answered) {
      screen.bands = rows.filter(row => row.id === screen.id && score >= (Number(row.from) || 0) && (row.upTo === null || row.upTo === undefined || score <= Number(row.upTo)));
      screen.matched = screen.bands.length > 0;
    }
    screen.topic = screen.bands[0] ? String(screen.bands[0].topic || '').trim() : '';
    screen.listColumn = screen.bands[0] ? String(screen.bands[0].listColumn || '').trim() : '';
  });
  return screens;
}

/* One line of the Survey Text tab in the chosen language (English when a translation is
   blank), with {score} and {line} filled in; `fallback` is the built-in wording. */
function surveyText(texts, id, lang, fallback, vars = {}) {
  const row = texts && texts[id];
  const s = (row && (lang !== 'en' && row[lang]) || (row && row.en)) || fallback || id;
  return Object.entries(vars).reduce((out, [k, v]) => out.split(`{${k}}`).join(String(v)), s);
}

/* ---- loading: the spreadsheet's tabs, or the built-in copy ------------------------------------- */

const SURVEY_TABS = [
  ['SURVEY_QUESTIONS_SHEET_URL', 'survey:questions'],
  ['SURVEY_CHOICES_SHEET_URL', 'survey:choices'],
  ['SURVEY_SCORING_SHEET_URL', 'survey:scoring'],
  ['SURVEY_TEXT_SHEET_URL', 'survey:text']
];

/* The survey's data for one page load: { config, scoring, texts, source }.
   source is 'spreadsheet' or 'built-in copy'. The four tabs are used only when all four are
   linked and all four make a usable survey; otherwise the survey runs on its built-in copy. */
async function loadSurveyData() {
  const json = async (file) => {
    const r = await fetch(`../static/${file}`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`Failed to load ${file}: HTTP ${r.status}`);
    return r.json();
  };
  const [config, scoring, texts] = await Promise.all([json('questions.json'), json('survey-scoring.json'), json('survey-text.json')]);
  const builtin = { config, scoring, texts, source: 'built-in copy' };

  const cfg = typeof PUTHH_CONFIG !== 'undefined' ? PUTHH_CONFIG : {};
  const slots = SURVEY_TABS.map(([name, key]) => [key, cfg[name]]).filter(([, url]) => url);
  if (slots.length < SURVEY_TABS.length) return builtin;

  const fetchTab = ([, url]) => sheet.fetchPublishedCSV(url);
  const timeout = (promise) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('no answer in time')), SURVEY_SHEET_TIMEOUT))]);
  // The four tabs are kept only as one complete set: all four are stored when all four arrived.
  const keep = (texts) => slots.forEach(([key], i) => sheet.writeSheetCache(key, texts[i]));
  let csv;
  if (slots.every(([key]) => sheet.readSheetCache(key))) {
    // a copy under ten minutes old is used at once and refreshed in the background
    csv = slots.map(([key]) => sheet.readSheetCache(key));
    Promise.all(slots.map(fetchTab)).then(keep).catch(() => { });
  } else {
    // otherwise the tabs are waited for; when they do not all arrive, the last complete set this
    // browser received is used, whatever its age
    const fresh = await Promise.all(slots.map(slot => timeout(fetchTab(slot)).catch(() => null)));
    if (fresh.every(Boolean)) { keep(fresh); csv = fresh; }
    else csv = slots.map(([key]) => sheet.readSheetCache(key, Infinity));
  }
  try {
    return { ...surveyFromTabs({ questions: csv[0], choices: csv[1], scoring: csv[2], texts: csv[3] }, config), source: 'spreadsheet' };
  } catch (e) {
    console.warn('The survey tabs of the spreadsheet cannot be used, so the survey runs on its built-in copy.', e.message);
    slots.forEach(([key]) => { try { localStorage.removeItem(key); } catch { } });   // ask again next time
    return builtin;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    EVERYONE, SURVEY_SHEET_TIMEOUT, SURVEY_TABS, tabRecords, surveyFromTabs,
    isVisible, isPotentiallyVisible, visibleQuestionIds, screenScores, surveyText, loadSurveyData, evalShowIf,
  };
}
