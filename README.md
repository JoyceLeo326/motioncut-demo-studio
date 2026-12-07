<p align="center">
  <img src="./assets/hero.svg" alt="MotionCut Demo Studio — Browser-Native Product Demo and Spring-Zoom Motion Studio" width="100%" />
</p>

# MotionCut Demo Studio

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-6366f1?style=for-the-badge&logo=githubpages&logoColor=white)](https://joyceleo326.github.io/motioncut-demo-studio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22d3ee?style=for-the-badge)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20npm%20packages-10b981?style=for-the-badge)](./package.json)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520%20node%3Atest-818cf8?style=for-the-badge&logo=node.js&logoColor=white)](./tests/motion.test.js)

**A 100% browser-native, zero-install product demo motion studio** with critically damped spring-physics camera keyframes, real-time HTML5 Canvas 2D composition, timed caption pills, live screen capture, portable `.motioncut.json` specs, and **local watermark-free `.webm` video export** via `MediaRecorder`.

> **Launch instantly in your browser:** [https://joyceleo326.github.io/motioncut-demo-studio/](https://joyceleo326.github.io/motioncut-demo-studio/)  
> No desktop installer, no backend uploads, no sign-up, and no watermarks. Includes a built-in interactive product demo storyboard so you can edit zoom keyframes and export a real `.webm` demo video in **one click**.

---

## Render & Export Pipeline

```mermaid
flowchart LR
  subgraph Sources["1. Media Sources"]
    S1["Built-in Interactive Demo<br/>(Offscreen Canvas 2D)"]
    S2["Live Screen Capture<br/>(getDisplayMedia)"]
    S3["Local Video / Image<br/>(File Upload)"]
  end

  subgraph Engine["2. Deterministic Motion Engine (src/motion-engine.js)"]
    E1["evaluateCameraAtTime()<br/>Spring / Expo / Cubic"]
    E2["computeFrameLayout()<br/>16:9 · 1:1 · 9:16 + Crop Clamping"]
    E3["evaluateCaptionAtTime()<br/>Smooth Fade Envelope"]
  end

  subgraph Stage["3. Canvas 2D Compositor (src/compositor.js)"]
    C1["Studio Mesh Backdrop<br/>(8 Curated Presets)"]
    C2["Rounded Frame + Tilt<br/>macOS Chrome + Drop Shadow"]
    C3["Cursor Spotlight &<br/>Frosted Caption Pill"]
  end

  subgraph Outputs["4. Local Outputs"]
    O1["60fps Interactive Stage<br/>(Click-to-Focus Reticle)"]
    O2["Playable .webm Video<br/>(captureStream + MediaRecorder)"]
    O3["Portable Timeline Spec<br/>(.motioncut.json)"]
  end

  S1 --> C2
  S2 --> C2
  S3 --> C2
  E1 --> E2
  E2 --> C2
  E3 --> C3
  C1 --> C2 --> C3
  C3 --> O1
  C3 --> O2
  Engine --> O3
```

---

## Key Features

- **Deterministic Spring-Physics Camera Engine (`src/motion-engine.js`)**
  - Critically damped spring step response (`springSmooth`), `easeOutExpo`, `easeInOutCubic`, and `linear` keyframe curves.
  - Strictly clamped source zoom viewport calculation (`computeFrameLayout`) guarantees zoomed camera pans never reveal black borders near screen edges.
  - Pure ES Module shared identically between the browser studio and Node.js unit tests.
- **Instant One-Click Demo & Export**
  - Opens directly with a live procedurally animated product demo (code editor + live terminal + telemetry dashboard + animated cursor clicks) rendered on an offscreen canvas.
  - Switch effortlessly to **Live Screen Recording** (`navigator.mediaDevices.getDisplayMedia`) or **Uploaded Local Video/Image Clips**.
- **Dark-Cinema Creative Controls**
  - **8 Curated Studio Backdrops**: *Obsidian Aurora*, *Midnight Nebula*, *Sunset Velvet*, *Cyber Emerald*, *Nordic Ice*, *Solar Flare*, *Violet Mesh*, and *Carbon Minimal*.
  - **Aspect Ratio Presets**: `16:9 Landscape` (`1280×720`), `1:1 Social` (`1080×1080`), and `9:16 Vertical` (`720×1280`).
  - Live **Padding**, **Corner Radius**, **Drop Shadow**, **macOS Window Chrome**, **Cursor Spotlight**, and **Click-on-Canvas Focal Aiming**.
- **Multi-Track Timeline & Portable Project Specs**
  - Drag zoom keyframe diamonds directly along the timeline, tune scale (`1.0x–2.5x`), tilt, and easing curves, and author timed frosted-glass captions.
  - Save and reload validated `.motioncut.json` (`motioncut.project/v1`) specs at any time.
- **100% Local Watermark-Free WebM Export**
  - Captures `stageCanvas.captureStream(30)` through `MediaRecorder` (`VP9` / `VP8` auto-negotiation) and downloads a real playable `.webm` video file directly from your browser.

---

## Project Architecture

```text
motioncut-demo-studio/
├── index.html              # Dark-cinema studio shell & multi-track timeline UI
├── styles.css              # Zero-dependency studio design system
├── app.js                  # 60fps render loop, MediaRecorder WebM export, timeline & source controllers
├── .nojekyll               # Direct GitHub Pages ESM asset serving
├── src/
│   ├── motion-engine.js    # Pure ESM spring physics, layout solver, storyboard state & JSON schema validation
│   ├── compositor.js       # HTML5 Canvas 2D backdrop, window chrome, zoom crop, spotlight & caption renderer
│   └── demo-renderer.js    # Built-in procedural interactive product demo scene renderer
├── tests/
│   └── motion.test.js      # 20 automated unit tests using Node.js built-in node:test
├── package.json            # Zero-dependency ESM manifest (Node >= 20)
└── LICENSE                 # MIT License
```

---

## Quickstart

### 1. Run Locally in Browser
Because MotionCut Demo Studio uses native ES Modules with zero build step or bundlers, serve the directory with any static HTTP server:

```bash
# Using Python 3
python -m http.server 8080

# Or using Node / npx
npx serve .
```

Then visit `http://localhost:8080`.

### 2. Run the Automated Test Suite
Requires **Node.js ≥ 20** (no `npm install` needed):

```bash
npm test
```

This runs `node --test` against [tests/motion.test.js](./tests/motion.test.js), verifying easing math boundaries, spring camera interpolation, out-of-range time clamping, caption fade envelopes, aspect-ratio frame geometry (`16:9`, `1:1`, `9:16`), zoom viewport bounds clamping, `.motioncut.json` round-trip validation, and deterministic storyboard state evaluation.

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause timeline |
| `K` | Add Zoom Keyframe at current playhead |
| `←` / `→` | Step playhead backward / forward by `0.25s` |
| `Click on Canvas` | Aim `(focusX, focusY)` target of active Zoom Keyframe |
| `Delete` / `Backspace` | Delete selected keyframe or caption cue |

---

## Inspiration & Attribution

MotionCut Demo Studio was independently engineered from scratch as a zero-dependency, browser-native ES Module + Canvas 2D + `MediaRecorder` web studio, inspired by two remarkable open-source projects:

- **[`siddharthvaddem/openscreen`](https://github.com/siddharthvaddem/openscreen)** (★40k, MIT) — for pioneering accessible, open-source, watermark-free product demo creation with smooth zoom emphasis and clean presentation framing.
- **[`nexu-io/open-design`](https://github.com/nexu-io/open-design)** (★111k, Apache-2.0) — for showcasing local-first creative workspace design, interactive canvas tooling, and portable JSON-driven motion workflows.

---

## Author & License

- **Author:** Jiarui Liu ([`@JoyceLeo326`](https://github.com/JoyceLeo326)) · `jrleo326@gmail.com`
- **License:** [MIT License](./LICENSE) © 2026 Jiarui Liu
