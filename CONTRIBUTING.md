# Contributing

Ideas, corrections and pull requests are welcome. RePart is plain HTML, CSS and JavaScript: there is nothing to install and nothing to build.

## Start

```bash
git clone https://github.com/Abdullatif-kh/repart.git
cd repart
python -m http.server 8000
```

Open http://localhost:8000. The [diagrams](docs/diagrams/README.md) are the quickest way to understand how it fits together.

## Where things are

| To change | Open |
|---|---|
| A page, a form or a fee | `assets/js/app.js` |
| Movement, loading and photos | `assets/js/motion.js` |
| Full screen photos | `assets/vendor/photoswipe/`, the unchanged PhotoSwipe 5.4.4 files |
| Sample parts and yards | `assets/js/catalogue.js` |
| What is published, and where | `wrangler.jsonc` and `.assetsignore` |
| How it looks | `assets/css/styles.css` |

## What every change keeps

- **Both languages.** Text is written as `T("English", "العربية")`. Check the page from right to left as well.
- **Phones first.** Text is at least 16 px, and anything to tap is at least 44 px.
- **Honest content.** No invented reviews, partners, guarantees or numbers. RePart is a prototype and says so.
- **Photos you may use.** Add the source and licence to `docs/photo-credits.json`, then run `python tools/build-credits.py`. Hide faces and number plates. Save a 1200 px copy, and a 640 px copy with `-small` in its name.
- **The logo stays as it is.**
- **Less motion.** New movement must also work for people who turned motion off on their device.

## Before a pull request

1. Open `http://localhost:8000/tools/layout-check.html` and wait for "NO PROBLEMS". It opens every page at eleven sizes in both languages.
2. Run `python tools/version.py check`.
3. Add a line under Unreleased in [CHANGELOG.md](CHANGELOG.md). [VERSIONING.md](VERSIONING.md) says which number the change needs.
4. If a flow, a state or a stored field changed, change its diagram too.

Never commit keys, passwords or personal data.
