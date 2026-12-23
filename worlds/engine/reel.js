/**
 * The film shots of the cutscenes: small sets made only for the camera, played on their own canvas over the world.
 *
 * The opening montage (they become Hashira, fight a crowd of demons, become inseparable) and the ending's look back
 * (the canteen, Singapore, Thailand, Vietnam, Taiwan) should feel like a movie, not like the worlds she walks in. Each
 * shot builds its own little scene with its own light and a slow camera move, and keeps moving until the next cut.
 * The story's card steps write the words over it, so every word stays in the script and in OUTLINE.md.
 *
 * Called from: worlds/engine/story.js STEPS.reel → cutReel, closeReel; startStory → preloadReel
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { loadHero } from "../../characters/hero.js";
import { loadBrii } from "../../characters/brii.js";
import { dress } from "../../characters/outfit.js";
import { sfx } from "./sound.js";
import demons from "../../characters/demons/index.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (u) => { const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k); };
const TAU = Math.PI * 2, SEPIA = "sepia(.85) saturate(.7) brightness(.9)";
const WATER = ["#7fd3f5", "#e9fbff"], FIRE = ["#ff8a3c", "#ffd27a"];
const NEEDS = { hunt: ["leftover", "chalk", "lantern"] };  // the demon models a shot clones
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

let ready = null, R = null;  // the reel once open: { box, white, renderer, camera, cast, shot, scene, fx, t }
const loading = {}, loaded = {};  // demon slug → the promise of its model; → its model once loaded, which shots clone

/**
 * Load the reel's cast and the demons its shots need before the first cut, so the cut does not wait.
 * Args: ids: the shot ids a script uses. ex: ["hashira", "hunt", "together"]
 */
export function preloadReel(ids) {
  open().then(() => Promise.all(ids.flatMap((id) => NEEDS[id] ?? []).map(loadDemon)));
}

/**
 * Cut to a shot: the first cut fades the reel in over the world; later cuts dip to black for a moment.
 * Args: id: a key of SHOTS. ex: "hunt"
 * Returns: a promise that settles once the shot shows.
 */
export async function cutReel(id) {
  await open();
  await Promise.all((NEEDS[id] ?? []).map(loadDemon));
  const canvas = R.renderer.domElement;
  if (R.shot) { canvas.style.opacity = 0; sfx("whoosh"); await sleep(350); }
  build(id);
  canvas.style.opacity = 1; R.box.style.opacity = 1;
}

/** Fade the reel out and back to the world. Returns: a promise that settles once it is gone. */
export async function closeReel() {
  if (!R?.shot) return;
  R.box.style.opacity = 0;
  await sleep(700);
  R.shot = null;
}

/** Make the reel's canvas, renderer and camera, load J and Brii once, and start drawing. Returns: a promise. */
function open() {
  return (ready ??= (async () => {
    const box = Object.assign(document.createElement("div"), { id: "reel" });
    const white = Object.assign(document.createElement("div"), { className: "white" });
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.domElement.className = "reel";
    box.append(renderer.domElement, white);
    document.body.append(box);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);  // 40°: about 31° stays seen between the black bars
    const fit = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
    fit(); addEventListener("resize", fit);
    const holder = new THREE.Scene();
    const [j, brii] = await Promise.all([loadHero(holder), loadBrii(holder)]);
    R = { box, white, renderer, camera, cast: { j, brii }, shot: null };
    let last = performance.now();
    renderer.setAnimationLoop((now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (R.shot) frame(dt);
    });
  })());
}

/** Load one demon's model once. Args: slug: ex: "chalk". Returns: a promise that settles once loaded[slug] is set. */
function loadDemon(slug) {
  return (loading[slug] ??= fetch(demons[slug].model).then((r) => r.text()).then((text) => new GLTFLoader().parseAsync(text, "")).then((g) => { loaded[slug] = g.scene; }));
}

/** Build a shot's scene and start its clock. Args: id: ex: "canteen" */
function build(id) {
  const scene = new THREE.Scene(), fx = [];
  R.scene = scene; R.fx = fx; R.t = 0;
  R.shot = SHOTS[id](kit(scene, fx));
  R.renderer.domElement.style.filter = R.shot.sepia ? SEPIA : "none";  // "none" also keeps off the world's flashback sepia (body.memory canvas)
}

