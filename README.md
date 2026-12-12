# Nutovia × Stalite - Growth & Sales Proposal

An eight-slide, left-moving presentation website for Nutovia's end-to-end sales and marketing plan. Built to be viewed as a deck rather than a vertically scrolling page.

## Included

- Horizontal slide navigation by arrow buttons, slide dots, keyboard (arrow keys, Space, Home/End, number keys), mouse wheel, and touch swipe.
- Eight slides covering the cover, main goal, website revamp and cart value, search and AI discovery, Meta ads, customer journey, Poppy Blue Fragrances case study, and close.
- Generated product and campaign visuals in `assets/` and custom SVG iconography in the page.
- Nutovia favicon set, web manifest, canonical URL, Open Graph and Twitter metadata, and a 1200×630 social share image.
- Local DM Sans and Cormorant Garamond font files.
- Thin, consistent line icons from Lucide v1.91.0, bundled locally in the SVG sprite. See `assets/icons-lucide-LICENSE.txt` for the ISC license.
- Taste Skill `design-taste-frontend` installed in `.agents/skills/` and pinned in `skills-lock.json` for future design work.

The canonical domain and sharing URLs are `https://nutovia.stalite.in/`.

## Run

Requires Node.js 18 or newer. No dependencies or build step.

```sh
npm start
```

Open http://localhost:3000. Set `PORT` to use another port. The server binds to `0.0.0.0` for preview compatibility.

## Navigation

Use ← / →, ↑ / ↓, Space, Page Up / Page Down, Home / End, wheel, touch swipes, or the on-screen arrows and dots. Press F or use the fullscreen control to present fullscreen. The deck itself stays horizontal with page scrolling locked; tall slide content can scroll inside its slide on phones and short viewports.

## Check

```sh
npm test
node --check app.js
```
