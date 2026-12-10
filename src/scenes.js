/*
 * MediReach 3D scenes (Three.js). Bundled to js/scenes.js, see README.md.
 * Each element with data-scene="heart|shield|rings" and a <canvas> gets one scene.
 * Palette: primary red #A9212C, secondary red #D94A52, burgundy #681B25, white.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, TorusGeometry,
  SphereGeometry, CylinderGeometry, MeshPhysicalMaterial, MeshBasicMaterial, PointLight,
  DirectionalLight, PMREMGenerator, NeutralToneMapping, SRGBColorSpace, MathUtils
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const RED = 0xa9212c, RED_2 = 0xd94a52, BURGUNDY = 0x681b25, WHITE = 0xffffff;

function glossy(color, extra) {
  return new MeshPhysicalMaterial(Object.assign(
    { color: color, roughness: 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8 },
    extra || {}
  ));
}

function heartGeometry() {
  const shape = new Shape();
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = (16 * Math.pow(Math.sin(t), 3)) / 16;
    const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
    if (i) shape.lineTo(x, y); else shape.moveTo(x, y);
  }
  const geo = new ExtrudeGeometry(shape, {
    depth: 0.3, bevelEnabled: true, bevelThickness: 0.42, bevelSize: 0.16, bevelOffset: -0.1,
    bevelSegments: 16, steps: 1, curveSegments: 1
  });
  geo.center();
  return geo;
}

function shieldGeometry() {
  const s = new Shape();
  s.moveTo(0, 1.2);
  s.bezierCurveTo(0.3, 0.95, 0.65, 0.85, 1, 0.85);
  s.lineTo(1, 0.1);
  s.bezierCurveTo(1, -0.5, 0.45, -0.95, 0, -1.25);
  s.bezierCurveTo(-0.45, -0.95, -1, -0.5, -1, 0.1);
  s.lineTo(-1, 0.85);
  s.bezierCurveTo(-0.65, 0.85, -0.3, 0.95, 0, 1.2);
  const geo = new ExtrudeGeometry(s, {
    depth: 0.22, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.12, bevelOffset: -0.08,
    bevelSegments: 12, curveSegments: 24
  });
  geo.center();
  return geo;
}

function plusSign(material, size) {
  const g = new Group();
  const arm = new RoundedBoxGeometry(1, 0.3, 0.3, 5, 0.12);
  const a = new Mesh(arm, material);
  const b = new Mesh(arm, material);
  b.rotation.z = Math.PI / 2;
  g.add(a, b);
  g.scale.setScalar(size);
  return g;
}

function orb(radius, material) {
  return new Mesh(new SphereGeometry(radius, 48, 32), material);
}

/* ---------- scene builders: each returns { camera setup, update(t, px, py) } ---------- */

function heartScene(scene, camera) {
  camera.position.set(0, 0.1, 9.6);
  const red = glossy(RED), white = glossy(WHITE, { roughness: 0.18 }), burg = glossy(BURGUNDY);
  const root = new Group();
  scene.add(root);

  const heart = new Mesh(heartGeometry(), red);
  heart.scale.setScalar(1.6);
  root.add(heart);

  const ringA = new Group(), ringB = new Group();
  ringA.add(new Mesh(new TorusGeometry(2.3, 0.04, 24, 200), new MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.75 })));
  ringB.add(new Mesh(new TorusGeometry(2.75, 0.025, 24, 200), new MeshBasicMaterial({ color: RED_2, transparent: true, opacity: 0.9 })));
  ringA.rotation.set(1.25, 0.2, 0.3);
  ringB.rotation.set(1.05, -0.35, -0.5);
  root.add(ringA, ringB);

  const o1 = orb(0.2, white), o2 = orb(0.15, burg), o3 = orb(0.12, glossy(RED_2));
  ringA.add(o1); ringB.add(o2, o3);

  const plusA = plusSign(white, 0.34), plusB = plusSign(glossy(RED_2), 0.26), plusC = plusSign(white, 0.2);
  plusA.position.set(-2.5, 1.6, 0.6);
  plusB.position.set(2.6, -1.5, 0.8);
  plusC.position.set(2.2, 2.0, -0.4);
  root.add(plusA, plusB, plusC);

  return function update(t, px, py) {
    const breath = 1 + 0.035 * Math.sin(t * 1.1);
    heart.scale.setScalar(1.6 * breath);
    heart.rotation.y = Math.sin(t * 0.55) * 0.5 + px * 0.45;
    heart.rotation.x = -py * 0.25;
    heart.position.y = Math.sin(t * 0.9) * 0.1;
    ringA.rotation.z = 0.3 + t * 0.18;
    ringB.rotation.z = -0.5 - t * 0.12;
    o1.position.set(Math.cos(t * 0.9) * 2.3, Math.sin(t * 0.9) * 2.3, 0);
    o2.position.set(Math.cos(-t * 0.6 + 2) * 2.75, Math.sin(-t * 0.6 + 2) * 2.75, 0);
    o3.position.set(Math.cos(-t * 0.6 + 5) * 2.75, Math.sin(-t * 0.6 + 5) * 2.75, 0);
    plusA.rotation.set(t * 0.5, t * 0.7, 0); plusA.position.y = 1.6 + Math.sin(t * 1.1) * 0.15;
    plusB.rotation.set(t * 0.4, -t * 0.6, 0); plusB.position.y = -1.5 + Math.sin(t * 0.8 + 1) * 0.15;
    plusC.rotation.set(-t * 0.6, t * 0.4, 0); plusC.position.y = 2.0 + Math.sin(t * 1.3 + 2) * 0.12;
    root.rotation.x = -py * 0.12;
    root.rotation.y = px * 0.18;
  };
}

