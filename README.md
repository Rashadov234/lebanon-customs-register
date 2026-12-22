# Lebanon customs register

An interactive site on Lebanon's imports and exports, 2011 to 2026, built with React and Vite.
It is a static site: there is no server and no database. All data is kept as JSON: the customs
figures in `public/data`, and the reference data the code builds on in `src/data`.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

1. Open this folder in VS Code (File > Open Folder).
2. Open a terminal (Terminal > New Terminal) and run:

```bash
npm install
npm run dev
```

3. Open the address it prints, usually http://localhost:5173. The page updates as you save files.

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Starts the site for development                   |
| `npm run build`   | Builds the finished site into `dist`              |
| `npm run preview` | Serves the finished build, to check it            |
| `npm run lint`    | Checks the code for mistakes                      |

## Put it on Vercel

**With GitHub:** push this folder to a repository, then choose Add New > Project on vercel.com and
import it. Vercel recognises Vite, so the suggested settings are right (build command
`npm run build`, output folder `dist`).

**Without GitHub:** run `npx vercel` in this folder and follow the questions. Run
`npx vercel --prod` to publish.

## Where things are

```
public/
  data/               the customs data; its formats are described in public/data/README.md
  img/flags.webp      every flag in one image
src/
  data/               reference data, built into the site (see "Reference data" below)
  main.jsx            starts the app
  App.jsx             chooses the page to show
  pages/
    home/             hero, filter bar, and the Partners and Map sections
    register/         The full register
    commodities/      Commodities: every HS2 chapter, opened down to HS8
    trend/            Trace a trend, with the year highlights
    barely/           Barely any trade
  components/         parts used on several pages: bar lists, year charts, search, side panel
  state/
    ExplorerContext       what the visitor chose: filters, open panel, register and trend settings
    CustomsDataContext    loads the data and offers it to components
  hooks/              reusable behaviour: routing, measuring, loading files, trade totals
  lib/                calculations and text formatting, with no React in them
  styles/             colours (tokens.css), element defaults and shared classes
```

Each component keeps its styles in a CSS file of the same name beside it.

## How it works

- **Records.** Every dataset becomes a list of records such as
  `{ hsCode, countryId, year, imports, exports, importsKg, exportsKg }`. The functions in
  `src/lib/records.js` filter, rank and add them up. Every total on the site comes from there.
- **Filters.** `filters` is always `{ direction, metric, year }`. A `null` year means all years.
- **HS codes.** They are text, because some start with zero. Their length is their level:
  2 = chapter, 4 = heading, 6 = subheading, 8 = tariff line.
- **Loading.** The first screen needs six small files. Larger ones load after it, or when someone
  opens a country or a good that needs them (`src/hooks/useJsonFile.js`). A hook returns `null`
  while its file is on the way.
- **Pages.** The address after `#` picks the page or section, such as `#register` or `#map`
  (`src/hooks/useHashRoute.js`).

## Common changes

| To change                          | Edit                                                   |
| ---------------------------------- | ------------------------------------------------------ |
| Colours of the design              | `src/styles/tokens.css`                                |
| Years covered, the data source     | `src/data/dataset.json`                                |
| Kinds of goods and their colours   | `src/data/good-kinds.json`                             |
| Regions and their colours          | `src/data/regions.json`                                |
| Chart colours and interface words  | `src/lib/constants.js`                                 |
| Shades on the map                  | `src/lib/map.js`                                       |
| Notes and size groups on "Barely any trade" | `src/data/barely-traded-notes.json`           |
| The figures                        | `public/data` (see its README)                         |

No figure is written into the code. Sentences that quote one, such as the home page headline, the
"Trace a trend" title, the register introduction and the footer, work it out from the data
(`src/lib/facts.js`), so they stay right when the data files change.

## Reference data

These files are read when the site is built, so a change needs `npm run build` (or `npm run dev`).

| File                              | Contents                                                        |
| --------------------------------- | --------------------------------------------------------------- |
| `dataset.json`                    | Source name and link; first year, first detailed year (weights, HS6, HS8, goods by country), and the partial last year; the region name for lines that are not countries |
| `good-kinds.json`                 | The six kinds of goods: `name`, `color`, and `lastChapter`, the last HS2 chapter of the kind |
| `regions.json`                    | Partner regions: `name` and `color`. The names match `region` in `public/data/countries.json` |
| `barely-traded-notes.json`        | `sizeBands` (`title`, `min`, `max` in dollars; `max` 0 = no trade), `leftOut` (places dropped after checking, and why), `noEntryReasons` and `extraNotes` (sentences for particular places, by ISO code) |

## Sources

Data: [Gherbal Initiative customs register](https://elgherbal.org/en/customs).
Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT). Typeface: Cairo, from Google Fonts.
