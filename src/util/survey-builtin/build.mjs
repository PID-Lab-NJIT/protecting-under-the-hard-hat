// Rebuilds the survey's built-in copy from the four survey tabs of the published spreadsheet,
// the way the survey page reads them (src/frontend/static/survey-sheet.js). The built-in copy
// (src/frontend/static/questions.json, survey-scoring.json, survey-text.json) is what the survey
// runs on when the tabs cannot be read, so refresh it after the tabs were edited for a while.
//
// usage: node src/util/survey-builtin/build.mjs           fetch the four tabs from the links in config.js
//        node src/util/survey-builtin/build.mjs <dir>     read survey-questions.csv, survey-choices.csv,
//                                                         survey-scoring.csv and survey-text.csv from <dir>
//        add --check to only compare (exit code 1 when a file on disk differs)
//
// The survey's title, version and settings are not in the tabs: they are kept from questions.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const STATIC = resolve(HERE, '../../frontend/static');
// [tab, config key]; the fourth is called `texts` in the reader
const TABS = [['questions', 'SURVEY_QUESTIONS_SHEET_URL'], ['choices', 'SURVEY_CHOICES_SHEET_URL'], ['scoring', 'SURVEY_SCORING_SHEET_URL'], ['text', 'SURVEY_TEXT_SHEET_URL']];
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const dir = args.find(a => !a.startsWith('--')) || null;

const require = createRequire(join(STATIC, 'sheet-utils.js'));
const { surveyFromTabs } = require(join(STATIC, 'survey-sheet.js'));

async function tabsFromSpreadsheet() {
  const config = readFileSync(join(STATIC, 'config.js'), 'utf8');
  const base = /^const CONTENT_SHEET_CSV = '([^']+)';/m.exec(config)?.[1];
  const gids = TABS.map(([, name]) => new RegExp(`${name}: CONTENT_SHEET_CSV \\+ '&gid=(\\d+)'`).exec(config)?.[1]);
  if (!base || gids.some(g => !g)) throw new Error('config.js does not link all four survey tabs; give a folder with the four CSV files instead.');
  const csv = {};
  await Promise.all(TABS.map(async ([tab], i) => {
    const r = await fetch(`${base}&gid=${gids[i]}`);
    if (!r.ok) throw new Error(`the ${tab} tab could not be fetched: HTTP ${r.status}`);
    csv[tab === 'text' ? 'texts' : tab] = await r.text();
  }));
  return csv;
}

// the names the reader expects: questions, choices, scoring, texts
const read = tab => [tab === 'text' ? 'texts' : tab, readFileSync(join(resolve(dir), `survey-${tab}.csv`), 'utf8')];
const csv = dir ? Object.fromEntries(TABS.map(([tab]) => read(tab))) : await tabsFromSpreadsheet();
const current = JSON.parse(readFileSync(join(STATIC, 'questions.json'), 'utf8'));
const data = surveyFromTabs(csv, { title: current.title, version: current.version, settings: current.settings });
const files = { 'questions.json': data.config, 'survey-scoring.json': data.scoring, 'survey-text.json': data.texts };

let differs = 0;
for (const [name, content] of Object.entries(files)) {
  const text = JSON.stringify(content, null, 2) + '\n';
  const path = join(STATIC, name);
  let same = false;
  try { same = readFileSync(path, 'utf8') === text; } catch { /* not there yet */ }
  if (same) { console.log(`${name}: already what the tabs give`); continue; }
  differs++;
  if (CHECK) { console.log(`${name}: DIFFERS from what the tabs give`); continue; }
  writeFileSync(path, text);
  console.log(`${name}: written (${Array.isArray(content) ? `${content.length} rows` : `${Object.keys(content).length} entries`})`);
}
console.log(`${data.config.questions.length} questions, ${data.config.questions.reduce((n, q) => n + q.options.length, 0)} answers, ${data.scoring.length} screens, ${Object.keys(data.texts).length} texts, version ${data.config.version}`);
process.exit(CHECK && differs ? 1 : 0);
