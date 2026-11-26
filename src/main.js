import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { waveHeight } from './wave.js';

const FLAG_W = 4;
const FLAG_H = 2.4;
const SEGMENTS_X = 80;
const SEGMENTS_Y = 48;

const params = { width: FLAG_W, amplitude: 0.22, wavelength: 1.8, speed: 2.4 };

// ---- Renderer, scene, camera -------------------------------------------------------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1116);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(1.6, 0.4, 7);

const controls = new OrbitControls(camera, canvas);
controls.target.set(2, 0.2, 0);
controls.enableDamping = true;

// ---- Lights ------------------------------------------------------------------------
scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x1a1f2b, 0.9));
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(3, 4, 5);
scene.add(key);

// ---- Flag texture: an original abstract design drawn on a canvas -------------------
function makeFlagTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 614;
  const g = c.getContext('2d');
  g.fillStyle = '#1b3a6b'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#f2c14e'; g.fillRect(0, c.height * 0.42, c.width, c.height * 0.16);
  g.fillStyle = '#f5f5f0';
  g.beginPath();
  g.arc(c.width * 0.3, c.height * 0.5, c.height * 0.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1b3a6b';
  g.beginPath();
  g.arc(c.width * 0.34, c.height * 0.5, c.height * 0.17, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---- Flag mesh ---------------------------------------------------------------------
const geometry = new THREE.PlaneGeometry(FLAG_W, FLAG_H, SEGMENTS_X, SEGMENTS_Y);
geometry.translate(FLAG_W / 2, 0, 0); // x runs from 0 (pole) to FLAG_W
const material = new THREE.MeshStandardMaterial({
  map: makeFlagTexture(), side: THREE.DoubleSide, roughness: 0.85, metalness: 0,
});
const flag = new THREE.Mesh(geometry, material);
scene.add(flag);

// Remember each vertex's flat starting position.
const pos = geometry.attributes.position;
const base = Float32Array.from(pos.array);

// ---- Pole ---------------------------------------------------------------------------
const pole = new THREE.Mesh(
  new THREE.CylinderGeometry(0.05, 0.05, 6, 24),
  new THREE.MeshStandardMaterial({ color: 0x9aa4b5, roughness: 0.4, metalness: 0.7 }),
);
pole.position.set(-0.05, -1.4, 0);
scene.add(pole);

// ---- Controls UI -------------------------------------------------------------------
const bind = (id, outId, key) => {
  const input = document.getElementById(id);
  const out = document.getElementById(outId);
  const sync = () => { params[key] = parseFloat(input.value); out.textContent = input.value; };
  input.addEventListener('input', sync);
  sync();
};
bind('amp', 'o-amp', 'amplitude');
bind('len', 'o-len', 'wavelength');
bind('spd', 'o-spd', 'speed');

// ---- Resize -------------------------------------------------------------------------
function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---- Animation loop ----------------------------------------------------------------
const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime();
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    pos.setZ(i, waveHeight(x, y, t, params));
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals(); // keeps lighting correct as the cloth moves

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
