import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const npm = process.env.npm_execpath;
assert(npm, "Run via npm run check:pack");
const dir = await mkdtemp(join(tmpdir(), "datafortennis-cli-"));
try {
  const [pack] = JSON.parse(
    execFileSync(
      process.execPath,
      [npm, "pack", "--json", "--foreground-scripts=false", "--pack-destination", dir],
      { encoding: "utf8" },
    ),
  );
  assert.deepEqual(
    pack.files.map((f) => f.path).sort(),
    [
      "LICENSE",
      "README.md",
      "package.json",
      "skills/datafortennis/SKILL.md",
      ...["cli", "cli-main", "cli-public", "cli-headers"].map((name) => "dist/cjs/" + name + ".js"),
    ].sort(),
  );
  execFileSync(
    process.execPath,
    [npm, "install", "--offline", "--no-audit", "--ignore-scripts", "--no-fund", join(dir, pack.filename)],
    { cwd: dir, stdio: "pipe" },
  );
  const installed = await readdir(join(dir, "node_modules"));
  assert.deepEqual(
    installed.filter((s) => !s.startsWith(".")),
    ["datafortennis-cli"],
  );
  const bin = join(dir, "node_modules", ".bin", "datafortennis");
  const call = (args, input = "") =>
    execFileSync(bin, args, {
      cwd: dir,
      input,
      encoding: "utf8",
      env: { PATH: process.env.PATH },
      timeout: 5000,
    });
  assert.equal(call(["--version"]).trim(), pack.version);
  assert.match(call(["--help"]), /coverage --year/);
  const local = JSON.parse(call(["usage", "--json"], "RateLimit: burst;a=9\n"));
  assert.deepEqual(local.policies, [{ name: "burst", a: 9 }]);
  const skill = await readFile(
    join(dir, "node_modules", pack.name, "skills/datafortennis/SKILL.md"),
    "utf8",
  );
  assert.match(skill, /^---\nname: datafortennis\ndescription:/);
  assert.match(skill, /datafortennis coverage --year/);
  console.log("Verified", pack.filename, pack.files.length, "allowlisted files and offline CLI commands");
} finally {
  await rm(dir, { recursive: true, force: true });
}
