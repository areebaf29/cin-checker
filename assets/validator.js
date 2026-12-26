/**
 * validator.js
 * ---------------------------------------------------------------------------
 * Format rules for the two identification numbers issued by the Ministry of
 * Corporate Affairs (MCA), Government of India.
 *
 * CIN   21 characters, six parts, NO check digit:
 *       L/U  +  5 digits (NIC industry code)  +  2 letters (state)
 *       +  4 digits (year of incorporation)  +  3 letters (company class)
 *       +  6 digits (ROC registration number)
 *
 * LLPIN  7 characters, AAA-1234. The three letters are allocated in sequence
 *        by MCA. They do not encode a state, a year or a type.
 *
 * Neither number carries a checksum. A number that passes these checks is
 * structurally well formed; it is NOT proof that the company exists on the
 * MCA register. See README.md for sources.
 * ---------------------------------------------------------------------------
 */

export const MIN_YEAR = 1850;
export const MAX_ROWS = 500;

/** Character 1 — whether the company is listed on a stock exchange. */
export const LISTING_STATUS = Object.freeze({
  L: 'Listed on a recognised stock exchange',
  U: 'Unlisted',
});

/**
 * Characters 7-8 — state or union territory of the registered office.
 *
 * Three of these are printed two ways on CINs MCA has actually issued, so both
 * spellings are accepted and the row says which one it read: OR and OD for
 * Odisha, UR and UT for Uttarakhand, TG and TS for Telangana. Chhattisgarh is
 * CT on issued numbers, never CG, and Ladakh is LH.
 *
 * The field names the Registrar of Companies, not always the state. PN (Pune)
 * and TZ (Coimbatore) have carried their own codes for years, and from 16
 * February 2026 new CINs also use MR (Mumbai II), ME (Nagpur), UW (Uttar
 * Pradesh II), DC (Delhi II) and WR (Kolkata II). Entries marked registrar
 * name an office rather than a state, which is why the page says so.
 */
export const STATE_CODES = Object.freeze({
  AN: { state: 'Andaman and Nicobar Islands', roc: 'Andaman and Nicobar' },
  AP: { state: 'Andhra Pradesh', roc: 'Hyderabad' },
  AR: { state: 'Arunachal Pradesh', roc: 'Shillong' },
  AS: { state: 'Assam', roc: 'Guwahati' },
  BR: { state: 'Bihar', roc: 'Patna' },
  CH: { state: 'Chandigarh', roc: 'Chandigarh' },
  CT: { state: 'Chhattisgarh', roc: 'Bilaspur' },
  DC: { state: 'Delhi', roc: 'Delhi II', registrar: true },
  DD: { state: 'Daman and Diu', roc: 'Ahmedabad' },
  DL: { state: 'Delhi', roc: 'Delhi' },
  DN: { state: 'Dadra and Nagar Haveli', roc: 'Ahmedabad' },
  GA: { state: 'Goa', roc: 'Goa' },
  GJ: { state: 'Gujarat', roc: 'Ahmedabad' },
  HP: { state: 'Himachal Pradesh', roc: 'Shimla' },
  HR: { state: 'Haryana', roc: 'Chandigarh' },
  JH: { state: 'Jharkhand', roc: 'Jharkhand' },
  JK: { state: 'Jammu and Kashmir', roc: 'Jammu' },
  KA: { state: 'Karnataka', roc: 'Bengaluru' },
  KL: { state: 'Kerala', roc: 'Kerala' },
  LD: { state: 'Lakshadweep', roc: 'Kerala' },
  LH: { state: 'Ladakh', roc: 'Jammu' },
  MH: { state: 'Maharashtra', roc: 'Mumbai, Pune or Nagpur' },
  ML: { state: 'Meghalaya', roc: 'Shillong' },
  MN: { state: 'Manipur', roc: 'Shillong' },
  MP: { state: 'Madhya Pradesh', roc: 'Gwalior' },
  ME: { state: 'Maharashtra', roc: 'Nagpur', registrar: true },
  MR: { state: 'Maharashtra', roc: 'Mumbai II', registrar: true },
  MZ: { state: 'Mizoram', roc: 'Shillong' },
  NL: { state: 'Nagaland', roc: 'Shillong' },
  OD: { state: 'Odisha', roc: 'Cuttack', variantOf: 'OR' },
  OR: { state: 'Odisha', roc: 'Cuttack' },
  PB: { state: 'Punjab', roc: 'Chandigarh' },
  PN: { state: 'Maharashtra', roc: 'Pune', registrar: true },
  PY: { state: 'Puducherry', roc: 'Chennai' },
  RJ: { state: 'Rajasthan', roc: 'Jaipur' },
  SK: { state: 'Sikkim', roc: 'Shillong' },
  TG: { state: 'Telangana', roc: 'Hyderabad' },
  TN: { state: 'Tamil Nadu', roc: 'Chennai or Coimbatore' },
  TR: { state: 'Tripura', roc: 'Shillong' },
  TS: { state: 'Telangana', roc: 'Hyderabad', variantOf: 'TG' },
  TZ: { state: 'Tamil Nadu', roc: 'Coimbatore', registrar: true },
  UP: { state: 'Uttar Pradesh', roc: 'Kanpur or Noida' },
  UW: { state: 'Uttar Pradesh', roc: 'Uttar Pradesh II', registrar: true },
  UR: { state: 'Uttarakhand', roc: 'Uttarakhand' },
  UT: { state: 'Uttarakhand', roc: 'Uttarakhand', variantOf: 'UR' },
  WB: { state: 'West Bengal', roc: 'Kolkata' },
  WR: { state: 'West Bengal', roc: 'Kolkata II', registrar: true },
});

