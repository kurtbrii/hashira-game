/**
 * Dress J or Brii in their SciHigh school uniform or back in their Hashira gear.
 *
 * Nine years ago they were students, not Hashira: the opening flashback and the canteen shot of the ending show them
 * in the school uniform (an off-white top with the school logo; an apple-green skirt for her, black pants for him).
 * The swap works on the loaded models' materials, which are named after their colour (m_<hex>), so the models need no
 * second version.
 *
 * Called from: worlds/engine/story.js STEPS.outfit; worlds/engine/reel.js (the film shots)
 */
import * as THREE from "three";

const SHIRT = "#f3e7bf", SHIRT_DK = "#e3d3a0", GREEN = "#8fd14f", BLACK = "#1c1c20", LOGO = "#3f7a3a";

// per model: material colour → the school colour, or null to hide it (the sword, the vest)
const SCHOOL = {
  j: {
    "8a5a3b": SHIRT, "2b2a3d": SHIRT, e9d7b5: SHIRT_DK,  // the haori (it holds her sleeves), the uniform under it and its trim become the blouse
    efe9dc: GREEN, "33324a": "#f6d3b8", "3a2a22": BLACK,  // the belt, now under the skirt; bare legs; black school shoes
    d9a640: null, "7a1f24": null, dfe7ee: null, a8e6ff: null, "1f1a1c": null,  // the sword: guard, wrap, blade, glow, sheath
  },
  brii: {
    "3d6fa8": null, "8fb8e0": null,  // the vest and its trim
    "2b2a3d": SHIRT, "33324a": BLACK, efe9dc: BLACK, "3a2a22": BLACK,  // the polo, black pants, a black belt, black shoes
    d9a640: null, "1f3a5f": null, "1f1a1c": null,  // the sword: guard, wrap, sheath
  },
};

/**
 * Put one of them in the school uniform or back in the Hashira gear. The first call keeps every material's own
 * colour, so "hashira" brings back exactly the model as it was built.
 * Args: model: the loaded model (its materials are named m_<hex>). ex: W.hero.model
 *       who: whose model. ex: "j" | "brii"
 *       look: ex: "school" | "hashira"
 */
export function dress(model, who, look) {
  const school = look === "school", swap = SCHOOL[who];
  model.traverse((o) => {
    const to = o.isMesh ? swap[o.material.name.slice(2, 8)] : undefined;  // only his or her own named materials: never his rope or a hat
    if (to === undefined) return;
    if (to === null) { o.visible = !school; return; }
    o.material.userData.color ??= o.material.color.clone();
    o.material.color.set(school ? to : o.material.userData.color);
  });
  model.userData.extras ??= addExtras(model, who);
  model.userData.extras.forEach((m) => { m.visible = school; });
}

/**
 * What the uniform adds to the model: the school logo on the chest, and for her the apple-green skirt.
 * Sizes are in the body node's units (loadHero scales her model by 0.85; his is in metres), read from each model's bounds.
 * Args: model: ex: W.hero.model. who: ex: "j"
 * Returns: the added meshes, hidden by dress() outside the school look. ex: [skirt, logo]
 */
function addExtras(model, who) {
  const add = (geo, color, [x, y, z]) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
    m.position.set(x, y, z); m.castShadow = true;
    (model.getObjectByName("body") ?? model).add(m);
    return m;
  };
  const logo = (y, z) => add(new THREE.CircleGeometry(0.035, 16), LOGO, [0.085, y, z]);
  if (who === "brii") return [logo(0.84, 0.23)];
  const skirt = add(new THREE.CylinderGeometry(0.31, 0.42, 0.44, 24, 1, true), GREEN, [0, 0.52, 0]);  // over the haori's hem (radius 0.33)
  skirt.material.side = THREE.DoubleSide;
  return [skirt, logo(0.98, 0.27)];
}
