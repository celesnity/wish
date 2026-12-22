// Encrypt site/wish-gallery/contacts.json into contacts.locked.json, the only form of it that is published.
//   node pages/lock-contacts.mjs
// The password is in .contacts-password at the top of the project. Git ignores both that file and
// contacts.json. Run this again after changing either one.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomInt } from "node:crypto";
const root = new URL("../", import.meta.url);
const pass = new URL(".contacts-password", root);
if (!existsSync(pass)) {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const group = () => Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join("");
  writeFileSync(pass, [group(), group(), group(), group()].join("-") + "\n", { mode: 0o600 });
}
const plain = readFileSync(new URL("site/wish-gallery/contacts.json", root));
JSON.parse(plain);
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const iterations = 600000;
const secret = await crypto.subtle.importKey("raw", new TextEncoder().encode(readFileSync(pass, "utf8").trim()), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, secret, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
const b64 = (b) => Buffer.from(b).toString("base64");
writeFileSync(new URL("site/wish-gallery/contacts.locked.json", root),
  JSON.stringify({ iterations, salt: b64(salt), iv: b64(iv), data: b64(data) }) + "\n");
console.log("wrote site/wish-gallery/contacts.locked.json");
