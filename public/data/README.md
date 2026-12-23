# Data files

Source: Gherbal Initiative customs register, https://elgherbal.org/en/customs, copied on
22 December 2026. Amounts are in US dollars and weights in kilograms. 2026 is a partial year.

`src/lib/decode.js` turns the packed rows below into named records.

A **year row** is `[year, imports, exports, importsKg, exportsKg]`. Weights are 0 before 2016.

## Loaded first

| File                 | One entry per           | Contents                                                          |
| -------------------- | ----------------------- | ----------------------------------------------------------------- |
| `meta.json`          | (single object)         | Lebanon's yearly totals, size of the flag image, and which register file holds each chapter and country |
| `countries.json`     | partner                 | `id`, `iso2`, `name`, `flagIndex` (-1 = no flag), `region`, `years` (year rows from 2011) |
| `chapters.json`      | HS2 chapter             | `code`, `name`, `description`                                     |
| `headings.json`      | HS4 heading             | `code`, `name`, `description`, `years` (year rows from 2011)      |
| `map-shapes.json`    | place on the map        | `iso2`, `name`, `path` (SVG path, or null for tiny places), `center` |
| `barely-traded.json` | place under $1M         | Totals for 2011–2025 and notes; see below                         |

## Arabic pages only

| File                  | Contents                                                                      |
| --------------------- | ----------------------------------------------------------------------------- |
| `ar/goods-names.json` | `{ "chapters": { code: name }, "headings": { code: name } }`: Arabic names of all 98 HS2 chapters and 1,215 HS4 headings. Short everyday names, not the official customs wording |

## Loaded later

| File                            | Contents                                                             |
| ------------------------------- | -------------------------------------------------------------------- |
| `tariff-lines.json`             | HS8 lines: `code`, `name`, `years` (year rows from 2016)             |
| `partner-headings-value.json`   | Trade by partner and HS4 heading, in dollars                         |
| `partner-headings-weight.json`  | The same in kilograms, loaded when someone chooses Weight            |
| `register/by-chapter/*.json`    | The full register by good. A file holds one or more chapters         |
| `register/by-country/*.json`    | The full register by partner. A file holds one or more countries     |

These are packed to stay small. Years count from 2016, so 0 means 2016 and 10 means 2026.

```
partner-headings-*.json   [hsCode, [[countryId, year, imports, exports, year, imports, exports, ...], ...]]
register/by-chapter       [hsCode, [[countryId, year, imports, exports, importsKg, exportsKg, year, ...], ...]]
register/by-country       [countryId, [[hsCode, year, imports, exports, importsKg, exportsKg, year, ...], ...]]
```

## Extra fields in `barely-traded.json`

| Field                              | Meaning                                                            |
| ---------------------------------- | ------------------------------------------------------------------ |
| `status`, `isState`                | What kind of place it is                                           |
| `largestYear`, `largestYearTotal`  | The year with the most trade                                       |
| `yearsRecorded`                    | Years with an entry, out of 15                                     |
| `portalTotal`                      | The portal's own figure, only where it differs; 0 = not listed     |
| `added2026`                        | Trade in early 2026, only where it takes the place past $1M        |
| `uninhabited`                      | Nobody lives there                                                 |
