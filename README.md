# bdiaz.us

Blanca Diaz's portfolio. Plain HTML and CSS, no build step, served by GitHub Pages.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html` home: sticky bio and work tiles
- `paytient-admin.html`, `paytient-member.html`, `carrot.html`, `color.html`, `dandelion.html` case studies
- `about.html`
- `style.css` every style, with the colour and type tokens at the top
- `site.js` small extras: before/after sliders, video pause buttons, callouts that draw in, the case study side list
- `assets/` images (WebP), videos and icons

## Editing a case study

Each section follows one pattern: a small label, a heading that states the finding, then a `.cd` row of
constraint, what I did, and what changed. Extra depth goes in a `<details class="deep">` "Go deeper" panel.
Orange is only for callouts and key numbers.
