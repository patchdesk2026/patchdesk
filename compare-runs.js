'use strict';

const fields = [
  ['exit_code', 'Exit code'],
  ['stdout', 'Standard output'],
  ['stderr', 'Standard error'],
];
const fileInput = document.querySelector('#run-file');
const resetButton = document.querySelector('#use-example');
const status = document.querySelector('#import-message');
const picker = document.querySelector('#case-picker');
const example = document.querySelector('#click-example');
const exampleSource = document.querySelector('header a');
const headline = document.querySelector('main h1');
const exampleHeading = headline.textContent;
const exampleIntro = document.querySelector('main > p');
const exampleFooter = document.querySelector('footer');
const imported = document.querySelector('#imported-results');
const summary = document.querySelector('#change-summary');
const tableBody = document.querySelector('#run-comparison');

let runs;
let importAttempt = 0;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readCases(data) {
  if (!isRecord(data?.parent) || !isRecord(data?.merged)) {
    throw new Error('Expected parent and merged objects.');
  }

  const cases = Object.keys(data.parent);
  if (!cases.length || cases.length !== Object.keys(data.merged).length) {
    throw new Error('Both runs must contain the same scenarios.');
  }

  for (const name of cases) {
    if (!name.trim() || !Object.hasOwn(data.merged, name)) {
      throw new Error('Both runs must contain the same named scenarios.');
    }

    for (const record of [data.parent[name], data.merged[name]]) {
      if (!isRecord(record) || !Number.isInteger(record.exit_code)
        || typeof record.stdout !== 'string' || typeof record.stderr !== 'string') {
        throw new Error('Each result needs an integer exit_code and text for stdout and stderr.');
      }
    }
  }
  return cases;
}

function showExample(show) {
  for (const element of [example, exampleSource, exampleIntro, exampleFooter]) {
    element.hidden = !show;
  }
  headline.textContent = show ? exampleHeading : 'Compare two runs';
  imported.hidden = show;
  resetButton.hidden = show;
}

function selectedRuns() {
  return [runs.parent[picker.value], runs.merged[picker.value]];
}

function renderComparison() {
  const [before, after] = selectedRuns();
  const changedFields = fields.filter(([key]) => before[key] !== after[key]);
  summary.textContent = changedFields.length
    ? 'Changed: ' + changedFields.map(([, label]) => label.toLowerCase()).join(', ') + '.'
    : 'Exit code and both output streams match.';

  const rows = fields.map(([key, label]) => {
    const row = document.createElement('tr');
    row.toggleAttribute('data-changed', before[key] !== after[key]);
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);

    for (const result of [before, after]) {
      const cell = document.createElement('td');
      const output = document.createElement('pre');
      output.textContent = result[key] === '' ? '(empty)' : String(result[key]);
      cell.append(output);
      row.append(cell);
    }
    return row;
  });
  tableBody.replaceChildren(...rows);
}

function fencedText(value) {
  let longest = 2;
  for (const run of String(value).matchAll(/`+/g)) longest = Math.max(longest, run[0].length);
  const fence = '`'.repeat(longest + 1);
  return [fence + 'text', String(value) || '(empty)', fence].join('\n');
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  fileInput.value = '';
  if (!file) return;

  const attempt = ++importAttempt;
  try {
    if (file.size > 1024 * 1024) throw new Error('Choose a JSON file up to 1 MiB.');
    const data = JSON.parse(await file.text());
    const cases = readCases(data);
    if (attempt !== importAttempt) return;

    runs = data;
    picker.replaceChildren(...cases.map(name => new Option(name, name)));
    renderComparison();
    showExample(false);
    status.textContent = 'Loaded ' + file.name + '.';
  } catch (error) {
    if (attempt !== importAttempt) return;
    status.textContent = error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message;
  }
});

picker.addEventListener('change', renderComparison);
resetButton.addEventListener('click', () => {
  ++importAttempt;
  runs = undefined;
  showExample(true);
  fileInput.focus();
  status.textContent = 'Showing the recorded Click example.';
});

document.querySelector('#save-run').addEventListener('click', () => {
  const [before, after] = selectedRuns();
  const report = ['# Patchdesk comparison', 'Scenario', fencedText(picker.value), summary.textContent];
  for (const [label, record] of [['Before', before], ['After', after]]) {
    report.push('## ' + label);
    for (const [key, field] of fields) report.push('### ' + field, fencedText(record[key]));
  }

  const url = URL.createObjectURL(new Blob([report.join('\n\n') + '\n'], {type: 'text/markdown;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'patchdesk-comparison.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.querySelector('#import-tools').hidden = false;
