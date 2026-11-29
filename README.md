# VELORA — Beyond Time

A fictional watchmaking campaign for the V01 Meridian. The experience pairs studio photography and ivory editorial layouts with an exploded study of an automatic watch and a configurator.

## Run locally

Use Node.js 20.9 or later and npm. The project was developed on Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The experience runs entirely in the browser.

## Build and preview

```sh
npm run build
npm run preview
```

Open http://127.0.0.1:3000. Stop the development server first or set `PORT` to use another port. The preview binds to loopback.

Deploy the contents of `out/` to a static host. For a host serving the site under a path such as `/velora`, set `VELORA_BASE_PATH=/velora` before building and use the same value when starting the preview. Set the variable in PowerShell with `$env:VELORA_BASE_PATH = '/velora'`. On GitHub Pages, use a static artifact or an equivalent publishing method that preserves the `_next` directory. The project has no deployment workflow.

## Check the project

```sh
npm run lint
npm run typecheck
npm run build
npm test
```

The Playwright configuration uses the installed Windows Chrome if present. Otherwise, install Chromium with `npx playwright install chromium`. Set `PLAYWRIGHT_CHROME` to point at a different Chrome executable. The tests start an independent static server and write screenshots under `review/`.

## Architecture

- **Next.js App Router, React and TypeScript.** The campaign, technical specifications and footer prerender as static HTML. The mobile menu, anatomy sequence and configurator hydrate on the client.
- **Three.js and React Three Fiber.** A shared procedural watch supplies both 3D views. Lathed cases, beveled lugs, a fluted crown, concentric dial texture, handset, strap geometry and visible gears render with a studio reflection environment. In standard motion mode the hands show the browser's local time. Scenes load near the viewport and release their rendering context when they leave it.
- **Native scroll and CSS.** The anatomy section separates and reassembles five watch layers as you scroll. Each layer also has a button and text description. Reduced-motion mode lets visitors inspect the layers without the pinned scroll sequence.
- **Configuration.** Three case finishes, three dial colors and three straps update the model. The latest configuration stays in browser storage when available. A share link encodes the options in the URL and can be copied manually when clipboard permissions are unavailable. Reset restores the campaign configuration.
- **Illustrated fallback.** A local SVG responds to the same options, rotation controls and anatomy layers when WebGL 2 cannot initialize. Its rotation is an illustrated approximation. The photographic concept studies and the geometric model have different levels of surface detail.

See [ASSETS.md](ASSETS.md) for sources and licenses. VELORA is an independent fictional watch design and digital experience. All specifications are design targets.

## Recording

Use a 1920 × 1080 viewport with standard motion enabled. Hold on the opening, select **Explore the Meridian**, and scroll through the ivory introduction. Continue into **Anatomy of precision** slowly enough to see the watch separate and reassemble. Pause on the craftsmanship macro. In the design studio, change the finish, dial and strap before selecting **Show caseback**. End on **Time is yours.**
