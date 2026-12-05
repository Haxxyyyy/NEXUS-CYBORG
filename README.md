# NEXUS — Cybernetic Interface

A responsive, cinematic landing page concept exploring the intersection of human potential, artificial intelligence, robotics, neural interfaces and space technology.

> **Independent concept project.** This is not an official IIT Bombay Techfest website or an official representation of Techfest.

## Preview

- Live site: https://nexus-cyborg-ss-ed6e.vercel.app
- Repository: https://github.com/Haxxyyyy/NEXUS-CYBORG

## Built with

- HTML5
- CSS3 (responsive layouts, holographic HUD, gradients, scan effects and motion)
- Vanilla JavaScript
- Three.js with GLTFLoader for the cinematic 3D hero

## Project structure

```
NEXUS-CYBORG/
├── index.html
├── style.css
├── script.js
├── cyborg-scene.js
└── README.md
```

## Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Haxxyyyy/NEXUS-CYBORG.git
   ```
2. Open the folder in VS Code.
3. Start a local server (for example, VS Code Live Server). The Three.js scene uses ES modules and should be served over HTTP rather than opened with `file://`.

## 3D hero asset and provenance

The hero now loads a realistic sci-fi cyborg character as a GLB model and frames it as a tight portrait. The previous procedural geometric head has been removed.

- **Asset:** [Sci-Fi Cyborg Character](https://mint.gg/free-3d-models/sci-fi-cyborg-character)
- **Format:** GLB, approximately 2.2 MB, with embedded textures
- **License:** CC0 1.0 Universal, as declared by the asset publisher. The publisher states that the model may be modified and used commercially without attribution.
- **Runtime delivery:** model is loaded from the publisher's CDN using Three.js GLTFLoader; it is not bundled in this repository.
- **Visual treatment:** PBR materials, cyan/violet rim lighting, soft beam volumes, scan sweep, particle field, orbit guides, subtle pointer parallax and slow camera drift.

The 3D hero therefore requires an internet connection to load both Three.js and the external GLB asset. If the asset CDN is unavailable, the page reports the projection as offline rather than showing the old geometric placeholder.

## Deploy

The site is static and can be deployed on Vercel or GitHub Pages. No build command is required. Vercel is connected to the repository's `main` branch and deploys new commits automatically.

## Customisation

- Edit page copy and HUD labels in `index.html`.
- Adjust the layout and visual styling in `style.css`.
- Modify the GLB framing, lighting, effects and animation in `cyborg-scene.js`.
- Update navigation and page interactions in `script.js`.

---

Made as a student concept project. NEXUS is a fictional creative direction, not a real organisation.
