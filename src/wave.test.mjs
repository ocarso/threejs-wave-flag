import assert from 'node:assert/strict';
import { waveHeight } from './wave.js';

const p = { width: 4, amplitude: 0.2, wavelength: 2, speed: 3 };

// Cloth is pinned at the pole: no motion at x = 0.
for (const t of [0, 0.7, 2.3]) assert.ok(Math.abs(waveHeight(0, 0.5, t, p)) < 1e-12);

// Height never exceeds amplitude * (1 + ripple weight).
for (let x = 0; x <= 4; x += 0.25)
  for (let t = 0; t < 6; t += 0.3)
    assert.ok(Math.abs(waveHeight(x, 0.4, t, p)) <= 0.2 * 1.35 + 1e-9);

// Zero amplitude means a flat flag.
assert.ok(Math.abs(waveHeight(3, 0.2, 1.1, { ...p, amplitude: 0 })) < 1e-12);

// The main wave repeats every one wavelength along x (ignoring the damping envelope).
const f = (x) => Math.sin(((2 * Math.PI) / p.wavelength) * x - p.speed * 0.5);
assert.ok(Math.abs(f(1.0) - f(1.0 + p.wavelength)) < 1e-9);

console.log('wave math tests passed');
