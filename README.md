# bdiaz.us

Blanca Diaz's portfolio. Plain HTML and CSS, no build step, served by GitHub Pages.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html` home: a quiet intro column with links, beside one column of work
- `paytient.html` short overview linking the two Paytient case studies
- `paytient-admin.html`, `paytient-member.html`, `carrot.html`, `color.html`, `dandelion.html` case studies
- `about.html`
- `style.css` every style, with the colour and type tokens at the top
- `site.js` small extras: before/after sliders, video pause buttons, callouts that draw in, the case study side list
- `assets/` images (WebP), videos and icons

## The case study structure

Every case study has the same parts in the same order:

1. Headline, lead, tags, facts and one hero visual
2. The short version, with up to three numbers
3. The three hardest calls, each linking to its decision
4. Role and team, with the project phases
5. Constraints
6. Research: questions, participants, methods, who it was for, then what I learned and what it decided
7. Three decisions: constraint, what I did, what changed, the tradeoff, then the visual
8. Outcome
9. What comes next
10. Gallery
11. Thank you

Rules: no small label above a heading. Headings state the finding in sentence case. Each number belongs to one
case study. Extra depth goes in a `<details class="deep">` panel. Orange is only for callouts and key numbers.
