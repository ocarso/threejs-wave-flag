// Pure math for the flag wave, kept separate from Three.js so it can be tested in Node.

/**
 * Height (z offset) of the cloth at a point on the flag.
 *
 * A travelling sine wave moves along the flag's length (x). The wave is damped near the
 * pole (u = 0) so the cloth stays attached there, and a smaller second wave across the
 * height (y) adds a natural ripple.
 *
 * @param {number} x         position along the flag length, from 0 (pole) to `width`
 * @param {number} y         position across the flag height
 * @param {number} t         time in seconds
 * @param {object} p         { width, amplitude, wavelength, speed }
 */
export function waveHeight(x, y, t, p) {
  const k = (2 * Math.PI) / p.wavelength;          // wave number: radians per unit length
  const omega = p.speed;                            // angular speed: radians per second
  const u = Math.min(Math.max(x / p.width, 0), 1);  // 0 at the pole, 1 at the free edge
  const damping = u;                                // pinned at the pole, free at the edge

  const main = Math.sin(k * x - omega * t);                   // travels down the flag
  const ripple = 0.35 * Math.sin(k * 0.7 * y + omega * 0.6 * t); // small cross ripple

  return p.amplitude * damping * (main + ripple);
}
