# Two SOON cards + welcome pop-up poster — design

**Date:** 2026-12-23 · **Site:** biopep.shop

## What Lester asked for

Two upcoming products posted on the storefront **now**, as the **first and second cards in
the grid**, carrying a **SOON badge** and **not checkable out**. Plus the GLP-pen welcome
poster shown as a **pop-up on visiting the site**.

## The two products

| | Card #1 | Card #2 |
|---|---|---|
| Card id | `pen-type-tirz15` | `lumina-glow-1750mg` |
| Name | `PEN TYPE - TIRZ15` | `⭐ LUMINA GLOW 1750MG` |
| Sub-line | Tirzepatide pen · No manual reconstitution | NAD+ 250mg + Gluta 1500mg · Cellular energy · Antioxidant |
| Category | Weight Loss | Anti-oxidant |
| Option | `Pen Set` ₱1,999 — *1 GLP Disposable Pen · 6mm Needle Heads · Alcohol Pads* | `Vial Only` ₱999 |
| Photo | none — ✨ placeholder (Lester: "leave the photos") | none — ✨ placeholder |
| Sheet | P-0060 / O-0087, Catalog Sort Order **0.1** | P-0061 / O-0088, Sort Order **0.2** |

Both: stock **0**, Show on Site **TRUE**, badge **SOON**.

The star is **⭐ U+2B50** — Emoji 1.0, per the 2026-10-25 Android tofu rule.

The poster's NCR / Lalamove / 6–9PM delivery terms stay **on the poster only**; Lester chose
not to repeat them in the pen's popup.

## How SOON works

A new `soon: true` flag on the `PRODUCTS` entry. It does four things:

1. **Label.** `prod.soldOut` is forced to the string `'SOON'` (the modal and card code already
   render a string `soldOut` as the button text and the overlay text), and every option's
   `variant.soldOut` to `'SOON'` so the option row reads SOON, not "Sold Out".
2. **Position — the one real code change.** `reorderUnavailableCards()` today buckets anything
   with `prod.soldOut` into `unavailable` and appends it **after** the available cards. A SOON
   card would therefore land at the bottom, which is the opposite of what Lester asked for.
   A SOON card is now treated as **available** for ordering purposes, so its sheet `Sort Order`
   (0.1 / 0.2) puts it at #1 and #2.
3. **No unlock.** `applyCatalog()` has a branch that un-greys a card when sheet stock arrives.
   A `soon` card skips it, so a stray stock figure cannot quietly make it buyable.
4. **No checkout.** `addToCart()` refuses a `soon` product, on top of the disabled button.

The popup **does** open (Lester's choice) so a buyer can read the contents; its add button is
disabled and reads SOON.

Turning a card live later = delete `soon: true`, set stock in the sheet. Nothing else.

## The welcome poster

- Artwork `images/welcome-pen-poster.jpg`, shown in an overlay over the storefront.
- **Once per visit** — `sessionStorage` key `biopep_welcome_poster_v1`. A new tab shows it again;
  moving around the site does not.
- **Tapping the poster** closes it and scrolls to the `pen-type-tirz15` card.
- Closes on the ✕, on tapping the backdrop, and on Escape.
- `index.html` only — the storefront. Not checkout, payment or confirmation.
- Shows after the page settles, not during first paint, so it never blocks the hero.
- Version the key (`_v1`) so a future poster can be shown again to everyone who saw this one.

## Definition of done

The standing Biopep checklist, in full: Builder queue read first (done — empty), site markup +
`PRODUCTS` + `SHEET_MAP`, Catalog rows, `setup-builder-tab.js --write`, `check-consistency.js`
PASS, cache-bust bumped, localhost verified against the LIVE sheet, push both repos on Lester's
go-ahead, README changelog + memory card.
