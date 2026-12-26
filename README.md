# CIN Checker

Paste a list of Indian company numbers, one per line, and read back what each one means: company or LLP, listed or unlisted, state, year of incorporation and company type. Anything that does not fit the format is reported with the exact part that is wrong.

**Live page:** https://areebaf29.github.io/cin-checker/

![The checker after pasting six numbers, with four valid and two flagged](docs/desktop.png)

![The same page on a 390px phone](docs/mobile.png)

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no network calls: the pasted numbers never leave the tab.

## What it does

- Takes one number or a whole column of them, one per line, and checks each.
- Says **Valid** or **Invalid**, and for an invalid one names the exact fault and where it sits, e.g. `A CIN is 21 characters. This one is 20, 1 short.` or `Characters 16-21 (registration) must be 6 digits; found "01978".`
- For a valid CIN it reads out the six parts: listing status, industry, state, year of incorporation, company type and the registrar's serial number.
- Catches the mistakes people actually make: a letter typed for a digit (`O` for `0`), lower case, stray spaces, a repeated line, a GSTIN or a PAN pasted by mistake.
- Downloads the whole result as CSV, or copies it as plain text.
- Checks the first 500 lines of a long paste and says how many were left out rather than silently stopping.
- Works on a phone; the layout is single-column under 720px.

## How a CIN is built

A **CIN** (Corporate Identity Number) is 21 characters, issued by the Registrar of Companies under the Ministry of Corporate Affairs.

| Characters | Part | Meaning |
| --- | --- | --- |
| 1 | Listing | `L` listed on a stock exchange, `U` unlisted |
| 2–6 | Industry | Five-digit NIC code, read at division level (first two digits) |
| 7–8 | State | Two-letter code for the state or union territory of the registered office |
| 9–12 | Year | Year of incorporation |
| 13–15 | Company type | `PLC`, `PTC`, `OPC`, `NPL`, `FTC`, `GOI`, `SGC`, `GAP`, `GAT`, `ULL`, `ULT`, `FLC` |
| 16–21 | Registration | Six-digit number the registrar allotted |

An **LLPIN** is seven characters, `AAA-1234`. The three letters are allocated in sequence and encode nothing: no state, no year, no type. Foreign LLPs get an **FLLPIN** instead. The checker says so rather than inventing a decode, so for an LLP three of the six answers read "not in the number", which is the correct answer.

## Two things worth knowing

### There is no check digit

A CIN has no checksum. Nothing to recompute, so a number can be perfectly well formed and belong to no company at all. This is not a gap in the implementation, it is a property of the format. Two independent sources say so plainly (below).

So "valid" here means "the structure holds", and the page says that in words and sends the reader to MCA master data for existence, status and directors. A test asserts that two CINs differing only in the last digit both pass, so the limitation is written down where nobody can quietly forget it.

This matters because "validate a CIN" sounds like it wants a checksum, and an AI assistant asked for one will usually produce a confident, plausible-looking checksum function. There is no such algorithm. That was the most useful mistake in this project, because checking the claim against the format references caught it.

### The industry code is not one list

MCA has used two classifications in that five-digit field. Newer CINs carry **NIC 2008** codes, older ones carry **NIC 2004**, and the same two digits often mean different things:

- Division `40` is electricity in NIC 2004 and does not exist in NIC 2008. U.P. Rajya Vidyut Utpadan Nigam, `U40101UP1980SGC005065`, carries it.
- Division `45` is construction in NIC 2004 but motor-vehicle trade in NIC 2008.
- Division `49` (land transport) exists only in NIC 2008.

The checker keeps both tables, reads either, and when the two disagree it shows both readings instead of picking one. A code whose first two digits are a division in neither list is rejected: `04`, `44`, `48`, `54`, `57`, `76`, `83` and `89` are gaps in both.

The five digits are a NIC sub-class, not a division; the page reads the division and says so, rather than pretending to know the sub-class.

## Codes and where they came from

Each code table was checked against CINs MCA has actually issued, not just against an article that lists them.

- **The field in characters 7–8 names the Registrar of Companies, not always the state.** Three codes are printed two ways on real numbers, so both spellings are accepted and the row says which one it read: `OR` and `OD` for Odisha, `UR` and `UT` for Uttarakhand, `TG` and `TS` for Telangana. Chhattisgarh is `CT` (`U49231CT2025PTC019145`), never `CG`. Ladakh is `LH` (`U40100LH2021PTC011284`). Typing `CG`, `UK`, `UA` or `LA` gets a sentence naming the code MCA prints, instead of a bare "not a state code".
- **Registrar codes.** Some offices carry their own two letters instead of the state's. `PN` (ROC Pune) and `TZ` (ROC Coimbatore) have done so for years, and from 16 February 2026 new CINs also use `MR` (Mumbai II), `ME` (Nagpur), `UW` (Uttar Pradesh II), `DC` (Delhi II) and `WR` (Kolkata II). A published count of October 2026 incorporations put those seven codes on 26% of new CINs. Without them a quarter of new numbers from those states read as having no state at all, which is the kind of false "invalid" this project is meant to avoid.
- **Company type codes.** Thirteen: the twelve above plus `PLN`, which every sample I found attaches to a Nidhi company.
- **The `00` industry code.** Some older CINs carry `00` where no industry code was recorded (`U00389BR1981PTC002639`, 1981). It is accepted and described as "no industry code recorded" rather than rejected.
- **NIC divisions.** NIC 2008 and NIC 2004 division titles, both from the MoSPI classification documents.

