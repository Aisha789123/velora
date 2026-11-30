# Development progress

VELORA 2.0 continues from the original release at `8340dca` in the same private repository.

- Checked the existing checkout and dependencies. Reviewed the Cartier and TAG Heuer studio case studies. The Watch by 60fps returned its loading view through the web reader. [Immersive Garden](https://immersive-g.com/projects/cartier-watches-and-wonders-24/) · [Bonhomme](https://bonhommeparis.com/en/projects/th-carrera-60)
- Prototyped the new opening in the browser. Revised the portrait crop after the 390 × 844 capture clipped the crown.
- Reconstructed the model's straps, lugs, bezel, dial markers, movement bridges and reflections. Retained its configuration data and local-time hands.
- Connected Form, Anatomy, Movement and Reassembly in one native-scroll track. Rebuilt the material studio, specification register and closing shot.
- Replaced individual bracelet draw calls with two instanced groups. Opened the clasp for rear inspection so the band leaves the calibre in view.

## Release checks

- Dependency inventory, static production build, ESLint and TypeScript verification completed.
- Playwright passed three checks covering desktop WebGL, mobile reduced motion with WebGL disabled, and fit at all eight requested viewport sizes. The width check runs once and includes a live 360-pixel studio render.
- Inspected 15 browser captures of the opening, scroll chapters, studio, caseback, specifications, ending and mobile states. Prototype and release captures remain under the ignored `review/` directory.
- The production preview returned HTTP 200 at http://127.0.0.1:3000/.
- Three cold, unthrottled Chrome runs over loopback recorded LCPs of 2.96 s, 1.41 s and 1.55 s. Median transfer was 574 KiB, with an 816 KiB outlier. The preceding release reported 1.84 s median LCP and 594 KiB transfer.

The interactive calibre is a visual design study. The browser checks used Chrome with software WebGL. Physical GPU performance and Safari remain unverified.
