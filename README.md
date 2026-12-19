# Ten days in India

A one-page travel site for first-time visitors to India.

Plain HTML, CSS and a small amount of JavaScript. No framework, no build step, no backend.

## Live demo

https://beyontrix-travel-website.vercel.app/

## Run it

Keep all the files together in one folder, then open `index.html` in a browser. If you open `index.html` on its own, the styles will not load.

## Files

- `index.html` – hero, route bar, three chapters (Agra, Jaipur, Kerala), the seasonal tip, and footer
- `styles.css` – all styling; colours and fonts are variables at the top
- `script.js` – hero slideshow, solid header on scroll, and page interactions

## Design notes

- The photos lead. The hero cycles through one photo per stop, and each stop opens with a full-width photo and a very large place name.
- The route bar under the hero is sized by days spent: Agra 2, Jaipur 3, Kerala 5. Each segment links to its chapter.
- Each stop has its own colour (marigold, rose, green) used on its chip, its divider and the layer behind its arch-cropped photo.
- The arch is one shared SVG `clipPath`, so the shape is defined once and scales to any box.
- The tip is a 12-month strip so the answer is visible at a glance. The text version is in each row's `aria-label`.
- The route is a departures board. Its letters flip into place when it scrolls into view, and each row links to its chapter.

## Animation (all in `styles.css` and `script.js`)

- Hero: a plane draws a dashed flight path (SVG mask plus `animateMotion`, on one shared clock), the photos crossfade and slowly zoom, and the headline rises word by word.
- Each stop: the place name builds letter by letter, a passport stamp lands, the line above "Good to know" draws itself, the arch's colour layer slides out, and the facts slide in.
- Parallax on the hero and the full-width photos.
- Journey tracker: a strip under the header where a plane moves along a ten-day line as you scroll, with the day and place updating.
- Season bars grow up from the bottom.
- Motion mode: a small script in `<head>` respects the device's reduce-motion setting before the page paints. In calm mode the flight path, slideshow autoplay, zooms, parallax and reveals are off and the page shows its finished state.
- Starting (hidden) states only apply when JavaScript is running, so nothing stays invisible without it.

## Photos

The photos are served by Unsplash and do not require attribution under the Unsplash License. Fonts: Rozha One and Instrument Sans, Google Fonts.