/**
 * Codes people type that are not what MCA prints. Each one gets its own
 * sentence instead of a bare "not a state code".
 */
export const STATE_HINTS = Object.freeze({
  CG: 'Chhattisgarh is printed as CT in a CIN.',
  UK: 'Uttarakhand is printed as UR or UT in a CIN.',
  UA: 'Uttarakhand is printed as UR or UT in a CIN.',
  LA: 'Ladakh is printed as LH in a CIN.',
  OD: 'Odisha is printed as OD or OR in a CIN.',
});

/** Characters 13-15 — the class of company. */
export const COMPANY_TYPES = Object.freeze({
  PLC: 'Public limited company',
  PLN: 'Nidhi company (public limited)',
  PTC: 'Private limited company',
  OPC: 'One person company',
  NPL: 'Not-for-profit company (Section 8)',
  FLC: 'Financial leasing company (public limited)',
  FTC: 'Subsidiary of a foreign company (private limited)',
  GAP: 'General association, public',
  GAT: 'General association, private',
  GOI: 'Government of India company',
  SGC: 'State government company',
  ULL: 'Public company with unlimited liability',
  ULT: 'Private company with unlimited liability',
});

/**
 * Characters 2-3 of the CIN are the *division* of the five-digit industry
 * code, and the five digits themselves are a NIC sub-class.
 *
 * MCA has used two classifications here. CINs issued from about 2022 carry
 * NIC 2008 codes; older ones carry NIC 2004 (and before that NIC 1998, which
 * has the same divisions as 2004). The same two digits often mean different
 * things in the two schemes — 40 is electricity in NIC 2004, 45 is
 * construction there but motor-vehicle trade in NIC 2008 — so both tables are
 * kept and the page says which one it read.
 *
 * A division in neither table cannot be genuine: 04, 44, 48, 54, 57, 76, 83
 * and 89 are gaps in both schemes.
 */
