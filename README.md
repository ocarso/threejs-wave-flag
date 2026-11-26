# Waving Flag: Three.js Sine Wave Demo

A small personal experiment: a cloth-like flag animated in Three.js by moving every vertex of a
subdivided plane with a travelling sine wave. Orbit with the mouse, and use the sliders to change
amplitude, wavelength and speed.

## Run it

No build step. Serve the folder with any static server and open the page:

```bash
npm start            # runs: python3 -m http.server 8080
# then open http://localhost:8080
```

Three.js (r160) loads from the jsDelivr CDN through an import map in `index.html`, so you need an
internet connection the first time. To work offline, download `three.module.js` and
`examples/jsm/controls/OrbitControls.js` from the `three@0.160.0` package and point the import map
at the local copies.

To publish with GitHub Pages: push to GitHub, then Settings > Pages > deploy from the `main` branch.

## The math

For a point at position `x` along the flag (0 at the pole, `width` at the free edge) and time `t`:

```
k      = 2 * PI / wavelength          // wave number
height = amplitude * damping(x) * ( sin(k * x - speed * t) + ripple )
```

- **Amplitude** is how far the cloth moves out of the flat plane.
- **Wavelength** is the distance between crests. `k = 2*PI / wavelength` converts it to radians per unit.
- **Speed** is the angular speed (radians per second). The minus sign in `k*x - speed*t` makes the
  wave travel away from the pole.
- **Damping** is `x / width`, so the cloth is pinned at the pole and moves most at the free edge.
- **Ripple** is a smaller second sine across the flag's height that keeps the motion from looking mechanical.

After moving the vertices, `computeVertexNormals()` recalculates the surface normals every frame so
the lighting follows the folds.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page, import map, slider controls |
| `src/main.js` | Three.js scene, flag mesh, animation loop |
| `src/wave.js` | The wave function (no Three.js dependency) |
| `src/wave.test.mjs` | Node tests for the wave math (`npm test`) |
| `src/style.css` | Layout and control styling |

## Ideas for next steps

- Move the wave into a vertex shader (GLSL) to animate on the GPU.
- Port the scene to React Three Fiber.
- Add wind direction and gust variation.

The flag artwork is an original abstract design drawn on a canvas in `main.js`.