function shieldScene(scene, camera) {
  camera.position.set(0, 1.5, 10.6);
  camera.lookAt(0, -0.1, 0);
  const white = glossy(WHITE, { roughness: 0.16 }), red = glossy(RED), burg = glossy(BURGUNDY, { roughness: 0.3 });
  const root = new Group();
  scene.add(root);

  const baseLow = new Mesh(new CylinderGeometry(2.1, 2.3, 0.3, 96), burg);
  baseLow.position.y = -1.9;
  const baseTop = new Mesh(new CylinderGeometry(1.7, 1.8, 0.16, 96), glossy(RED));
  baseTop.position.y = -1.68;
  const glow = new Mesh(new TorusGeometry(1.78, 0.035, 16, 160), new MeshBasicMaterial({ color: WHITE }));
  glow.rotation.x = Math.PI / 2; glow.position.y = -1.58;
  const halo = new Mesh(new TorusGeometry(2.45, 0.02, 16, 160), new MeshBasicMaterial({ color: RED_2, transparent: true, opacity: 0.8 }));
  halo.rotation.x = Math.PI / 2; halo.position.y = -1.7;
  root.add(baseLow, baseTop, glow, halo);

  const shieldGroup = new Group();
  const shield = new Mesh(shieldGeometry(), white);
  shield.scale.setScalar(1.25);
  const heart = new Mesh(heartGeometry(), red);
  heart.scale.setScalar(0.62);
  heart.position.z = 0.6;
  shieldGroup.add(shield, heart);
  root.add(shieldGroup);

  const orbs = [orb(0.16, white), orb(0.12, glossy(RED_2)), orb(0.1, white)];
  orbs.forEach((o) => root.add(o));
  const plusA = plusSign(white, 0.3), plusB = plusSign(glossy(RED_2), 0.24);
  root.add(plusA, plusB);

  return function update(t, px, py) {
    shieldGroup.position.y = 0.2 + Math.sin(t * 0.9) * 0.12;
    shieldGroup.rotation.y = Math.sin(t * 0.5) * 0.55 + px * 0.4;
    shieldGroup.rotation.x = -py * 0.12;
    halo.scale.setScalar(1 + 0.03 * Math.sin(t * 1.2));
    orbs.forEach((o, i) => {
      const a = t * (0.5 + i * 0.12) + i * 2.1, r = 2.5 + i * 0.12;
      o.position.set(Math.cos(a) * r, 0.2 + Math.sin(t * 0.8 + i) * 0.5 + i * 0.25, Math.sin(a) * r * 0.55);
    });
    plusA.position.set(-2.3, 1.6 + Math.sin(t) * 0.12, 0.4); plusA.rotation.set(t * 0.5, t * 0.6, 0);
    plusB.position.set(2.4, 0.9 + Math.sin(t * 1.2 + 1) * 0.12, 0.2); plusB.rotation.set(-t * 0.5, t * 0.45, 0);
  };
}