## Checked against real numbers

Beyond the fixtures below, the checker was run over **4,583 CINs MCA has actually issued**, collected from 27 registrar listings and fifteen incorporation dates between 1981 and December 2026. One came back invalid, and it should: `U99999MH9999PLC009974` carries the year 9999, so it is a bad record rather than a company. Everything else passed, including every code in the tables.

The fixtures the tests use, each chosen to exercise something:

| CIN | What it exercises |
| --- | --- |
| `L17110MH1973PLC019786` | Listed public company, 1973, Maharashtra |
| `U62013MH2023PTC411571` | Newer CIN, NIC 2008 division 62 |
| `U40101UP1980SGC005065` | NIC 2004 division 40, state government company |
| `U45200MH1998PTC115123` | Division 45, which means two different things |
| `U49231CT2025PTC019145` | Chhattisgarh printed as `CT` |
| `U40100LH2021PTC011284` | Ladakh printed as `LH` |
| `U62013OD2023PTC042858` | Odisha printed as `OD` |
| `U74909UT2025PTC020164` | Uttarakhand printed as `UT` |
| `U56102TS2026PTC209530` | Telangana printed as `TS` |
| `U62099ME2026PTC474328` | Nagpur printed as `ME` |
| `U85500UW2026PTC250914` | Uttar Pradesh II printed as `UW` |
| `U27100WR2026PTC294389` | Kolkata II printed as `WR` |
| `U65990MH2020PLN343638` | A Nidhi company, typed `PLN` |
| `U00389BR1981PTC002639` | `00` where no industry code was recorded |
| `AAA-1234` | An LLPIN, which carries no state or year |

## Run it

```bash
npm start          # python3 -m http.server 8000, then open localhost:8000
npm test           # 45 tests, node --test, no dependencies
```

The page is an ES module, so it has to be served over http, not opened as a file. Any static server works. There is no build step because there is nothing to build.

## Files

```
index.html            the page
assets/styles.css     all styling
assets/validator.js   the format rules and code tables, no DOM
assets/csv.js         the downloadable spreadsheet, no DOM
assets/app.js         rendering and copy
tests/                node --test suites for validator.js and csv.js
ai-chats/             exported AI chat logs, unedited
docs/                 screenshots used above
```

`validator.js` and `csv.js` have no DOM dependency, which is why they can be tested directly under Node. `app.js` is the only file that touches the page.

## Limits, stated rather than hidden

- Structure only. No MCA lookup, so existence, status, capital and directors are out of scope.
- A CIN does not prove the company is still on the register, and a CIN that was correct when issued can be superseded after a change of class, state or listing status.
- The industry code is described at division level. The full five-digit sub-class list is not embedded; a division that exists with an unusual sub-class is described only to division.
- Codes are the ones in `validator.js`. If MCA adds a company type or changes a state code, that file is the one place to change.
- A CIN changes when a company's listing status, state or class changes, so an old number on an old document can be genuine and out of date at the same time.

## Sources

MCA has not published a formal public specification of the CIN, so the parts and codes are as they appear on numbers MCA has issued, cross-checked across sources:

- Structure and the twelve company type codes, CA Rahul Kunwar, TaxGuru: https://taxguru.in/company-law/corporate-identity-number-cin-structure-cin.html
- State codes and ROC jurisdictions, CS Pratik K Shah: https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/
- No check digit in a CIN, an independent validator's own note: https://validatelist.com/validate/cin/india/ and the `indycheck` crate: https://docs.rs/indycheck/latest/indycheck/cin/fn.validate_cin.html
- No published MCA specification, and the caveat that a CIN changes when listing status, state or class changes: https://ofinlegal.com/tools-calculators/cin-llpin-lookup/
- LLPIN format and sequential letters: https://www.indiafilings.com/llp-registration/registration-number
- NIC 2008 and NIC 2004 division structures, Ministry of Statistics and Programme Implementation: https://mospi.gov.in/
- Registrar codes and the 16 February 2026 change, with the state-by-state table: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- Share of new CINs carrying the newer codes, counted from October 2026 incorporations: https://dev.to/datadaemon/how-many-companies-were-registered-in-india-in-october-2026-17622-new-companies-by-state-type-2h9b
