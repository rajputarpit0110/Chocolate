# Choko Berry — Homemade Chocolates (React + Vite + GSAP + Express)

## Run locally
```bash
npm install
npm run dev        # website http://localhost:5173  ·  admin http://localhost:5173/admin
```
`npm run dev` starts two things: the website (Vite) and the API server (Express, port 3001).

## Admin panel  →  /admin
- Log in with the password in `.env` (`ADMIN_PASSWORD=...`). Change it to your own.
- Add / edit / delete products, upload photos, set price + MRP, categories, badge,
  "In stock" (sold out) and "Show on website" (hide).
- No photo? Design a chocolate illustration (bars, slab, hearts, truffles…) with a live preview.

Data is stored on the server:
- `data/products.json` — all products (created from `src/data/products.js` on first run)
- `data/uploads/` — uploaded photos
**Back up the `data/` folder.** To reset to the original products, stop the server and delete `data/products.json`.

## Go live (production)
```bash
npm run build      # builds the website into dist/
npm start          # one server: website + API + admin on PORT (default 3001)
```
Host on any Node.js host (a VPS, Railway, Render, etc.). The `data/` folder must be on persistent disk.

## Edit
- `src/config.js` — WhatsApp number, phone, email, Instagram, city, coupons, free-delivery limit
- `src/data/products.js` — starting products, occasions, reviews (placeholders — replace), FAQs
- `src/components/` — website sections · `src/admin/` — admin panel · `server/index.js` — API

`static-version/` holds the original plain HTML version (no admin).
