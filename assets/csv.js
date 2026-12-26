/**
 * csv.js — the downloadable spreadsheet.
 *
 * Apart from the page so the export can be tested without a browser: the file
 * a person opens in Excel is exactly the part worth checking.
 */

const HEADER = [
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

/** One CSV field, quoted and escaped. */
export function csvCell(value) {
  let text = value === undefined || value === null ? '' : String(value);
  // Excel and Sheets run a cell that starts with = + - @ as a formula. The
  // pasted number is echoed back in the Input column, so a line typed as
  // "=1+1" would execute when the export is opened. A leading apostrophe
  // keeps it text and is not shown in the cell.
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

function field(row, key) {
  const found = (row.fields || []).find((f) => f.key === key);
  return found ? found.value : '';
}

/** The whole result list as CSV text, one row per pasted line. */
export function toCsv(rows) {
  const lines = [HEADER.map(csvCell).join(',')];
  (rows || []).forEach((row) => {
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
        .map(csvCell)
        .join(',')
    );
  });
  return lines.join('\r\n');
}
