"""Rebuild image-sources.html from docs/photo-credits.json.

Run from the project root:  python tools/build-credits.py
"""
import html
import json

rows = json.load(open("docs/photo-credits.json", encoding="utf8"))

cards = []
for name in sorted(rows):
    r = rows[name]
    author = html.escape(r["author"]) if r["author"] else "Author listed on the source page"
    source = (
        f'<p><a href="{html.escape(r["license_url"])}">{html.escape(r["license"])}</a></p>'
        f'<p><a href="{html.escape(r["page"])}">Original photo</a></p>'
        if r["page"]
        else ""
    )
    cards.append(
        f'<article><img src="assets/parts/{name}.webp" alt="" width="160" height="120" loading="lazy">'
        f'<div><h2>{name.replace("-", " ").title()}</h2>'
        f'<p>{author}</p>'
        f'{source}'
        f'<p class="edit">{html.escape(r["edit"])}</p></div></article>'
    )

page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RePart photo credits</title>
<link rel="icon" href="assets/brand/favicon.svg?v=2" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/fonts.css">
<style>
  :root {{ --orange-text: #c43d0a; --ink: #111; --body: #444; --border: #d9d9d9; }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; font: 400 16px/1.6 Almarai, Tahoma, sans-serif; color: var(--ink); -webkit-tap-highlight-color: transparent; }}
  main {{ max-width: 1000px; margin: 0 auto; padding: 32px 20px 64px; }}
  .back {{ color: var(--orange-text); font-weight: 600; text-decoration: none; }}
  h1 {{ font: 700 36px/1.2 Almarai, Tahoma, sans-serif; margin: 20px 0 12px; }}
  .intro {{ max-width: 720px; color: var(--body); }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 16px; margin-top: 28px; }}
  article {{ display: flex; gap: 16px; padding: 12px; border: 1px solid var(--border); border-radius: 12px; }}
  article img {{ width: 160px; height: 120px; border-radius: 8px; object-fit: cover; flex-shrink: 0; background: #f4f3f0; -webkit-user-drag: none; }}
  h2 {{ margin: 0 0 4px; font-size: 18px; }}
  p {{ margin: 2px 0; font-size: 16px; }}
  .edit {{ color: var(--body); }}
  a {{ color: var(--orange-text); }}
  @media (max-width: 520px) {{ .grid {{ grid-template-columns: 1fr; }} article {{ flex-direction: column; }} article img {{ width: 100%; height: auto; aspect-ratio: 4 / 3; }} }}
</style>
</head>
<body>
<main>
  <a class="back" href="./">← Back to RePart</a>
  <h1>Photo credits</h1>
  <p class="intro">The part photos on this site come from Wikimedia Commons or another source that allows reuse, under the licence shown. The yard and auction pictures were edited or made with an AI tool, as noted under each one. The photos show the type of part only: they do not identify a listed item or confirm that it fits a vehicle. For most photos the background was removed and the part placed on a plain studio background; the edits are listed under each photo. Photos under a ShareAlike licence stay under that licence. No photographer endorses RePart.</p>
  <section class="grid">
    {chr(10).join(cards)}
  </section>
</main>
</body>
</html>
"""
open("image-sources.html", "w", encoding="utf8").write(page)
print("image-sources.html written,", len(rows), "photos")
