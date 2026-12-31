# Sarthak Agrawal portfolio

My portfolio site: https://sarthak303.github.io/sarthakportfolio/

It opens as a 3D desk with a working computer on it. Add `?simple` to the address for the plain page, which also appears if WebGL isn't available.

Plain HTML, CSS and JavaScript with no build step.

- `index.html` holds all the content. The 3D version copies its text from here, so edit it once.
- `style.css` and `script.js` are the simple page.
- `desk/scene.js` is the 3D desk, `desk/os.js` the window system, `desk/apps.js` the apps, and `desk/main.js` connects them.
- `vendor/three.min.js` is three.js 0.188.0 (MIT), bundled with esbuild to include only the parts used here.

To preview locally, run `python3 -m http.server` and open http://localhost:8000.
