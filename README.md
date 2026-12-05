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
- Three.js (procedurally modelled 3D cyborg head and real-time holographic scene)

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

## 3D hero features

- Procedurally modelled transparent cyborg head using Three.js geometry
- Cyan holographic shell, wireframe scan mesh and illuminated cybernetic details
- Floating HUD readouts and targeting markers
- Animated horizontal scan beam
- Drifting particle field, orbital guides and diagnostic ticks
- Subtle pointer-controlled rotation with a neutral return when the pointer leaves
- Responsive camera framing and reduced-motion-aware animation

The head is generated in code; no external 3D model file is required. Three.js is loaded from jsDelivr, so the interactive 3D hero requires an internet connection.

## Deploy

The site is static and can be deployed on Vercel or GitHub Pages. No build command is required. Vercel is connected to the repository's `main` branch and deploys new commits automatically.

## Customisation

- Edit page copy and HUD labels in `index.html`.
- Adjust the layout and visual styling in `style.css`.
- Modify the 3D geometry, materials, lights, particles and animation in `cyborg-scene.js`.
- Update navigation and page interactions in `script.js`.

---

Made as a student concept project. NEXUS is a fictional creative direction, not a real organisation.
