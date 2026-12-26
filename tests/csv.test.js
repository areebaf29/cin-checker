import test from 'node:test';
import assert from 'node:assert/strict';

import { csvCell, toCsv } from '../assets/csv.js';
import { checkList } from '../assets/validator.js';

test('a plain value is quoted', () => {
  assert.equal(csvCell('Valid'), '"Valid"');
  assert.equal(csvCell(undefined), '""');
  assert.equal(csvCell(0), '"0"');
});

test('double quotes are doubled, not dropped', () => {
  assert.equal(csvCell('a "b" c'), '"a ""b"" c"');
});

test('a value that would run as a formula is made text', () => {
  // The pasted line is echoed into the Input column, so this is reachable.
  for (const danger of ['=1+1', '+91 98765 43210', '-1', '@SUM(A1)']) {
    const cell = csvCell(danger);
    assert.equal(cell[1], "'", danger + ' should be prefixed');
    assert.ok(cell.includes(danger), danger + ' should keep its text');
  }
});

test('an export has a header and one row per pasted line', () => {
  const result = checkList('L17110MH1973PLC019786\n=1+1');
  const lines = toCsv(result.rows).split('\r\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].startsWith('"Input","Result","Kind"'));
  assert.ok(lines[1].includes('"CIN"'));
  assert.ok(lines[2].includes(`"'=1+1"`));
});

test('an empty result set still exports the header', () => {
  assert.equal(toCsv([]).split('\r\n').length, 1);
});
