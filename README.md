# NEXUS-CYBORG

A cyborg-themed landing page for **Techfest, IIT Bombay** — built as a design assignment by a Techfest Campus Ambassador.

> Built by humans. Powered by what if.

## Preview

- Live site: https://nexus-cyborg-ss-ed6e.vercel.app
- Repository: https://github.com/Haxxyyyy/NEXUS-CYBORG
- Official event site: https://techfest.org/

## What's on the page

- **Hero** — a synthetic-human portrait drawn live on canvas (wireframe mesh, optic implant, cortical port, scan beam, particles), framed with HUD rails, coordinates and a single magenta accent line.
- **The lab is open.** — what Techfest is, with a 2×2 HUD panel: 180,000+ annual footfall, 300+ events, 35,000+ competition participants, 20+ countries.
- **Watch. Build. Compete.** — an accessible module picker (ARIA tablist, arrow-key movement). Each module shows a spec sheet (Format / Flagship and similar rows) plus a visual bay: robot battles, workshops, exhibitions, competitions. On phones it becomes a swipeable rail with an edge fade and "swipe" cue.
- **From the lab to your hands.** — a boot-sequence circuit trace that draws in on scroll, horizontal on desktop and vertical on mobile, with stage cards and a 30th-edition / December 2026 end node.
- **Find your build crew.** — the community pitch plus a crew protocol panel.
- **FAQ** — honest answers, including what this page is and isn't.
- **Closing CTA** — go from "what if" to "it works."

Primary CTAs ("Explore Techfest", "Find your event") link to **https://techfest.org/** in a new tab. Secondary buttons stay as in-page anchors.

## Built with

- Semantic HTML5
- Hand-written CSS3 — design tokens, `clip-path` milled corners, 1px HUD dividers, fluid `clamp()` type and spacing
- Vanilla JavaScript (no framework, no build step)
- Canvas 2D for the portrait

Type: **Chakra Petch** (display), **Barlow** (body), **JetBrains Mono** (HUD readouts). There are **no images, no 3D model downloads and no UI libraries** — the portrait and the four bay illustrations are drawn procedurally (canvas / inline SVG), so the page ships no large assets.

## Project structure

```
NEXUS-CYBORG/
├── index.html          # page content and inline SVG illustrations
├── style.css           # design tokens, layout, motion, responsive rules
├── script.js           # loader, nav, reveals, count-up, module picker, trace
├── cyborg-visual.js    # the canvas portrait renderer
└── README.md
```

## Run locally

The page is static, but `cyborg-visual.js` is an ES module, so serve the folder over HTTP rather than opening `index.html` with `file://`.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or use VS Code Live Server, `npx serve`, or any static server.

## Deploy

No build command, no environment variables.

- **Vercel** — import the repo, framework preset *Other*, build command empty, output directory `.` . Pushes to `main` deploy automatically.
- **GitHub Pages** — Settings → Pages → Deploy from branch → `main` / root.
- **Netlify** — drag the folder into Netlify Drop, or connect the repo with publish directory `.`.

## Accessibility & performance notes

- Mobile, tablet and desktop layouts from 320px up; fluid type and spacing.
- Module picker uses a real tablist: `aria-selected`, labelled panels, arrow keys, Home / End, visible focus.
- Skip link, labelled landmarks, keyboard-operable FAQ (`<details>`), focus-visible styles.
- `prefers-reduced-motion` stops the marquee, scan sweep, meters, count-ups, reveal transitions, the circuit-trace draw and the canvas animation loop — the portrait renders as a still.
- The canvas pauses off-screen and when the tab is hidden, caps device pixel ratio at 2, and the page ships no external JavaScript.

## Content note

Techfest figures on the page are sourced (annual footfall, events and competitions, competition participants, countries, international universities, Robowars finals attendance, and the 30th edition in December 2026). No specific dates, ticket prices, prize pools, fees or event names beyond the four categories are published here; the official site is linked for those.

## Disclaimer

**Independent concept project — not an official Techfest IIT Bombay site.** Made by a Techfest Campus Ambassador; not affiliated with or endorsed by IIT Bombay.
