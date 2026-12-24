"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const publish = spawnSync(process.execPath, [path.join(__dirname, "publish-cloudflare.js")], {
  cwd: ROOT,
  encoding: "utf8",
});

assert.strictEqual(publish.status, 0, publish.stderr || publish.stdout);

const dist = path.join(ROOT, "dist");
const files = [];
function walk(dir, prefix = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(path.join(dir, entry.name), relative);
    else files.push(relative.replace(/\\/g, "/"));
  }
}
walk(dist);

assert.ok(files.includes("index.html"));
assert.ok(files.includes("_headers"));
assert.ok(!files.includes("README.md"));
assert.ok(!files.some((file) => file.startsWith("scripts/")));
assert.ok(!files.includes(".nojekyll"));

const notFound = fs.readFileSync(path.join(dist, "404.html"), "utf8");
assert.ok(notFound.includes('href="/assets/site.css"'));
assert.ok(notFound.includes('href="/"'));
assert.ok(!notFound.includes("/archetype-systems"));

const githubNotFound = fs.readFileSync(path.join(ROOT, "docs", "404.html"), "utf8");
assert.ok(githubNotFound.includes("/archetype-systems/"));

const headers = fs.readFileSync(path.join(dist, "_headers"), "utf8");
assert.ok(headers.includes("X-Frame-Options: DENY"));
assert.ok(headers.includes("Content-Security-Policy:"));
assert.ok(headers.includes("frame-ancestors 'none'"));

process.stdout.write("publish-cloudflare tests passed\n");
