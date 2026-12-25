/**
 * app.js — the page around the validator.
 *
 * Everything happens in the browser. No network calls, no storage: the pasted
 * numbers never leave the tab.
 */

import { checkList, MAX_ROWS } from './validator.js';

const EXAMPLES = [
  'L17110MH1973PLC019786',
  'U74900DL2015PTC282029',
  'U62013MH2023PTC411571',
  'AAA-1234',
  'U72900KA2021PTC155120',
];

const els = {
  input: document.getElementById('input'),
  count: document.getElementById('count'),
  summary: document.getElementById('summary'),
  actions: document.getElementById('results-actions'),
  empty: document.getElementById('empty'),
  list: document.getElementById('result-list'),
  chips: document.getElementById('chips'),
  examples: document.getElementById('examples'),
  clear: document.getElementById('clear'),
  download: document.getElementById('download'),
  copy: document.getElementById('copy'),
};

let latest = null;

/* --- small helpers ------------------------------------------------------ */

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function plural(n, one, many) {
  return n === 1 ? one : many;
}

/* --- rendering ---------------------------------------------------------- */

function renderRow(row, index) {
  const li = node('li', 'result ' + (row.valid ? 'is-valid' : 'is-invalid'));

  const head = node('div', 'result-head');
  head.append(node('span', 'result-number', row.normalized || row.input.trim()));
  head.append(
    node(
      'span',
      'pill ' + (row.valid ? 'pill-valid' : 'pill-invalid'),
      row.valid ? 'Valid' : 'Invalid'
    )
  );
  if (row.kind !== 'unknown') head.append(node('span', 'kind', row.kind));
  li.append(head);

  if (row.headline) li.append(node('p', 'result-line', row.headline));

  if (row.fields.length) {
    const dl = node('dl', 'fields');
    row.fields.forEach((field) => {
      const wrap = node('div', 'field');
      wrap.append(node('dt', null, field.label));
      const dd = node('dd', null, field.value);
      if (field.note) dd.append(node('span', 'field-note', field.note));
      wrap.append(dd);
      dl.append(wrap);
    });
    li.append(dl);
  }

  if (row.problems.length) {
    const ul = node('ul', 'problems');
    row.problems.forEach((problem) => ul.append(node('li', null, problem)));
    li.append(ul);
  }

  if (row.notes.length) {
    const ul = node('ul', 'notes');
    row.notes.forEach((note) => ul.append(node('li', null, note)));
    li.append(ul);
  }

  if (row.segments.length) {
    const details = node('details', 'breakdown');
    details.append(node('summary', null, 'Character by character'));

    if (row.kind === 'CIN') {
      const strip = node('div', 'strip');
      row.segments.forEach((segment) => {
        const cell = node(
          'span',
          'strip-cell' + (segment.ok ? '' : ' is-bad'),
          segment.value || '\u00b7'
        );
        cell.title = segment.label;
        strip.append(cell);
      });
      details.append(strip);
    }

    const list = node('ul', 'breakdown-list');
    row.segments.forEach((segment) => {
      const item = node('li');
      item.append(
        node('span', 'bd-value' + (segment.ok ? '' : ' is-bad'), segment.value || '\u2014')
      );
      item.append(node('span', 'bd-label', segment.label));
      item.append(node('span', 'bd-meaning', segment.meaning));
      list.append(item);
    });
    details.append(list);
    li.append(details);
  }

  li.dataset.index = String(index);
  return li;
}

function render() {
  latest = checkList(els.input.value);

  els.list.replaceChildren();
  els.empty.hidden = latest.total > 0;
  els.actions.hidden = latest.total === 0;

  if (latest.total === 0) {
    els.count.textContent = '';
    els.summary.textContent = '';
    return;
  }

  const fragment = document.createDocumentFragment();
  latest.rows.forEach((row, index) => fragment.append(renderRow(row, index)));
  els.list.append(fragment);

  els.count.textContent =
    latest.total + ' ' + plural(latest.total, 'number', 'numbers') + ' pasted';

  els.summary.replaceChildren();
  els.summary.append(node('strong', null, latest.valid + ' of ' + latest.shown + ' valid'));
  if (latest.invalid > 0) {
    els.summary.append(
      document.createTextNode(
        ' \u00b7 ' + latest.invalid + ' ' + plural(latest.invalid, 'needs', 'need') + ' a look'
      )
    );
  }
  if (latest.truncated) {
    els.summary.append(
      document.createTextNode(
        ' \u00b7 showing the first ' + MAX_ROWS + ' of ' + latest.total + ', so the rest is not checked yet'
      )
    );
  }
}

/* --- output ------------------------------------------------------------- */

function asText() {
  if (!latest || !latest.rows.length) return '';
  const lines = latest.rows.map((row) => {
    const verdict = row.valid ? 'Valid' : 'Invalid';
    const detail = row.valid ? row.headline : row.problems.join(' ');
    return (row.normalized || row.input.trim()) + '  ' + verdict + '  ' + detail;
  });
  return ['CIN Checker \u2014 format check only, not an MCA lookup', '', ...lines].join('\n');
}

function asCsv() {
  const header = [
    'Input',
    'Result',
    'Kind',
    'Entity',
    'Listing',
    'State',
    'Year of incorporation',
    'Company type',
    'Industry',
    'Problems',
  ];
  const cell = (value) => '"' + String(value === undefined || value === null ? '' : value).replace(/"/g, '""') + '"';
  const field = (row, key) => {
    const found = row.fields.find((f) => f.key === key);
    return found ? found.value : '';
  };
  const lines = [header.map(cell).join(',')];
  (latest ? latest.rows : []).forEach((row) => {
    lines.push(
      [
        row.normalized || row.input.trim(),
        row.valid ? 'Valid' : 'Invalid',
        row.kind,
        field(row, 'entity'),
        field(row, 'listing'),
        field(row, 'state'),
        field(row, 'year'),
        field(row, 'type'),
        field(row, 'industry'),
        row.problems.join(' '),
      ]
        .map(cell)
        .join(',')
    );
  });
  return lines.join('\r\n');
}

function saveFile(name, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function copyText(text, button) {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    button.textContent = 'Copied';
  }
  setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

/* --- wiring ------------------------------------------------------------- */

let timer = 0;
function scheduleRender() {
  clearTimeout(timer);
  timer = setTimeout(render, 160);
}

els.input.addEventListener('input', scheduleRender);

els.examples.addEventListener('click', () => {
  els.input.value = EXAMPLES.join('\n');
  render();
  els.input.focus();
});

els.clear.addEventListener('click', () => {
  els.input.value = '';
  render();
  els.input.focus();
});

els.download.addEventListener('click', () => {
  saveFile('cin-check.csv', asCsv(), 'text/csv;charset=utf-8');
});

els.copy.addEventListener('click', () => {
  copyText(asText(), els.copy);
});

EXAMPLES.forEach((example) => {
  const chip = node('button', 'chip', example);
  chip.type = 'button';
  chip.addEventListener('click', () => {
    els.input.value = example;
    render();
    els.input.focus();
  });
  els.chips.append(chip);
});

render();
