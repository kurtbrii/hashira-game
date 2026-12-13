/**
 * Every demon the story can place, by slug (a script foe's `demon`).
 *
 * One place to find a demon's data, so the story runtime never imports a demon folder by hand.
 *
 * Called from: worlds/engine/story.js → startStory
 */
import leftover from "./leftover/demon.js";
import chalk from "./chalk/demon.js";
import shutter from "./shutter/demon.js";
import supertree from "./supertree/demon.js";
import merfang from "./merfang/demon.js";
import lightShow from "./light-show/demon.js";

export default { leftover, chalk, shutter, supertree, merfang, "light-show": lightShow };
