# Portfolio scene

Open the parent folder’s index.html in a WebGL 2 browser. The built site runs from local files and has no external runtime dependencies. Serve the site through HTTP or HTTPS for standard résumé download and clipboard behavior.

## Controls

On the first visit, Open laptop reveals the homepage. Skip to portfolio and Escape bypass the animation. Returning visitors go straight to the page. Replay intro beside the job title plays the animation once, even if motion is paused. Replay intro in the footer returns to the closed laptop. Direct links to sections bypass the intro.

Take the 3D tour on the homepage launches the optional seven-stop guide. Select Next or use the arrow keys to move between stops. Enter portfolio, Skip tour and Escape return to the homepage.

Choose About, then 3D workspace. Drag the laptop or use Left and Right with the canvas focused. Select a logo for a close-up of an illustrative code example. Select Read code to open the same snippet as selectable text. Double-click, press Home on the canvas, or select Reset view to go back. The motion toggle also controls the CSS animations. The initial state follows the system’s reduced motion preference.

## Editing

- Edit the portfolio text and links in index.html, the page styles in style.css and page interactions in site.js.
- Edit studio.js here for geometry, lighting, camera and animation. The display textures and sample snippets are in display.js.
- To rebuild after editing this folder, run these commands from the scene folder using Node.js and npm.

```sh
npm ci
npm run build
```

The build bundles Three.js and the tool logos into ../assets/studio.js. Keep that file with the website. The responsive previews in ../assets/laptop-768.webp and ../assets/laptop-1180.webp remain visible without WebGL 2. With data saving enabled or a 2G connection, the renderer only downloads when a visitor chooses to launch the tour or selects Load interactive 3D. The website can be served directly from the folder containing index.html.

Third-party notices are in ../assets/licenses.txt.