/** One frame: the shot moves its actors, the camera follows its path, the sparks fly, then draw. Args: dt: seconds. ex: 0.016 */
function frame(dt) {
  R.t += dt;
  R.shot.tick?.(R.t, dt);
  const [at, look] = R.shot.cam(R.t);
  R.camera.position.copy(at); R.camera.lookAt(look);
  for (let i = R.fx.length - 1; i >= 0; i--) {
    const p = R.fx[i];
    p.life -= dt; p.m.position.addScaledVector(p.vel, dt); p.m.material.opacity = Math.max(0, p.life / p.max);
    p.m.scale.setScalar(1 + (1 - p.life / p.max) * p.grow);
    if (p.life <= 0) { R.scene.remove(p.m); R.fx.splice(i, 1); }
  }
  R.renderer.render(R.scene, R.camera);
}

/**
 * The tools every shot builds with, bound to its scene. shortcut: a shot's meshes are never disposed; a reel plays
 * once per page and the page changes soon after. Dispose them if reels ever replay on one page.
 * Args: scene: the shot's scene. fx: its spark list.
 * Returns: ex: { scene, env, floor, box, cyl, ball, glow, put, demon, spark, trail, flash }
 */
function kit(scene, fx) {
  const mats = {};
  // a shining thing (a sun, a window, a lantern) is its own light, so the fog never greys it
  const mat = (color, shine) => (mats[color + shine] ??= shine ? new THREE.MeshBasicMaterial({ color, fog: false }) : new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  const add = (geo, color, [x, y, z], shine = false) => { const m = new THREE.Mesh(geo, mat(color, shine)); m.position.set(x, y, z); scene.add(m); return m; };
  const sparkGeo = new THREE.SphereGeometry(0.07, 6, 4);
  return {
    scene,
    /** Sky colour, fog, and the two lights. ex: env({ sky: "#141a30", fog: [14, 45], hemi: ["#7f8ac0", "#1d2a22", 0.7], sun: ["#ffb8a0", 1, [-6, 8, -4]] }) */
    env({ sky, fog, hemi, sun }) {
      scene.background = new THREE.Color(sky);
      if (fog) scene.fog = new THREE.Fog(sky, ...fog);
      scene.add(new THREE.HemisphereLight(...hemi));
      const light = new THREE.DirectionalLight(sun[0], sun[1]); light.position.set(...sun[2]); scene.add(light);
    },
    /** A flat round ground. ex: floor("#1d2a22", 40) */
    floor: (color, r, y = 0) => add(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), color, [0, y, 0]),
    box: (color, at, [w, h, d], shine) => add(new THREE.BoxGeometry(w, h, d), color, at, shine),
    cyl: (color, at, r1, r2, h, n = 16, shine) => add(new THREE.CylinderGeometry(r1, r2, h, n), color, at, shine),
    ball: (color, at, r, shine) => add(new THREE.SphereGeometry(r, 20, 14), color, at, shine),
    /** A glowing disc that faces +z, for a sun or a moon. ex: glow("#ffcf9a", [-16, 15, -40], 6) */
    glow: (color, at, r) => add(new THREE.CircleGeometry(r, 40), color, at, true),
    /**
     * Stand J or Brii in the shot: in the scene, at a spot, facing a way, in an outfit, legs still.
     * Args: who: "j" | "brii". at: [x, z]. facing: radians, 0 = toward +z (the camera's side). look: "school" | "hashira"
     * Returns: the actor. ex: { model, legs }
     */
    put(who, [x, z], facing, look) {
      const a = R.cast[who];
      scene.add(a.model); a.model.position.set(x, 0, z); a.model.rotation.set(0, facing, 0); a.model.visible = true;
      a.legs.forEach((l) => { l.rotation.x = 0; });
      dress(a.model, who, look);
      hat(a.model, who, false);
      return a;
    },
    hat: (who, on) => hat(R.cast[who].model, who, on),
    /** A copy of a demon's model in the shot. Args: slug: ex: "chalk". Returns: ex: Group */
    demon(slug) { const m = loaded[slug].clone(); scene.add(m); return m; },
    /** One fading spark. Args: p: Vector3. color. life: seconds. grow: extra scale at the end. vel: metres a second. */
    spark(p, color, life, grow, vel) {
      const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
      m.position.copy(p); scene.add(m); fx.push({ m, life, max: life, grow, vel });
    },
    /**
     * A glowing slash trail along points: two tubes (outer colour, inner white), drawn as far as show(u) says.
     * Args: points: Vector3 list. colors: [outer, inner]. ex: WATER
     * Returns: ex: { curve, show(u), fade(k) }
     */
    trail(points, [outer, inner]) {
      const curve = new THREE.CatmullRomCurve3(points), seg = 200;
      const tubes = [[0.16, outer, 0.55], [0.06, inner, 1]].map(([r, color, opacity]) => {
        const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
        m.geometry.setDrawRange(0, 0); m.userData.opacity = opacity; scene.add(m); return m;
      });
      return {
        curve,
        show: (u) => tubes.forEach((m) => m.geometry.setDrawRange(0, Math.floor(seg * Math.min(1, u)) * 8 * 6)),  // 6 indices per quad, 8 quads around
        fade: (k) => tubes.forEach((m) => { m.material.opacity = m.userData.opacity * Math.max(0, k); }),
      };
    },
    /** The screen goes white and fades back over 0.9 s. */
    flash() { R.white.classList.remove("go"); void R.white.offsetWidth; R.white.classList.add("go"); sfx("flash"); },
  };
}

