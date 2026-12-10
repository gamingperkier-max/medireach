# MediReach website

A static, responsive company website. No build step, no installation, no login or accounts.
It works from `index.html` directly and deploys to Vercel (or any static host) as-is. No
`vercel.json` is needed.

## Run it

**Easiest:** double-click `index.html`.

**With a local server** (needs Python 3), from this folder:

    python3 -m http.server 8000

Then open <http://localhost:8000>. On Windows, use `py -m http.server 8000`.

**Vercel:** import the folder, or run `vercel` in it. Framework preset: *Other*. No build command,
output directory is the project root.

## Files

    index.html        All page content
    css/styles.css    Design: the brand palette is defined at the top
    css/fonts.css     Self-hosted Manrope (headings) and DM Sans (body)
    js/main.js        Nav, scroll effects, panels, accordions, guide, contact form
    js/scenes.js      The three 3D illustrations (Three.js, bundled, works offline)
    js/config.js      Form settings
    src/scenes.js     Readable source of the 3D scenes
    assets/           Logo (traced from the supplied JPG), fonts, fallback illustrations

## Company facts on the site

- Email: Medireachcomp@gmail.com (the one address for all inquiries)
- Location: WMSU, Zamboanga City, Philippines
- Founder: Terrance Yenko. Team: Abby Unga, Jacky Fernandez, Paula Andah, Romeo Astillero
- Services: Mental Health Assessment, Mental Health Resources, Student Support, Professional Referrals
- WMSU is shown as **in early discussions, not a confirmed partnership**. "Confirmed partners" says "None yet".
- No social media links. Privacy and consent policies are described as "being finalized".

Change any of these in `index.html` (search for the text).

## Interactive parts

- **Services**: each card expands for a little more detail.
- **Schools / Partners / Referrals**: three cards in the "Learn more" section open detail panels
  (one at a time). `#schools`, `#partners` and `#referrals` links open the right panel.
- **FAQ**: accordion. **Guide**: a three-question "where to start" helper (nothing stored or sent).
- **Nav**: sticky, sliding active marker, scroll progress bar, mobile menu.
- Motion respects `prefers-reduced-motion`; there is no scroll hijacking and no animation library.

## Contact form

With no setup, **Send message** prepares an email to Medireachcomp@gmail.com in the visitor's own
email app (nothing is sent until they press Send there). The page also offers "Copy message" and an
"Open in email app" link. This relies on the visitor having an email app set up.

To receive messages directly, put an HTTPS endpoint in `js/config.js` (`formEndpoint`). It gets a JSON
POST with `topic`, `name`, `contact`, `message` and `consent`, and should reply with a 2xx status.
If the endpoint is on another domain it must allow CORS.

## Brand palette

Primary red #A9212C, secondary red #D94A52, deep burgundy #681B25, white, soft background
#F8F6F6, charcoal #252525, light gray #EDEDED. The logo files keep the original artwork and its own red.

## 3D illustrations

A glossy heart (hero), a shield (About) and rings (contact) are rendered live with WebGL. They pause
off screen and fall back to flat illustrations in `assets/fallback-*.svg` without WebGL. To change
them, edit `src/scenes.js` and rebuild:

    npm i three esbuild
    npx esbuild src/scenes.js --bundle --minify --format=iife --outfile=js/scenes.js

## Before you publish

- [ ] **Check the logo's cross with a lawyer.** The Red Cross emblem is protected in the
      Philippines (RA 10530), including imitations likely to cause confusion. The logo is white
      on red, so never recolor it to a red cross on a white background.
- [ ] If you have the original vector logo, replace the three traced SVG files in `assets/`.
- [ ] Confirm WMSU in writing before listing it as a partner, then update the Partners panel.
- [ ] Review the **service descriptions** (the "Learn more" text) so they match what you offer.
- [ ] Confirm the **hotline numbers** still work (911; NCMH 1553, 0917 899 8727, 0919 057 1553). They
      appear in `index.html` and `js/main.js`.
- [ ] Finalize and publish your privacy, consent (ages 14–17) and disclosure policies, then replace
      the "being finalized" wording. Have a lawyer and a qualified mental health professional review it.
- [ ] Add real testimonials only if you have consented quotes. The section was removed.

## Credits

Icons: [Lucide](https://lucide.dev) (ISC). Fonts: Manrope and DM Sans (SIL OFL). 3D: [Three.js](https://threejs.org) (MIT).
