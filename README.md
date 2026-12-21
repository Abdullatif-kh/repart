<div align="center">

<img src="assets/brand/logo.png" alt="RePart" width="220">

**A marketplace for used car parts that shows the part, its condition and its price before you make the trip.**

An interactive design exploration in Arabic and English: search by part number or VIN, compare photos and condition grades, find a yard, sell a part or a damaged car.

[**Open the site**](https://abdullatif-kh.github.io/repart/)

</div>

![Browsing parts: studio photos, condition grades, prices and sellers](docs/screenshots/02-browse.webp)

## The idea

Finding a used part in Saudi Arabia usually means calling around, driving between yards and discovering on arrival that the part is not the one you were told about. Someone needs an AC connector for a 2009 Ford Expedition, searches for days, and goes back to the seller with the high price because nothing else was clear enough to trust.

RePart explores a different starting point: **the part you can see**. Every listing shows a photo, the part number, a condition grade, the price, the city and the seller up front, so the comparison happens before the trip, not after it. I imagined the marketplace end to end (buyers, yards, sellers, damaged-car auctions, yard packages and a small staff workspace) and designed and built every screen of it.

This is a front-end design project. The listings, prices, yards and ratings are illustrative sample data, and nothing is actually bought or sold. See [Limits](#limits).

## What you can do

| Area | What it does |
|---|---|
| **Find parts** | Browse 36 listings. Filter by make, model, year, city, category, condition and price. Search by part name, part number or VIN |
| **Your car** | Enter a VIN (decoded with the public NHTSA service, with a manual fallback) or pick make, model and year. Results are narrowed to what the car could take. A VIN identifies a vehicle; it never claims a part fits |
| **Part page** | Large photo, reference number, condition grade and notes, the vehicles it is listed for, the fee you would pay, the seller, and a request button |
| **Save and compare** | Save parts for later and compare up to three side by side |
| **Yards** | Five sample yards with their cities, makes, stock and illustrative ratings. Reviews saved on your device |
| **Sell a part** | Three routes: keep it with you (5% after sale), store it with RePart (10% after sale) or request a buying offer (subject to inspection). The estimate updates as you type |
| **Sell a damaged car** | Describe the damage, add photos and pick an inspection date |
| **Auctions** | Damaged-car auctions with a report before the bid, a live countdown and bid validation |
| **Yard packages** | Three sizes (399, 699 and 1,199 SAR a month) with listing and visit limits |
| **Staff and warehouse** | A sample workspace for visit routes, stock updates and warehouse intake |

## How it is designed

### Photographs that can be compared

A marketplace lives or dies on its photographs, and stock photos of car parts arrive on every background imaginable: gravel, a red tablecloth, an engine bay. Side by side they look like twenty different shops.

Each photo was cut out and placed on one shared warm-grey studio background with a soft contact shadow, so the grid reads as one catalogue and the eye compares the parts, not the backdrops. The five photos that show a part in place (an engine, two headlamps, a compressor and the auction car) are cropped tightly instead, because cutting them out would remove the evidence. Every photo is credited, with its licence and how it was edited, on the [credits page](image-sources.html).

![Before and after: the same parts as found and on the studio background](docs/photo-treatment.webp)

### Identity

The visual identity is the supplied RePart artwork: an orange rounded R, an off-black wordmark and white space. The logo is used as artwork and never retyped or recoloured.

| Role | Colour |
|---|---|
| Signal orange, actions | `#FF5A1F` |
| Orange for small text (5.2:1 on white) | `#C43D0A` |
| Ink, headings | `#111111` |
| Body text | `#444444` |
| Surface | `#F5F5F4` |
| Success, warning, error | `#176B4D`, `#8A5700`, `#B42318` |

Orange is for actions, on black text, and the rest is white and neutrals. A status always carries a word as well as a colour. Type is Archivo for English headings, Inter for English text and Almarai for Arabic, all self-hosted.

### Clear before clever

- **No invented proof.** No fake reviews, no invented partners, no warranty or compliance claims. Ratings are labelled illustrative, and a VIN lookup is described as identifying a vehicle, not confirming a fit.
- **One route, one fee.** Every sale uses exactly one transaction route, so fees never stack: a buyer fee at a yard (3%, between 5 and 75 SAR), 5% or 10% for a seller, 5% for an auction winner (between 500 and 2,500 SAR).
- **Honest estimates.** The sell page shows what you would receive before you commit, and a direct-buy offer says it depends on inspection.

### Two languages, properly

Arabic is not a translation bolted on: every page and state exists in both languages, the layout mirrors right to left, part numbers and prices stay left-to-right inside Arabic text, and the language switch keeps you on the same page.

### Built for the phone in your hand

Most buyers will meet this on a phone, in a yard. All text is at least 14 px, tap targets are checked automatically, there is a bottom navigation bar on small screens, the filters fold away behind a button, and tapping never flashes the browser's blue highlight. After the first visit an offline cache keeps the whole site, photos included, available without a connection.

![The site on phone-sized screens, in English and Arabic](docs/screenshots/09-phones.webp)

## Screens

| | |
|---|---|
| ![Home](docs/screenshots/01-home.webp) | ![Part page](docs/screenshots/03-part.webp) |
| **Home.** Search first, then categories and parts. | **Part.** Photo, grade, price, fee and seller. |
| ![Selling a part](docs/screenshots/04-sell.webp) | ![Damaged-car auction](docs/screenshots/05-auctions.webp) |
| **Sell.** Three routes and a live estimate. | **Auctions.** A report before the bid. |
| ![Yard packages](docs/screenshots/06-plans.webp) | ![A yard page](docs/screenshots/08-yard.webp) |
| **Packages.** Three sizes for yards. | **Yard.** Stock, makes and illustrative ratings. |

![The home page in Arabic, right to left](docs/screenshots/07-home-ar.webp)

## Run it

It is plain HTML, CSS and JavaScript with no build step and no server code.

```bash
git clone https://github.com/Abdullatif-kh/repart.git
cd repart
python -m http.server 8000
```

Open http://localhost:8000. Everything you do (saved parts, comparisons, requests, bids) is stored in your browser only, and the account page has a reset.

| Link | Opens |
|---|---|
| `?lang=en` or `?lang=ar` | The site in a language |
| `#parts`, `#part/p1`, `#yards`, `#sell`, `#auctions`, `#plans` | A page directly |

## Project layout

```
├── index.html                The page
├── image-sources.html        Credits for every photograph
├── sw.js                     Offline cache
├── assets/
│   ├── css/                  styles.css, fonts.css
│   ├── js/app.js             Pages, filters, forms, fee calculators, VIN lookup
│   ├── js/catalogue.js       The 36 sample listings and 5 sample yards, in both languages
│   ├── parts/                Part photographs (1200 × 900, WebP)
│   ├── brand/                Logo, reversed logo and app icon
│   └── fonts/                Archivo, Inter and Almarai (WOFF2) with their licences
├── docs/                     Screenshots, the photo treatment and the photo credits data
└── tools/
    ├── layout-check.html     Opens every page at 9 screen sizes in both languages and reports sideways scrolling, text under 14 px, broken pictures and small tap targets
    └── build-credits.py      Rebuilds image-sources.html from docs/photo-credits.json
```

To add a part, add an entry to `assets/js/catalogue.js` and a 1200 × 900 photo to `assets/parts/`, then add its credit to `docs/photo-credits.json` and run `python tools/build-credits.py`.

## Limits

- It is a design exploration, not a live service. There is no backend, no accounts and no payment; requests, bids and offers only update your own browser.
- Listings, part numbers (RP-00001 and so on), prices, yards and ratings are illustrative. Yard names are examples, not real businesses.
- Photographs show the type of part. They do not identify a listed item or confirm that it fits a car.
- VIN decoding calls the public NHTSA API and needs a connection; the manual car picker works offline.
- The RePart name and artwork in `assets/brand` are not covered by the code licence.

## Credits and licence

Part photographs come from Wikimedia Commons and other sources that allow reuse; each keeps its own licence, listed with its author and edits on the [credits page](image-sources.html). Fonts are under the SIL Open Font License.

The code is released under the [MIT licence](LICENSE). Designed and built by Abdullatif Al-Khanbashi.
