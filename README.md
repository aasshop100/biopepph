# BIOPEP PH

Peptide e-commerce storefront for BIOPEP PH — research-grade peptides, BAC water, syringes, and related supplies, sold to Philippine customers with manual order processing (no payment gateway integration; proof-of-payment is sent by the buyer via chat).

**Live site:** https://biopep.shop
**Repo:** https://github.com/aasshop100/biopepph
**Hosting:** GitHub Pages, custom domain via Namecheap DNS (CNAME → `aasshop100.github.io`, A records → GitHub Pages IPs)
**Stack:** Plain HTML/CSS/JS — no framework, no build step, no backend server. State lives in `localStorage`. Order notifications are handled by a Google Apps Script Web App acting as a lightweight backend.

Deploying is just `git push origin master` — GitHub Pages rebuilds automatically within a minute or two.

---

## Pages

| File | Purpose |
|---|---|
| `index.html` + `script.js` | Storefront — product grid, category tabs, search, product detail modal, cart drawer |
| `checkout.html` + `checkout.js` | Delivery method, customer details/address, promo code, order totals |
| `payment.html` + `payment.js` | Payment method selection (GCash / Maya / Maribank / GoTyme), shows QR codes |
| `confirmation.html` + `confirmation.js` | Order summary, sends order to Google Sheet + admin email, pre-filled WhatsApp/Viber/Telegram message to send proof of payment |
| `calculator.html` | Standalone peptide dosage calculator (mg / BAC water / desired dose → units to draw) |
| `guidelines.html` | Peptide protocol reference pages (reconstitution, dosing, storage, reminders per peptide) |
| `ph-address-data.js` | Static dataset — 84 PH provinces (incl. Metro Manila/NCR) + ~1,600 cities/municipalities, each province tagged with a delivery region (`ncr`/`luzon`/`visayas`/`mindanao`) |

---

## How the order flow works

### 1. Product catalog & cart (`script.js`)
- All products live in the `PRODUCTS` object (id → name, price, image, category, description, variants). Products with `hidden: true` exist in data but never render (kept around in case they come back in stock). Products with `soldOut: true` (or a custom string like `'Closed'`) render with a disabled "Sold Out" button. **Each visible product also needs its card written by hand in `index.html`** (`.pcard[data-id]`); the card's price/sold-out state is refreshed from `PRODUCTS` after the sheet sync.
- Product photos are hidden site-wide (compact list layout) — new products don't need an image.
- Variants are per product. Peptides use **Vial Only** (`priceAdd: -200`) + **Complete Set** (full price), some also **Vial and Bac** (`-100`). The Complete Set `desc` lists the kit contents — two kits exist: the 6-syringe kit (Tirzepatide, Eloralintide, Semax+Selank, NAD+, Snap-8, Cagrilintide) and the 25-syringe kit (KPV, GHK-Cu, GHK-Cu+KPV blends), both with BAC water. Selecting a variant changes `modalVariantIdx` and recalculates price live.
- **Manufacturer picker:** a product with `manufacturers: [...]` (the Tirzepatides) shows a required "Choose Manufacturer" row above the options — no default; Add to Cart is blocked until one is picked. Each manufacturer is its own sheet product, with its own stock and prices. The line-up is per product: 15mg and 30mg are Jinbei/Avisala/Chongsan, 60mg is Jinbei/Chongsan.
- **Per-manufacturer option lists (`mfrVariants`):** manufacturers normally share `variants`, but one declares its own list for either of two reasons — it ships a **different bundle** (Tirzepatide 15/30mg Chongsan: `mfrVariants: { Chongsan: [{ label: 'Vial + 3ml Bac Water' }, …] }`), or it sells the **same bundle at its own price** (Tirzepatide 60mg Chongsan: identical labels, ₱1,900/₱2,100). The second case matters because only manufacturers on the shared list feed the card's "from ₱…" and its pre-pick option prices — a dearer manufacturer left on the shared list would distort both. Read the list through **`variantsFor(prod, mfr)`**, never `prod.variants` directly, or a card will offer options that manufacturer does not sell. Picking a manufacturer re-renders the options and resets the selected index (the lists differ in labels and length).
- **Branded cards (`brand`):** a product can carry `brand: 'Chongsan'`, shown as a second line `(Chongsan)` under the name on the card (`.pcard-brand`) and in the modal (`.pmodal-brand`). Because a branded card shares its `name` with the unbranded one, the brand is appended to the cart line name and to the Builder dropdown key — drop that and two different products become indistinguishable in the cart, the proof message and the Orders tab.
- **Per-option / per-manufacturer stock:** `variant.soldOut` greys out one option across all manufacturers; `prod.mfrOptionSoldOut[mfr][label]` greys it out for the selected manufacturer only; `mfrSoldOut: { Avisala: true }` greys out a whole manufacturer. All are normally set by the sheet sync (below); the modal pre-selects the first in-stock option.
- Cart is an array of `{ id, baseId, name, price, qty }` persisted to `localStorage['biopep_cart']`. `id` includes the label (e.g. `tirze-10mg__Jinbei · Complete Set`) so each manufacturer/variant is a separate cart line, and `name` carries it (`Tirzepatide 15mg (Jinbei · Complete Set)`) through checkout, payment, confirmation, the WhatsApp/Telegram message and the Orders sheet. `baseId` points back to the `PRODUCTS` entry.
- Cart total, sticky bar, and drawer all re-render from `renderCart()` any time the cart array changes.

