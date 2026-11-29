# Mavera

3D jewelry store: home (scroll-driven 3D rings), shop, product viewer (drag to turn) and cart with WhatsApp checkout.
Plain HTML, CSS and Three.js, no build step needed.

## Run
Models load from `models/`, so use a local server (opening the file directly will not work):
`npx serve .` then open the shown address.

## Edit
- WhatsApp number: top of `app.js` (`WHATSAPP`)
- Products and prices: `PRODUCTS` list in `app.js`
- Replace a 3D model: put a `.glb` in `models/` and set `model:'name'` on the product
- Single-file build: `python3 build.py` creates `dist/mavera.html`

## Deploy free
GitHub repo Settings > Pages > Deploy from branch `main` / root.
