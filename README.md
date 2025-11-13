# Recall Hero
Cross-platform product recall manager. Monorepo with:
- apps/server (Express + TypeScript + MongoDB)
- apps/app (Expo: iOS/Android/Web)
- packages/shared (TypeScript types and utils)

## Phase 2 Features

The backend now enriches products with basic intelligence and the web client surfaces these details.

New product fields (stored on Product):
- `normalizedName`: cleaned, lowercased product name for matching and display.
- `category`: simple category (Groceries, Appliance, Electronics, Baby & Kids, Pets, Household).
- `source`: where the product came from (e.g., `manual`, `receipt:ocr`).
- `confidenceScore`: 0–1 confidence in parsing/matching.
- `tags`: keyword tags array.

Alerts now include a derived `severity` level (`HIGH`/`MEDIUM`/`LOW`) and return a trimmed DTO:
- `productId, name, normalizedName, brand, category, purchaseDate, confidenceScore, recallInfo, createdAt, severity`.

OCR flow wires into the enrichment service so uploaded receipts create enriched products.

An email alert service stub is available for future use (see `apps/server/src/services/alertEmailService.ts`).

## Dev

Backend (dev):
- `yarn --cwd apps/server dev`

Type-check server:
- `yarn --cwd apps/server tsc --noEmit`

Tests (server):
- `yarn --cwd apps/server test --runInBand`

Expo Web (frontend):
- `yarn --cwd apps/app web`

Visit the Expo web URL, then:
- Register or log in.
- Add a manual product.
- Upload a receipt.
- Check Alerts.

## Env

Server `.env` keys:
- `MONGODB_URI` (default `mongodb://127.0.0.1:27017/recallhero`)
- `PORT` (default `4000`)
- `JWT_SECRET`
- `CPSC_API_BASE` (optional; defaults to public CPSC recalls API)
- `DISABLE_RECALL_CHECK` (optional; if `1`, disables external recall checks; test suite sets this)

Frontend (Expo) env:
- `EXPO_PUBLIC_API_BASE_URL` (optional; defaults to `http://localhost:4000`)

## Phase 3 – BuyCheck

BuyCheck lets you scan a barcode (native) or enter a UPC code (web) to check a product’s recall status before purchase.

- Endpoint: `GET /api/lookupProduct?barcode=UPC_CODE`
  - Auth required. Looks up product info via a UPC API (stubbed in tests when `DISABLE_UPC_LOOKUP=1`).
  - Returns name/brand/category + recall status and summary if matched.
- Expo Web adds a BuyCheck screen (`/app/buycheck`).
  - Web: input a barcode and press “Check Safety”.
  - Native (future-ready): camera-based scanner using `expo-barcode-scanner`.
- “Add to Wishlist” pushes the scanned item into your vault as a wishlist item (`isWishlist: true`) with source `wishlist:buycheck`.

Env (server):
- `DISABLE_UPC_LOOKUP` (empty or `1` to disable network calls; tests set this)
- `UPCITEMDB_API_BASE` (optional; defaults to UPCItemDB trial endpoint)
- `UPCITEMDB_API_KEY` (optional)
