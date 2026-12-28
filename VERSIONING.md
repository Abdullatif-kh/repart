# Which version number is right?

RePart follows [Semantic Versioning 2.0.0](https://semver.org). A version has three numbers, `MAJOR.MINOR.PATCH`, and the change decides which one goes up. How much work it was does not matter.

## The three questions

Look at everything that changed since the last release and ask in this order. **Stop at the first yes.**

| | Question | If yes | From 1.4.2 to |
|---|---|---|---|
| 1 | Does something a visitor already has stop working? | **MAJOR** | `2.0.0` |
| 2 | Can people do something new? | **MINOR** | `1.5.0` |
| 3 | Is something repaired, faster or clearer, with nothing new to learn? | **PATCH** | `1.4.3` |
| | None of them: only documentation or tools | No release needed | `1.4.2` |

One release has one number, and the biggest change in it decides.

## What counts as "stops working"

- **Saved data:** what a visitor's browser keeps under `repart-state-v1` can no longer be read.
- **Links:** an address such as `#part/p1`, `#yards` or `?lang=ar` that was shared before no longer opens its page.

Everything else is internal and may change in any version: layout, names of functions and files, sample listings.

## Examples

| Change | Number |
|---|---|
| `#sell` gets another address, and the old one is not kept | MAJOR |
| Saved requests are stored in another form without converting the old ones | MAJOR |
| A new page, filter or language | MINOR |
| A fee limit changes | MINOR, and `docs/business-model.md` changes with it |
| A picture did not appear on one phone | PATCH |
| A clearer sentence on a button | PATCH |
| A diagram or the README | No release |

## Rules that always apply

1. A number goes up **by one**, and the numbers to its right return to zero.
2. They are whole numbers, not decimals: after `1.9.0` comes `1.10.0`.
3. **A published version is never changed.** If it has a mistake, publish the next PATCH.
4. Every version has an entry in [CHANGELOG.md](CHANGELOG.md).
5. The number lives in `sw.js`. A new number also tells returning browsers to fetch the new files, so every published change to the site needs one.
6. **Not sure between two?** Take the bigger one.

To try something before it is finished, use a test version such as `1.5.0-rc.1` in your own copy, then `1.5.0`.

## Making a version

```bash
python tools/version.py minor   # or major, patch
python tools/version.py check
```

The first command moves the lines under Unreleased into the new version and changes `sw.js`. The second one checks that nothing was forgotten.
