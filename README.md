# VELORA — The Art of Time

VELORA is a fictional watch design atelier. Its digital exhibition follows the Meridian V01 through time, light, mechanical structure and surface finish, then lets visitors specify their own version.

## Run locally

Use Node.js 20.9 or later and npm. Development used Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Verification and production preview

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run preview
```

The production preview serves the static export at http://127.0.0.1:3000/. Set `PORT` if that port is in use. The contents of `out/` can be served by a static host. Set `VELORA_BASE_PATH` before building and previewing if the site is served under a subpath.

Playwright starts an independent local server. It uses the installed Windows Chrome when available. Elsewhere, run `npx playwright install chromium` or set `PLAYWRIGHT_CHROME`. Captures go to the ignored `review/` directory.

## Rendering and interaction

- Next.js, React and TypeScript prerender the exhibition. Images and typefaces are local assets.
- The Time Studio uses a native 24-hour slider with four named presets. Local time comes from the browser clock. One reading drives the digital time, the hand angles, the interpolated key light position and color, the reflection level, the floor and the contact shadow.
- Three.js and React Three Fiber render the watch. The Time Studio renders on input or clock updates. WebGL scenes mount as they enter the viewport and release their context when they leave.
- The mechanical exhibit uses native scroll position and provides explicit controls for each layer. A separate photographic study shows the engraved dial. Reduced motion retains the controls and uses direct transitions.
- The material atelier supports 27 combinations with front and caseback inspection, zoom, reset, persistence and share links. Selected materials stay synchronized in the SVG fallback.
- On devices without WebGL 2, an SVG illustration uses the same clock calculations, configuration and part selection. The fallback uses the changing backdrop and contact shadow, while the live model receives directional and reflected light.

The movement geometry is an interpretive design study, and the local photographic studies show finer surface detail than the real-time model. All specifications are fictional design targets. [Asset sources and licenses](ASSETS.md)

## Recording

Use a 1920 × 1080 viewport. Pause on the opening and enter the Time Studio. Select First Light, drag through noon into Golden Hour, then choose After Hours. Continue through the mechanical exhibit, pause on the dial poster, select materials and show the caseback. End on the closing clock.