export const NIC_DIVISIONS_2008 = Object.freeze({
  '01': 'Crop and animal production, hunting and related service activities',
  '02': 'Forestry and logging',
  '03': 'Fishing and aquaculture',
  '05': 'Mining of coal and lignite',
  '06': 'Extraction of crude petroleum and natural gas',
  '07': 'Mining of metal ores',
  '08': 'Other mining and quarrying',
  '09': 'Mining support service activities',
  '10': 'Manufacture of food products',
  '11': 'Manufacture of beverages',
  '12': 'Manufacture of tobacco products',
  '13': 'Manufacture of textiles',
  '14': 'Manufacture of wearing apparel',
  '15': 'Manufacture of leather and related products',
  '16': 'Manufacture of wood and products of wood and cork',
  '17': 'Manufacture of paper and paper products',
  '18': 'Printing and reproduction of recorded media',
  '19': 'Manufacture of coke and refined petroleum products',
  '20': 'Manufacture of chemicals and chemical products',
  '21': 'Manufacture of pharmaceuticals, medicinal chemical and botanical products',
  '22': 'Manufacture of rubber and plastics products',
  '23': 'Manufacture of other non-metallic mineral products',
  '24': 'Manufacture of basic metals',
  '25': 'Manufacture of fabricated metal products, except machinery and equipment',
  '26': 'Manufacture of computer, electronic and optical products',
  '27': 'Manufacture of electrical equipment',
  '28': 'Manufacture of machinery and equipment',
  '29': 'Manufacture of motor vehicles, trailers and semi-trailers',
  '30': 'Manufacture of other transport equipment',
  '31': 'Manufacture of furniture',
  '32': 'Other manufacturing',
  '33': 'Repair and installation of machinery and equipment',
  '35': 'Electricity, gas, steam and air conditioning supply',
  '36': 'Water collection, treatment and supply',
  '37': 'Sewerage',
  '38': 'Waste collection, treatment and disposal; materials recovery',
  '39': 'Remediation activities and other waste management services',
  '41': 'Construction of buildings',
  '42': 'Civil engineering',
  '43': 'Specialised construction activities',
  '45': 'Wholesale and retail trade and repair of motor vehicles and motorcycles',
  '46': 'Wholesale trade, except of motor vehicles and motorcycles',
  '47': 'Retail trade, except of motor vehicles and motorcycles',
  '49': 'Land transport and transport via pipelines',
  '50': 'Water transport',
  '51': 'Air transport',
  '52': 'Warehousing and support activities for transportation',
  '53': 'Postal and courier activities',
  '55': 'Accommodation',
  '56': 'Food and beverage service activities',
  '58': 'Publishing activities',
  '59': 'Motion picture, video, television and music publishing activities',
  '60': 'Broadcasting and programming activities',
  '61': 'Telecommunications',
  '62': 'Computer programming, consultancy and related activities',
  '63': 'Information service activities',
  '64': 'Financial service activities, except insurance and pension funding',
  '65': 'Insurance, reinsurance and pension funding',
  '66': 'Activities auxiliary to financial service and insurance activities',
  '68': 'Real estate activities',
  '69': 'Legal and accounting activities',
  '70': 'Activities of head offices; management consultancy activities',
  '71': 'Architectural and engineering activities; technical testing and analysis',
  '72': 'Scientific research and development',
  '73': 'Advertising and market research',
  '74': 'Other professional, scientific and technical activities',
  '75': 'Veterinary activities',
  '77': 'Rental and leasing activities',
  '78': 'Employment activities',
  '79': 'Travel agency, tour operator and reservation service activities',
  '80': 'Security and investigation activities',
  '81': 'Services to buildings and landscape activities',
  '82': 'Office administrative, office support and other business support activities',
  '84': 'Public administration and defence; compulsory social security',
  '85': 'Education',
  '86': 'Human health activities',
  '87': 'Residential care activities',
  '88': 'Social work activities without accommodation',
  '90': 'Creative, arts and entertainment activities',
  '91': 'Libraries, archives, museums and other cultural activities',
  '92': 'Gambling and betting activities',
  '93': 'Sports activities and amusement and recreation activities',
  '94': 'Activities of membership organisations',
  '95': 'Repair of computers and personal and household goods',
  '96': 'Other personal service activities',
  '97': 'Activities of households as employers of domestic personnel',
  '98': 'Undifferentiated goods and services producing activities of private households',
  '99': 'Activities of extraterritorial organisations and bodies',
});

