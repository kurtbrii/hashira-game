# Worked example: the Chalk Demon, end to end

One demon done fully: the outline, the filled design sheet, the brief, the files, the checks. Numbers marked `proposal` were not confirmed by the user when this was written; the brief asks about them.

## 1. What the outline says

From `story/OUTLINE.md`, chapter 1, Classroom Wing:

- "The Chalk Demon speaks first: 'You two are LATE for class!'"
- "Fight: one strong demon, with more hits than the Canteen demons."
- "After it dies: Chalk Demon: 'Hehe... the master is waiting for you two... in the green building...'"
- Look: "Tall and very thin. It bends over to fit under the classroom ceiling." "Chalk-white, dusty skin, cracked like an old blackboard." "Long fingers that end in sticks of chalk." "A torn, old teacher's uniform. A broken school ID hangs from its neck." "No mouth: chalk words are scribbled on its face. Its eyes are two red circles, like a teacher's red marks on a test."
- Attacks: "Chalk Needles: it throws chalk sticks." "Chalk Dust: a white cloud that blinds J for a moment. It warns of the boss's demon flash." "Screech: chalk on a blackboard, a shockwave."
- Banter: "Detention!", "Zero out of a hundred!", "No running in the hallway!"

The arrival lines (Brii: "It's too quiet...", J: "Stay close.") and the form unlocks belong to `implement-story`, not here.

## 2. What the worlds give

- `worlds/scihigh-classrooms/layout.json`: a 66 × 18 m map. The wing is 56 × 8 m, a storey is 3.2 m (`FLOOR`). The corridor patch is `#b9b4a8`, 56 × 2.5 m. Classrooms are 8 × 5 m. The README says the demon will wait on the second-floor landing (3 × 1.8 m) over the comfort rooms (4.8 × 5.3 m roof).
- A tall demon needs a fight space of 8 m radius (`world-create` step 1). Neither the corridor nor the landing has it. That is an open question for the user and `world-create`, not something to fix by shrinking the demon.

## 3. The design sheet (saved as `characters/demons/chalk/design.md`)

### Identity
| field | value | source |
|-------|-------|--------|
| slug | `chalk` | proposal |
| name | Chalk Demon | OUTLINE: "The Chalk Demon" |
| chapter and place | 1 School, Classroom Wing | OUTLINE |
| world folder | `scihigh-classrooms` | README, `worlds/` |
| role | normal story demon, one strong fighter; not a boss | OUTLINE: "one strong demon" |
| twisted version of | a teacher | OUTLINE: uniform, school ID, red marks |

### Size
| field | value | source |
|-------|-------|--------|
| size class | tall | OUTLINE: "Tall and very thin" |
| height | 3.4 m upright, 2.8 m bent (`HEIGHT = 2.8`) | proposal: taller than the 3.0 m ceiling upright, shorter bent |
| ratio to her | 2.2 × upright, 1.8 × bent | computed from 1.54 m |
| posture | bent: torso leans forward 35°, head hangs forward | OUTLINE: "bends over to fit" |
| radius | 1.2 m | proposal (tall class; thin body, long arms) |
| view | 7.5 | max(7.5, 2.6 × 2.8) |
| headR | printed by `check()`, about 0.3 m | measured |
| speed | 3.5 m/s | proposal (the outline does not make it rush) |
| fits the place? | no fight space of 8 m inside the wing or on the landing | open question |

### Look
| part | shape | colour | hex | source |
|------|-------|--------|-----|--------|
| silhouette | a tall thin bent figure, long arms with chalk-stick fingers, two red rings for eyes | | | OUTLINE |
| skin | thin cylinders and long balls | chalk | `#e6e1d3` | OUTLINE "chalk-white" |
| cracks | thin flat boxes on the skin, in 2–3 zigzags | slate | `#3b4a44` | OUTLINE "cracked like an old blackboard"; colour proposal |
| head | a long ball, no mouth | chalk | `#e6e1d3` | OUTLINE |
| face words | `text()`: "LATE" and "0/100" | slate | `#3b4a44` | words: open question |
| eyes | two `torus` rings, glowing | red mark | `#e0213a` | OUTLINE "two red circles"; POC blood red |
| fingers | 4 thin cylinders per hand, each ends in a chalk stick | chalk stick | `#f7f3ea` | OUTLINE |
| uniform | blazer cone + trouser cylinders, ragged hem boxes | faded navy / dark navy | `#3e4a5e` / `#2c3544` | OUTLINE "torn, old teacher's uniform"; colours proposal |
| ID | thin `torus` lanyard + two box halves with a gap | lanyard / card | `#2f5d8a` / `#f5f0e6` | OUTLINE "broken school ID"; colours from the POC palette |
| signature | chalk-stick fingers and red-ring eyes | | | OUTLINE |

