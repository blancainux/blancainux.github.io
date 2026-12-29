# bdiaz.us

Blanca Diaz's portfolio. Plain HTML, CSS and JavaScript. There is no framework and no build step: edit a file,
refresh the browser, push, and GitHub Pages publishes it.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Where things are

```
index.html               Home
about.html               About
paytient-admin.html      Case study: agent console
paytient-member.html     Case study: member portal
paytient.html            Short program overview, linked from the two Paytient studies
color.html               Case study
carrot.html              Case study
dandelion.html           Case study

css/base.css             Colors, fonts, navigation and footer. Every page.
css/components.css       Device frames, callouts, video button, project tiles. Every page.
css/home.css             Home only
css/case-study.css       Case studies and the program overview
css/about.css            About only

js/main.js               Before/after sliders, video pause buttons, home page wave and card stack, callout fade,
                         side list highlight, click-to-zoom lightbox
js/intro.js              Home page opening animation

assets/<project>/        Images and videos, one folder per project
assets/blanca-diaz-resume.pdf
```

## Common changes

| To change                       | Edit                                                                                                                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A color, in light or dark mode  | The tokens at the top of `css/base.css`. Each is `light-dark(light, dark)`. The site shows light mode only: `color-scheme: light` in `:root`. Set it to `light dark` to turn dark mode back on. |
| A project's background gradient | The `.theme-…` classes in `css/base.css`                                                                                                                                                        |
| Text on a page                  | That page's HTML. Comments mark every case study section.                                                                                                                                       |
| The résumé                      | Replace `assets/blanca-diaz-resume.pdf`, keeping the same name, and change the `?v=` date in every link to it so browsers skip their old copy. Leave off your phone number and city.                                                                                           |
| The navigation or footer        | All 8 pages repeat the navigation, and all but Home repeat the footer. Use find and replace across files.                                                                                       |

### Add a case study

1. Copy `carrot.html` and rename it.
2. Add a `.theme-…` class in `css/base.css` and use it on the `.case-hero`.
3. Put its images in a new `assets/<project>/` folder.
4. Keep each `id` in the side list (`.section-nav`) matched to a `<section id="…">`.
5. Add a `.project-card` to `index.html`, and update the `.next-link` on the study before it.

### Building blocks

- **Before/after slider:** copy a `.compare` block. The second image goes in `.compare__after`. Use two images of the
  same size.
- **Looping video:** put `<video data-loop>` inside a `.video-box`. The script adds the pause button and plays it only
  while it's on screen. Give every video a `poster` (its first frame as WebP, named `<video>-poster.webp`) and
  `preload="none"`, so nothing downloads until the visitor scrolls to it. Set its `width` and `height` to the
  video's own size so the page doesn't jump while it loads. Only a video in the page header uses
  `preload="metadata"`.
- **Callout:** a `.callout` inside `.hero-visual`. The inline `left`, `right` and `top` values pin it to the picture.
- **Home page card stack:** the angle, turn and spacing are `--lean`, `--slant` and `--peek` in `css/home.css`. Each
  project is still a normal `.project-card`, so adding one needs no script changes.
- **Home page opening animation:** `js/intro.js`, with its styles in `css/home.css`. Speeds are in `TIMING` at the top of
  the file. It plays once per visit (`intro-seen` in `sessionStorage`), and only when the cards are stacked, so not with
  reduced motion or on a very short screen. The script in the `<head>` of `index.html` decides. To see it again while
  working on it, open the page in a new tab. A new project card joins the circle by itself.
- **Click to zoom:** every image in `<main>` with `alt` text opens larger when clicked, and so do `.journey-map`,
  `.ia-map` and `.result-types` diagrams. Images in links, sliders, header phones and `.member-profile` are skipped.
  See `setUpLightbox()` in `js/main.js`.

## Case study structure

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

Writing rules: no small label above a heading. Headings state the finding in sentence case. Use "&" instead of "and"
in page text. Green is only for callouts, markers and key numbers.

## Analytics

Every page loads the Umami script at the end of `<head>`. It only counts visits on bdiaz.us (`data-domains`), so
local copies and previews stay out of the numbers. A new page needs the same script tag. To see which company a visit
came from, share links like `https://bdiaz.us/?utm_source=companyname`.

## Conventions

- Class names say what a thing is, in lowercase with hyphens. `block__part` is a piece of a block, and
  `block--variant` is a version of it.
- Images are WebP or SVG, with `width`, `height` and `alt` set so the page doesn't jump while loading. Export at most
  2400px wide (twice the widest the lightbox shows) and add `loading="lazy"` to anything below the first screen.
- Videos are H.264 MP4, about 1600px wide, with no sound track. Aim for under 1 MB per 10 seconds (around
  0.6–0.9 Mbps); screen recordings stay sharp at that rate. On the homepage card stack, only the front card's video
  plays, so the cards behind it download nothing until they come forward.
- Delete an image or video from `assets/` when no page uses it anymore.
- Text needs a contrast of at least 4.5 to 1. Motion respects `prefers-reduced-motion`.
- Code is formatted with Prettier: `npx prettier --write "**/*.{html,css,js}"`.