/** NIC 2004 divisions, as used on older CINs. Source: MoSPI NIC-2004. */
export const NIC_DIVISIONS_2004 = Object.freeze({
  '01': 'Agriculture, hunting and related service activities',
  '02': 'Forestry, logging and related service activities',
  '05': 'Fishing, aquaculture and service activities incidental to fishing',
  '10': 'Mining of coal and lignite; extraction of peat',
  '11': 'Extraction of crude petroleum and natural gas',
  '12': 'Mining of uranium and thorium ores',
  '13': 'Mining of metal ores',
  '14': 'Other mining and quarrying',
  '15': 'Manufacture of food products and beverages',
  '16': 'Manufacture of tobacco products',
  '17': 'Manufacture of textiles',
  '18': 'Manufacture of wearing apparel; dressing and dyeing of fur',
  '19': 'Tanning and dressing of leather; manufacture of footwear',
  '20': 'Manufacture of wood and products of wood and cork',
  '21': 'Manufacture of paper and paper products',
  '22': 'Publishing, printing and reproduction of recorded media',
  '23': 'Manufacture of coke, refined petroleum products and nuclear fuel',
  '24': 'Manufacture of chemicals and chemical products',
  '25': 'Manufacture of rubber and plastics products',
  '26': 'Manufacture of other non-metallic mineral products',
  '27': 'Manufacture of basic metals',
  '28': 'Manufacture of fabricated metal products, except machinery and equipment',
  '29': 'Manufacture of machinery and equipment n.e.c.',
  '30': 'Manufacture of office, accounting and computing machinery',
  '31': 'Manufacture of electrical machinery and apparatus n.e.c.',
  '32': 'Manufacture of radio, television and communication equipment',
  '33': 'Manufacture of medical, precision and optical instruments, watches and clocks',
  '34': 'Manufacture of motor vehicles, trailers and semi-trailers',
  '35': 'Manufacture of other transport equipment',
  '36': 'Manufacture of furniture; manufacturing n.e.c.',
  '37': 'Recycling',
  '40': 'Electricity, gas, steam and hot water supply',
  '41': 'Collection, purification and distribution of water',
  '45': 'Construction',
  '50': 'Sale, maintenance and repair of motor vehicles and motorcycles; retail sale of automotive fuel',
  '51': 'Wholesale trade and commission trade, except of motor vehicles and motorcycles',
  '52': 'Retail trade, except of motor vehicles and motorcycles; repair of personal and household goods',
  '55': 'Hotels and restaurants',
  '60': 'Land transport; transport via pipelines',
  '61': 'Water transport',
  '62': 'Air transport',
  '63': 'Supporting and auxiliary transport activities; activities of travel agencies',
  '64': 'Post and telecommunications',
  '65': 'Financial intermediation, except insurance and pension funding',
  '66': 'Insurance and pension funding, except compulsory social security',
  '67': 'Activities auxiliary to financial intermediation',
  '70': 'Real estate activities',
  '71': 'Renting of machinery and equipment without operator and of personal and household goods',
  '72': 'Computer and related activities',
  '73': 'Research and development',
  '74': 'Other business activities',
  '75': 'Public administration and defence; compulsory social security',
  '80': 'Education',
  '85': 'Health and social work',
  '90': 'Sewage and refuse disposal, sanitation and similar activities',
  '91': 'Activities of membership organizations n.e.c.',
  '92': 'Recreational, cultural and sporting activities',
  '93': 'Other service activities',
  '95': 'Activities of private households as employers of domestic staff',
  '96': 'Undifferentiated goods-producing activities of private households for own use',
  '97': 'Undifferentiated service-producing activities of private households for own use',
  '99': 'Extraterritorial organizations and bodies',
});

/**
 * Describe the industry part. The first two digits are the division; the full
 * five digits are a sub-class the page does not spell out, so the note keeps
 * the whole code in view.
 */
export function describeIndustry(code) {
  const division = code.slice(0, 2);
  if (division === '00') return { value: 'No industry code recorded', note: `NIC ${code}` };
  const d2008 = NIC_DIVISIONS_2008[division];
  const d2004 = NIC_DIVISIONS_2004[division];
  if (d2008 && d2004 && d2008 === d2004) {
    return { value: d2008, note: `NIC ${code}, division ${division}` };
  }
  if (d2008 && d2004) {
    return {
      value: d2008,
      note: `NIC 2008, division ${division} · under NIC 2004 the same division is ${d2004}`,
    };
  }
  if (d2008) return { value: d2008, note: `NIC 2008, division ${division}` };
  if (d2004) return { value: d2004, note: `NIC 2004, division ${division}` };
  return { value: 'No such division', note: `NIC ${code}` };
}

/** Where each of the six CIN parts sits inside the 21 characters. */
const PART_LAYOUT = [
  { key: 'listing', label: 'Listing', start: 0, end: 1, hint: 'L or U' },
  { key: 'industry', label: 'Industry', start: 1, end: 6, hint: '5 digits' },
  { key: 'state', label: 'State', start: 6, end: 8, hint: '2 letters' },
  { key: 'year', label: 'Incorporated', start: 8, end: 12, hint: '4 digits' },
  { key: 'type', label: 'Company type', start: 12, end: 15, hint: '3 letters' },
  { key: 'reg', label: 'Registration', start: 15, end: 21, hint: '6 digits' },
];

