# "Product Photo" link on every card — design

**Date:** 2026-12-23
**Status:** approved by Lester, not yet implemented

## The ask

Every product card gets a clickable **Product Photo** line that opens the product's photo,
stored in Google Drive. **The photo itself is never shown on the card** — the buyer must click
the words to see it. The Drive folder is updated from time to time: photos are **replaced,
added and deleted**.

## Why a link and not an inline photo

`.pcard-img` has no height rule, so card photos already render at 0px sitewide (34px only when
they hold a Pre-Order badge or Sold Out overlay, via the `:has()` rule). A text link needs no
layout surgery and no new image hosting, and it keeps the ~2.8 MB of card images out of the
page load conversation entirely — that stays a separate open item.

## 1. Where the link lives — the sheet

A new **`Photo Link`** column on the `Catalog` tab, **column K**, on the **product row only**
(the row that carries a Product Name). Option rows leave it blank.

Column M is the 24px gutter and the help panel occupies `N1:P21`, so K and L are free.

**No existing reader needs to change.** The Node scripts and `Code.gs` all read `A2:J600`
(`lib-sheet.js`, `setup-builder-tab.js`, `reorder-catalog.js`, `readCatalog_()`), so they
ignore column K entirely — which is the desired behaviour, not a gap. The storefront does not
use those bounds at all: it parses the **published CSV**, which carries every column, and finds
`Photo Link` by header name. Only `catalogFromCSV` learns about the new column.

### The maintenance rules (these go in the help panel)

| In Drive | In the sheet |
|---|---|
| Photo **added** | Paste the Drive URL into column K on that product's row |
| Photo **replaced** by re-upload | Paste the **new** URL — a re-upload is a new file with a new link |
| Photo **replaced** via Drive's *Manage versions* | Nothing. The link is unchanged |
| Photo **deleted** | **Clear the cell.** The site cannot detect a dead link; it will keep sending buyers to "File not found" |

Every photo must be shared **Anyone with the link → Viewer**, or buyers land on Google's
request-access screen. The site cannot detect or fix this either.

A blank cell is the normal, correct state for a product with no photo: the card renders exactly
as it does today, with no link line at all.

## 2. How the site reads it

`catalogFromCSV` indexes columns by header **name** (`head.indexOf(name)`), so column K is read
by name and its physical position does not matter.

- `photoLink` is **optional** — it is NOT added to the `need` array. A CSV without the column
  must still load. (Adding it to `need` would make the whole catalog throw and fall through to
  the slow Apps Script path the moment the column is missing or renamed.)
- It is read on the **product** row, beside `Product Name` / `Stock` / `Sort Order`, not in the
  option branch.
- `applyCatalog()` assigns `prod.photoLink` from the sheet product, in the same place it applies
  price, stock, category and sort order.
- For `{ variants: {...} }` and `{ mfr: {...} }` cards, a site card maps to several sheet
  products. The link is taken from the **first mapped product that has one** — one card, one
  photo link. A per-manufacturer photo is explicitly out of scope.

### The Apps Script feed is deliberately not changed

`doGet` (the fallback catalog) will not carry `photoLink` until `Code.gs` is pasted again.
On a fallback load the link is simply absent from every card — cosmetic, nothing breaks, and
the published CSV is the primary path. Pasting `Code.gs` for this alone is not worth the risk
to the live order path; the field can ride along the next time it is pasted for another reason.

**This is a deliberate asymmetry, not an oversight.** Anyone auditing the two feeds should
expect it.

## 3. What it renders

A line in `.pcard-body`, between the description / options line and `.pcard-foot`:

> 📷 **Product Photo**

- **Built from JS, not `index.html`.** No per-product markup. This is the whole point: a new
  product gains its link with one paste in the sheet, with no code edit, no push and no
  cache-bust.
- Therefore it is **out of scope for the Builder tab** (that tab is wording, and this is a link)
  and for `check-consistency.js` (there is no `index.html` ↔ `PRODUCTS` pair to drift).
- The same link appears in the **product modal**, under the name.
- 📷 is **U+1F4F7**, Emoji 1.0 — safe on old Android per the tofu rule. (U+1F4F8 "camera with
  flash" is Emoji 1.0 too; anything newer is not.)
- It is a plain `<a href target="_blank" rel="noopener">`, **not** `window.open`. Messenger's
  in-app browser — where a large share of Biopep's buyers are — blocks `window.open`, but
  follows a real anchor. If it opens in the same webview rather than a new tab, the cart
  survives in `localStorage`.
- Clicking it must **not** open the product modal. The card's `onclick="openModal(...)"`
  handlers sit on `.pcard-img`, `.pcard-name` and the button, so the link is outside them —
  but `.pcard-body` is inside the card, so verify no ancestor handler swallows the click.

## 4. Safety

The cell is free text typed by a human into a spreadsheet, and the published CSV is fetched and
injected into the page. So:

- The value must parse as a URL, start with `https://`, and have hostname `drive.google.com` or
  `docs.google.com`. Anything else — a note, a bare filename, a `javascript:` URI — is ignored
  and the link does not render.
- The URL is assigned to the `href` **property**, never interpolated into `innerHTML`.
- A sheet cell must never be able to inject markup or script into the storefront. This is the
  first time sheet text becomes a *link* rather than a number or a label, so the check is new.

## 5. Verification

On localhost, served over HTTP, against the **live** sheet:

1. A product with a valid link → the line renders, opens the right photo.
2. A product with a blank cell → no line, card byte-identical to today.
3. A junk value in the cell (`not a url`, `http://evil.example`, `javascript:alert(1)`) → no
   line, no console error.
4. The modal shows the link too.
5. 375px — no overflow, card height still even across the grid row.
6. Clicking the link does not open the modal; clicking the card still does.
7. Console clean.

Then the standard **Definition of Done**: read the Builder queue first, regenerate the Builder
tab only if it is genuinely affected (it is not — record that), `check-consistency.js` PASS,
cache-bust `script.js` + `style.css`, verify on localhost, Lester's go-ahead, push, verify live
with a `?cb=` buster, README changelog, memory-card bullet.

## Out of scope

- Showing the photo inline on the card, or in a lightbox.
- Per-manufacturer or per-option photos.
- Fixing the sitewide 0px `.pcard-img` / 2.8 MB image-weight issue.
- Any automated check that a Drive link is still alive or still shared.
