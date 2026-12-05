// Cross-platform test runner: finds test/*.test.mjs and runs them with node --test.
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const files = readdirSync(new URL("../test/", import.meta.url))
  .filter((f) => f.endsWith(".test.mjs"))
  .map((f) => `test/${f}`);
const run = spawnSync(process.execPath, ["--test", ...files], { stdio: "inherit" });
process.exit(run.status ?? 1);
