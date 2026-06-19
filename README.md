# GLSL Art Studio

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-1.0-990000?logo=webgl&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-48%20passing-10B981)
![License](https://img.shields.io/badge/license-MIT-green)

**Live-code GLSL fragment shaders in the browser — real-time WebGL rendering, 12 animated presets, custom uniform sliders, and PNG export.**

---

## Problem Statement

GLSL fragment shaders are one of the most expressive creative coding mediums on the planet — yet the gap between idea and running code is enormous. Setting up a local WebGL project, wiring up uniforms, managing the render loop, and debugging cryptic OpenGL errors stops most people before they write a single creative line.

Online shader playgrounds exist, but they feel either too minimal (no editor quality) or too heavyweight (sign-up walls, slow cold starts). Developers who want to experiment with procedural math, noise functions, raymarching, or creative effects deserve a friction-free studio that starts instantly in the browser.

GLSL Art Studio bridges that gap: open a URL and you're live-coding a fragment shader with a professional editor, immediate WebGL output, a curated preset gallery to learn from, and one-click PNG export.

---

## Features

- **Live GLSL Editor** — CodeMirror 6 with C/GLSL syntax highlighting, line numbers, active-line highlighting, and keyboard shortcuts
- **Real-time WebGL Rendering** — Every keystroke triggers a debounced recompile (400ms); valid shaders swap in instantly without a flicker
- **12 Animated Presets** — Plasma, Mandelbrot, Julia Set, Voronoi, Starfield, Fire, Ocean Waves, Aurora Borealis, Kaleidoscope, Tunnel, Neon Grid, and Raymarching
- **Detailed Error Console** — GLSL compile errors are parsed and shown with line numbers; click a tab to switch between errors and uniforms
- **Custom Uniform Sliders** — Add any `uniform float` with a name, min, max, and step; sliders update the shader in real time
- **PNG Export** — Captures the current frame at full canvas resolution with a single click
- **Share via URL** — The entire shader source is encoded into a shareable URL (base64 + URI encoding)
- **Save to LocalStorage** — Name and persist shaders between sessions; re-load or delete them from the sidebar
- **Pause / Resume** — Freeze time with Space bar; the elapsed-time counter accounts for paused duration so animation resumes cleanly
- **Mouse Input** — `u_mouse` is automatically wired: `(x, y)` normalized 0–1, with `y` flipped to match GLSL conventions
- **Glassmorphism UI** — Frosted-glass sidebar, dark studio aesthetic, gradient accents, and micro-interactions throughout
- **Keyboard Shortcuts** — `Space` to pause/resume, `Esc` to close gallery

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| React 18 | UI state and component tree | Hooks make it easy to wire imperative WebGL and CodeMirror into declarative state |
| TypeScript 5 (strict) | Type safety | Catches uniform mismatches and renderer API errors at compile time |
| Vite 5 | Build + dev server | Sub-second HMR; no config required for TypeScript + React |
| WebGL 1 | Shader rendering | Maximum browser support (including Safari mobile); no three.js overhead |
| CodeMirror 6 | Code editor | Best-in-class web editor; modular, performant, extensible |
| `@codemirror/lang-cpp` | GLSL syntax highlighting | GLSL is a strict C dialect; C++ highlighter provides full coverage |
| Framer Motion 11 | Animations | Declarative enter/exit animations for sidebar, toasts, error items |
| Tailwind CSS 3 | Styling | JIT utility classes; custom `studio-*` color tokens |
| Lucide React | Icons | Lightweight, tree-shakeable SVG icons |
| Vitest 2 | Testing | Vite-native test runner; same transform config as the build |

---

## Architecture

```
Browser
│
├── React App (src/App.tsx)
│   ├── State: fragmentSource, errors, uniforms, presets, savedShaders
│   ├── Debounce: 400ms after keystroke → compile
│   └── Effects: pause/resume renderer, apply custom uniforms
│
├── Editor Pane (40% width)
│   ├── CodeMirror 6 (src/components/Editor.tsx)
│   │   └── Extensions: basicSetup, oneDark, cpp(), studioTheme
│   └── Bottom Panel
│       ├── Error Console (src/components/ErrorConsole.tsx)
│       └── Uniform Panel (src/components/UniformPanel.tsx)
│
├── Canvas Pane (60% width)
│   └── GLCanvas (src/components/GLCanvas.tsx)
│       └── ShaderRenderer (src/lib/renderer.ts)
│           ├── WebGLRenderingContext
│           ├── Full-screen quad buffer (6 vertices, 2 triangles)
│           ├── Vertex shader: pass-through a_position → gl_Position
│           ├── Fragment shader: user-supplied GLSL
│           ├── Uniforms: u_time, u_resolution, u_mouse
│           └── requestAnimationFrame render loop
│
├── Sidebar (src/components/Sidebar.tsx)
│   ├── 12 Preset Cards with accent-color swatches
│   └── Saved Shaders list (localStorage)
│
└── Utilities
    ├── src/lib/shader-utils.ts   — parseGLSLErrors, extractUniforms, hasMainFunction
    ├── src/lib/presets.ts        — PRESETS array, DEFAULT_SOURCE
    └── src/lib/storage.ts        — localStorage CRUD, URL serialization
```

---

## Project Structure

```
project-2026-06-19-glsl-art-studio/
├── index.html                    # Root HTML with Google Fonts
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript strict config
├── tsconfig.node.json            # Vite config types
├── vite.config.ts                # Vite + Vitest config
├── tailwind.config.js            # Custom color tokens and animations
├── postcss.config.js             # Autoprefixer
├── .eslintrc.js                  # ESLint rules
├── .prettierrc                   # Prettier formatting
├── .env.example                  # Environment variable docs
├── .gitignore                    # Node, dist, .env exclusions
├── nginx.conf                    # Production nginx SPA config
├── Dockerfile                    # Multi-stage: deps → build → nginx
├── docker-compose.yml            # Production: port 8080
├── docker-compose.dev.yml        # Dev server: port 5173 with volume mount
│
├── src/
│   ├── main.tsx                  # React root mount
│   ├── App.tsx                   # Main layout and state orchestration
│   ├── index.css                 # Tailwind + custom CSS (glassmorphism, scrollbars)
│   ├── test-setup.ts             # Vitest + jest-dom setup
│   │
│   ├── types/
│   │   └── index.ts              # ShaderError, ShaderPreset, CustomUniform, SavedShader, etc.
│   │
│   ├── lib/
│   │   ├── renderer.ts           # ShaderRenderer class (WebGL, compile, render loop)
│   │   ├── presets.ts            # 12 GLSL preset sources + metadata
│   │   ├── storage.ts            # localStorage CRUD + URL encode/decode
│   │   └── shader-utils.ts       # parseGLSLErrors, extractUniforms, stripComments
│   │
│   └── components/
│       ├── Header.tsx            # Top bar: logo, status, FPS, action buttons
│       ├── Editor.tsx            # CodeMirror 6 wrapper with external-sync
│       ├── GLCanvas.tsx          # WebGL canvas + compile trigger + uniform bridge
│       ├── Sidebar.tsx           # Preset gallery + saved shaders + save button
│       ├── ErrorConsole.tsx      # Animated error list with line numbers
│       └── UniformPanel.tsx      # Custom uniform add/edit/delete with range sliders
│
└── tests/
    ├── shader-utils.test.ts      # 20 tests: error parsing, uniform extraction, etc.
    ├── presets.test.ts           # 13 tests: all 12 presets validated structurally
    └── storage.test.ts           # 15 tests: CRUD, URL round-trip, custom uniforms
```

---

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-06-19-glsl-art-studio.git
cd project-2026-06-19-glsl-art-studio
cp .env.example .env
docker-compose up -d
```

Open http://localhost:8080

---

## Local Dev Setup

### Prerequisites

- Node.js 20+
- npm 9+

### Install

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open http://localhost:5173

### Build for Production

```bash
npm run build
npm run preview   # Preview at http://localhost:4173
```

### Run Tests

```bash
npm test                # Run once
npm run test:watch      # Watch mode
```

### Lint & Format

```bash
npm run lint
npm run format
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_ANALYTICS_URL` | No | `""` | Optional analytics endpoint | `https://plausible.io/api/event` |
| `VITE_SHARE_API_URL` | No | `""` | API for cloud shader sharing (future) | `https://api.example.com/shaders` |
| `PORT` | No | `4173` | Port for `npm run preview` | `8080` |

---

## Shader Uniforms Reference

Every shader has access to these built-in uniforms (automatically wired by the renderer):

| Uniform | Type | Description |
|---|---|---|
| `u_time` | `float` | Elapsed time in seconds (paused time excluded) |
| `u_resolution` | `vec2` | Canvas pixel dimensions `(width, height)` |
| `u_mouse` | `vec2` | Mouse position normalized 0–1, Y-flipped for GLSL |

Custom uniforms declared in your shader (`uniform float u_speed;`) can be controlled via the **Uniforms** tab.

### Minimal Shader Template

```glsl
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    gl_FragColor = vec4(uv, 0.5 + 0.5 * sin(u_time), 1.0);
}
```

---

## Preset Gallery

| Name | Category | Description |
|---|---|---|
| Plasma | effect | Classic animated plasma using layered sine waves |
| Mandelbrot | math | Animated Mandelbrot set with cycling color palette |
| Julia Set | math | Animated Julia set with smoothly orbiting parameter |
| Voronoi | procedural | Animated Voronoi cells with glowing edges |
| Starfield | effect | Warp-speed starfield tunnel with nebula glow |
| Fire | procedural | Procedural fire using fractal Brownian motion |
| Ocean | effect | Realistic ocean waves with sky and sun reflection |
| Aurora | effect | Northern lights with star-filled sky |
| Kaleidoscope | effect | Rotating symmetrical kaleidoscope pattern |
| Tunnel | procedural | Infinite neon tunnel fly-through |
| Neon Grid | effect | Pulsing neon grid with wave propagation |
| Raymarching | raymarching | Raymarched rotating torus and sphere with lighting |

---

## Design System

### Colors

| Token | Value | Usage |
|---|---|---|
| `studio-bg` | `#0a0a0f` | App background |
| `studio-surface` | `#12121a` | Header, panel backgrounds |
| `studio-panel` | `#1a1a26` | Card and sidebar fill |
| `studio-border` | `#2a2a3a` | Subtle separators |
| `studio-accent` | `#7c3aed` | Primary violet accent |
| `studio-cyan` | `#06b6d4` | Secondary cyan |
| `studio-magenta` | `#ec4899` | Tertiary pink |
| `studio-green` | `#10b981` | Success, live indicator |

### Typography

- **UI**: Inter (400/500/600/700) via Google Fonts
- **Code**: JetBrains Mono (400/500/600) → Fira Code → Consolas → monospace fallback

### Design Trends Implemented

1. **Glassmorphism** — `.glass-panel` class: `bg-white/5 backdrop-blur-md border border-white/10`; used on sidebar and modal overlays
2. **Motion UI** — Framer Motion throughout: sidebar slides in with spring physics, preset cards animate in, error items stagger on entry, pause overlay fades in/out
3. **Micro-interactions** — `active:scale-95 transition-all` on every interactive element; hover states on preset cards with `scale(1.02)` and border glow
4. **Gradient accents** — `.gradient-text` class (`from-violet-400 via-cyan-400 to-pink-400`) on the logo; preset accent colors used for swatches and borders
5. **Dark mode** — Entire app is dark-native; `darkMode: 'class'` configured in Tailwind with `html.dark` root
6. **Skeleton / loading states** — Animated compilation spinner in ErrorConsole; animated dots in header during compile phase
7. **Neubrutalism elements** — Strong semantic color blocks for error console items (red left border on error lines), high-contrast status pills

---

## Performance

- **Debounced compilation**: 400ms delay prevents compiling on every keystroke
- **Pending program swap**: New WebGL program waits until the next render frame to swap in, avoiding visual glitches
- **No-allocation render loop**: `Float32Array` quad buffer created once; only uniform locations are looked up per frame
- **CSS class toggle for status indicators**: No React re-renders during the 60fps WebGL loop
- **Vite production build**: Tree-shaking + minification; ~265KB gzip for the entire bundle including CodeMirror

---

## Security

- **No server-side execution**: GLSL compiles entirely in the browser; no user code reaches a server
- **Input sanitization**: Shader source is passed directly to WebGL's `shaderSource()` — the GPU driver's compiler is the sandbox
- **URL sharing**: Shader source is base64+URI encoded; the decoder uses a try/catch and ignores malformed payloads
- **LocalStorage isolation**: All storage uses namespaced keys (`glsl-studio:*`); operations are wrapped in try/catch to handle full-storage gracefully
- **No external dependencies at runtime**: No CDN scripts, no third-party requests; content-security-policy friendly

---

## Known Limitations

- **WebGL 1 only**: Uses the original WebGL API for maximum compatibility; no `#version 300 es` syntax support. Shaders must use `gl_FragColor` and avoid ES3 features like `in`/`out` declarations
- **No texture support**: Sampling `sampler2D` uniforms requires uploading images; this is not yet implemented
- **Single fragment shader**: The vertex shader is fixed (full-screen quad pass-through); custom vertex shaders are not supported
- **No shader forking/versioning**: Save creates snapshots but there is no diff view or history
- **Large bundle size**: CodeMirror adds ~200KB gzip; code-splitting is not yet configured

---

## API Reference (Storage Module)

### `saveShader(shader)`
Persists a new shader to localStorage. Returns the saved shader with `id`, `createdAt`, and `updatedAt` timestamps.

### `loadSavedShaders()`
Returns all saved shaders as `SavedShader[]`. Returns `[]` if nothing is saved or storage is unavailable.

### `deleteShader(id)`
Removes the shader with the given `id` from localStorage.

### `serializeShaderToURL(source)`
Encodes the shader source as a base64 URL parameter and returns the full URL string.

### `deserializeShaderFromURL()`
Reads the `shader` query parameter from the current URL and decodes it. Returns `null` if absent or malformed.

---

## Deployment Guide

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway up
```

### Fly.io

```bash
fly launch
fly deploy
```

Fly.io auto-detects the Dockerfile and serves on port 80.

### DigitalOcean App Platform

Push to GitHub → New App → Docker → Select branch. Set port to `80`. Deploy.

### Self-hosted VPS

```bash
git clone https://github.com/AgastyaTeja1/project-2026-06-19-glsl-art-studio.git
cd project-2026-06-19-glsl-art-studio
docker-compose up -d
# Runs on port 8080
```

For HTTPS, put Caddy or nginx in front:
```
reverse_proxy localhost:8080
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-preset`
3. Follow existing code style (TypeScript strict, Prettier)
4. Add or update tests in `tests/`
5. Ensure `npm run build` and `npm test` both pass
6. Submit a PR with a clear description

**Adding a new preset**: Add an entry to the `PRESETS` array in `src/lib/presets.ts`. The preset must declare `precision mediump float`, the three standard uniforms, and a `void main()` that sets `gl_FragColor`.

---

## License

MIT © 2026 AgastyaTeja1