function ringsScene(scene, camera) {
  camera.position.set(0, 0, 10.6);
  const red = glossy(RED), white = glossy(WHITE, { roughness: 0.15 }), burg = glossy(BURGUNDY);
  const root = new Group();
  scene.add(root);

  const r1 = new Mesh(new TorusGeometry(2.6, 0.2, 48, 160), red);
  const r2 = new Mesh(new TorusGeometry(1.9, 0.14, 48, 160), white);
  const r3 = new Mesh(new TorusGeometry(1.3, 0.1, 48, 160), glossy(RED_2));
  const r4 = new Mesh(new TorusGeometry(3.15, 0.04, 24, 200), new MeshBasicMaterial({ color: RED_2, transparent: true, opacity: 0.8 }));
  const core = new Mesh(new SphereGeometry(0.62, 64, 48), new MeshBasicMaterial({ color: 0xf2858b }));
  const coreGlow = new Mesh(new SphereGeometry(0.95, 48, 32), new MeshBasicMaterial({ color: RED_2, transparent: true, opacity: 0.22 }));
  const heart = new Mesh(heartGeometry(), glossy(WHITE, { roughness: 0.12 }));
  heart.scale.setScalar(0.34);
  root.add(r1, r2, r3, r4, coreGlow, core, heart);
  const plusA = plusSign(white, 0.3), plusB = plusSign(burg, 0.26);
  root.add(plusA, plusB);

  return function update(t, px, py) {
    r1.rotation.set(1.1 + py * 0.2, t * 0.25 + px * 0.3, 0.2);
    r2.rotation.set(0.5 - py * 0.2, -t * 0.32, t * 0.2);
    r3.rotation.set(t * 0.4, 0.8 + px * 0.3, 0.1);
    r4.rotation.set(1.3, 0.2, t * 0.1);
    coreGlow.scale.setScalar(1 + 0.08 * Math.sin(t * 1.6));
    heart.rotation.y = Math.sin(t * 0.6) * 0.5;
    plusA.position.set(-3.2, 2.1 + Math.sin(t) * 0.15, 0.5); plusA.rotation.set(t * 0.5, t * 0.6, 0);
    plusB.position.set(3.3, -1.9 + Math.sin(t * 1.1 + 1) * 0.15, 0.5); plusB.rotation.set(-t * 0.4, t * 0.5, 0);
  };
}

const BUILDERS = { heart: heartScene, shield: shieldScene, rings: ringsScene };

/* ---------- runtime ---------- */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointer = { x: 0, y: 0 };
const active = new Set();
let frame = 0;

window.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

function mount(el) {
  const canvas = el.querySelector("canvas");
  const build = BUILDERS[el.dataset.scene];
  if (!canvas || !build) return null;

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (err) { return null; }
  if (!renderer.getContext()) return null;

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const key = new DirectionalLight(WHITE, 1.6); key.position.set(-4, 6, 6);
  const rim = new PointLight(RED_2, 60, 20, 2); rim.position.set(5, -2, -3);
  const fill = new PointLight(0xffd9dc, 12, 20, 2); fill.position.set(4, 3, 6);
  scene.add(key, rim, fill);

  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  const update = build(scene, camera);
  const baseLook = el.dataset.scene === "shield";

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 500 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.85 || w < 520 ? 41 : 32;
    camera.updateProjectionMatrix();
    if (baseLook) camera.lookAt(0, -0.1, 0);
  }
  new ResizeObserver(function () { resize(); draw(frozenTime); }).observe(el);
  resize();

  let frozenTime = 1.2;
  function draw(t) {
    update(t, reduceMotion ? 0 : pointer.x, reduceMotion ? 0 : pointer.y);
    renderer.render(scene, camera);
  }

  draw(frozenTime);
  el.classList.add("is-3d");
  return { draw: draw };
}

function init() {
  const start = performance.now();
  const loop = function () {
    const t = (performance.now() - start) / 1000;
    active.forEach(function (s) { s.draw(t); });
    frame = active.size ? requestAnimationFrame(loop) : 0;
  };

  const scenes = new Map();
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      const el = entry.target;
      if (entry.isIntersecting) {
        if (!scenes.has(el)) scenes.set(el, mount(el));
        const s = scenes.get(el);
        if (s && !reduceMotion) { active.add(s); if (!frame) frame = requestAnimationFrame(loop); }
      } else {
        const s = scenes.get(el);
        if (s) active.delete(s);
      }
    });
  }, { rootMargin: "120px" });

  document.querySelectorAll("[data-scene]").forEach(function (el) { io.observe(el); });
}

init();
