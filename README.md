<div align="center">

<img src="assets/brand/logo.png" alt="RePart" width="220">

**A marketplace for used car parts that shows the part, its condition and its price before you make the trip.**

A working front-end prototype in Arabic and English, built to test a business idea with real customers and a real yard owner: search by part number or VIN, compare photos and condition grades, find a yard, sell a part or a damaged car, and a workspace for the yard owner.

[**Open the site**](https://abdullatif-kh.github.io/repart/)

</div>

![Browsing parts: studio photos, condition grades, prices and sellers](docs/screenshots/02-browse.webp)

## Where this came from

RePart is a **design exploration**: pick a problem in a real market, research it properly, and shape a product around it. I designed and built an interactive prototype of the whole product, because an idea about a *marketplace* is much easier to judge, and to argue about with a customer, when you can click through it.

It is a prototype rather than a finished product: the smallest thing that lets you test the idea. It was built to put in front of prospective buyers and a yard owner, so the screens stay simple and every step says what it costs and what happens next. It is not a live service. See [Limits](#limits).

## The problem

Finding a used part in Saudi Arabia usually means calling around, driving between yards and discovering on arrival that the part is not the one you were told about. Someone needs an AC connector for a 2009 Ford Expedition, searches for days, pays people to look in another city, and in the end goes back to the local seller with the high price, because nothing else was clear enough to trust. The part was in the same city all along; he just could not see it.

A yard sees 20 to 60 visitors a day and about 10 of them buy. New cars are written in a paper notebook and parked, and the customer searches inside the cars himself, 15 to 20 minutes per part. In a small survey of car owners (14 answers, so treat it as a signal, not proof), 43% spent more than three hours finding one part, 71% visited three or more yards, about 93% phoned before going, and 93% wanted one online place for it. The features they asked for most were clear photos (79%) and accurate specifications (71%).

RePart explores a different starting point: **the part you can see**. Every listing shows a photo, the part number, a condition grade, the price, the city and the seller up front, so the comparison happens before the trip, not after it.

## The market

The research behind the idea (about 20 apps and websites studied, more than 330 app-store reviews read, 150+ sources on how the trade works in the US, UK, Germany, the wider EU and the Gulf) put the opportunity in numbers:

| Fact | Number | Source and caveat |
|---|---|---|
| Registered vehicles in Saudi Arabia | **15.88 million** at the end of 2024 (+7% in a year); about 1.03 million new registrations | GASTAT. The largest fleet in the Gulf |
| Used cars sold per year | About **1.2 million**, worth roughly **80 billion SAR** | Al-Watan report (2023). Other firms count up to 1.6 million sales a year |
| Spare-parts market | About **21 billion SAR** (2019); research firms put it at $5.4 to $6.3 billion in 2025 | SIDF via Al-Watan; Mordor, TechSci, IMARC. The firms disagree a lot |
| Used-parts market | About **13 billion SAR** | Traders quoted in 2015, so old |
| Licensed scrapyard centres | About **1,400**; one Riyadh district alone has 1,000+ shops | Absher via Almuraba (2023) |
| Accidents | Najm handles **10,000 to 14,000 a day**, up 15% in 2025 | Al Eqtisadiah, Saudi Gazette |
| Insured vehicles | **11 million**, on 84.3 billion SAR of premiums | Insurance Authority |
| Cars scrapped per year | 250,000+, mostly informally | One industry estimate, unverified |
| Parts price outlook | Up to 25% higher, with demand for refurbished parts rising | Saudi Auto, March 2026 |

Some of these figures are old or come from a single source, and market firms differ widely, so they are a sense of scale and not a forecast. The same trade is a large organised industry abroad (in the US more than 9,000 recyclers and about $32 billion a year), while here it is still mostly informal and undigitised. That gap is the point.

## Why RePart is different

The most useful research was reading what users of the existing apps complain about, then designing against each complaint.

| Existing apps and sites | What users hate | What RePart does instead |
|---|---|---|
| Speero, Tashleeh Part, Tashleeh Pro (pay a 10 to 45 SAR fee to search or quote) | Paying before the search, and losing the money when nothing is found. By far the most common complaint | **Search is free**; a fee exists only after a completed sale |
| Tashleeh Master (runners search for you) | Prices two to five times the yard price (a 2011 Camry door: 200 to 300 SAR in yards, 550 in the app) | The **yard's own price**, no middleman, and several yards compared side by side |
| Apps where yards list their own stock | Empty apps: yard workers are not tech users | **Field inspectors digitise each yard**; the yard owner does no data entry |
| Haraj (general classifieds, 4.7 stars) | Misleading ads, no part numbers, no fitment | **Part number, condition grade and notes** on every listing; a VIN identifies the car but never claims a fit |
| Quotes that take days | Slow, and one offer at a crazy price | Instant results because the stock is already listed |
| Orders cancelled after payment because the part was sold | Wasted trips | **Last-checked date** and a stock confirmation **before** you travel |
| Insurance auctions (about 285 cars per auction, 1,000 SAR fee, sold as-is) | No expert grading, buyers must travel to inspect | **Auctions with an inspector's report** before the bid, and a fixed end time |

Beyond parts from yards, the prototype covers three more services the research argued for: a **warehouse** for people and shops with unsold parts (kept at home for a 5% commission, or stored with RePart for 10%), a **sell-it-now** estimate for people who need cash, and **damaged-car auctions** for yards across the Kingdom. Jeddah is the first city, then Riyadh.

## What you can do

| Area | What it does |
|---|---|
| **Find parts** | Start from the car on the home page (tap the lights, the wheels, the engine), from three choices in order (make, model, year), from a part name or number, or from a VIN. Then narrow 36 listings by make, model, category, city, condition, price and year. Only choices that lead to a part are offered, and results show as a list or a grid |
| **Your car** | Enter a VIN (decoded with the public NHTSA service, with a manual fallback) or pick make, model and year. Results are narrowed to what the car could take. A VIN identifies a vehicle; it never claims a part fits |
| **Part page** | Large photo, reference number, condition grade and notes, the vehicles it is listed for, the fee and the total you would pay, the seller, a check against your car, and one button to contact the seller or offer another price |
| **Save and compare** | Save parts for later and compare up to three side by side |
| **Yards** | Five sample yards with their cities, makes, stock and illustrative ratings. Reviews saved on your device |
| **Sell a part** | Three short steps: the part, the price, your details. Keep it with you (5% after sale), store it with RePart (10% after sale) or request a buying offer (subject to inspection). The estimate updates as you type |
| **Sell a damaged car** | Three short steps: the car, its condition, and a day for the inspection |
| **Auctions** | Three sample damaged-car auctions, each with a report before the bid, its own countdown and quick bid steps |
| **Yard packages** | Three sizes (399, 699 and 1,199 SAR a month) with listing and visit limits |
| **Yard owner workspace** | Pick a yard, see the buyers asking for its parts, confirm stock or mark a part unavailable, mark it ready and complete the sale, and edit prices and stock |
| **Staff and warehouse** | A sample workspace for the visits, stock updates and warehouse intake that RePart's own field staff would run |

## How it is designed

### Familiar from the first visit

The layout comes from opening eleven sites that sell cars or parts and noting what each one makes easy.

| Seen on | Used here |
|---|---|
| Haraj | Listings as rows on a phone, and an add button in the middle of the bottom bar |
| Speero, Autodoc, BE FORWARD | Make, model and year chosen in order, with the later steps closed until the earlier one is set, and a car that stays with you on every parts page |
| Syarah, Motory, OpenSooq | A calm first screen with one search card, then a few large choices |
| eBay, RRR | Whether the part is listed for your car, a condition word that explains itself, the full price with the fee, making an offer |
| Copart, Cars & Bids | Time left on the photo, and the bid and the clock together at the top of the auction |

On a phone, the price and the main button stay just above the bottom bar on the part and auction pages. Prices use the official Saudi riyal sign, to the left of the number in both languages.

### Photographs that can be compared

A marketplace lives or dies on its photographs, and stock photos of car parts arrive on every background imaginable: gravel, a red tablecloth, an engine bay. Side by side they look like twenty different shops.

Each photo was cut out and placed on one shared warm-grey studio background with a soft contact shadow, so the grid reads as one catalogue and the eye compares the parts, not the backdrops. The photos that show a part in place (an engine, two headlamps and a compressor) are cropped tightly instead, because cutting them out would remove the evidence. The auction Hilux starts from a real, freely licensed photo of a crash: an AI tool moved the car into a dismantling yard and made the closer view and the view of the back. The clean car on the home page is a real photo by NAM CZ on Unsplash, cut out of its street. The other two auction cars and the yard on the yards page were made with an AI tool. The report describes only what the pictures show. Every photo is credited, with its licence and how it was edited, on the [credits page](image-sources.html).

![Before and after: the same parts as found and on the studio background](docs/photo-treatment.webp)

### Identity

The visual identity is the supplied RePart artwork: an orange rounded R, an off-black wordmark and white space. The logo is used as artwork and never retyped or recoloured.

| Role | Colour |
|---|---|
| Signal orange, actions | `#FF5A1F` |
| Orange for text | `#B83808` |
| Ink, headings | `#15181C` |
| Body text | `#3D434A` |
| Surface | `#F3F4F6` |
| Success, warning, error | `#14664A`, `#7A4B00`, `#A92117` |

Orange is for actions, on black text, and the rest is white and neutrals. A status always carries a word as well as a colour. Type is Almarai in both languages, self-hosted, so switching language keeps the same voice.

### Clear before clever

- **No invented proof.** No fake reviews, no invented partners, no warranty or compliance claims. Ratings are labelled illustrative, and a VIN lookup is described as identifying a vehicle, not confirming a fit.
- **One route, one fee.** Every sale uses exactly one transaction route, so fees never stack: a buyer fee at a yard (3%, between 5 and 75 SAR), 5% or 10% for a seller, 5% for an auction winner (between 500 and 2,500 SAR).
- **Honest estimates.** The sell page shows what you would receive before you commit, and a direct-buy offer says it depends on inspection.

### Two languages, properly

Arabic is not a translation bolted on: every page and state exists in both languages, the layout mirrors right to left (drop-down arrows, hints and arrows included), part numbers and prices stay left-to-right inside Arabic text, and the language switch keeps you on the same page.

### Built for the phone in your hand

Most buyers will meet this on a phone, in a yard. All text is at least 16 px, tap targets are checked automatically, the bottom bar stays in one place on every page, photos keep their whole shape, the filters open as a full page with the number of results on the button, and tapping never flashes the browser's blue highlight. Car photos slide under the finger, and any photo opens full screen to pinch and swipe. After the first visit an offline cache keeps the whole site, photos included, available without a connection.

### Quick to open, smooth to move

| | |
|---|---|
| **Loading screen** | The RePart mark is drawn as the first photos arrive, so nobody watches an empty page. It leaves after five seconds at most, even on a weak connection |
| **Small copies** | Cards load a 640 px copy of each photo. The large one starts loading when a card is touched |
| **Page changes** | The photo on a card grows into the photo of its page and returns on the way back, to the same place in the list. The bars at the top and bottom hold still |
| **Weak connections** | A photo that did not arrive is asked for again by itself |
| **Less motion** | People who ask their device for less motion get simple fades |

The movement uses what browsers already have (View Transitions and scroll snapping). The one library is [PhotoSwipe](https://photoswipe.com), for full screen photos, and it is fetched after the first screen is ready.

![The site on phone-sized screens, in English and Arabic](docs/screenshots/09-phones.webp)

## Screens

| | |
|---|---|
| ![Home](docs/screenshots/01-home.webp) | ![Part page](docs/screenshots/03-part.webp) |
| **Home.** Tap a place on the car, or choose make, model and year. | **Part.** Photo, grade, price, fee and seller. |
| ![Selling a part](docs/screenshots/04-sell.webp) | ![Damaged-car auction](docs/screenshots/05-auctions.webp) |
| **Sell.** One step at a time. | **Auctions.** A report before the bid. |
| ![Yard packages](docs/screenshots/06-plans.webp) | ![A yard page](docs/screenshots/08-yard.webp) |
| **Packages.** Three sizes for yards. | **Yard.** Stock, makes and illustrative ratings. |
| ![Yard owner workspace](docs/screenshots/10-yard-owner.webp) | ![The home page in Arabic, right to left](docs/screenshots/07-home-ar.webp) |
| **Yard owner.** Buyer requests to confirm, decline or complete. | **Arabic.** The same pages, mirrored right to left. |

## How it works, in diagrams

Drawn from the code as it works today. The [diagrams page](docs/diagrams/README.md) has all of them, with the sequences for reading a VIN, bidding and the first visit.

**Who uses it, and for what**

| Buyers and sellers | The trade |
|---|---|
| ![Use cases of buyers and private sellers](docs/diagrams/use-cases-people.webp) | ![Use cases of yard owners and RePart staff](docs/diagrams/use-cases-trade.webp) |

**Buying a part, from the search to the collection**

![Sequence diagram: buying a part](docs/diagrams/sequence-buy.webp)

**The states of a buyer's request**

![State diagram: a buyer's request](docs/diagrams/state-order.webp)

**The pages**

![Site map](docs/diagrams/site-map.webp)

**The data**

![Class diagram](docs/diagrams/classes.webp)

**The parts of the site**

![Architecture](docs/diagrams/architecture.webp)

## Business model

Searching is free. A fee exists only after a completed sale, and every sale uses one route.

![Who pays RePart, and how much](docs/diagrams/business-model.webp)

The [business model page](docs/business-model.md) has every fee with worked examples, how the interface carries the model, and what is still unproven.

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
| `#parts`, `#part/p1`, `#yards`, `#sell`, `#auctions`, `#plans`, `#owner` | A page directly |

## Project layout

```
├── index.html                The page
├── image-sources.html        Credits for every photograph
├── sw.js                     Offline cache
├── assets/
│   ├── css/                  styles.css, fonts.css
│   ├── js/app.js             Pages, filters, forms, fee calculators, VIN lookup
│   ├── js/motion.js          Loading screen, page changes, photos and touch
│   ├── js/catalogue.js       The 36 sample listings and 5 sample yards, in both languages
│   ├── parts/                Part photographs (1200 × 900 and a 640 × 480 copy, WebP)
│   ├── vendor/photoswipe/    PhotoSwipe 5.4.4 with its licence
│   ├── brand/                Logo, reversed logo and app icon
│   └── fonts/                Almarai (WOFF2) with its licence
├── docs/
│   ├── diagrams/             Every diagram, as a picture and as text
│   ├── business-model.md     Fees, examples and open questions
│   └── screenshots/          The pictures on this page
└── tools/
    ├── layout-check.html     Opens every page at 11 screen sizes in both languages and reports sideways scrolling, text under 16 px, broken pictures and small tap targets
    ├── version.py            Checks the version, photos and links, and makes the next version
    └── build-credits.py      Rebuilds image-sources.html from docs/photo-credits.json
```

To add a part, add an entry to `assets/js/catalogue.js` with a 1200 × 900 photo and a 640 × 480 copy (`-small`) in `assets/parts/`. Put the photo's name in the list in `sw.js`, then add its credit to `docs/photo-credits.json` and run `python tools/build-credits.py`.

## Contributing

Ideas and corrections are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how to start and what every change keeps, [VERSIONING.md](VERSIONING.md) says which number a change needs, and [CHANGELOG.md](CHANGELOG.md) lists what changed.

## Limits

- It is a prototype for testing the idea, not a live service. There is no backend, no accounts and no payment; requests, bids and offers only update your own browser.
- Listings, part numbers (RP-00001 and so on), prices, yards and ratings are illustrative. Yard names are examples, not real businesses.
- Photographs show the type of part. They do not identify a listed item or confirm that it fits a car.
- VIN decoding calls the public NHTSA API and needs a connection; the manual car picker works offline.
- The RePart name and artwork in `assets/brand` are not covered by the code licence.

## Credits and licence

Part photographs come from Wikimedia Commons and other sources that allow reuse; each keeps its own licence, listed with its author and edits on the [credits page](image-sources.html). Fonts are under the SIL Open Font License, and PhotoSwipe is under the MIT licence.

The code is released under the [MIT licence](LICENSE). Designed and built by Abdullatif Al-Khanbashi.