/** Letters that are commonly typed in place of a digit. */
const DIGIT_LOOKALIKES = { O: '0', I: '1', S: '5', B: '8', Z: '2' };

function lookalikeHint(value) {
  for (const ch of value) {
    if (DIGIT_LOOKALIKES[ch]) {
      return `"${ch}" appears where a digit belongs, so it may be a mistyped "${DIGIT_LOOKALIKES[ch]}".`;
    }
  }
  return '';
}

function digitsProblem(part, value) {
  if (!value) return `Characters ${part.start + 1}-${part.end} are missing.`;
  const hint = lookalikeHint(value);
  return `Characters ${part.start + 1}-${part.end} (${part.label.toLowerCase()}) must be ${part.hint}; found "${value}".${hint ? ' ' + hint : ''}`;
}

function lettersProblem(part, value) {
  if (!value) return `Characters ${part.start + 1}-${part.end} are missing.`;
  return `Characters ${part.start + 1}-${part.end} (${part.label.toLowerCase()}) must be ${part.hint}; found "${value}".`;
}

function emptyRow(input) {
  return {
    input,
    normalized: '',
    // What duplicate detection compares: the same LLPIN or CIN written with
    // and without hyphens is one number, not two.
    key: '',
    kind: 'unknown',
    valid: false,
    headline: '',
    fields: [],
    segments: [],
    problems: [],
    notes: [],
    duplicateOf: null,
  };
}

/**
 * Check one line. Returns a plain object the page renders and the tests assert
 * against. Nothing here reaches the network: it is all format work.
 */
export function checkLine(rawInput) {
  const input = String(rawInput ?? '');
  const row = emptyRow(input);
  const trimmed = input.trim();
  if (!trimmed) return row;

  const upper = trimmed.toUpperCase();
  const wide = upper.normalize('NFKC');
  const withoutInvisibles = wide.replace(/[\u200B-\u200D\uFEFF]/g, '');
  const tight = withoutInvisibles.replace(/\s+/g, '').replace(/[,;]+$/, '');
  row.normalized = tight;
  row.key = tight.replace(/-/g, '');

  if (upper !== trimmed) row.notes.push('Lower-case letters were read as capitals.');
  if (wide !== upper) {
    row.notes.push('Full-width characters were read as ordinary letters and digits.');
  }
  if (withoutInvisibles !== wide) {
    row.notes.push('Invisible characters (a zero-width space or byte-order mark) were removed.');
  }
  if (/\s/.test(trimmed)) row.notes.push('Spaces inside the number were ignored.');
  if (/[,;]+$/.test(withoutInvisibles)) {
    row.notes.push('A trailing comma or semicolon, as a spreadsheet column paste leaves behind, was removed.');
  }

  const llpin = /^([A-Z]{3})(-?)([0-9]{4})$/.exec(tight);
  const noHyphen = tight.replace(/-/g, '');

  if (llpin) {
    return checkLlpin(row, llpin);
  }

  const looksLikeCin =
    (/^[LU]/.test(noHyphen) && noHyphen.length >= 12) ||
    /^[A-Z0-9]{21}$/.test(noHyphen);

  if (looksLikeCin) {
    return checkCin(row, noHyphen);
  }

  // Not a CIN or an LLPIN. Name the thing it probably is, if it is one.
  if (/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(tight)) {
    row.problems.push(
      'This is a GSTIN (15 characters), not a CIN. This checker only reads CINs and LLPINs.'
    );
    row.headline = row.problems[0];
    return row;
  }
  if (/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(tight)) {
    row.problems.push(
      'This is a PAN (10 characters), not a CIN. This checker only reads CINs and LLPINs.'
    );
    row.headline = row.problems[0];
    return row;
  }

  row.problems.push(
    'Not a CIN or an LLPIN. A CIN is 21 characters and starts with L or U. An LLPIN is 7 characters, written AAA-1234.'
  );
  row.headline = row.problems[0];
  return row;
}

