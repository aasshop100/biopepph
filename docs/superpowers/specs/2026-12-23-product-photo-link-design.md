# "Product Photos" hero button — design

**Date:** 2026-12-23
**Status:** approved by Lester

## The ask

The hero's **Shop Now →** button is **replaced** by **Product Photos →**, which opens the
Google Drive folder holding the product photos. Not per card — one button, one folder.

## What it is

`index.html:169`, inside `.hero-actions`:

```html
<a href="https://drive.google.com/drive/folders/1tE3K5RCFjAugn58TweUvU0fP_6uPyKlS"
   class="btn-primary" target="_blank" rel="noopener">Product Photos →</a>
```

- Same `.btn-primary` class, so the pink pill, hover lift and the 375px padding override at
  `style.css:2558` all carry over unchanged. **No CSS change.**
- No JS touches `.hero-actions` or `.btn-primary` — verified by grep. **No `script.js` change,
  so no cache-bust is needed.** (`index.html` is not `?v=`-bustable anyway; it rides its own
  ~10-minute GitHub Pages cache.)
- `target="_blank" rel="noopener"`. A plain anchor is deliberate: Messenger's in-app browser
  blocks `window.open` but follows an anchor. If it opens in the same webview rather than a new
  tab, the cart survives in `localStorage`.

## The folder

`PRODUCT PHOTOS` — `1tE3K5RCFjAugn58TweUvU0fP_6uPyKlS`

**Verified publicly viewable on 2026-12-23**: fetched logged-out with curl and got the file
page, with no sign-in redirect and no "Request access". 24 images, all ~1254px square,
named by product (e.g. `GTT TAD 600MG`, `T30 - CHONGSAN`, `KPV 10MG`).

**If the folder's sharing is ever set back to Restricted, the button sends every buyer to a
request-access screen.** Nothing on the site can detect that — it is a Drive setting and
belongs to whoever edits the folder.

Photos may be added, replaced or deleted freely: the button points at the **folder**, not at
individual files, so none of that needs a code change or a push. That is the whole reason this
beats per-card file links.

## What this deliberately is NOT

The first design (per-card `Product Photo` links fed by a new `Photo Link` column on the
Catalog tab) was **dropped on 2026-12-23** in favour of this. Recorded so nobody rebuilds it by
accident:

- No new Catalog column, no `catalogFromCSV` change, no `applyCatalog` change.
- No per-card or per-manufacturer links, and nothing rendered on the cards at all.
- `.pcard-img` stays at 0px sitewide, as today. The 2.8 MB of unused card images remains a
  separate open item.

## The trade-off Lester accepted

Shop Now was the hero's only call to action and scrolled to the product grid. Replacing it
means the hero's single button sends visitors **off-site to Drive** instead of down to the
products, and in an in-app browser returning is not always easy. He was shown the option of
keeping both buttons side by side — `.hero-actions` is a centred flex row and takes a second
button for free — and chose to replace.

## Verification

On localhost, served over HTTP:

1. Hero reads **Product Photos →**, styled identically to the old button.
2. Clicking it opens the Drive folder in a new tab.
3. 375px — button not clipped, hero text still on three lines.
4. Console clean.
5. `node check-consistency.js` still PASSES (no product data changed).

Builder tab is **not** affected — it holds product wording, and this is a hero button. No
regeneration needed.

Then: Lester's go-ahead, merge to `master`, push, verify live with a `?cb=` buster, README
changelog, memory-card bullet.
