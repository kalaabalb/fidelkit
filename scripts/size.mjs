// Prints the gzipped size of the built library (all files in dist/*.js).
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const files = readdirSync(new URL("../dist/", import.meta.url)).filter((f) => f.endsWith(".js"));
let raw = 0;
let gz = 0;
for (const f of files) {
  const buf = readFileSync(new URL(`../dist/${f}`, import.meta.url));
  raw += buf.length;
  gz += gzipSync(buf).length;
}
console.log(`dist/*.js: ${raw} bytes raw, ${gz} bytes gzipped (${files.length} files)`);