/**
 * A nón lá, the Vietnamese conical hat, on one of them; made once, then shown or hidden.
 * Args: model: ex: R.cast.j.model. who: "j" | "brii". on: ex: true
 */
function hat(model, who, on) {
  model.userData.hat ??= (() => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.24, 24), new THREE.MeshStandardMaterial({ color: "#e8d9a8", roughness: 0.9 }));
    m.position.y = who === "j" ? 1.8 : 1.58;  // on top of the hair (dress() never shows or hides it): her model is in her own units (scaled 0.85), his in metres
    model.add(m); return m;
  })();
  model.userData.hat.visible = on;
}

/** Swing an actor's legs. Args: actor: { legs }. t: seconds. speed: steps a second × 2π. ex: 12. amt: radians. ex: 0.6 */
function stride(actor, t, speed, amt) { actor.legs.forEach((l, i) => { l.rotation.x = (i ? -1 : 1) * Math.sin(t * speed) * amt; }); }

/** Water and fire spiral up around a point, a few sparks a frame. Args: s: the kit. c: Vector3. t: seconds. r: radius. ex: 1.3 */
function spiral(s, c, t, r) {
  for (const [ph, col] of [[0, WATER], [Math.PI, FIRE]]) for (let i = 0; i < 2; i++) {
    const a = t * 9 + ph + i * 0.4;
    s.spark(c.clone().add(V(Math.cos(a) * r, 0.2 + (t * 1.3) % 2.4, Math.sin(a) * r)), col[i], 0.8, 0.8, V(0, 1.6, 0));
  }
}

/** A burst of sparks in every direction. Args: s: the kit. c: Vector3. colors: ex: FIRE. n: ex: 30. speed: ex: 5 */
function burst(s, c, colors, n, speed) {
  for (let i = 0; i < n; i++) {
    const d = V(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.5 + Math.random() * 0.5));
    s.spark(c, colors[i % colors.length], 0.9, 1.5, d);
  }
}

