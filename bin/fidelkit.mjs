#!/usr/bin/env node
import {
  toGeezNumber, fromGeezNumber, isGeezNumber, numberToAmharicWords,
  latinToFidel, fidelToLatin, normalizeAmharic, casualToFidel,
  gregorianToEthiopian, ethiopianToGregorian, formatEthiopian, ethiopianHolidays,
} from "../dist/index.js";

const HELP = `fidelkit: Amharic / Ethiopic text tools (offline)

Usage:
  fidelkit geez <number|፻፳፫>        Ge'ez numeral <-> Arabic number
  fidelkit words <number>           number in Amharic words
  fidelkit fidel <latin text>       Latin letters -> Fidel      (selam -> ሰላም)
  fidelkit type <casual text>       how people text it   (selam endet -> ሰላም እንዴት)
  fidelkit latin <fidel text>       Fidel -> Latin letters
  fidelkit normalize <text>         unify homophone letters
  fidelkit date [YYYY-MM-DD]        Gregorian -> Ethiopian (default: today)
  fidelkit edate <Y-M-D>            Ethiopian -> Gregorian
  fidelkit holidays [YYYY]          public holidays for a Gregorian year (default: this year)

Add --en to "date" for English month names. Text can also be piped on stdin.
`;

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const rest = args.filter((a) => !a.startsWith("--"));
const cmd = rest.shift();

async function input() {
  if (rest.length) return rest.join(" ");
  if (process.stdin.isTTY) return "";
  let s = "";
  for await (const chunk of process.stdin) s += chunk;
  return s.replace(/\r?\n$/, "");
}

function parseYmd(text) {
  const m = /^(\d{1,5})-(\d{1,2})-(\d{1,2})$/.exec(text ?? "");
  if (!m) throw new Error("expected a date like 2026-09-11");
  return m.slice(1).map(Number);
}

try {
  if (!cmd || cmd === "help" || flags.has("--help") || cmd === "-h") {
    process.stdout.write(HELP);
  } else if (cmd === "geez") {
    const t = (await input()).trim();
    console.log(isGeezNumber(t) ? fromGeezNumber(t) : toGeezNumber(Number(t)));
  } else if (cmd === "words") {
    console.log(numberToAmharicWords(Number((await input()).trim())));
  } else if (cmd === "fidel") {
    console.log(latinToFidel(await input()));
  } else if (cmd === "type") {
    console.log(casualToFidel(await input()));
  } else if (cmd === "latin") {
    console.log(fidelToLatin(await input()));
  } else if (cmd === "normalize") {
    console.log(normalizeAmharic(await input()));
  } else if (cmd === "date") {
    const now = new Date();
    const [y, m, d] = rest[0]
      ? parseYmd(rest[0])
      : [now.getFullYear(), now.getMonth() + 1, now.getDate()];
    const e = gregorianToEthiopian(y, m, d);
    console.log(formatEthiopian(e.year, e.month, e.day, { lang: flags.has("--en") ? "en" : "am", weekday: true, era: true }));
  } else if (cmd === "edate") {
    const [y, m, d] = parseYmd(rest[0]);
    const g = ethiopianToGregorian(y, m, d);
    console.log(`${g.year}-${String(g.month).padStart(2, "0")}-${String(g.day).padStart(2, "0")}`);
  } else if (cmd === "holidays") {
    const year = rest[0] ? Number(rest[0]) : new Date().getFullYear();
    for (const h of ethiopianHolidays(year)) {
      const d = `${h.date.year}-${String(h.date.month).padStart(2, "0")}-${String(h.date.day).padStart(2, "0")}`;
      console.log(`${d}  ${flags.has("--en") ? h.nameEn : h.nameAm}`);
    }
  } else {
    console.error(`unknown command: ${cmd}\n`);
    process.stderr.write(HELP);
    process.exitCode = 2;
  }
} catch (err) {
  console.error(`fidelkit: ${err.message}`);
  process.exitCode = 1;
}