### Palette (9 colours)
| name | hex | role | value check (corridor `#b9b4a8`) |
|------|-----|------|------------------------------|
| chalk | `#e6e1d3` | main | lighter by about 15 %: reads |
| chalk_dk | `#b9b2a1` | dark (hands, knees) | same value as the floor: only small parts |
| slate | `#3b4a44` | cracks, words | much darker: reads |
| navy | `#3e4a5e` | uniform | much darker: the body's main dark mass |
| navy_dk | `#2c3544` | trousers, hem | darker |
| stick | `#f7f3ea` | chalk sticks | lightest |
| red | `#e0213a` | eyes (glow 3.0) | glow |
| card | `#f5f0e6` | ID card | light accent |
| lanyard | `#2f5d8a` | lanyard | accent |

`card` and `stick` may merge into one colour if the budget needs it.

### Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | torso, arms, fingers, uniform, ID | engine |
| head | the neck, about (0, −0.55, 2.3) | head, eyes, words | engine (death) |
| legL / legR | (∓0.14, 0, 1.4) | one leg with its trouser and shoe | engine (walk) |

### Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [4, 6] | proposal; OUTLINE: "more hits than the Canteen demons" ([1, 1]) |
| hello | "You two are LATE for class!" | OUTLINE: "The Chalk Demon speaks first" |
| banter | "Detention!", "Zero out of a hundred!", "No running in the hallway!" | OUTLINE |
| bye | "Hehe... the master is waiting for you two... in the green building..." | OUTLINE: "After it dies" |
| idle extra | chalk dust drifts down from its hands; a slow head tilt | proposal |
| story mechanics | none (one demon, stands still, does not rush) | OUTLINE |

### Attacks
| id | English | kanji | blood art? | new or POC | looks like | hits at | extra | dur | source |
|----|---------|-------|-----------|------------|------------|---------|-------|-----|--------|
| needles | Chalk Needles | 白墨針 | yes (proposal) | new (like `sickles`) | 5 chalk sticks fly from its hand to her in a closing fan | 0.75 s | — | 1.3 | OUTLINE |
| dust | Chalk Dust | 白墨粉 | yes (proposal) | new (like `mist`) | white puffs roll to her, then her view goes white | 0.9 s | `g.blind(0.8)` | 1.6 | OUTLINE |
| screech | Screech | 金切声 | yes (proposal) | new | 3 white rings grow along the floor to her; the camera shakes | 0.6 s | shake 0.5 | 1.4 | OUTLINE |

No `lunge`: the outline lists three attacks, and an attack is a story fact.

### Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | from `check()` |
| materials | ≤ 10 | from `check()` |
| `chalk.json` | ≤ 600 KB | `ls -l` |

### Open questions
- Where in `scihigh-classrooms` is the fight? No spot has an 8 m fight space. Proposal: ask `world-create` for a wider room, or fight in the courtyard in front of the wing.
- Which words are scribbled on its face? Proposal: "LATE" and "0/100", from its own lines.
- Uniform colours: proposal faded navy.
- Are all three attacks blood arts (血鬼術), or is Chalk Needles a plain throw? Check the kanji: 白墨針, 白墨粉, 金切声.
- Rounds [4, 6]: is that strong enough?

## 4. The brief (short form)

Follows the user's CLAUDE.md brief sections. "What it's for": the Classroom Wing fight needs its demon. "Where the data comes from": OUTLINE.md (quoted above), the world's layout, the POC shapes. "Example": the preview PNGs expected (front, side, game) and one fight shot. "Terms": `part()`, `headR`, `newArts`, `g.blind`. "How": design sheet → model → data → arts → try in the POC copy. "Data flow" below. "Files touched" below. "Done when": the SKILL.md list. "Open questions": the list above. End with "Ready to implement, or do you have any questions?" and wait.

Data flow:

