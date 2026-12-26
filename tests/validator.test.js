/**
 * Tests for the CIN / LLPIN format rules.
 * Run with:  npm test    (or: node --test tests/)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLine, checkList, COMPANY_TYPES, STATE_CODES } from '../assets/validator.js';

const cin = (input) => checkLine(input);

test('a well-formed listed public company', () => {
  const row = cin('L17110MH1973PLC019786');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.kind, 'CIN');
  assert.equal(row.headline, 'Listed public limited company, incorporated in Maharashtra in 1973.');
});

test('decodes every part the brief asks for', () => {
  const row = cin('U62013MH2023PTC411571');
  const field = (key) => row.fields.find((f) => f.key === key).value;
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(field('entity'), 'Company');
  assert.equal(field('listing'), 'Unlisted');
  assert.equal(field('state'), 'Maharashtra');
  assert.equal(field('year'), '2023');
  assert.equal(field('type'), 'Private limited company');
});

test('accepts lower case and stray spaces, and says so', () => {
  const row = cin('  l17110 mh1973 plc019786 ');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.ok(row.notes.some((n) => /Lower-case/.test(n)));
  assert.ok(row.notes.some((n) => /Spaces/.test(n)));
});

test('a number that is too short says how many characters are missing', () => {
  const row = cin('L17110MH1973PLC01978');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /21 characters/.test(p) && /1 short/.test(p)));
});

test('an unknown state code is named', () => {
  const row = cin('U62013ZZ2023PTC411571');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /"ZZ" is not a state/.test(p)));
});

test('a state code that is not two letters is caught before the lookup', () => {
  const row = cin('U6201312023PTC411571X');
  assert.equal(row.valid, false);
  assert.ok(row.problems.length > 0);
});

test('a year outside the possible range is caught', () => {
  const row = cin('U62013MH1799PTC411571');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /outside/.test(p)));
});

test('a future year is caught', () => {
  const row = cin('U62013MH2999PTC411571');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /outside/.test(p)));
});

test('an unrecognised company type code is named', () => {
  const row = cin('U62013MH2023XYZ411571');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /"XYZ" is not a recognised company type/.test(p)));
});

test('a letter typed where a digit belongs gets a lookalike hint', () => {
  const row = cin('U62O13MH2023PTC411571');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /mistyped "0"/.test(p)));
});

test('an industry code in a gap in the NIC numbering is rejected', () => {
  const row = cin('U04000MH2023PTC411571');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /neither NIC 2008 nor NIC 2004/.test(p)));
});

test('the first character must be L or U', () => {
  const row = cin('X17110MH1973PLC019786');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /must be L/.test(p)));
});

test('an LLPIN is valid and does not pretend to encode a state or a year', () => {
  const row = cin('AAA-1234');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.kind, 'LLPIN');
  const field = (key) => row.fields.find((f) => f.key === key).value;
  assert.equal(field('entity'), 'Limited liability partnership');
  assert.equal(field('state'), 'Not in the number');
  assert.equal(field('year'), 'Not in the number');
});

test('an LLPIN written without the hyphen is accepted with a note', () => {
  const row = cin('AAB5678');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.ok(row.notes.some((n) => /hyphen/.test(n)));
});

test('a GSTIN is identified as a GSTIN rather than reported as a broken CIN', () => {
  const row = cin('27AAPFU0939F1ZV');
  assert.equal(row.valid, false);
  assert.equal(row.kind, 'unknown');
  assert.ok(row.problems[0].startsWith('This is a GSTIN'));
});

test('a PAN is identified as a PAN', () => {
  const row = cin('ABCDE1234F');
  assert.equal(row.valid, false);
  assert.ok(row.problems[0].startsWith('This is a PAN'));
});

test('something that is neither is described, not guessed at', () => {
  const row = cin('hello there');
  assert.equal(row.valid, false);
  assert.equal(row.kind, 'unknown');
  assert.ok(/Not a CIN or an LLPIN/.test(row.problems[0]));
});

test('a CIN with no check digit cannot catch a single wrong digit', () => {
  // This is the honest limitation of the format, written down as a test so it
  // cannot quietly change: 019786 and 019787 are both "valid" to any checker.
  assert.equal(cin('L17110MH1973PLC019786').valid, true);
  assert.equal(cin('L17110MH1973PLC019787').valid, true);
});

test('every code in the tables is reachable from a number', () => {
  Object.keys(STATE_CODES).forEach((code) => {
    const row = cin(`U62013${code}2023PTC411571`);
    assert.equal(row.valid, true, code + ': ' + row.problems.join(' '));
  });
  Object.keys(COMPANY_TYPES).forEach((code) => {
    const row = cin(`U62013MH2023${code}411571`);
    assert.equal(row.valid, true, code + ': ' + row.problems.join(' '));
  });
});

test('a list skips blank lines and counts what is left', () => {
  const result = checkList('L17110MH1973PLC019786\n\n  \nAAA-1234\n');
  assert.equal(result.total, 2);
  assert.equal(result.valid, 2);
  assert.equal(result.invalid, 0);
});

test('a repeated number is flagged, not dropped', () => {
  const result = checkList('AAA-1234\nL17110MH1973PLC019786\nAAA-1234');
  assert.equal(result.total, 3);
  assert.equal(result.rows[2].duplicateOf, 0);
  assert.ok(result.rows[2].notes.some((n) => /Same number as #1/.test(n)));
});

test('a very long list is capped and says so', () => {
  const many = Array.from({ length: 620 }, (_, i) =>
    `U62013MH2023PTC${String(i).padStart(6, '0')}`
  ).join('\n');
  const result = checkList(many);
  assert.equal(result.total, 620);
  assert.equal(result.shown, 500);
  assert.equal(result.truncated, true);
});

test('Chhattisgarh is CT, as MCA prints it', () => {
  const row = cin('U49231CT2025PTC019145');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.fields.find((f) => f.key === 'state').value, 'Chhattisgarh');
});

test('CG is called out with the code MCA actually uses', () => {
  const row = cin('U49231CG2025PTC019145');
  assert.equal(row.valid, false);
  assert.ok(row.problems.some((p) => /"CG" is not a state/.test(p) && /CT/.test(p)));
});

test('Ladakh is LH', () => {
  const row = cin('U40100LH2021PTC011284');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.fields.find((f) => f.key === 'state').value, 'Ladakh');
});

test('the state codes MCA has printed two ways are both accepted', () => {
  // OR/OD Odisha, UR/UT Uttarakhand, TG/TS Telangana: all appear on issued CINs.
  const pairs = [
    ['U62013OR2023PTC042858', 'U62013OD2023PTC042858', 'Odisha'],
    ['U74909UR2015PTC001805', 'U74909UT2025PTC020164', 'Uttarakhand'],
    ['U72900TG2016PTC102722', 'U56102TS2026PTC209530', 'Telangana'],
  ];
  pairs.forEach(([a, b, state]) => {
    [a, b].forEach((code) => {
      const row = cin(code);
      assert.equal(row.valid, true, code + ': ' + row.problems.join(' '));
      assert.equal(row.fields.find((f) => f.key === 'state').value, state);
    });
  });
  const row = cin('U62013OD2023PTC042858');
  assert.ok(row.notes.some((n) => /both OR and OD/.test(n)));
});

test('an older CIN keeps its NIC 2004 industry code', () => {
  // U.P. Rajya Vidyut Utpadan Nigam, 1980: division 40 is electricity in
  // NIC 2004 and does not exist in NIC 2008. Rejecting it would be wrong.
  const row = cin('U40101UP1980SGC005065');
  assert.equal(row.valid, true, row.problems.join(' '));
  const industry = row.fields.find((f) => f.key === 'industry');
  assert.match(industry.value, /Electricity, gas, steam/);
  assert.match(industry.note, /NIC 2004/);
});

test('a division that means two things says so', () => {
  // 45 is construction under NIC 2004 and motor-vehicle trade under NIC 2008.
  const row = cin('U45200MH1998PTC115123');
  assert.equal(row.valid, true, row.problems.join(' '));
  const industry = row.fields.find((f) => f.key === 'industry');
  assert.match(industry.note, /NIC 2004/);
  assert.match(industry.note, /Construction/);
});

test('a division in neither classification is still rejected', () => {
  ['U04000MH2023PTC411571', 'U44000MH2023PTC411571', 'U89000MH2023PTC411571'].forEach((code) => {
    assert.equal(cin(code).valid, false, code);
  });
});

test('the newer registrar codes are read, not rejected', () => {
  // From 16 February 2026 new CINs use MR, ME, UW, DC and WR; PN and TZ are older.
  const cases = [
    ['U62099ME2026PTC474328', 'Maharashtra', 'Nagpur'],
    ['U85500UW2026PTC250914', 'Uttar Pradesh', 'Uttar Pradesh II'],
    ['U01100PN2018PTC175063', 'Maharashtra', 'Pune'],
    ['U62013TZ2026PTC000001', 'Tamil Nadu', 'Coimbatore'],
    ['U27100WR2026PTC294389', 'West Bengal', 'Kolkata II'],
    ['U32300DC2026PTC472530', 'Delhi', 'Delhi II'],
  ];
  cases.forEach(([code, state, roc]) => {
    const row = cin(code);
    assert.equal(row.valid, true, code + ': ' + row.problems.join(' '));
    assert.equal(row.fields.find((f) => f.key === 'state').value, state, code);
    assert.ok(row.notes.some((n) => n.includes('ROC ' + roc)), code + ': ' + row.notes.join(' / '));
  });
});

test('00 in the industry field is the old "no code recorded" placeholder', () => {
  const row = cin('U00389BR1981PTC002639');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.fields.find((f) => f.key === 'industry').value, 'No industry code recorded');
  assert.ok(row.notes.some((n) => /00 is not a NIC division/.test(n)));
});

test('a Nidhi company is typed as PLN', () => {
  const row = cin('U65990MH2020PLN343638');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.fields.find((f) => f.key === 'type').value, 'Nidhi company (public limited)');
});

test('a spreadsheet paste is cleaned up and says what it removed', () => {
  const row = cin('  u62013mh2023ptc411571,');
  assert.equal(row.valid, true, row.problems.join(' '));
  assert.equal(row.normalized, 'U62013MH2023PTC411571');
  assert.ok(row.notes.some((n) => /trailing comma/.test(n)));
});

test('invisible and full-width characters do not turn a good number bad', () => {
  const zero = cin('U62013\u200BMH2023PTC411571');
  assert.equal(zero.valid, true, zero.problems.join(' '));
  assert.ok(zero.notes.some((n) => /Invisible/.test(n)));
  const wide = cin('U62013ＭＨ2023PTC411571');
  assert.equal(wide.valid, true, wide.problems.join(' '));
  assert.ok(wide.notes.some((n) => /Full-width/.test(n)));
});

test('nothing in the parser throws on hostile input', () => {
  const inputs = [
    '',
    '   ',
    '\n\n\n',
    ',',
    ';;;;',
    '\u0000\u0001',
    'A'.repeat(5000),
    '1'.repeat(21),
    'AAA-1234-9999',
    '😀😀😀',
    'U62013MH2023PTC41157１',
    'null',
    'undefined',
    'U62013MH2023PTC411571\r\nU40101UP1980SGC005065',
  ];
  inputs.forEach((input) => {
    assert.doesNotThrow(() => checkLine(input), JSON.stringify(input).slice(0, 30));
  });
  assert.doesNotThrow(() => checkList(inputs.join('\n')));
});

test('a 10,000 line paste is capped, counted and does not hang', () => {
  const many = Array.from({ length: 10000 }, (_, i) =>
    'U62013MH2023PTC' + String(i).padStart(6, '0')
  ).join('\r\n');
  const started = Date.now();
  const result = checkList(many);
  assert.equal(result.total, 10000);
  assert.equal(result.shown, 500);
  assert.equal(result.truncated, true);
  assert.ok(Date.now() - started < 2000, 'took too long');
});

test('a mixed column reports each line on its own', () => {
  const result = checkList(
    ['U62013MH2023PTC411571', '', 'not a number', 'AAA-1234', 'U40101UP1980SGC005065,'].join('\n')
  );
  assert.equal(result.total, 4);
  assert.equal(result.rows[0].valid, true);
  assert.equal(result.rows[1].valid, false);
  assert.equal(result.rows[2].valid, true);
  assert.equal(result.rows[3].valid, true);
});

test('the same number with and without the hyphen is one duplicate', () => {
  const result = checkList('AAA-1234\nAAA1234');
  assert.equal(result.total, 2);
  assert.equal(result.rows[1].duplicateOf, 0);
});

test('a CIN typed with hyphens is still a duplicate of the same CIN', () => {
  const result = checkList('U62013MH2023PTC411571\nU62013MH-2023-PTC-411571');
  assert.equal(result.rows[0].valid, true);
  assert.equal(result.rows[1].valid, true);
  assert.equal(result.rows[1].duplicateOf, 0);
});

test('a paste that ends lines with a bare carriage return is split', () => {
  const result = checkList('U62013MH2023PTC411571\rAAA-1234\r');
  assert.equal(result.total, 2);
  assert.equal(result.valid, 2);
});
