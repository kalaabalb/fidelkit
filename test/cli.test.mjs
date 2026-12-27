import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const run = (...args) =>
  spawnSync(process.execPath, ["bin/fidelkit.mjs", ...args], { encoding: "utf8" });

test("cli converts in each direction", () => {
  assert.equal(run("geez", "123").stdout.trim(), "፻፳፫");
  assert.equal(run("geez", "፻፳፫").stdout.trim(), "123");
  assert.equal(run("words", "2026").stdout.trim(), "ሁለት ሺህ ሃያ ስድስት");
  assert.equal(run("fidel", "selam").stdout.trim(), "ሰላም");
  assert.equal(run("type", "selam endet nachihu").stdout.trim(), "ሰላም እንዴት ናችሁ");
  assert.equal(run("latin", "ሰላም").stdout.trim(), "selam");
  assert.equal(run("edate", "2019-1-1").stdout.trim(), "2026-09-11");
  assert.equal(run("date", "2026-09-11", "--en").stdout.trim(), "Friday, Meskerem 1 2019 E.C.");
});

test("cli reports bad input with a non-zero exit code", () => {
  const bad = run("edate", "2019-14-1");
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /fidelkit:/);
  assert.equal(run("nope").status, 2);
});
