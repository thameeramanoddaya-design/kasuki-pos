# Kasuki POS — New Kasuki Family Restaurant

Fast, touch-friendly, offline-first Point of Sale (POS) Progressive Web App for **New Kasuki Family Restaurant**, Panadura Road, Ingiriya, Sri Lanka (12440).

## Features
- **3 Order Modes**: Dine-In (`Table 1–15` with occupied/held status), Takeaway (auto-increment daily token `#001, #002...`), Delivery (Customer Name, Phone, Address, Delivery Fee incl. Free Delivery `Rs. 0`).
- **Bilingual Menu & KOT**: Every menu item includes both `nameEn` and `nameSi` so Kitchen Order Tickets print in **English**, **Sinhala (සිංහල)**, or **Both**.
- **Built-in Combo Offer**: One-tap **Buy 2 Large Mix Rice + 1 Regular Chicken Kottu FREE** (automatically prices the free item at `Rs. 0` and displays savings on the bill).
- **Thermal Printing (`58mm` / `80mm`)**: Dedicated `@media print` templates for both Customer Bill/Receipt and KOT with live preview.
- **Offline-First + Google Sheets Sync**: Saves every order immediately in `localStorage`, syncs automatically to Google Sheets via `google-apps-script.gs`, and includes a one-click **Sync Offline Orders** button.
- **Daily Summary & Reports**: Today's Total Sales (LKR), Total Orders, Cash vs Card split, Dine-In / Takeaway / Delivery breakdown, searchable table, reprint Bill/KOT, and CSV export.
- **Installable PWA**: Works on iPhone (Safari → Add to Home Screen) and Windows/Mac (Chrome/Edge → Install App).

## Free Hosting on GitHub Pages
1. Push all files inside this folder (`index.html`, `styles.css`, `app.js`, `manifest.json`, `service-worker.js`, `icons/`, `google-apps-script.gs`) to a GitHub repository.
2. Open **Settings → Pages** in your repository.
3. Under **Source**, choose **Deploy from a branch** → `main` → `/ (root)` → **Save**.
4. Your POS will be live on `https://<username>.github.io/<repo-name>/`.

## Google Sheets Setup
Open `google-apps-script.gs` and follow the 8-step comment block at the top to connect your free Google Sheet database.