function checkLlpin(row, match) {
  row.kind = 'LLPIN';
  row.valid = true;
  row.segments = [
    {
      label: 'Prefix',
      value: match[1],
      meaning: 'Three letters, allocated in sequence by MCA. They do not encode a state, a year or a type.',
      ok: true,
    },
    {
      label: 'Serial',
      value: match[3],
      meaning: 'Four-digit serial number within that series.',
      ok: true,
    },
  ];
  row.fields = [
    { key: 'entity', label: 'Entity', value: 'Limited liability partnership' },
    { key: 'listing', label: 'Listing', value: 'Not applicable', note: 'LLPs are not listed on a stock exchange.' },
    { key: 'state', label: 'State', value: 'Not in the number', note: 'An LLPIN does not encode the state of the registered office.' },
    { key: 'year', label: 'Incorporated', value: 'Not in the number', note: 'An LLPIN does not encode the year.' },
    { key: 'type', label: 'Type', value: 'Limited liability partnership' },
    { key: 'serial', label: 'Serial', value: match[3] },
  ];
  row.headline =
    'A limited liability partnership. Unlike a CIN, an LLPIN carries no state, year or company type.';
  if (match[2] === '') {
    row.notes.push('Usually written with a hyphen: ' + match[1] + '-' + match[3] + '.');
  }
  return row;
}

