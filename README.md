# Oasis Resort & Spa website

This is a static website; it has no build step or package installation.

## Editing the site

- `index.html` holds page content and layout.
- `styles.css` contains the cream, forest-green, and gold theme, components, and responsive styles.
- `site-config.js` holds room rates, capacity, check-in/out, and contact details.
- `script.js` handles booking estimates, inquiry email/WhatsApp links, mobile navigation, gallery filters/lightbox, and the saved theme choice.
- `images/` holds the supplied resort photos used by the hero, rooms, experiences, and gallery.

Use the theme button in the header to switch between light and dark mode. Your choice is saved in this browser.

To preview locally, run `python3 -m http.server 8000` in this folder and open `http://localhost:8000`.

The availability calculator provides estimates and opens a WhatsApp booking message; it does not check live inventory or submit reservations to a booking system.

The quick and group inquiry forms open the visitor's email app or WhatsApp with the entered details. The gallery filters and photo lightbox work entirely in the browser.
