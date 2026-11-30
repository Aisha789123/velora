# VELORA — Beyond Time

VELORA is a fictional watch design and digital exhibition centered on the V01 Meridian. The opening sets the watch on a dark plinth. A single scrolling display moves through form, anatomy, movement and reassembly before handing control to the material studio.

## Run locally

Use Node.js 20.9 or later and npm. Development was verified with Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The application runs entirely in the browser.

## Production and testing

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run preview
```

The preview serves the static export at http://127.0.0.1:3000. Set `PORT` to use another port if a development server is already running. Deploy the contents of `out/` to a static host. To build for a subpath, set `VELORA_BASE_PATH` before building and use the same value for the preview. The project has no public deployment workflow.

Playwright starts a second static preview. On Windows it uses the installed Chrome when present. Otherwise, run `npx playwright install chromium`. Set `PLAYWRIGHT_CHROME` to point to a different executable. Captures are written to the ignored `review/` directory.

## Rendering and interaction

- **Next.js, React and TypeScript** prerender the static application. The gallery rail uses fragment links and preserves native scroll behavior.
- **Three.js and React Three Fiber** render the watch in a single persistent exhibition stage. Scroll position controls the lens, yaw and staggered separation of the assembly. A local macro study blends over the rear view during the movement chapter.
- **The shared geometric model** uses curved lugs and strap, grooved crown, layered surfaces, pointed indices, a visible rotor, bridges and jewel settings. Locally constructed softboxes provide its reflections. The three-piece bracelet uses instanced geometry.
- **The studio** supports three case finishes, three dials and three straps. Visitors can rotate or inspect the watch and switch between the dial and caseback. Configuration persists locally and can be shared using a link. The URL takes precedence over saved state.
- **Reduced motion and fallback** retain the chapter links and part selection. The SVG illustration supports configuration changes and approximates rotation when WebGL 2 is unavailable. The photographic studies interpret the same design at a level of surface detail beyond the live model.

The animated movement is a visual design study. It does not simulate a mechanically validated calibre. All dimensions and specifications are fictional design targets. See [ASSETS.md](ASSETS.md) for imagery and font sources.

## Recording

At 1920 × 1080, hold on the plinth, then enter Form. Scroll steadily into Anatomy, select the calibre, resume the sequence, and pass through the movement macro into Reassembly. Open the studio, choose graphite or bronze, change the strap, then use Inspect and Show caseback. End on the illuminated side profile.
