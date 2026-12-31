# Atom Foods

A bold, playful food-ordering website for **Atom Foods** by **Atom Studios**.

Inspired by modern 3D UI food websites, with original Atom Foods branding and content.

## Features

- Realistic Atom Foods logo and food photography
- Page-by-page flow: Home → Menu → Customize → Tray → Checkout → Packing → Delivery
- Category pages for Burger, Pizza, Bucket, Fries and Drinks
- Item customize page with size, spice, extras and quantity
- Interactive pizza cutter: choose 4, 6, 8 or 12 pieces and cut with the knife
- Build-a-tray scale with live weight and price
- Bucket combo offer
- Demo checkout form
- Packing animation with food dropping into the Atom bag
- Out-for-delivery page with rider route and status
- Local admin panel with demo orders, revenue and item stats
- Responsive mobile-friendly layout

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Notes

This first version is a front-end demo. Checkout orders are saved in browser `localStorage`; no real payment or delivery backend is connected yet.
