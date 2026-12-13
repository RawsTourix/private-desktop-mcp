import fs from "node:fs";
import assert from "node:assert/strict";
const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url)));
const lock = JSON.parse(fs.readFileSync(new URL("../package-lock.json", import.meta.url)));
assert.equal(lock.lockfileVersion, 3);
assert.equal(lock.name, pkg.name);
assert.equal(lock.packages[""].name, pkg.name);
assert.equal(pkg.private, true);
assert.deepEqual(lock.packages[""].dependencies, pkg.dependencies);
const reviewedHooks = new Map([
  ["node_modules/@wonderwhy-er/desktop-commander", "0.3.4"],
  ["node_modules/fsevents", "2.3.3"],
  ["node_modules/puppeteer", "25.13.0"],
  ["node_modules/tldjs", "2.3.2"]
]);
let entries = 0, hooks = 0;
for (const [name, p] of Object.entries(lock.packages)) {
  if (!name) continue;
  entries++;
  assert.ok(!p.link, `Unexpected linked package: ${name}`);
  assert.match(p.version, /^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/, name);
  const u = new URL(p.resolved);
  assert.equal(u.origin, "https://registry.npmjs.org", name);
  assert.ok(!u.username && !u.password && !u.search && !u.hash && u.pathname.endsWith(".tgz"), name);
  assert.match(p.integrity, /^sha512-[A-Za-z0-9+/]+={0,2}$/, name);
  assert.equal(Buffer.from(p.integrity.slice(7), "base64").length, 64, name);
  if (p.hasInstallScript) {
    hooks++;
    assert.equal(reviewedHooks.get(name), p.version, `Unreviewed lifecycle hook: ${name}`);
  }
}
console.log(JSON.stringify({entries,hooks,policy:"registry-only, SHA-512 integrity required; install scripts disabled in CI"}));