### Store back office — the BIOPEP INVENTORY sheet (`syncCatalogFromSheet()` in `script.js`)
Prices, stock, show/hide, category and card order come from the **Catalog** tab of the [BIOPEP INVENTORY sheet](https://docs.google.com/spreadsheets/d/1uzA0Hyg0Y-c9irJKrL-IFZXjxrGjDM_2ozueOP6B3mo), served as JSON by the sheet's own Apps Script web app (`ORDER_API_URL` in `api-config.js`). The script source, its flow tests and the sheet tools live **outside this repo** in `Desktop\BIOPEP-backoffice\`.

- **Catalog tab:** one row per option. A product's own fields (Product Name, Category, Stock, Show on Site, Sort Order) are only on its first row; rows under it with a blank name are its other options. Hidden columns A/B hold `P-0001` / `O-0001` ids.
- **Stock is per sheet product**, shared by its options (Vial Only + Complete Set). Blank stock = not counted, always orderable (pre-orders).
- **Cards are wired to sheet products by id, never by name** — `SHEET_MAP` in `script.js`: `'P-0011'` (options match the card's variant labels), `{ mfr: { Jinbei: 'P-0001', Avisala: 'P-0002' } }` (one sheet product per manufacturer, own stock + price), or `{ variants: { 'Vial Only': 'P-0024', 'Box': 'P-0025' } }` (one sheet product per card option). Renaming in the sheet can't break the site.
- Sheet **Category** sets the card's filter tab (`CATEGORY_KEYS`; `Other` is labelled "Add-ons"). **Sort Order** sets card order (sold-out cards still sink to the bottom). A card whose sheet products are all unticked disappears.
- **Where the shop page reads it from:** first the **published Catalog tab** (`CATALOG_CSV_URL` in `api-config.js` — File → Share → Publish to web, Catalog tab only, CSV; ~1 s, may lag edits by a few minutes); if that fails, the web app (`ORDER_API_URL`, always current but 2–40 s). Stock is re-checked live when an order is placed, so the lag is safe. The last good catalog is kept in `localStorage['biopep_catalog_v1']` and shown instantly while the fresh one loads.
- 🔒 **The sheet must stay "Restricted" and only the Catalog tab may be published** — Orders holds customer names, phones and addresses.
- Checkout retries lost web-app replies with the same `ref`; the script returns the already-saved order instead of a duplicate.
- **Adding a product** = sheet rows (ids fill in automatically) + a card in `index.html` + a `PRODUCTS` entry + a `SHEET_MAP` line.

⚠️ **Editing the sheet changes the LIVE site within about a minute — no deploy.**

### 2. Checkout (`checkout.html` + `checkout.js`)
- **Delivery method:** J&T Express (flat regional fee) or Lalamove (fee shouldered by buyer, settled in the Lalamove delivery form linked from the confirmation page — not fixed, so it's excluded from all totals/breakdowns).
- **Province/City fields are searchable comboboxes**, not native `<select>` — typing filters the option list live (`setupCombo()` in checkout.js). Selecting a province populates the City combobox from `PH_CITIES_BY_PROVINCE[provinceCode]` and unlocks it. A field must be **selected from the list**, not just typed — if the hidden value never gets set, required-field validation blocks checkout. This guarantees the exact province name reaches WhatsApp/email/sheet (not a typo or free-text variant).
- **J&T fee auto-detection:** each province in `ph-address-data.js` is tagged with a region (`ncr: ₱160`, `luzon: ₱190`, `visayas: ₱200`, `mindanao: ₱220`). Selecting a province sets `selectedProvinceObj`, and `updateJntFee()` reads its `.region` to set the J&T radio's `data-fee` and update the visible fee text — no fuzzy text matching involved.
- Promo codes (`PROMO_CODES` object — percent or fixed discount) persist in `localStorage['biopep_promo']` across back-navigation, cleared on order placement or cart clear.
- `placeOrder()` **POSTs the order to the sheet** (`{ customer, delivery, region, promo, notes, website (bot trap), items: [{ optionId, qty }] }`). The sheet checks and **reserves stock**, computes prices / delivery fee / discount itself (`DELIVERY` and `PROMO_CODES` are mirrored in the Apps Script — change both), writes the Orders row and returns `BP-0001`-style order id + a secret `key`. The sheet's totals are stored in `localStorage['biopep_order']` and shown on the payment page. On `not_enough_stock` the cart is trimmed and the buyer sees a message.

### 3. Payment (`payment.html` + `payment.js`)
- Reads `biopep_order` from localStorage, renders cart + totals, shows QR code + account number for the selected method.
- `confirmPayment()` stamps the chosen payment method onto the order object and redirects to `confirmation.html`. No actual payment verification happens here — it's a "here's where to send money" screen; the buyer manually sends proof of payment via chat afterward.

### 4. Confirmation & admin notification (`confirmation.html` + `confirmation.js`)
On load, this page:
1. Clears the cart (order is considered placed).
2. Renders the order summary + delivery/payment info on-page.
3. Builds a pre-filled order summary message and wires it into WhatsApp (`wa.me` link), Viber (copy-to-clipboard, since `viber://` can't pre-fill text reliably), and Telegram (`t.me` link) buttons — the buyer taps one and manually attaches their payment screenshot.
4. Calls `sendToSheet(order)` — POSTs `{ action: 'confirm', orderId, key, payment }`. The sheet writes the Payment column and **emails the admin once** (Settings → Admin email). A `localStorage['biopep_sent_' + orderId]` flag is set only after success, so a failed call retries on the next visit.

**In the sheet:** Orders tab `Status` Pending → Paid → Shipped; **Cancelled puts the stock back once**; Pending orders older than Settings "Unpaid order hold (hours)" (12) are auto-cancelled hourly. Every stock change is in the Stock Log tab. (The old separate Orders spreadsheet `1jGcway…` is history only.)

⚠️ **Updating the Apps Script:** paste the new code (use `Code-paste.gs` over Remote Desktop), save, then **Deploy → Manage deployments → ✏️ → New version** — never "New deployment" (new URL = site breaks).

---

## Making a product or wording change

One change spans this repo, the sheet, and the back-office repo. Skipping a step is how the three drift apart.

0. **Read the `Builder` tab first** (rows 9–20 of the sheet). If Rachelle has queued anything, apply her rows before touching anything else — regenerating that tab destroys them. `setup-builder-tab.js` now refuses to run over a non-empty queue, but `--force` bypasses it.
1. Edit the card markup in `index.html` **and** the `PRODUCTS` entry in `script.js`. A new product also needs a `SHEET_MAP` entry.
2. Update the sheet's `Catalog` tab. Prefer the first blank row over `insertDimension` — it already carries the checkbox and number validation. Verify the write came back as `boolValue`, not the text `"TRUE"`.
3. `cd ../BIOPEP-backoffice && node setup-builder-tab.js --write`
4. `node check-consistency.js` — must PASS. Two GHK-Cu casing WARNings are pre-existing.
5. Bump the `script.js` cache-bust in `index.html`. Append a letter rather than reusing a version string; four pushes in one day exhausted the date-only convention on 2026-10-25.
6. Verify on localhost **over HTTP** (`npx http-server`) against the live sheet — `file://` breaks every relative path.
7. `git push origin master` here, **and** commit + push `BIOPEP-backoffice` if anything there changed. That repo deploys nothing, so it goes stale silently.
8. Verify the **live** site, not just the local one — see the `index.html` caching note below.
9. Add a changelog entry here.

## Known constraints / gotchas

- **No backend server** — the sheet's Apps Script web app is the backend (catalog, orders, stock, admin email). If it's unreachable, checkout shows an error and no order is placed (nothing is lost silently); the shop keeps showing the last saved catalog.
- **Cart/order data lives entirely in `localStorage`** — clearing browser data mid-checkout loses the cart; there's no server-side cart recovery.
- **Lalamove's fee is never itemized** — the buyer settles it with Lalamove in the delivery form, so it's intentionally left out of the subtotal/shipping breakdown everywhere (checkout totals, WhatsApp message, admin email). Only J&T's fee (auto-detected by province region) shows as a line item.
- **GitHub Pages deploy has no staging environment** — pushing to `master` goes straight to the live domain. Test locally (or push and verify quickly) before pushing changes that touch checkout/payment/confirmation logic.
- **A sheet edit takes up to ~5 minutes to show on the shop.** The published Catalog CSV is served by Google with `Cache-Control: private, max-age=300` (measured 2026-10-08). `script.js` already appends `&t=<timestamp>` and sends `cache: 'no-store'`, which defeats the *browser* cache but not Google's edge — refreshing in a loop changes nothing until the 5 minutes are up. On top of that, every load paints the saved `localStorage` copy first and fetches after, so the first thing on screen is always the previous catalog. **Consequence:** a product can show as in-stock for up to 5 minutes after it sells out. The Apps Script still refuses to over-reserve, so it cannot oversell — the buyer just meets a `not_enough_stock` at checkout. Making stock edits land immediately would mean a second pass against the Apps Script web app (live, but 1.6–42 s and ~25% 404s, which is why it is only the fallback); **considered and deliberately not built 2026-10-08.**

---

## Changelog

### 2026-12-23 — Hero button is now "Product Photos"
- The hero's **Shop Now →** button is **replaced** by **Product Photos →**, linking to the Google Drive folder `PRODUCT PHOTOS` (`1tE3K5RCFjAugn58TweUvU0fP_6uPyKlS`, 24 images named by product). `index.html` only — same `.btn-primary`, no CSS, no `script.js`, so **no cache-bust**.
- `target="_blank" rel="noopener"`, and a plain anchor on purpose: Messenger's in-app browser blocks `window.open` but follows an anchor, and if it opens in the same webview the cart survives in `localStorage`.
- **The folder was verified publicly viewable** (fetched logged-out: no sign-in redirect, no "Request access"). **If its sharing is ever set back to Restricted, every buyer hits a request-access screen** — nothing on the site can detect that.
- Photos can be added, replaced or deleted in Drive with no code change: the button points at the folder, not at files.
- **Trade-off Lester accepted:** Shop Now was the hero's only CTA and scrolled to the grid; the hero now sends visitors off-site instead. Keeping both buttons was offered (`.hero-actions` is a centred flex row and takes a second for free) and declined.
- An earlier design — a per-card `Product Photo` link fed by a new `Photo Link` column on the Catalog tab — was **dropped before any of it was built**. See `docs/superpowers/specs/2026-12-23-product-photo-link-design.md`.

### 2026-12-23 — Two SOON cards + welcome pop-up poster
- **Two upcoming products posted as cards #1 and #2**, not orderable: `pen-type-tirz15` = **PEN TYPE - TIRZ15** (Weight Loss, one option **Pen Set ₱1,999** — *1 GLP Disposable Pen · 6mm Needle Heads · Alcohol Pads*) and `lumina-glow-1750mg` = **⭐ LUMINA GLOW 1750MG** (Anti-oxidant, **Vial Only ₱999**). Both show a teal **SOON** badge, a SOON overlay and a disabled SOON button. No photos — the ✨ placeholder, Lester's choice.
- Sheet **P-0060 / O-0087** and **P-0061 / O-0088**, Catalog rows **85 + 86** (first blank rows, validation already there — verified col F/J came back `boolValue` with BOOLEAN validation and the prices numeric with the `"₱"#,##0` format copied from I83).
- **Sort Order 0.1 and 0.2.** Everything else starts at 1, so the two land first and second with nothing renumbered.
- **New `soon: true` flag on the `PRODUCTS` entry.** It forces `prod.soldOut = 'SOON'` (card overlay, card button, modal button and the option row all print a string `soldOut` as their label), sets every option's `soldOut` to `'SOON'`, skips the unlock-on-restock branch in `applyCatalog()`, and makes `addFromModal()` refuse. **To launch one: delete `soon: true` and give the sheet row stock — nothing else.**
- **`reorderUnavailableCards()` had to change.** It sweeps anything with `soldOut` to the bottom of the grid, which is exactly where an announcement must not go; a `soon` card is now bucketed as available and keeps its sheet Sort Order.
- **`variantSoldOut()` returned `!!variant.soldOut`**, which flattened `'SOON'` to `true` and made the option row read "Sold Out" while everything else said SOON. It now returns the value as-is. Caught on localhost, not in review.
- The popup **does** open on a SOON card (Lester's choice) so the contents can be read; its button is disabled.
- **Welcome poster** `images/welcome-pen-poster.jpg`, shown over the storefront **once per browser session** (`sessionStorage` key `biopep_welcome_poster_v1` — bump the `_v1` to re-show a new poster to everyone). Tapping the artwork or the pink bar closes it and scrolls to the pen card with a 2.2 s pink outline; ✕, backdrop and Escape just close. `index.html` only. The poster's NCR / Lalamove / 6–9PM terms stay on the artwork — Lester chose not to repeat them in the pen's popup.
- **Two timing traps in the poster.** Hiding the overlay reflows the page and **cancels a scroll started in the same frame**, so the scroll is deferred by a double `requestAnimationFrame`; and `scrollIntoView` queued across the grid's async re-sort arrives late or not at all, so the target is computed and passed to `window.scrollTo`. `sessionStorage` is read and written inside `try` — it throws in some in-app browsers, and the poster must never take the storefront down with it.
- Builder tab regenerated (59 → **61** dropdown choices), `check-consistency.js` **PASS** (40 cards, 2 pre-existing GHK-Cu casing warnings), cache-bust `script.js?v=20261223` and `style.css?v=20261223` on all five pages.
- Verified on localhost against the LIVE sheet: grid order `pen-type-tirz15`, `lumina-glow-1750mg`, then the gluta cards; `sheetSort` 0.1 / 0.2 arrived **from the sheet**; both modals read SOON on button and option row; calling `addFromModal()` directly added nothing; the poster showed once and not on reload; console clean; no overflow at 375 px.
- Spec: `docs/superpowers/specs/2026-12-23-soon-cards-and-welcome-poster-design.md`.


### 2026-12-02 — New card: 💖 FM GTT 1500MG
- New Anti-oxidant card `fm-gtt-1500mg` = **💖 FM GTT 1500MG**, two options sharing one stock pool: **Vial Only ₱650** and **Vial with Pharma Bac ₱699**. `New` badge, starting **stock 30**.
- Sheet **P-0059**, options **O-0085 / O-0086**, Catalog rows **83 + 84** (first blank rows — validation already present, no `insertDimension`).
- **Sort Order 6.5**, so it lands 3rd in the grid, between 💖 FUAN GTT 1500MG (5) and 💖 Generic GTT 2500mg (7). A whole 6 is already the FUAN Box row and ties are not ordered deterministically — the fraction avoids renumbering everything below, same trick as TAD 600mg's 10.5.
- Plain-string `SHEET_MAP` entry (`'fm-gtt-1500mg': 'P-0059'`), so **both sheet Option Names must stay exactly `Vial Only` and `Vial with Pharma Bac`** — that string is the live match key; rename either in the sheet and the option vanishes from the card.
- Heart is **U+1F496** (written from Node as `'💖'`, verified by codepoint), matching every other gluta card.
- `check-consistency.js` **caught a real bug before the push**: the card markup used `&middot;`/`&#8369;` where every sibling uses the literal `·` and `₱`. The entity text also leaked into the Builder tab's "NOW: sub-line" column, which is what Rachelle reads. Fixed to literal characters — **write card copy with literal characters, not HTML entities.**
- Builder tab regenerated (59 dropdown choices), `check-consistency.js` PASS (2 pre-existing GHK-Cu casing warnings), cache-bust `script.js?v=20261202`.
- Verified on localhost against the LIVE sheet: card renders 3rd, `sheetSort` 6.5 arrived from the sheet (that number is baked nowhere), both options priced from the sheet, modal correct, manufacturer picker correctly hidden, add-to-cart line carried **`optionId O-0086`**, no console errors, no overflow at 375px.

### 2026-11-21 — KPV 30mg price increase
- **KPV 30mg** repriced: **Vial Only ₱1,200 → ₱1,300**, **Complete Set ₱1,500 → ₱1,600**. Sheet `Catalog` rows 58/59 (O-0021 / O-0022) are the source of truth; `script.js` base price 1500 → 1600 (Vial Only keeps `priceAdd: -300`) and the baked card price in `index.html` went to `from ₱1,300`.
- Builder tab regenerated, `check-consistency.js` PASS (2 pre-existing GHK-Cu casing warnings), cache-bust `script.js?v=20261121a`.
- Note: the card still renders **SOLD OUT** — Catalog stock for P-0012 is 0, unchanged by this edit.

### 2026-11-14 (later) — 5-Amino Complete Set: full kit contents

The `Complete Set` option on `5-amino-1mq-50mg` now reads
`Peptide vial + bacteriostatic water + 6 insulin syringes + 1 needle for recon + 10 alcohol pads + 1 vial cap`
in place of the old `Peptide vial + bacteriostatic water + insulin syringe`. Lester's exact wording.

⚠ The old short string is **shared with another card** (`aod-9604-5mg`, which is `hidden: true` but still in the file),
so this was edited by line inside the 5-Amino block — a global find/replace would have changed both.

Cache-bust `script.js?v=20261114b` (second push of the day, hence the letter — `20261114` was already
served). Builder tab regenerated with the queue empty, `check-consistency.js` PASS, modal verified on
localhost.

### 2026-11-14 — 5-Amino-1MQ 50mg restored to the site; help panel on the Catalog tab

**The card.** `5-Amino-1MQ 50mg` is back on the storefront as `5-amino-1mq-50mg`, mapped to sheet
product `P-0044` (`'5-amino-1mq-50mg': 'P-0044'` in `SHEET_MAP`). Two options, both priced from the
sheet: `Vial Only` → `O-0064` ₱1,200 and `Complete Set` → `O-0065` ₱1,400. Weight Loss, no badge,
photo `images/5amino.jpg`, Sort Order 19 so it lands between Eloralintide (18) and Cagrilintide (20).

**Why it had stopped showing.** Ticking `Show on Site` in the sheet did nothing, because the product
had been retired from the *website* on 2026-09-19, which is three separate things:
its card markup was deleted from `index.html`, its `PRODUCTS` entry carried `hidden: true`
(and `applyCatalog()` returns early on `prod._orig.hidden` before any sheet data is applied), and it
had no `SHEET_MAP` entry at all — and `applyCatalog()` only ever iterates `Object.entries(SHEET_MAP)`,
so `P-0044` was never looked at. **`Show on Site` only controls products the site already has a card
and a mapping for.** All three had to be undone.

The old entry was for the **5mg**, which no longer exists in the sheet; it was repurposed to the
50mg rather than resurrected. Its third option `Vial and Bac` was dropped, since the sheet does not
offer it (it would have been filtered out silently anyway, as with GHK-Cu and KPV).

**Catalog tab help panel (`BIOPEP-backoffice/setup-catalog-help.js`).** `Catalog!N1:P21` now holds a
three-block panel for Rachelle: what she can change there herself (Price, Stock, Show on Site,
Show Option, Sort Order, Category), what the tab cannot change and belongs on the Builder tab
(Product Name, Option Name, the sub-line, the pop-up description, option small print), and what
always needs Lester (a brand-new product, removing one for good, photos, checkout wording). Column M
is a narrow gutter. Safe because every reader of that tab is bounded to `A2:J600`; the published CSV
gains the extra columns, and `catalogFromCSV()` keys off header names, so the parsed catalog is
byte-identical with and without them (verified both ways).

Verified: 19/19 assertions on the entry and markup, `check-consistency.js` PASS (37 cards, 36 mapped,
only the two pre-existing GHK-Cu casing warnings), Builder tab regenerated with the queue empty, and
a cold localhost load against the live sheet — card visible at `from ₱1,200`, modal showing both
options and "Only 3 left", and an added cart line carrying `optionId: O-0065`.

Changes are appended here as they're made, most recent first.

### 2026-10-25 (later still) — Rachelle's two BAC-water edits; Builder rebuild no longer wipes the queue
- **Both BOX pre-order descriptions now say BAC water is not included** — `glutathione-1200mg-box-preorder` and `fuan-glutathione-1500mg-box-preorder` get `Per Kit: 10 vials only (BAC WATER NOT INCLUDED)` in place of `Per Kit: 10 vials`. Rachelle's wording, with her double space before the bracket normalised to one.
- **These two came out of the Builder queue, which a rebuild had destroyed.** `setup-builder-tab.js` clears the whole Builder tab before rebuilding it, so the two READY rows she had typed were wiped by the four rebuilds run on 2026-10-25. They were recovered from the sheet's **version history** — Drive revision `1060`, her last edit of the day, exported as xlsx through the Drive API. **File → Version history, filtered to her account, is the way to check this by hand.**
- **`setup-builder-tab.js --write` now refuses to run while the queue has anything in it.** New `readQueue()` reads the white columns only (the grey "NOW" columns are lookup formulas that resolve to blank on an untouched row, and READY is FALSE on every blank row, so neither proves anyone typed anything). A dry run lists the pending rows; `--write` exits 1 and touches nothing; `--force` overrides but first writes the rows to a local `builder-queue-<timestamp>.json`.
- All three paths were tested against the live sheet with a throwaway row: dry run listed it, `--write` refused with exit 1 and left the row in place, `--force` backed it up and rebuilt. `script.js` bumped to `?v=20261025e`.

### 2026-10-25 (later) — 💖 added to Generic GTT 2500mg and TAD 600mg
- Both now carry the same 💖 prefix as the other featured gluta cards: `generic-gtt-2500mg` and `tad-600mg` in `index.html` and `script.js`, and Catalog names C8, C9 (the Kit row too, matching how P-0023/P-0025 carry it) and C82.
- `forges-gtt-1500mg` followed in the same pass (Catalog C10 and the Box row C11), so every gluta card except the two **BOX -** pre-orders now carries the heart.
- Builder tab regenerated, `check-consistency.js` PASS, `script.js` bumped to `?v=20261025d`.

### 2026-10-25 — New card: TAD 600mg; the pink heart swapped for a portable one
- **The 🩷 on the three gluta cards was rendering as a tofu box on some Android phones.** It was **U+1FA77 PINK HEART**, an Emoji 15.0 character from September 2022 that Google only shipped in Noto Color Emoji with **Android 14**. Android 13 and older have no glyph for it, so the name showed a ☒. iOS 16.4+ and Windows 11 have it, which is why it looked right on those.
- Replaced everywhere with **U+1F496 SPARKLING HEART** (Emoji 1.0, 2010) — in every Android, iOS and Windows emoji font in circulation, same pink look, no font dependency. Touched `korean-glutaone-1200mg`, `fuan-gtt-1500mg` and `forges-gtt-600mg` in `index.html` and `script.js`, the `guidelines.html` nav item, the sheet Catalog names (C4, C5, C6, C7, C12) and the Builder tab. **Rule of thumb: customer-facing text should stick to Emoji 1.0 characters** — anything newer is a font-coverage gamble on older Android.
- **New single-option card `tad-600mg`** — **TAD 600mg**, FDA approved glutathione, IM and IV only. One option `Vial Set` ("1 Vial & 4ml Diluent") at **₱450**, Anti-oxidant, starting stock **8**, `New` badge on the card. Sheet product **P-0058** (O-0084), Show on Site TRUE.
- Same **Snap-8 pattern** as Forges GTT 600mg: plain-string `SHEET_MAP` entry (`'tad-600mg': 'P-0058'`) with a one-item `variants` list, so the sheet's Option Name must stay exactly `Vial Set`.
- **Sort Order `10.5`**, not a tie — Forges GTT 600mg and the Forges 1500mg Box both sit at 10 and Tirzepatide 15mg at 11, so a fraction lands the card directly below Forges GTT 600mg without renumbering anything. `toNumber_()` and the CSV `num()` both parse floats, so the Apps Script path and the published-CSV path agree.
- The Catalog row went into **row 82, the first blank row**, which already carried the checkbox and number validation — no `insertDimension` needed this time. Verified `F82`/`J82` are `boolValue` with BOOLEAN validation (not the text "TRUE") and `E82`/`G82` are real numbers.
- Verified on localhost against the live sheet: card renders between Forges GTT 600mg and Tirzepatide 15mg, New badge shows, modal reads Anti-oxidant / ₱450 / the Vial Set option with its description, add-to-cart enabled, no console errors. `script.js` bumped to `?v=20261025b`; Builder tab regenerated (54 → 55 choices) and `check-consistency.js` PASS.

### 2026-10-18 — New card: Forges GTT 600mg
- **New single-option card `forges-gtt-600mg`** — **Forges GTT 600mg**, one option `Vial Set` ("1 Glutathione Vial & 1 Bac Saline 10ml") at **₱450**, Anti-oxidant, starting stock **13**. Sheet product **P-0057** (O-0083), Show on Site TRUE, Sort Order 10.
- Built on the **Snap-8 pattern**: a plain-string `SHEET_MAP` entry (`'forges-gtt-600mg': 'P-0057'`) with a one-item `variants` list. A plain-string mapping resolves the option **by name**, so the sheet's Option Name must stay exactly `Vial Set` — unlike a `{ variants: {...} }` card, where the label maps to a whole product and the name never has to match.
- The Catalog row was added with **`insertDimension`** directly under the Forges 1500mg Box row, not a values shift, so the Show-on-Site checkbox validation came with the row (verified `F12` = BOOLEAN, not the text "TRUE"). Sort Order 10 ties with the Box row deliberately: a card's sort is the **minimum** across its mapped products, so Forges 1500mg keeps 9 and the new card lands right after it without renumbering anything below.
- It is a separate card, not a third option on Forges GTT 1500mg — different strength, and adding options to that card would have meant relabelling live option rows.
- Verified on localhost against the live sheet: card reads in stock at ₱450, modal shows the option with its description, add-to-cart line carried **`O-0083` at ₱450**, quantity capped at 13, no console errors, no overflow at 375px. Assets bumped to `?v=20261018`; Builder tab regenerated (53 → 54 choices) and `check-consistency.js` PASS.

### 2026-10-15 — Tirzepatide 60mg: Avisala replaced by Chongsan; new Shopee link
- **Tirzepatide 60mg dropped Avisala and gained Chongsan** at its own prices — `Vial + 10ml Bac Water` ₱1,900, `Complete Set` ₱2,100 (the shared Jinbei list stays ₱1,600 / ₱1,800, so the card still reads "from ₱1,600"). Sheet product **P-0055** (O-0080/81), stock 0, Show on Site TRUE: Chongsan renders as a greyed-out button until stock lands, and with Jinbei also at 0 the card stays Sold Out.
- Chongsan gets its own `mfrVariants` entry for both reasons at once: it ships bac water with the vial (`Vial + 10ml Bac Water`, where Jinbei is plain `Vial Only`), and staying off the shared list keeps its higher prices from feeding the card's "from ₱…" and the pre-pick option prices.
- **The option label is the join key.** For a manufacturer card, `applyCatalog` matches each `mfrVariants` label against the sheet's Option Name, so a relabel has to land in `script.js` **and** the Catalog cell in the same change — miss one and `sheetChoice` returns nothing, the option vanishes and the manufacturer reads sold out. The 60mg label was changed in both (Catalog `H26`) and verified by adding to cart: the line resolved to `O-0080` at ₱1,900.
- The old `Tirzepatide 60mg (Avisala)` rows (P-0006, O-0011/12) were **rewritten in place** at Catalog rows 26–27 rather than deleted and appended, which keeps Chongsan grouped under its Jinbei sibling and leaves the Show-on-Site checkbox validation untouched — it belongs to the row position, not the contents. New IDs rather than recycled ones, so Stock Log and Orders history stay unambiguous. One past order (`BP-0039`, Oct 11) bought Avisala 60mg; it is *Shipped*, so no stock-restore can fire at a product that no longer exists, and the Orders tab holds its own text snapshot of the line.
- **Shopee checkout link changed** to `https://s.shopee.ph/7VHBelrObc` (`api-config.js` → `SHOPEE.url`, the only place it lives). `api-config.js` is loaded by `index.html`, `checkout.html` and `confirmation.html` — all three `?v=` bumped to `20261015`, or a returning buyer keeps the old link from cache.

### 2026-10-08 — Chongsan line: per-manufacturer option lists, branded cards
- **Tirzepatide 15mg and 30mg gained a third manufacturer, Chongsan**, which ships a different bundle: `Vial + 3ml Bac Water` (₱1,300 / ₱1,500) and `Complete Set` (₱1,500 / ₱1,700). Sheet products **P-0051** (O-0072/73) and **P-0052** (O-0074/75).
- **Options are now per manufacturer.** Until now every manufacturer shared one option list and the modal never re-filtered it when a manufacturer was picked — adding a maker with its own labels would have shown all three options to all three makers, with a `priceAdd` fallback price and no sold-out state behind the ones that don't exist. A product can now declare `mfrVariants: { Chongsan: [...] }`; `variantsFor(prod, mfr)` is the only correct way to read a product's options, and `prod.mfrOptionSoldOut[mfr][label]` carries availability per maker. `applyCatalog` asks each manufacturer about **its own** labels; the shared list still decides the card's pre-pick state. Switching manufacturers re-renders the options and resets `modalVariantIdx`.
- **The card's "from ₱…" now includes `mfrPrices`,** so a manufacturer-specific option can't be cheaper than the price advertised on the card.
- **New cards `ghkcu-50mg-chongsan` and `ghkcu-100mg-chongsan`** — separate cards, *not* manufacturers of the existing GHK-Cu cards (Lester's call: when the Chongsan stock lands he closes whichever card is not Chongsan). `Vial + 5ml Bac Water` ₱900 / `Complete Set` ₱1,200 and `Vial + 10ml Bac Water` ₱1,000 / `Complete Set` ₱1,300. Sheet **P-0053** (O-0076/77) and **P-0054** (O-0078/79).
- **`brand` + `(Chongsan)` second line** under the name on the card (`.pcard-brand`) and in the modal (`.pmodal-brand`). A branded card keeps the same `name` as the unbranded one, so the brand is appended to the **cart line name** and to the **Builder dropdown key** — without that, "GHK-Cu 50mg (Complete Set)" means two different products in the cart, the proof message, the Orders tab and Rachelle's edit queue.
- **All four new sheet products start at stock 0 with Show on Site ticked**, so they render Sold Out (and `reorderUnavailableCards()` drops them to the end of the grid) until the stock is entered. Chongsan shows as a greyed-out third manufacturer button on the Tirzepatide cards.
- **`check-consistency.js` now covers manufacturer cards** (it skipped them): it resolves every manufacturer × option against the Catalog, flags a manufacturer with no Product ID and an `mfrVariants` key that isn't in `manufacturers`, and checks the card's brand line against `PRODUCTS`.
- Assets bumped to `?v=20261008` (`style.css` on all five pages, `script.js` on `index.html`).

### 2026-09-26 — Glutathione products renamed
- Four Anti-oxidant cards renamed on the site (`index.html` card + `script.js` `name`, which drives the modal, cart, checkout and order record) and in the sheet Catalog tab:
  - `fuan-glutathione-1500mg-box-preorder` (P-0031) → **BOX - FUAN GLUTA 1500MG**
  - `glutathione-1200mg-box-preorder` (P-0030) → **BOX - KOREAN GLUTAONE 1200MG**
  - `korean-glutaone-1200mg` (P-0022/P-0023) → **💖 KOREAN GLUTAONE 1200MG**
  - `fuan-gtt-1500mg` (P-0024/P-0025) → **💖 FUAN GTT 1500MG**
- "Pre-Order" dropped from the two box names (the Pre-Order badge and button on the card still say so). Sheet Box option rows keep the " Box" suffix (P-0023, P-0025).
- Product IDs unchanged, so `SHEET_MAP` and existing orders still match. Hidden legacy entries in `script.js` keep their old names. Guidelines nav label updated to match.
- `.claude/launch.json` added: `npx http-server` on port 5511 for local preview.

### 2026-10-03 — Lalamove becomes an external-form step
- **How a Lalamove order now works:** the buyer pays for the **items** on the payment page as usual, then fills in a **Lalamove delivery form** linked from the confirmation page. The address and the fare are handled there, with Lalamove — not on this site. Same shape as the Shopee step.
- **No address at checkout for Lalamove.** `isShopeeDelivery()` became `isExternalAddressDelivery()` and now matches both `shopee` and `lalamove`, driven by `EXTERNAL_ADDRESS_NOTES`. The required fields collapse to **Full Name + Phone Number**; `#coAddressFields` hides. Asking for an address the site never uses was dead data.
- **Each option gets its own hidden-address note**, because the reason differs: Shopee → "Address not needed for Shopee Checkout"; Lalamove → "You'll enter your delivery address in the Lalamove form after payment". Exactly one shows at a time.
- **`api-config.js` → `LALAMOVE = { url, note }`** holds the form link and the card copy, beside `SHOPEE`. One fixed form serves every order.
- **`#confLalamoveCard`** in `confirmation.html` mirrors the Shopee card — note, **Open Lalamove Form** button, **Copy link instead** fallback, screenshot reminder. The fallback is not optional: Messenger's in-app browser blocks `target="_blank"`.
- **`renderShopeeStep()` → `renderExternalStep()`**, driven by the `EXTERNAL_STEPS` map (`shopee`, `lalamove`). One function, two configs, instead of two near-identical ones. Restacking is unchanged: Thank You → external step → Send Proof → What's Next → Order Summary → Delivery Details. `jnt` matches nothing, shows no card, and keeps the original order.
- **"Paid via Lalamove"** replaces `₱0`/`Free` on the payment and confirmation pages, via `EXTERNAL_FEE_LABELS`. Keyed on `deliveryValue`, **never on the fee** — Shopee and Lalamove are both ₱0, so a fee test fires on the wrong one.
- **Blank address reads `N/A — Lalamove form`** (and `N/A — Shopee Checkout` for Shopee) through one `deliveryAddressText()` helper, used by the confirmation page *and* the WhatsApp/Viber/Telegram admin message. It was a hardcoded Shopee string in two places before, so a Lalamove order looked like an order with a missing address.
- **CSS rename:** the nine `.conf-shopee-*` rules now dress two cards, so they are `.conf-extstep-*`; `.co-address-shopee-note` → `.co-address-extstep-note`. Pure rename, no rule changed.
- Cache-bust bumped to `v=20261003` on every page.
- **Needed an Apps Script change too (deployed 2026-10-03).** The store script decides the fee *and* validates the address: `DELIVERY.lalamove` had no `noAddress`, so a Lalamove order with a blank address was rejected with `missing_customer` ("Please check your name, phone number and address"). Fixed in `BIOPEP-backoffice\Code.gs` — `lalamove` now carries `noAddress: true`, and the hardcoded `N/A — Shopee Checkout` written to the Orders tab became a per-option `blankAddress`. The script had to be deployed **before** the site was pushed, or live Lalamove orders would have broken at Place Order. Order matters for any future change that moves a check between the page and the script.
- **Telling the deployed script versions apart without creating an order:** POST a `lalamove` order with a blank address and a bogus `optionId` (`{"delivery":"lalamove","customer":{"name":"Probe","phone":"09171112233"},"items":[{"optionId":"O-9999","qty":1}]}`) **from a page** (curl gets a consent wrapper). Old script → `missing_customer`; new script → `not_enough_stock`. `bad_items` is checked first, so an empty cart cannot tell them apart, and both answers return before any write — no order, no stock reserved.
- Verified against the real `Code.gs` and the live catalog: Lalamove and Shopee place with no address (₱0, correct labels, `N/A — … form` in the Orders tab); J&T without an address is still refused, and with one still charges ₱160.
- Design spec: `docs/superpowers/specs/2026-10-03-lalamove-checkout-design.md`.
### 2026-10-01 — Shopee checkout step on the confirmation page; new hero headline
- **How a Shopee order actually works:** the buyer pays for the **items** on the payment page (GCash/Maya/Maribank/GoTyme, exactly like any other order) and pays the **shipping on Shopee**. That is why the `shopee` radio carries `data-fee="0"` — it is *not* free delivery. One fixed Shopee listing serves every order from this site, and the link lands directly on the right item, so the buyer chooses nothing there.
- **Before this change nothing ever showed the buyer the Shopee link** that `checkout.html` promises ("Shopee link will be provided upon check-out"). They were sent to the GCash QR page and left with no way to finish.
- **`api-config.js` → `SHOPEE = { url, note }`** holds the listing link and the card copy. Changing either is a one-line edit here, no markup changes.
- **`#confShopeeCard`** in `confirmation.html`, filled by `renderShopeeStep()` in `confirmation.js`: the note, an **Open Shopee** button, a **Copy link instead** fallback, and a reminder to screenshot the Shopee order. The fallback matters — Messenger's in-app browser blocks `target="_blank"`, and that is where real buyers arrive from.
- **Card order, Shopee orders only:** Thank You → Shopee → Send Proof → What's Next → Order Summary → Delivery Details. Actions above explanation above reference. Every other delivery option keeps the original order; the card is `display:none` for them.
- **"Paid on Shopee"** replaces `₱0`/`Free` on both the payment and confirmation pages. Keyed on `order.deliveryValue === 'shopee'`, **never on the fee** — Lalamove is also ₱0 *and is the default*, so a fee-based test would silently relabel it.
- **Cache-busting:** assets bumped to `?v=20261001`, and **`style.css` is now versioned on every page**. Previously only `index.html` did, so a returning buyer could load new markup against cached CSS.
- **Hero headline** replaced with three lines ("Your Goals. Your Discipline. / Peptides Are Just The Tool. / *The Commitment Is Yours.*"). Required shrinking `.hero h1` to `clamp(1.5rem,4.2vw,3rem)` and widening `.hero-content` to 820px, or the lines re-wrap. The `@media (min-width:900px)` block no longer forces the hero left — it was aligning for a two-column layout whose `.hero-visual` has not been in the markup for some time.
- **Local preview path fixed:** the `biopep` entry in `.claude/launch.json` still pointed at the pre-move `./Desktop/BIOPEP` and served 404s; now `./Desktop/PROJECTS/BIOPEP`. The harness caches that file, so within one session start your own instead: `npx --yes http-server . -p 5501 -c-1`.

### 2026-09-22 — Store back office in the BIOPEP INVENTORY sheet (stock deducted per order)
- Catalog now comes from the sheet's **Catalog** tab via its Apps Script web app (`api-config.js`), wired by Product ID (`SHEET_MAP`) instead of matching `Sheet1` rows by name.
- **Orders go into the sheet at checkout and reserve stock**; prices/fees/discounts are decided by the sheet; the confirmation page records the payment method and triggers one admin email. Cancelled → stock back; unpaid 12 h → auto-cancelled.
- All card badges removed except **Pre-Order**; glutathione cards moved to a new **Anti-oxidant** tab; card order follows the sheet's Sort Order (both pre-orders first).
- Retatrutide 15mg (Avisala) card restored; closed "Korean Glutathione 1200mg Box (10x)" card removed; Korean Glutathione Box pre-order now ₱3,500 with FUAN's "Always open, ETA: 7 days upon payment." text.
- Hidden bot-trap field on checkout; cart lines carry the sheet option id (old carts are upgraded on the shop page).

### 2026-09-22 — J&T Express delivery option hidden
- Checkout now offers only **Lalamove** (default) and **Shopee Checkout**. The J&T block is still in `checkout.html`, hidden (`style="display:none"`) with its radio `disabled`; the regional fee logic in `checkout.js` is untouched, so restoring J&T is just removing those two attributes.

### 2026-09-19 — Manufacturer picker, per-option stock, new products, glutathione/BAC consolidation
- **Forges GTT 1500mg:** options are now Vial & Saline (₱650) and Box (10 vials & 10 saline) (₱6,000).
- **Storefront cache bust:** versioned the `script.js` URL so browser caches pick up catalog/modal copy updates immediately.
- **FUAN Reduced Glutathione pre-order card:** description now says “Always open, ETA: 7 days upon payment.”
- **NAD+ 100mg:** removed the Vial and Bac option; only Vial Only and Complete Set remain.
- **Lalamove checkout card:** updated the dispatch window from 3PM–12AM to 3PM–9PM.
- **Shopee checkout card:** added “Shopee link will be provided upon check-out” to the delivery option description.
- **Follow-up catalog update:** GHK-Cu 50mg now offers Vial Only and Complete Set; the Vial and Bac option was removed. KPV 10mg now also offers only Vial Only and Complete Set; commit `2cdb529` contains the GHK-Cu change, and the KPV follow-up is in the current commit.
- **Tirzepatide 15/30mg:** Jinbei/Avisala manufacturer picker with per-manufacturer stock; "Vial and Bac" option removed (Vial Only + Complete Set). **Tirzepatide 60mg** added (₱1,600 / ₱1,800, sold out).
- **New products:** Eloralintide 10mg (₱1,200 / ₱1,400, sold out), Semax 5mg + Selank 5mg (₱1,200 / ₱1,400), KPV 30mg (₱1,200 / ₱1,500), China Lemon Bottle 10mL/50mL (₱800 / ₱1,500, sold out), Forges GTT 1500mg (₱550 / ₱1,500, sold out), Generic GTT 2500mg (₱600 / ₱5,500 kit).
- **Complete Set contents** now itemized: 6-syringe kit (Tirzepatide, Eloralintide, Semax+Selank, NAD+, Snap-8, Cagrilintide) and 25-syringe kit (KPV 10/30mg, GHK-Cu 50/100mg, both GHK-Cu+KPV blends), both incl. BAC water.
- **Glutathione consolidated:** Korean Glutathione 1200mg, KGTT w/ Vial Case, Korean Glutathione Box, Fuan Glutathione 1500mg and FUAN Box cards → **Korean Glutaone 1200mg** (Vial ₱450 / Box ₱4,000) and **FUAN GTT 1500mg** (Vial ₱550 / Box ₱5,000). Old entries kept as `hidden`.
- **BAC water consolidated** into one **BAC Water** card (3mL ₱60 / 5mL ₱70 / 10mL ₱80); Pharma BAC renamed **Pharma Bac 10ml Amp** and repriced ₱60. *(Both renamed again 2026-10-07 — see below.)*
- **BAC water renamed + third line added (2026-10-07):** `pharma-bac-10ml` → **Pharma Bac Water 10ml Ampoule** ("For Reconstitution · USP Pharma Grade · Single Use only" — its modal copy no longer claims multi-use/4-week storage); `bac-water-options` → **Regular Bac Water Vial** ("For Reconstitution · For non-Stingy Peps"). New card `pharma-bac-vial-chongsan` = **Pharma Bac Water Vial (Chongsan Medical Aesthetics)**, 3mL ₱70 (overfilled) / 5mL ₱90 / 10mL ₱100, sheet P-0048/49/50 (O-0069/70/71), starting stock 10 each, Sort Order 37/38/39 (the add-ons below it were shifted +3 so it sits under the Regular vials).
- **Copy pass (2026-10-07):** Chongsan's three options show **label + price only** — their per-option descriptions were cleared, and the modal template now omits the `.pmodal-variant-desc` span entirely when `desc` is empty (so a blank desc leaves no empty node). Ampoule description trimmed to "…10mL ampoule. Single use only." **Forges GTT 1500mg options relabeled** `Vial & Saline` → **Vial Set** ("1 Glutathione Vial & 1 Bac Saline 15ml") and `Box (10 vials & 10 saline)` → **Box** ("10 gtt vial & 10 Bac Saline 15ml") — the `SHEET_MAP` variant KEYS had to change with them (`'Vial Set': 'P-0028'`, `'Box': 'P-0029'`) or the card loses its sheet link and goes sold out; sheet row names left as they are, and the `.pcard-variants` line in `index.html` now reads "Vial Set · Box". Verified: Vial Set → O-0046 ₱650, Box → O-0047 ₱6,000.
- **Hidden:** Retatrutide 15mg, AOD-9604 5mg, 5-Amino-1MQ 5mg. Alcohol Swab card icon removed.
- Category tabs centered on desktop (≥768px); phones keep them left-aligned for swiping.
- **Sheet sync:** new per-option stock (`Name - Option` rows) and per-manufacturer rows (`Name - Manufacturer`); tiered rows no longer need the vial/bac column.

### 2026-07-04 — Searchable Province/City address fields + J&T auto fee + shipping breakdown
- Replaced free-text Province/City checkout fields with searchable comboboxes (`ph-address-data.js`, `checkout.js`) — typing filters live, selecting a province auto-detects its delivery region and sets the correct J&T Express fee (NCR ₱160 / Luzon ₱190 / Visayas ₱200 / Mindanao ₱220) instead of a flat ₱160 regardless of location.
- Added `subtotal` and `shippingFee` fields to the order webhook payload (`confirmation.js`) and a 🚚 Shipping line to the WhatsApp/Telegram message — previously the shipping fee was invisible in both the admin email and the chat message.
- Added `Subtotal` / `Shipping Fee` header columns (L/M) to the Orders Google Sheet, and updated the Apps Script webhook to write those columns and show them in the admin email's price breakdown.
- Removed a stray `.netlify/` folder (leftover Netlify CLI state — BIOPEP is hosted on GitHub Pages, not Netlify) and confirmed it was untracked/unused.