const SHOTS = {
  /**
   * "Then they became Hashira.": the two students stand on a dark stage; water and fire spiral up around them, a white
   * flash, and they stand there as Hashira. The flash comes at 4.2 s, as the card fades and the HASHIRA shout lands.
   */
  hashira(s) {
    s.env({ sky: "#0f1020", fog: [10, 40], hemi: ["#8a90c0", "#20223a", 0.7], sun: ["#ffe0b0", 1.5, [3, 6, 5]] });
    s.floor("#20223a", 18);
    s.put("j", [-0.45, 0], 0, "school"); s.put("brii", [0.45, 0], 0, "school");
    sfx("breath");
    let changed = false;
    return {
      cam: (t) => [V(0, 1.4 - 0.2 * ease(t / 6), 7 - 2.6 * ease(t / 6)), V(0, 1, 0)],
      tick(t) {
        if (t > 1 && t < 4.2) spiral(s, V(0, 0, 0), t, 1.4 - (t - 1) * 0.2);
        if (changed || t < 4.2) return;
        changed = true; s.flash();
        dress(R.cast.j.model, "j", "hashira"); dress(R.cast.brii.model, "brii", "hashira");
        burst(s, V(-0.45, 1, 0), WATER, 30, 5); burst(s, V(0.45, 1, 0), FIRE, 30, 5);
      },
    };
  },

  /**
   * "They hunted demons together.": a crowd of demons closes in under a red moon; she cuts through the front half
   * with water, he cuts through the back half with fire, every demon bursts as a slash passes it, and they land back to back.
   */
  hunt(s) {
    s.env({ sky: "#141a30", fog: [14, 48], hemi: ["#7f8ac0", "#1d2a22", 0.8], sun: ["#ffb8a0", 1.1, [-6, 8, 6]] });
    s.floor("#1d2a22", 40);
    s.glow("#ff9a6a", [-18, 16, -42], 6);
    const j = s.put("j", [-0.35, 0], -Math.PI / 2, "hashira"), b = s.put("brii", [0.35, 0], Math.PI / 2, "hashira");  // back to back
    sfx("growl"); sfx("unsheathe", 0.3);
    const path =(a0, a1) => [V(0, 0.9, 0), ...[...Array(9)].map((_, k) => { const a = a0 + (a1 - a0) * k / 8, r = k % 2 ? 7.6 : 4.8; return V(Math.sin(a) * r, 0.9, Math.cos(a) * r); }), V(0, 0.9, 0)];
    const runs = [
      { actor: j, trail: s.trail(path(-2, 2), WATER), from: 0.5, to: 2.5, end: [-0.35, -Math.PI / 2], colors: WATER },
      { actor: b, trail: s.trail(path(2, TAU - 2), FIRE), from: 1.3, to: 3.3, end: [0.35, Math.PI / 2], colors: FIRE },
    ];
    const foes = [...Array(15)].map((_, i) => {
      const big = i >= 8, n = big ? i - 8 : i, a = big ? n / 7 * TAU + 0.4 : n / 8 * TAU + 0.15, r = big ? 8.2 : 4.4;
      const m = s.demon(big ? (n % 2 ? "lantern" : "chalk") : "leftover");
      const f = { m, a, r, dead: false, gone: 0 };
      // she or he kills it when the nearest point of their slash passes it
      const best = runs.map((run) => {
        let d = Infinity, u = 0;
        for (let k = 0; k <= 64; k++) { const p = run.trail.curve.getPointAt(k / 64), e = Math.hypot(p.x - Math.sin(a) * r, p.z - Math.cos(a) * r); if (e < d) { d = e; u = k / 64; } }
        return { d, at: run.from + (run.to - run.from) * u, run };
      }).sort((x, y) => x.d - y.d)[0];
      return Object.assign(f, { die: best.at, colors: best.run.colors });
    });
    return {
      cam: (t) => { const k = ease(t / 7), a = 0.3 + 0.5 * k, d = 15 - 3.5 * k; return [V(Math.sin(a) * d, 4.2 - k, Math.cos(a) * d), V(0, 1.1, 0)]; },
      tick(t, dt) {
        for (const f of foes) {
          if (f.gone > 0.3) continue;
          if (!f.dead) f.r = Math.max(2.5, f.r - 0.3 * dt);
          f.m.position.set(Math.sin(f.a) * f.r, Math.abs(Math.sin(t * 6 + f.a)) * 0.1, Math.cos(f.a) * f.r);
          f.m.rotation.y = f.a + Math.PI;  // faces the middle
          if (!f.dead && t >= f.die) { f.dead = true; sfx("slash"); burst(s, f.m.position.clone().setY(1), [...f.colors, "#2a2228"], 24, 4); }
          if (f.dead) { f.gone += dt; f.m.scale.set(1 + f.gone, Math.max(0.01, 1 - f.gone / 0.3), 1 + f.gone); if (f.gone > 0.3) f.m.visible = false; }
        }
        for (const { actor, trail, from, to, end } of runs) {
          const u = (t - from) / (to - from);
          if (u > 0 && u < 1) {
            const p = trail.curve.getPointAt(u), ahead = trail.curve.getTangentAt(u);
            actor.model.position.set(p.x, 0, p.z); actor.model.rotation.set(0.25, Math.atan2(ahead.x, ahead.z), 0);
            stride(actor, t, 26, 0.9); trail.show(u);
          } else if (u >= 1) {
            const k = ease((t - to) / 0.4);
            actor.model.position.lerp(V(end[0], 0, 0), k); actor.model.rotation.set(0, end[1], 0);
            stride(actor, 0, 0, 0); trail.show(1); trail.fade(1 - (t - to) / 1.2);
          }
        }
      },
    };
  },

  /** "They bonded so hard, they became inseparable.": side by side, they walk down a path into a golden sunset. */
  together(s) {
    s.env({ sky: "#f0a868", fog: [18, 70], hemi: ["#ffe0b8", "#8a7a4a", 0.9], sun: ["#ffd8a0", 1.4, [0, 5, -20]] });
    s.floor("#9aa55a", 80);
    s.box("#d9c49a", [0, 0.01, -30], [2.6, 0.02, 80]);
    s.glow("#fff0c0", [0, 7, -66], 9);
    for (let z = 4; z > -60; z -= 7) for (const x of [-6, 6]) { s.cyl("#5a4a3a", [x + Math.sin(z) * 1.5, 1.5, z], 0.15, 0.2, 3, 6); s.ball("#6a7a3a", [x + Math.sin(z) * 1.5, 3.6, z], 1.6); }
    const j = s.put("j", [-0.3, 2], Math.PI, "hashira"), b = s.put("brii", [0.3, 2], Math.PI, "hashira");
    return {
      cam: (t) => { const z = 2 - t * 1.1, k = ease(t / 7); return [V(0.4, 1.2 + 1.8 * k, z + 3 + 3 * k), V(0, 1.1, z - 6)]; },
      tick(t) {
        for (const a of [j, b]) { a.model.position.z = 2 - t * 1.1; stride(a, t, 11, 0.5); }
        if (Math.random() < 0.4) s.spark(V((Math.random() - 0.5) * 8, Math.random() * 3, 2 - t * 1.1 - Math.random() * 8), "#fff3c8", 2, 0.5, V(0, 0.2, 0));
      },
    };
  },

  /** "A canteen survey.": in sepia, the two students face each other by a canteen table, a pineapple juice on it; he bounces a little. */
  canteen(s) {
    s.env({ sky: "#e6dcc2", hemi: ["#fff4d8", "#a08a60", 1], sun: ["#fff0d0", 1.2, [3, 6, 4]] });
    s.floor("#c9b48a", 20);
    s.box("#e6dcc2", [0, 2, -3], [14, 4, 0.2]);
    s.box("#fff4d8", [-2.5, 2.4, -2.88], [2.4, 1.4, 0.05], true);  // a bright window
    s.box("#9a6a45", [0, 0.75, -0.9], [2.4, 0.08, 0.9]);
    for (const x of [-1.1, 1.1]) for (const z of [-1.25, -0.55]) s.box("#6b4a33", [x, 0.37, z], [0.08, 0.74, 0.08]);
    s.box("#f2c84b", [0, 0.88, -0.9], [0.14, 0.2, 0.1]);  // the pineapple juice
    s.cyl("#ffffff", [0.03, 1.02, -0.9], 0.01, 0.01, 0.12, 6);
    s.box("#b08d5a", [2.8, 0.55, -2.4], [3, 1.1, 0.8]);  // the counter
    s.put("j", [-0.75, -0.3], Math.PI / 2, "school");
    const b = s.put("brii", [0.75, -0.3], -Math.PI / 2, "school");
    return {
      sepia: true,
      cam: (t) => [V(0.3, 1.5 - 0.2 * ease(t / 6), 4.6 - 1.4 * ease(t / 6)), V(0, 1.05, -0.4)],
      tick(t) { b.model.position.y = Math.abs(Math.sin(t * 5)) * 0.02; },  // he bounces a little: he is nervous
    };
  },

  /** "Singapore.": at night they stand on the promenade, backs to the camera, looking at the Merlion and Marina Bay Sands. */
  singapore(s) {
    s.env({ sky: "#141a36", fog: [40, 160], hemi: ["#7f8ac0", "#141a36", 0.8], sun: ["#c8b8ff", 0.8, [4, 10, 8]] });
    s.box("#1d2a55", [0, -0.4, -40], [200, 0.2, 90]);
    s.box("#8a847c", [0, -0.2, 4], [40, 0.4, 6]);  // the promenade; its top is the floor at 0
    for (const x of [-9, 0, 9]) {
      s.box("#2a3050", [x, 11, -70], [4, 22, 4]);
      for (let y = 2; y < 22; y += 1.6) s.box("#ffd98a", [x, y, -67.9], [3.2, 0.3, 0.05], true);
    }
    s.box("#3a4068", [0, 22.6, -70], [28, 1.2, 4.6]);  // the SkyPark on top
    const beams = [...Array(6)].map((_, i) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1.6, 50, 16, 1, true).translate(0, 25, 0), new THREE.MeshBasicMaterial({ color: ["#b44cf5", "#2fa8ff", "#ff4fd8"][i % 3], transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(-10 + i * 4, 23, -70); s.scene.add(m); return m;
    });
    s.cyl("#55535e", [8, 0.8, -12], 1.6, 1.8, 1.6);  // the Merlion: base, fish body, lion head with its mane
    s.cyl("#f4f2ec", [8, 3, -12], 0.8, 1.2, 3.2);
    s.ball("#e6e4de", [8, 5.2, -12], 1.15); s.ball("#f4f2ec", [8.6, 5.1, -11.5], 0.75);
    s.put("j", [-0.35, 4], Math.PI, "hashira"); s.put("brii", [0.35, 4], Math.PI, "hashira");
    return {
      cam: (t) => [V(-2.5 + t * 0.6, 1.2, 12), V(0, 3.4, -20)],
      tick(t) {
        beams.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.7 + i) * 0.5; });
        for (let i = 0; i < 3; i++) s.spark(V(8.9, 5, -11.2), i ? "#e9fbff" : "#7fd3f5", 1.1, 0.4, V(0.2 + Math.random() * 0.4, 1, 3));  // the water jet, out of its mouth
      },
    };
  },

  /** "Thailand.": at sunset they ride a long-tail boat on the river, Wat Arun's white spires on the far bank. */
  thailand(s) {
    s.env({ sky: "#f29a5c", fog: [25, 110], hemi: ["#ffd0a0", "#7a4a3a", 0.9], sun: ["#ffb070", 1.3, [-8, 6, -10]] });
    s.box("#c98a5c", [0, -0.3, -30], [200, 0.2, 100]);
    s.box("#7a6a4a", [0, 0.2, -45], [120, 1, 10]);
    s.glow("#ffe0a0", [-20, 9, -70], 7);
    const prang = (x, z, k) => { for (let i = 0; i < 6; i++) s.cyl(i % 2 ? "#d98a4a" : "#ece3d2", [x, 1 + i * 2.2 * k, z], (2.4 - i * 0.35) * k, (2.6 - i * 0.35) * k, 2.2 * k, 12); s.cyl("#ece3d2", [x, 1 + 14 * k, z], 0, 0.3 * k, 4 * k, 8); };
    prang(0, -45, 0.8); for (const x of [-7, 7]) prang(x, -44, 0.45);
    const boat = new THREE.Group();
    boat.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 6), new THREE.MeshStandardMaterial({ color: "#7a4f34" })), new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4).rotateX(-Math.PI / 2).translate(0, 0.1, -3.6), new THREE.MeshStandardMaterial({ color: "#b5483a" })));  // the bow; a mesh's position can't be replaced, only set
    s.scene.add(boat);
    const j = s.put("j", [0, 0], 0, "hashira"), b = s.put("brii", [0, 0], 0, "hashira");
    boat.add(j.model, b.model); j.model.position.set(-0.35, 0.25, 0.5); b.model.position.set(0.35, 0.25, 0.5);
    j.model.rotation.y = b.model.rotation.y = Math.PI;  // they face the bow, at the boat's −z
    boat.rotation.y = -Math.PI / 2;  // the bow points +x, the way the boat goes
    return {
      cam: (t) => [V(-3 + t * 0.5, 2.4, 9 - t * 0.4), V(0, 2.6, -20)],
      tick(t) { boat.position.set(-4 + t * 0.9, Math.sin(t * 2) * 0.06, 0); boat.rotation.z = Math.sin(t * 1.6) * 0.03; },
    };
  },

  /** "Vietnam.": in the morning mist, under conical hats, they drift down the brown Mekong in a small boat between water palms. */
  vietnam(s) {
    s.env({ sky: "#cfd8c8", fog: [8, 45], hemi: ["#f0f4e8", "#6a7a4a", 1], sun: ["#fff6e0", 1, [6, 10, 6]] });
    s.box("#9a7a4e", [0, -0.3, -20], [120, 0.2, 100]);
    for (const x of [-9, 9]) s.box("#6f8a4a", [x * 1.6, 0, -20], [12, 0.8, 100]);
    const frond = new THREE.OctahedronGeometry(1).scale(1.6, 0.05, 0.3).translate(1.5, 0, 0), greens = ["#5e8f44", "#4f7d3a"].map((color) => new THREE.MeshStandardMaterial({ color }));
    for (let z = 6; z > -50; z -= 4.5) for (const x of [-8, 8]) for (let f = 0; f < 7; f++) {
      const m = new THREE.Mesh(frond, greens[f % 2]);  // a water palm: 7 fronds from the water
      m.rotation.set(0, f / 7 * TAU + z, 0.6); m.position.set(x + Math.sin(z) * 1.5, 0.6, z); s.scene.add(m);
    }
    const boat = new THREE.Group();
    boat.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 4.5), new THREE.MeshStandardMaterial({ color: "#7a4f34" })));
    s.scene.add(boat);
    const j = s.put("j", [0, 0], 0, "hashira"), b = s.put("brii", [0, 0], 0, "hashira");
    s.hat("j", true); s.hat("brii", true);
    boat.add(j.model, b.model); j.model.position.set(-0.3, 0.2, 0.4); b.model.position.set(0.3, 0.2, 0.4);
    return {
      cam: (t) => [V(1.5, 1.4, 7 - t * 0.2), V(0, 1, -4)],
      tick(t) { boat.position.set(0, -0.05 + Math.sin(t * 1.8) * 0.04, -4 + t * 0.5); },
    };
  },

  /** "Taiwan.": at night they stand on the railway in Shifen while sky lanterns rise all around; the camera tilts up after them. */
  taiwan(s) {
    s.env({ sky: "#0e1430", fog: [30, 120], hemi: ["#5a6aa0", "#141a30", 0.7], sun: ["#ffcf9a", 0.7, [4, 8, 6]] });
    s.floor("#2f3a2c", 80);
    for (const x of [-0.75, 0.75]) s.box("#9aa0a8", [x, 0.08, -20], [0.1, 0.12, 60]);
    for (let z = 8; z > -50; z -= 0.8) s.box("#4a3a2e", [0, 0.04, z], [2.4, 0.06, 0.25]);
    for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (6 + (i % 3) * 3), z = -6 - i * 4; s.box("#3a2e2a", [x, 2.5, z], [4, 5, 3.5]); s.box("#ffcf7a", [x - Math.sign(x) * 2.02, 2.8, z], [0.05, 0.8, 1.4], true); }
    const stars = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([...Array(900)].map((_, i) => (i % 3 === 1 ? 20 + Math.random() * 60 : (Math.random() - 0.5) * 200) - (i % 3 === 2 ? 60 : 0)), 3));
    s.scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: "#ffffff", size: 0.25, fog: false })));
    const lanterns = [...Array(46)].map((_, i) => {
      const m = s.cyl("#ffcf7a", [0, 0, 0], 0.5, 0.36, 1, 4, true);
      m.userData = i ? { x: (Math.random() - 0.5) * 40, z: -4 - Math.random() * 40, y: Math.random() * 18, v: 0.6 + Math.random() * 0.6 } : { x: 0, z: -1.2, y: 1.2, v: 0.5 };
      return m;
    });
    s.put("j", [-0.35, 0.5], Math.PI, "hashira"); s.put("brii", [0.35, 0.5], Math.PI, "hashira");
    return {
      cam: (t) => [V(0.3, 1.2, 5.5), V(0, 1.6 + 7 * ease(t / 6), -8)],
      tick(t) { lanterns.forEach((m, i) => { const u = m.userData; m.position.set(u.x + Math.sin(t + i) * 0.3, u.y + t * u.v, u.z); }); },
    };
  },
};
