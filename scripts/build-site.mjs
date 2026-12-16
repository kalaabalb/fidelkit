// Copies the compiled library into docs/lib so the playground is a plain static site.
import { cpSync, rmSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
rmSync("docs/lib", { recursive: true, force: true });
mkdirSync("docs/lib", { recursive: true });
const files = readdirSync("dist").filter((f) => f.endsWith(".js"));
for (const f of files) cpSync(`dist/${f}`, `docs/lib/${f}`);
const precache = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./story.html", ...files.map((f) => `./lib/${f}`)];
writeFileSync("docs/precache.json", JSON.stringify(precache));
console.log("site built:", precache.length, "files");