function checkCin(row, code) {
  row.kind = 'CIN';
  let oldYear = false;

  if (code.length !== 21) {
    const diff = 21 - code.length;
    row.problems.push(
      diff > 0
        ? `A CIN is 21 characters. This one is ${code.length}, ${diff} short.`
        : `A CIN is 21 characters. This one is ${code.length}, ${diff} too many.`
    );
  }

  const badChar = code.match(/[^A-Z0-9]/);
  if (badChar) {
    row.problems.push(`"${badChar[0]}" is not allowed in a CIN. Only letters A-Z and digits 0-9 are used.`);
  }

  const segments = PART_LAYOUT.map((part) => {
    const value = code.slice(part.start, part.end);
    const segment = { key: part.key, label: part.label, hint: part.hint, value, meaning: '', ok: false };

    if (part.key === 'listing') {
      if (LISTING_STATUS[value]) {
        segment.ok = true;
        segment.meaning = LISTING_STATUS[value];
      } else if (!value) {
        row.problems.push('The first character is missing. It must be L (listed) or U (unlisted).');
        segment.meaning = 'Missing';
      } else {
        row.problems.push(
          `The first character must be L (listed on a stock exchange) or U (unlisted); found "${value}".`
        );
        segment.meaning = 'Not a valid listing flag';
      }
      return segment;
    }

    if (part.key === 'industry') {
      if (!/^[0-9]{5}$/.test(value)) {
        row.problems.push(digitsProblem(part, value));
        segment.meaning = value ? 'Not five digits' : 'Missing';
        return segment;
      }
      const division = value.slice(0, 2);
      if (division === '00') {
        // Older CINs sometimes carry 00 where no industry code was recorded.
        segment.ok = true;
        segment.meaning = 'No industry code recorded';
        row.notes.push(
          '00 is not a NIC division. MCA printed it on some older CINs where no industry code was recorded, so nothing can be read from it.'
        );
        return segment;
      }
      const d2008 = NIC_DIVISIONS_2008[division];
      const d2004 = NIC_DIVISIONS_2004[division];
      if (!d2008 && !d2004) {
        row.problems.push(
          `The industry code starts with "${division}", which is a division in neither NIC 2008 nor NIC 2004, so this cannot be a real industry code.`
        );
        segment.meaning = `NIC ${division}: no such division`;
        return segment;
      }
      segment.ok = true;
      if (d2008 && d2004) {
        segment.meaning = `NIC 2008 ${division}: ${d2008}`;

      } else if (d2008) {
        segment.meaning = `NIC 2008 ${division}: ${d2008}`;
      } else {
        segment.meaning = `NIC 2004 ${division}: ${d2004}`;
        row.notes.push(
          `Division ${division} exists in NIC 2004 but not in NIC 2008, so this CIN was issued under the older classification.`
        );
      }
      return segment;
    }

    if (part.key === 'state') {
      if (!/^[A-Z]{2}$/.test(value)) {
        row.problems.push(lettersProblem(part, value));
        segment.meaning = value ? 'Not two letters' : 'Missing';
        return segment;
      }
      const found = STATE_CODES[value];
      if (found) {
        segment.ok = true;
        segment.meaning = `${found.state} (ROC ${found.roc})`;
        if (found.registrar) {
          row.notes.push(
            `${value} is the registrar's office, not a state code: ROC ${found.roc}, in ${found.state}.`
          );
        }
        if (found.variantOf) {
          row.notes.push(
            `MCA has printed this state as both ${found.variantOf} and ${value} on issued CINs; both are read the same way.`
          );
        }
      } else {
        const hint = STATE_HINTS[value];
        row.problems.push(
          `"${value}" is not a state or registrar code.${hint ? ' ' + hint : ''}`
        );
        segment.meaning = 'Not a state code';
      }
      return segment;
    }

    if (part.key === 'year') {
      if (!/^[0-9]{4}$/.test(value)) {
        row.problems.push(digitsProblem(part, value));
        segment.meaning = value ? 'Not four digits' : 'Missing';
        return segment;
      }
      const year = Number(value);
      const thisYear = new Date().getFullYear();
      if (year < MIN_YEAR || year > thisYear) {
        row.problems.push(
          `The year of incorporation reads ${value}, which is outside ${MIN_YEAR}-${thisYear}.`
        );
        segment.meaning = 'Out of range';
        return segment;
      }
      segment.ok = true;
      segment.meaning = `Incorporated in ${value}`;
      if (year < 2000) oldYear = true;
      return segment;
    }

    if (part.key === 'type') {
      if (!/^[A-Z]{3}$/.test(value)) {
        row.problems.push(lettersProblem(part, value));
        segment.meaning = value ? 'Not three letters' : 'Missing';
        return segment;
      }
      if (COMPANY_TYPES[value]) {
        segment.ok = true;
        segment.meaning = COMPANY_TYPES[value];
      } else {
        row.problems.push(`"${value}" is not a recognised company type code.`);
        segment.meaning = 'Not a company type code';
      }
      return segment;
    }

    // Registration number.
    if (!/^[0-9]{6}$/.test(value)) {
      row.problems.push(digitsProblem(part, value));
      segment.meaning = value ? 'Not six digits' : 'Missing';
      return segment;
    }
    segment.ok = true;
    segment.meaning = `ROC registration number ${value}`;
    return segment;
  });

  row.segments = segments;
  row.valid = row.problems.length === 0;

  if (row.valid && oldYear) {
    row.notes.push(
      'A year before 2000 is normal: companies incorporated earlier were given a CIN later.'
    );
  }

  if (row.valid) {
    const listing = segments[0].value === 'L' ? 'Listed' : 'Unlisted';
    const type = COMPANY_TYPES[segments[4].value].toLowerCase();
    const state = STATE_CODES[segments[2].value].state;
    const year = segments[3].value;
    row.headline = `${listing} ${type}, incorporated in ${state} in ${year}.`;
    row.fields = [
      { key: 'entity', label: 'Entity', value: 'Company' },
      { key: 'listing', label: 'Listing', value: segments[0].value === 'L' ? 'Listed' : 'Unlisted' },
      { key: 'state', label: 'State', value: state },
      { key: 'year', label: 'Incorporated', value: year },
      { key: 'type', label: 'Company type', value: COMPANY_TYPES[segments[4].value] },
      {
        key: 'industry',
        label: 'Industry',
        value: describeIndustry(segments[1].value).value,
        note: describeIndustry(segments[1].value).note,
      },
    ];
  } else {
    row.headline = '';
    row.fields = [];
  }

  return row;
}

/**
 * Check a whole pasted block. Blank lines are skipped, so the numbering follows
 * the numbers the person actually pasted. Repeats are flagged rather than
 * silently dropped: a duplicate in a list is usually a mistake worth seeing.
 */
export function checkList(text, limit = MAX_ROWS) {
  // Old spreadsheets and some terminals end lines with a bare CR.
  const lines = String(text ?? '').split(/\r\n|\r|\n/);
  const entries = [];
  lines.forEach((line) => {
    if (line.trim() !== '') entries.push(line);
  });

  const shown = entries.slice(0, limit);
  const rows = shown.map((line) => checkLine(line));

  const seen = new Map();
  rows.forEach((row, index) => {
    if (!row.key) return;
    if (seen.has(row.key)) {
      row.duplicateOf = seen.get(row.key);
      row.notes.push(`Same number as #${row.duplicateOf + 1}.`);
    } else {
      seen.set(row.key, index);
    }
  });

  const valid = rows.filter((row) => row.valid).length;
  return {
    rows,
    total: entries.length,
    shown: rows.length,
    truncated: entries.length > rows.length,
    valid,
    invalid: rows.length - valid,
  };
}
