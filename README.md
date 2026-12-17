# BookPadi prototype

A self-contained, front-end prototype for a WhatsApp-style bookkeeping helper for small businesses in Nigeria.

## Files

- `index.html` — page structure and accessible interface
- `style.css` — responsive layout, light/dark themes, component states and motion
- `script.js` — sample flows, typed-message parsing, confirmation and ledger calculations
- `assets/logo.svg` — BookPadi wordmark and mark
- `assets/favicon.svg` — browser favicon
- `assets/app-icon.svg` — app icon

## Run locally

Keep the folder structure intact, then open `index.html` in a modern browser. No build step, framework, external images or network connection is required.

## Publish with GitHub Pages

1. Create a GitHub repository and upload all files while preserving the `assets` folder.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder, then save.
5. Open the published URL shown in the Pages settings.

## Prototype boundaries

- Receipt, transfer and voice-note examples are scripted demonstrations.
- JPG, PNG and WEBP uploads are read in the browser with Tesseract.js OCR. PDFs are read with PDF.js; scanned PDF pages use OCR. Internet access is needed to load these libraries and their language data the first time. Uploaded files are processed in the browser and are not sent to a BookPadi server.
- OCR extracts likely totals and uses document wording to suggest sale or expense. For invoices with a grand total and a balance due, BookPadi proposes the full invoice value as the sale and tracks the unpaid balance separately as owed; the amount already paid is shown for review. Always review the confirmation cards before logging. OCR can misread blurry, folded or low-quality documents.
- The voice-note sample displays a transcript; it does not record or transcribe audio.
- Typed-message parsing uses simple rules and always asks for confirmation before logging.
- Data is held in memory and resets when the page is refreshed or Reset demo is used. No bank, WhatsApp or database connection is made.

## Accounting rule

**Profit = Sales − Expenses.** Owed amounts are tracked separately and are never included in sales or profit.
