/**
 * The lock on the real photos: AES-GCM with a key made from a password (PBKDF2, SHA-256, 600,000 rounds).
 *
 * The repo is public, so the photos go in only as scrambled `<photo>.jpg.enc` files; the password is never stored in
 * it. The same code locks them (on the Mac) and opens them (in the browser): both have the Web Crypto API.
 *
 * Called from: story/photos/lock.mjs (lock every photo); worlds/engine/story.js unlock, photo (open them)
 */
const ROUNDS = 600000;  // each guess costs this many hashes, so trying passwords one by one is slow

/** The key for a password and salt. Args: password: ex: "…". salt: 16 random bytes, ex: Uint8Array(16). Returns: an AES-GCM CryptoKey */
export async function deriveKey(password, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.trim()), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ROUNDS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
}

/** Scramble bytes: a fresh 12-byte IV, then the ciphertext. Args: key. bytes: ex: a JPEG's bytes. Returns: Uint8Array */
export async function seal(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), out = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  return new Uint8Array([...iv, ...out]);
}

/** Unscramble what seal made; a wrong key throws. Args: key. bytes: Uint8Array. Returns: ArrayBuffer */
export function open(key, bytes) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12)); }

export const b64 = { to: (bytes) => btoa(String.fromCharCode(...bytes)), from: (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) };
