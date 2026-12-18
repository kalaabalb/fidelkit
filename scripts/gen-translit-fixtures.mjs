// Generates spec/translit-fixtures.json from the TypeScript build so ports can be
// checked against the reference on many inputs. Run: npm run build && node scripts/gen-translit-fixtures.mjs
import { writeFileSync } from "node:fs";
import { fidelToLatin, latinToFidel } from "../dist/index.js";

let seed = 20261218;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

const sylls = [];
for (let cp = 0x1200; cp <= 0x1357; cp++) {
  const ch = String.fromCodePoint(cp);
  if (fidelToLatin(ch, { homophones: false }) !== ch) sylls.push(ch);
}
const rows = [];
const add = (fidel) => {
  const latin = fidelToLatin(fidel, { homophones: false });
  rows.push([fidel, latin, latinToFidel(latin)]);
};
for (const s of sylls) add(s);
for (let n = 0; n < 2500; n++) {
  const len = 2 + Math.floor(rnd() * 14);
  let s = "";
  for (let i = 0; i < len; i++) s += sylls[Math.floor(rnd() * sylls.length)];
  add(s);
}
writeFileSync("spec/translit-fixtures.json", JSON.stringify({ note: "[fidel, fidelToLatin(homophones:false), latinToFidel(latin)]", rows }));
console.log(rows.length, "rows,", sylls.length, "syllables");
