# AGGF Fellow Spotlight Generator

A web app for **Africa Green Growth Fellowship (AGGF)** participants to create their
personalised "I am an AGGF Fellow" spotlight image.

Participants can:
- Upload their picture (fills the card; drag to reposition, zoom to scale)
- Type their name
- Add **#MyAGGFGoals** (3 lines)
- Download the final high-resolution PNG
- Share to WhatsApp / X / Facebook / LinkedIn (native share with the image on mobile)

All image processing happens **in the browser** — photos never leave the device.

## Run locally

Just open `index.html` in a browser (no build step, no server required).

## Tech

Static site: `index.html`, `styles.css`, `app.js`. The poster template is composited
onto an HTML canvas; `template-data.js` holds the base-64 poster so it works offline.
