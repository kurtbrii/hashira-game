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
import naga from "./naga/demon.js";
import beast from "./beast/demon.js";
import tunnel from "./tunnel/demon.js";
import catfish from "./catfish/demon.js";
import rockQueen from "./rock-queen/demon.js";
import lantern from "./lantern/demon.js";

export default { leftover, chalk, shutter, supertree, merfang, "light-show": lightShow, naga, beast, tunnel, catfish, "rock-queen": rockQueen, lantern };
