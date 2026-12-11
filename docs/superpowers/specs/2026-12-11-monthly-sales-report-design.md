# Monthly sales report email — design

**Date:** 2026-12-11
**Status:** approved by Lester 2026-12-11; headline figure = shipped-only, send at 22:00 on the last day of the month.

## Why

Rachelle (`rcheftm@gmail.com`) gets a per-order email already, but nothing that answers "how did
the month go". She is an editor on `BIOPEP INVENTORY` and the person who restocks, so the same
email is the natural place to tell her what is running out.

## Data source

One spreadsheet: **`BIOPEP INVENTORY`** (`1uzA0Hyg0Y-c9irJKrL-IFZXjxrGjDM_2ozueOP6B3mo`) — the
biopep.shop back office. **Not** `BIOPEP PH — Orders` (`1jGcway…`), which is unrelated history.

| Report section | Read from |
|---|---|
| Sales, orders, AOV, cancellations, open orders | `Orders` — `Date`, `Status`, `Total`, `Stock Returned` |
| Units, per-product, per-category | `Orders!Items Data` → `lines[]` (`productId`, `optionId`, `qty`, `price`, `label`), category resolved against `Catalog` |
| New vs returning buyers | `Orders!Phone`, normalised with `normPhone_`, matched against shipped orders before the month |
| Payment / checkout mix | `Orders!Payment`, `Orders!Shipping` |
| Stock watch | `Catalog` — `Stock` + `Show on Site`, threshold from `Settings!Low stock alert at` |
| Recipients | `Settings!Monthly report to` / `Monthly report cc`, falling back to `Admin email` |

`lines[]` is a price-and-name **snapshot** taken at checkout, so a later rename or reprice never
rewrites history. Verified on November 2026: the line sum and the sum of `Total` both give ₱55,470.

## What counts as a sale

`Status = "Shipped"` only. The sheet has never held any other value except `Cancelled`
(83 / 27 across 113 orders), so this is the real fulfilment flag.

- **Cancelled** — excluded from every headline figure, reported in its own block with the value lost
  and whether stock came back. Most are unpaid holds swept by the 12-hour auto-cancel.
- **Anything else at the cutoff** (`Pending`, blank) — excluded, and shown as "still open" so a
  late-evening order is visibly deferred rather than silently dropped. It will be counted next
  month if it is marked Shipped after the cutoff, which is a known and accepted shift.

## Known gaps, stated in the email's footer

1. **No cost data anywhere in Biopep** → the report says *sales*, never *profit*. Adding a cost
   column is a separate job (God Muscle Gears has `Product Costing`; Biopep has nothing).
2. **Website orders only.** Manual order entry (`BPM-` series) exists in `Code.gs` but has never
   been deployed, so off-site sales are invisible. No `BPM-` row has ever been written.
3. **Shipping always reads ₱0** because Shopee and Lalamove fares are settled outside the site.
4. The `pending orders  from GBs` tab is Rachelle's own Shopee-extras pricing worksheet, not
   orders, and is deliberately not read.

## Schedule

Apps Script **daily** time-based trigger at hour 22 (fires 22:00–23:00, script timezone
Asia/Shanghai = Manila wall clock). The handler returns immediately unless *today is the last day
of the month* — Apps Script's monthly trigger takes a fixed day number and would never fire on a
31 in February, which is why the day test lives in code.

Re-entry guard: script property `monthlyReportSent` holds the `yyyy-MM` already sent, so a retry,
a second trigger or a manual run cannot double-send the same month.

## Delivery

`MailApp.sendEmail` from the bound script, exactly as `sendAdminEmail_` already does — no PC, no
n8n, no new credentials. HTML body plus a plain-text alternative. Failure is logged, never thrown.

## Operator surface

- Menu `🧪 Biopep ▸ Preview sales report (emails me)` → builds the current month and sends it
  **only to the person clicking**, subject prefixed `[PREVIEW]`. Safe to click any time; it does
  not touch the sent-month guard.
- `installReportTrigger()` run once from the editor — idempotent, removes its own old triggers
  first and leaves `handleEdit` / `autoCancelUnpaid` alone. The report trigger is also added to
  `setup()` so a future `setup()` run does not drop it.

## Non-negotiables

1. **No web-app redeploy.** `doGet` / `doPost` and every website-facing function are untouched, so
   the live deployment must not be re-versioned — that only risks the storefront.
2. **The report never writes to `Orders` or `Catalog`.** Read-only apart from the one script
   property.
3. **Headline revenue is the sum of `Total`**, not the sum of lines. Lines carry no discount or
   shipping; if the two disagree by more than ₱1 the email says so rather than quietly picking one.
4. **Emoji in the email must be Emoji 1.0** (the Android tofu rule) — product names already carry
   💖 U+1F496 and flow through untouched.
5. **Customer phone numbers are shown masked** to the last 4 digits. Rachelle can see the full
   sheet; an email is a copy that travels.
