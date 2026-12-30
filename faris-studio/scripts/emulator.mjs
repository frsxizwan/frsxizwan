/**
 * Puts EmulatorJS (https://emulatorjs.org, GPL-3.0) into public/games/emulatorjs, so console games run from this site alone.
 * Runs by itself before `npm run dev` and `npm run build`, and does nothing when the files are already there.
 *
 * To support another console, add its core and checksum here (npm view @emulatorjs/core-<name>@4.2.3 dist.integrity) and
 * its name to `systems` in src/content/arcade.ts.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const VERSION = "4.2.3";
const PLAYER = ["emulatorjs", "7z3qaA4LwyurhuGvdMUDF9xJpEbxC3SNy9+E9tSaOsRo8FCS2QXam/0k/lc9kqHWRFIlLKWahNjPAStyL0rFnw=="];
const CORES = [
  ["fceumm", "XX9Vv2N/hzp0TstNMCTSppEs+sg+1lpJpPdSDuRqIO/cwdt7dUcF+WjNX1yQJLRbP5+XwcNHZ6K4BKy8CJpndQ=="], // NES
  ["snes9x", "JTe9Rv9eOuCkgkG4ILwuCZUqNcVI3m9ju1NHTTjridUlFgJSqL4DUqF/vLKN9olCpsqlJFfcCayAOoikJxefwA=="], // Super Nintendo
  ["gambatte", "Oq3AJL9SKnMsNAmtAP2eN934TQts3NHeaAe0z1BO9Lx/L3xDZKLpxL+XwgcSXIrl4Sx1oXxYEUwD7JjPEQ0DGg=="], // Game Boy, Game Boy Color
  ["mgba", "daiHzZQKEr+P9fra7j5YoEAXiyYUEtBhFQ8EAV/SeCtrkvqtayU7GQ9LYgoSgzkKSwsbNSskApqGuA9EGARYPA=="], // Game Boy Advance
  ["genesis_plus_gx", "D1e2XA2CPRAjfr0JurpXJgR9dePxl/xHtaE8v1T9BqD9A3DLfobIFWsWU9jCFS4NfUxCvcLdTYdY/We3QzvcTw=="], // Mega Drive, Master System, Game Gear
  ["mupen64plus_next", "HnnEXbOEpYxD7f2wUJQLxWUpEB0bT2kC56u5s7PLyj/xNI5ckQKka5+ay1QhU2fOv2BuPRwjjhlzmVJmk5e3hw=="], // Nintendo 64
  ["pcsx_rearmed", "mMbl/NszCryFI15X5QniOqLNL7YGZ6tLP24gr5y1q2ekFOIbtc39BcVTMDEwRndNGovh2nPoCcMjB+W3fgQCog=="], // PlayStation
];
/** The parts of the player, in the order they have to load. */
const PARTS = ["emulator", "nipplejs", "shaders", "storage", "gamepad", "GameManager", "socket.io.min", "compression"];

const home = join(dirname(fileURLToPath(import.meta.url)), "../public/games");
const target = join(home, "emulatorjs"), fresh = join(home, `.emulatorjs-${process.pid}`);
const label = JSON.stringify({ version: VERSION, cores: CORES.map(([name]) => name) });
const stamp = join(target, "installed.json");

/** Every file in an npm package, by path. Entries are 512-byte headers followed by the contents, padded to 512. */
const unpack = (tgz) => {
  const tar = gunzipSync(tgz), files = new Map();
  for (let at = 0; at + 512 <= tar.length && tar[at]; ) {
    const text = (from, size) => tar.toString("utf8", at + from, at + from + size).replace(/\0.*$/s, "");
    const size = parseInt(text(124, 12), 8), kind = text(156, 1), prefix = text(345, 155);
    if (kind === "0" || kind === "") files.set((prefix ? `${prefix}/` : "") + text(0, 100), tar.subarray(at + 512, at + 512 + size));
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return files;
};
const fetchPackage = async ([name, sha512]) => {
  const res = await fetch(`https://registry.npmjs.org/@emulatorjs/${name}/-/${name}-${VERSION}.tgz`);
  if (!res.ok) throw new Error(`Could not download EmulatorJS (${name}): ${res.status}`);
  const tgz = Buffer.from(await res.arrayBuffer());
  if (createHash("sha512").update(tgz).digest("base64") !== sha512) throw new Error(`EmulatorJS (${name}) does not match its checksum`);
  return unpack(tgz);
};
const save = (path, data) => {
  const file = join(fresh, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
};

if (!existsSync(stamp) || readFileSync(stamp, "utf8") !== label) {
  const [player, ...cores] = await Promise.all([fetchPackage(PLAYER), ...CORES.map(([name, sum]) => fetchPackage([`core-${name}`, sum]))]);
  const read = (path) => player.get(`package/${path}`);
  save("loader.js", read("data/loader.js"));
  save("emulator.min.js", PARTS.map((part) => read(`data/src/${part}.js`)).join("\n;\n"));
  save("emulator.min.css", read("data/emulator.css"));
  save("version.json", read("data/version.json"));
  save("LICENSE", read("LICENSE"));
  for (const [path, data] of player) if (path.startsWith("package/data/compression/") && !path.endsWith(".md")) save(path.replace("package/data/", ""), data);
  cores.forEach((files, i) => {
    const name = CORES[i][0];
    // one build for browsers with WebGL 2 and one for those without; the threaded builds need special server headers
    for (const file of [`${name}-wasm.data`, `${name}-legacy-wasm.data`]) save(`cores/${file}`, files.get(`package/${file}`));
    save(`cores/reports/${name}.json`, files.get(`package/reports/${name}.json`));
  });
  save("installed.json", label);
  rmSync(target, { recursive: true, force: true });
  renameSync(fresh, target);
  console.log(`EmulatorJS ${VERSION} with ${CORES.length} cores is in public/games/emulatorjs`);
}
