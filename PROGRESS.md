# Development progress

The Art of Time continues from the second release at `2205717` in the original private repository.

- Prototyped an ivory and oxblood opening and tested noon and midnight in Chrome before completing the exhibition. Opened up the title spacing and revised the time study heading after inspecting the captures.
- Added shared time calculations, local time and four interpolated daylight studies. Verified that the light change appears on the model as well as the surrounding stage.
- Reframed the exploded assembly on paper. Developed an oxblood dial poster and material atelier, then returned to the opening's time register over the dark closing composition.
- Moved the Anatomy title above the bezel after reviewing the enlarged assembly. Limited idle scene rendering and deferred WebGL mounting until the canvas enters the viewport.
- Reviewed the available studio case studies. The Watch by 60fps served a loading screen in the web reader. [Immersive Garden](https://immersive-g.com/projects/cartier-watches-and-wonders-24/) · [Bonhomme](https://bonhommeparis.com/en/projects/th-carrera-60)

## Release verification

- Static production build, TypeScript and ESLint passed.
- Five Playwright checks passed across the final run and the targeted viewport rerun. They covered desktop WebGL, a touch-enabled reduced-motion fallback, four light states, watch-hand positions, local time, reversible anatomy, configuration persistence and sharing, and all eight viewport sizes. The viewport check intentionally runs once.
- Reviewed captures of the opening, all four lighting studies, mechanical assembly, dial poster, caseback, atelier, specifications and closing. Checked portrait framing and component legibility separately. Captures remain under the ignored `review/` directory.
- Port 3000 returned the final production exhibition with HTTP 200.
- Three unthrottled loopback runs in fresh Chrome contexts at 1440 × 900 produced a 0.43 s median LCP and transferred 604 KiB over 14 requests. The three LCP values were 1.33 s, 0.43 s and 0.35 s.

Chrome used software WebGL and mobile emulation. Safari and physical-device GPU performance remain unverified. The live model is an interpretive rendering, and the original photographs retain finer surface detail.