```
story/OUTLINE.md (Chalk Demon)
  → design.md                        sheet, every row with its source
  → build.py → _kit (part, check)    model in metres
  → chalk.json (embed.py)            the model the game loads
  → demon.js                         data + newArts + animate
  → characters/demons/index.js       { chalk }
  → story runtime / try-in-poc.py    the fight
```

## 5. The files

```
characters/demons/_kit.py          copy of assets/demon_kit.py (first demon only)
characters/demons/index.js         new: the registry
characters/demons/chalk/design.md  the sheet above
characters/demons/chalk/build.py   from assets/build.template.py
characters/demons/chalk/chalk.json made by build.py
characters/demons/chalk/demon.js   from assets/demon.template.js
characters/demons/chalk/preview/   front, side, game, fight-*.png
```

`characters/demons/index.js`:

```js
/**
 * Every demon the story can place, by slug (a script foe's `demon`).
 *
 * One place to find a demon's data, so the story runtime never imports a demon folder by hand.
 *
 * Called from: worlds/engine/story.js → startStory
 */
import chalk from "./chalk/demon.js";

export default { chalk };
```

`build.py`, the top and two of its parts (caller-first: `build` was written first with `# TODO:` calls, then each part):

```python
HEIGHT = 2.8  # bent; 3.4 m upright
P = {"chalk": "#e6e1d3", "chalk_dk": "#b9b2a1", "slate": "#3b4a44", "navy": "#3e4a5e", "navy_dk": "#2c3544",
     "stick": "#f7f3ea", "red": "#e0213a", "card": "#f5f0e6", "lanyard": "#2f5d8a"}
NECK = (0, -0.55, 2.3)


def build():
    """Build every named part the game reads: legs, body, head."""
    reset()
    legs()
    body()
    head()


def legs():
    """legL and legR: long thin legs in torn trousers, pivot at each hip (1.4 m)."""
    for sx, name in ((-0.14, "legL"), (0.14, "legR")):
        with part(name, (sx, 0, 1.4)):
            cyl((sx, 0, 0.95), 0.09, 0.9, P["navy_dk"], r2=0.11)   # trouser, wider at the hip
            cyl((sx, 0, 0.3), 0.06, 0.5, P["chalk"])                # bare shin under the torn hem
            box((sx, -0.08, 0.05), (0.14, 0.3, 0.1), P["chalk_dk"], 0.03)


def head():
    """head: a long chalk ball hanging forward, red-ring eyes, slate words; pivot at the neck."""
    with part("head", NECK):
        ball((0, -0.7, 2.5), (0.2, 0.2, 0.3), P["chalk"])
        for sx in (-1, 1):
            torus((sx * 0.08, -0.89, 2.56), 0.05, 0.012, P["red"], rot=(math.pi / 2, 0, 0), emit=3.0)
        text((0, -0.9, 2.38), "0/100", 0.07, P["slate"])
```

`demon.js`:

