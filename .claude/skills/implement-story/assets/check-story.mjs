// Check one chapter's story data before playing it. Run from the repo root:
//   node .claude/skills/implement-story/assets/check-story.mjs 01-school
// Checks: every step has one action; every spoken line is word for word in story/OUTLINE.md; every id points at
// something real (foes, beats, forms, circle doors); photos exist; the next chapter starts with the forms this one ends with.
// Prints "N failures", then one line per problem. A "warn" (a photo or an inside page not made yet) is not a failure.
import { readFileSync, readdirSync, existsSync } from "node:fs";

const chapter = process.argv[2];
if (!chapter) throw new Error("Usage: node check-story.mjs <NN-slug>, e.g. 01-school");
const dir = `story/chapters/${chapter}`;
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const outline = readFileSync("story/OUTLINE.md", "utf8");
const reelJs = readFileSync("worlds/engine/reel.js", "utf8");  // its SHOTS keys are the film shots a `reel` step may cut to
const game = read("story/game.json");
const meta = read(`${dir}/chapter.json`);
const hasPhoto = (p) => existsSync(p) || existsSync(`${p}.enc`);  // a real photo, or its locked copy (lock.mjs)
const ACTIONS = ["who", "choices", "pose", "card", "shout", "aura", "spawn", "jump", "brii", "unlock", "photo", "collect", "untie", "lantern", "sepia", "movie", "outfit", "face", "reel", "music", "begin", "walk", "world", "flash", "dark", "sunset", "wait", "fall", "sink", "technique", "lights", "look", "next", "end"];
const out = [];
const fail = (msg) => out.push("FAIL " + msg);
const warn = (msg) => out.push("warn " + msg);
const inOutline = (text, at) => typeof text === "string" && outline.includes(text) || fail(`${at}: not word for word in OUTLINE.md: ${JSON.stringify(text)}`);

const formIds = new Set([...game.forms, game.finalForm].map((f) => f.id));
const scripts = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "chapter.json")
  .map((f) => [f.slice(0, -5), read(`${dir}/${f}`)]));
const beatIds = new Set(Object.entries(scripts).flatMap(([name, s]) => s.beats.map((b) => `${name}/${b.id}`)));
const forms = new Set(meta.startForms);
meta.startForms.forEach((id) => formIds.has(id) || fail(`chapter.json startForms: unknown form '${id}'`));
if (!scripts[meta.first]) fail(`chapter.json first: no script ${meta.first}.json`);
if (meta.next && !existsSync(`worlds/${meta.next}/index.html`)) fail(`chapter.json next: no world worlds/${meta.next}/`);

