/**
 * Start a world: load its layout.json, draw it, let her walk it, and play its story script when it has one.
 *
 * Every world page makes this one call, so worlds differ only in their data and their landmark builders.
 *
 * Called from: worlds/<world>/index.html → runWorld
 */
import { makeGrid, findPath } from "../../characters/path.js";
import { loadHero, makeHeroMover } from "../../characters/hero.js";
import { buildWorld, makeHeight, makeWalkable } from "./build.js";
import { makeStage, bindInput, pickTarget, startLoop } from "./play.js";
import { addDetails } from "./details.js";
import { startStory } from "./story.js";

const NO_STORY = { timeScale: 1, shake: 0, tap: () => false, update() {}, camera: () => null };  // worlds without a script

/**
 * Load the world's layout, draw it, put her at the spawn point (or at the door named by `?at=<building id>`,
 * when she comes back out of that building) and start the click-to-walk loop.
 * Args: opts: builders: the world's own building kinds, keyed by layout `kind`. ex: { builders: { amante: addAmante } }
 *       layoutUrl: where the layout lives, relative to the page. ex: "./layout.json"
 *       story: this world's story script, relative to the page; none = walk only. ex: "../../story/chapters/01-school/scihigh.json"
 */
export async function runWorld({ builders = {}, layoutUrl = "./layout.json", story: storyUrl } = {}) {
  try {
    const layout = await (await fetch(layoutUrl, { cache: "no-cache" })).json();
    const stage = makeStage(layout);
    const doors = buildWorld(stage.scene, layout, builders);
    const details = addDetails(stage, layout);
    const walkable = makeWalkable(layout);
    const heightAt = makeHeight(layout);
    const grid = makeGrid(walkable, layout.size);
    const hero = await loadHero(stage.scene);
    const at = new URLSearchParams(location.search).get("at");  // back out of a building: start at its door
    const mover = makeHeroMover(hero, stage.scene, layout.buildings.find((b) => b.id === at)?.door ?? layout.spawn, heightAt);
    const story = storyUrl ? await startStory(new URL(storyUrl, location.href), { stage, hero, mover, grid, findPath, layout, doors, walkable, heightAt }) : NO_STORY;
    const input = bindInput(stage, (ray) => story.tap(ray) || mover.goTo(findPath(grid, mover.pos, pickTarget(ray, layout))));
    startLoop(stage, mover, input, doors, details, heightAt, story);
    if (location.search.includes("test")) window.__world = { mover, walkable, heightAt, doors, grid, findPath, layout, stage };
  } catch (e) {
    document.getElementById("hint").textContent = "Could not load the world: " + e.message;
  }
}
