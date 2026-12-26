/**
 * Lock the real photos for the public repo: every .jpg the game shows becomes a scrambled .jpg.enc next to it, and
 * lock.json keeps the salt and a check value (never the password). Git ignores the .jpg files and keeps the .enc ones.
 *
 * Run from the repo root after adding or changing a photo; it asks for the password without showing it:
 *   node story/photos/lock.mjs
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createInterface } from "node:readline";
import { deriveKey, seal, b64 } from "../../worlds/engine/lock.js";

const DIRS = ["story/photos", "story/photos/clues", "story/photos/ending"];  // not originals/ or 10-images/: those never leave the Mac

/** Ask a question and read the answer without showing what is typed. Args: q: ex: "Password: ". Returns: ex: "…" */
function ask(q) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  process.stdout.write(q);
  rl._writeToOutput = () => {};  // shortcut: Node has no hidden-input option; this private hook hides the typing
  return new Promise((done) => rl.question("", (a) => { rl.close(); process.stdout.write("\n"); done(a); }));
}

const password = await ask("Password: ");
if (!password.trim() || password !== await ask("Again: ")) throw new Error("The two passwords are empty or differ. Nothing was locked.");
const salt = crypto.getRandomValues(new Uint8Array(16)), key = await deriveKey(password, salt);
const photos = DIRS.flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".jpg")).map((f) => `${d}/${f}`));
for (const p of photos) writeFileSync(`${p}.enc`, await seal(key, readFileSync(p)));
writeFileSync("story/photos/lock.json", JSON.stringify({ salt: b64.to(salt), check: b64.to(await seal(key, new TextEncoder().encode("hashira"))) }) + "\n");
console.log(`Locked ${photos.length} photos.`);