```js
/**
 * Chalk Demon: a tall, bent, chalk-white teacher demon that waits for J and Brii in the Classroom Wing.
 *
 * Chapter 1, Classroom Wing; story/OUTLINE.md → "The Chalk Demon". Its design sheet is design.md next to this file.
 * The model is chalk.json (made by build.py). Placement is the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "chalk",
  name: "Chalk Demon",
  model: new URL("./chalk.json", import.meta.url).href,
  radius: 1.2,
  view: 7.5,
  headR: 0.3,
  speed: 3.5,
  tag: "#3e4a5e",
  rounds: [4, 6],
  arts: ["needles", "dust", "screech"],
  hello: "You two are LATE for class!",
  banter: ["Detention!", "Zero out of a hundred!", "No running in the hallway!"],
  bye: "Hehe... the master is waiting for you two... in the green building...",

  newArts: {
    needles: {
      say: [["血鬼術", "Blood Demon Art"], ["白墨針", "Chalk Needles"]], dur: 1.3,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          const geo = new g.THREE.CylinderGeometry(0.03, 0.03, 0.35, 6).rotateX(Math.PI / 2);  // along z, so lookAt aims it
          k.objs = [-0.5, -0.25, 0, 0.25, 0.5].map((s) => {
            const m = new g.THREE.Mesh(geo, new g.THREE.MeshStandardMaterial({ color: "#f7f3ea" }));
            g.scene.add(m); g.temp.push(m); return { m, s };
          });
        }
        const u = Math.min(1, Math.max(0, (t - 0.3) / 0.45)), side = new g.THREE.Vector3(-k.dir.z, 0, k.dir.x);
        k.objs.forEach(({ m, s }) => {
          m.position.copy(k.foe.pos).lerp(g.pos, u).addScaledVector(side, s * (1 - u)).setY(2.0 - u);
          m.lookAt(g.pos.x, 1.0, g.pos.z); m.visible = u > 0 && u < 1;
        });
        if (u >= 1 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
    dust: {
      say: [["血鬼術", "Blood Demon Art"], ["白墨粉", "Chalk Dust"]], dur: 1.6,
      tick: (t, k, g) => {
        if (t < 0.9 && Math.random() < 0.7) {  // puffs roll from the demon to her
          const p = k.foe.pos.clone().lerp(g.pos, t / 0.9).add(new g.THREE.Vector3((Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2));
          g.spawn(p, Math.random() < 0.5 ? "#f7f3ea" : "#d9d4c7", 1.0, 3, new g.THREE.Vector3(k.dir.x, 0.2, k.dir.z));
        }
        if (t >= 0.9 && !k.hit) { k.hit = true; if (!g.F.guard) g.blind(0.8); g.hurt(k); }
      },
    },
    screech: {
      say: [["血鬼術", "Blood Demon Art"], ["金切声", "Screech"]], dur: 1.4,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true; g.S.shake = 0.5;
          k.objs = [0, 0.15, 0.3].map((delay) => {
            const m = new g.THREE.Mesh(new g.THREE.TorusGeometry(1, 0.05, 6, 40), new g.THREE.MeshBasicMaterial({ color: "#f7f3ea", transparent: true }));
            m.rotation.x = Math.PI / 2; g.scene.add(m); g.temp.push(m); return { m, delay };
          });
        }
        const far = k.foe.pos.distanceTo(g.pos) + 0.5, y = (g.ground(k.foe.pos.x, k.foe.pos.z) ?? 0.1) + 0.3;
        k.objs.forEach(({ m, delay }) => {
          const u = Math.min(1, Math.max(0, (t - 0.2 - delay) / 0.6));
          m.position.set(k.foe.pos.x, y, k.foe.pos.z); m.scale.setScalar(0.3 + u * far);
          m.material.opacity = 1 - u; m.visible = u > 0;
        });
        if (t >= 0.6 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
  },

  animate(f, t, dt, g) {
    if (Math.random() < dt * 1.5) {  // chalk dust drifts down from its hands
      const p = f.obj.position.clone().add(new g.THREE.Vector3((Math.random() - 0.5) * 1.2, 1.4, (Math.random() - 0.5) * 1.2));
      g.spawn(p, "#f7f3ea", 1.2, 1.5, new g.THREE.Vector3(0, -0.3, 0));
    }
    if (f.head.parent === f.obj) f.head.rotation.z = Math.sin(t * 1.3) * 0.08;  // slow tilt; never once the head flies
  },
};
```

## 6. Check it

```bash
uv run --python 3.11 --with bpy python characters/demons/chalk/build.py
uv run --with playwright python .claude/skills/characters-create-demon/assets/try-in-poc.py characters/demons/chalk
```

Expected from `build.py`: `height 2.8x m (1.8x × her 1.54 m), <n> triangles, 9 materials, headR 0.3x m`, then `embedded chalk` and three preview paths. Put the printed `headR` into `demon.js`.

Expected from `try-in-poc.py`: `saved fight-size.png`, `fight-hello.png`, `fight-art-needles.png`, `fight-art-dust.png`, `fight-art-screech.png`, `fight-death.png`, `fight-bye.png`, then `all stages ran` and `0 errors`.

Look at each picture:

1. `preview/game.png`: bent, thin, taller than her by about 1.8 ×; the red rings and the chalk fingers read at this angle.
2. `fight-size.png`: it fits the frame next to her at the POC camera.
3. `fight-hello.png`: the talk box tag says "Chalk Demon" in navy; the line is word for word.
4. `fight-art-dust.png`: the screen is white (the blind).
5. `fight-death.png`: the head is in the air; the body turns to ash; nothing of the head stays on the body.
6. `fight-bye.png`: the last words show after the ash.

Then update the design sheet's "measured" column, add one README line for `characters/demons/`, and hand over.