for (const [name, s] of Object.entries(scripts)) {
  const foes = new Set((s.foes ?? []).map((f) => f.id)), beats = new Set(s.beats.map((b) => b.id));
  const speakers = new Set([...Object.keys(game.names), ...foes]);
  const layoutPath = `worlds/${name}/layout.json`;
  const layout = existsSync(layoutPath) ? read(layoutPath) : (fail(`${name}: no world at ${layoutPath}`), { buildings: [] });
  const beatRef = (id, at) => beatIds.has(id) || (scripts[id.split("/")[0]]
    ? fail(`${at}: unknown beat '${id}' (write it as "<script>/<beat id>")`)
    : warn(`${at}: beat '${id}' is in a place not built yet`));

  for (const c of s.circles ?? []) {
    const b = layout.buildings.find((b) => b.id === c.door);
    if (!b?.door) fail(`${name} circle '${c.door}': no building with that id and a door`);
    else if (!b.enter) warn(`${name} circle '${c.door}': the building has no 'enter' page yet`);
    [...(c.after ?? []), ...(c.until ? [c.until] : [])].forEach((id) => beatRef(id, `${name} circle '${c.door}'`));
  }
  for (const f of s.foes ?? []) {
    if (!f.demon || !Array.isArray(f.at)) fail(`${name} foe '${f.id}': needs 'demon' and 'at'`);
    (f.drops ?? []).forEach((p) => hasPhoto(p) || warn(`${name} foe '${f.id}': photo ${p} is not there yet`));
    (f.cutscene ?? []).forEach((st, i) => checkStep(st, `${name} foe '${f.id}' cutscene step ${i + 1}`));
    for (const [hit, steps] of Object.entries(f.talk ?? {})) {  // static fight talk: every line said before the last hit
      if (f.rounds && !(Number(hit) >= 1 && Number(hit) < f.rounds[1])) fail(`${name} foe '${f.id}' talk: hit ${hit} is not before the last hit (${f.rounds[1]})`);
      const split = !Array.isArray(steps);  // one list per element of her hit
      for (const [el, list] of split ? ["water", "fire"].map((el) => [` (${el})`, steps[el]]) : [["", steps]]) {
        const at = `${name} foe '${f.id}' talk after hit ${hit}${el}`;
        if (Array.isArray(list)) list.forEach((st, i) => checkStep(st, `${at} step ${i + 1}`));
        else fail(`${at}: needs a list of steps`);
      }
    }
  }
  for (const f of s.foes ?? []) (f.cutscene ?? []).forEach((st, i) => checkStep(st, `${name} foe '${f.id}' cutscene step ${i + 1}`));
  for (const h of s.hearts ?? []) {
    if (!Array.isArray(h.at)) fail(`${name} heart: needs 'at'`);
    if (!h.photo) inOutline(h.text, `${name} heart`);
    else if (!hasPhoto(h.photo)) warn(`${name} heart: photo ${h.photo} is not there yet`);
  }
  for (const b of s.beats) {
    const at = `${name}/${b.id}`;
    (b.after ?? []).forEach((id) => beatRef(id, at));
    if (b.on !== "start" && b.on !== "choice" && !b.on?.near && !b.on?.win) fail(`${at}: 'on' must be "start", "choice" (played only by a choice's go), { near, r } or { win }`);
    if (b.on?.win && !foes.has(b.on.win)) fail(`${at}: on.win names unknown foe '${b.on.win}'`);
    if (b.foe && !foes.has(b.foe)) fail(`${at}: foe '${b.foe}' is not in this script`);
    b.steps.forEach((st, i) => checkStep(st, `${at} step ${i + 1}`));
  }

  function checkStep(st, at) {
    const keys = Object.keys(st).filter((k) => ACTIONS.includes(k));
    if (keys.length !== 1) return fail(`${at}: needs exactly one of ${ACTIONS.join(", ")}; has ${keys.join(", ") || "none"}`);
    const [key] = keys;
    if (key === "who") { if (!speakers.has(st.who)) fail(`${at}: unknown speaker '${st.who}'`); inOutline(st.text, at); }
    if (key === "choices") st.choices.forEach((c) => c.attack || (inOutline(c.label, at), c.next || beats.has(c.go) || fail(`${at}: choice goes to unknown beat '${c.go}'`)));
    if (["card", "shout", "end", "lantern"].includes(key)) inOutline(st[key], at);
    if (key === "lantern" && !Array.isArray(st.at)) fail(`${at}: lantern needs 'at' [x, z]`);
    if (key === "music" && !["memory", "montage", "explore", "fight", "boss", "sad", "ending"].includes(st.music)) fail(`${at}: music '${st.music}' is not a mood in script-schema.md`);
    if (key === "reel" && st.reel !== false && !reelJs.includes(`\n  ${st.reel}(s) {`)) fail(`${at}: no film shot '${st.reel}' in worlds/engine/reel.js`);
    if ((key === "face" && !["j", "brii"].includes(st.face)) || (key === "outfit" && !["school", "hashira"].includes(st.outfit))) fail(`${at}: ${key} must be one of the values in script-schema.md; has '${st[key]}'`);
    if (key === "sepia" && typeof st.sepia !== "boolean") fail(`${at}: sepia must be true or false`);
    if (key === "walk" && !(["j", "brii"].includes(st.walk) && Array.isArray(st.to))) fail(`${at}: walk needs "j" or "brii" and 'to' [x, z]`);
    if (key === "world" && !existsSync(`worlds/${st.world}/index.html`)) fail(`${at}: world ${st.world} does not exist`);
    if (key === "collect" && !foes.has(st.collect)) fail(`${at}: collect names unknown foe '${st.collect}'`);
    if (key === "spawn" && !foes.has(st.spawn)) fail(`${at}: spawn names unknown foe '${st.spawn}'`);
    if (key === "jump" && (!foes.has(st.jump) || !Array.isArray(st.to))) fail(`${at}: jump needs a known foe and 'to'`);
    if (key === "fall" && !foes.has(st.from)) fail(`${at}: fall names unknown foe '${st.from}'`);
    if (key === "sink" && !(s.foes?.find((f) => f.id === st.sink)?.flees && Array.isArray(st.to))) fail(`${at}: sink needs a foe that flees and 'to'`);
    if (key === "technique" && (!formIds.has(st.technique) || !foes.has(st.on))) fail(`${at}: technique needs a known form and a known foe in 'on'`);
    if (key === "lights" && !layout.buildings.some((b) => b.id === st.lights)) fail(`${at}: lights names unknown building '${st.lights}'`);
    if (key === "sunset" && !(st.sunset > 0 && st.sunset <= 1)) fail(`${at}: sunset needs a number above 0, up to 1`);
    if (key === "look" && !(Array.isArray(st.look) && st.zoom > 0)) fail(`${at}: look needs [x, z] and 'zoom'`);
    if (key === "photo" && "at" in st && !Array.isArray(st.at)) fail(`${at}: photo 'at' must be [x, z] (leave it out when she already holds the photo)`);
    if (key === "unlock") st.unlock.forEach((id) => formIds.has(id) ? forms.add(id) : fail(`${at}: unknown form '${id}'`));
    if (key === "photo") { if (!hasPhoto(st.photo)) warn(`${at}: photo ${st.photo} is not there yet`); if (st.back) inOutline(st.back, at); }
    if (key === "next" && !meta.next) warn(`${at}: 'next' with chapter.json next: null shows "To be continued"`);
  }
}

const chapters = readdirSync("story/chapters").sort(), after = chapters[chapters.indexOf(chapter) + 1];
if (after && existsSync(`story/chapters/${after}/chapter.json`)) {
  const want = [...forms].sort().join(", "), got = [...read(`story/chapters/${after}/chapter.json`).startForms].sort().join(", ");
  if (want !== got) fail(`${after}/chapter.json startForms should be: ${want}`);
}

console.log(`${out.filter((l) => l.startsWith("FAIL")).length} failures`);
console.log(out.join("\n") || "all checks pass");
process.exitCode = out.some((l) => l.startsWith("FAIL")) ? 1 : 0;
