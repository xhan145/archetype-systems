"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SOURCE = path.join(ROOT, "docs");
const OUTPUT = path.join(ROOT, "dist");

const ALLOWED_FILES = [
  "404.html",
  "about.html",
  "amazon.html",
  "demos.html",
  "founders.html",
  "index.html",
  "projects.html",
  "solutions.html",
  "assets/amazon.js",
  "assets/ben-portrait.webp",
  "assets/foundation.js",
  "assets/founders.css",
  "assets/greg-portrait.webp",
  "assets/mark.svg",
  "assets/motion.js",
  "assets/site.css",
  "assets/social.png",
  "assets/structure.svg",
];

const IGNORED_SOURCE_FILES = new Set([".nojekyll"]);

const SECRET_PATTERNS = [
  /BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY/,
  /AKIA[0-9A-Z]{16}/,
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /xox[baprs]-/,
  /CLOUDFLARE_API_TOKEN/,
  /AWS_SECRET_ACCESS_KEY/,
];

const HEADERS = `/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  Strict-Transport-Security: max-age=31536000

/assets/*
  Cache-Control: public, max-age=3600, must-revalidate
`;

function walk(dir, prefix = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full, relative));
    } else if (entry.isFile()) {
      files.push(relative.replace(/\\/g, "/"));
    } else {
      throw new Error(`Refusing to publish non-file path: ${relative}`);
    }
  }
  return files;
}

function assertSafeContents(relative, contents) {
  const text = contents.toString("utf8");
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`Refusing to publish ${relative}: sensitive pattern detected`);
    }
  }
}

function main() {
  if (!fs.existsSync(SOURCE)) {
    throw new Error("docs/ is missing");
  }

  const sourceFiles = walk(SOURCE);
  const unexpected = sourceFiles.filter(
    (file) => !ALLOWED_FILES.includes(file) && !IGNORED_SOURCE_FILES.has(file)
  );
  if (unexpected.length) {
    throw new Error(`Unexpected files in docs/: ${unexpected.join(", ")}`);
  }

  const missing = ALLOWED_FILES.filter((file) => !sourceFiles.includes(file));
  if (missing.length) {
    throw new Error(`Approved files missing from docs/: ${missing.join(", ")}`);
  }

  fs.rmSync(OUTPUT, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT, { recursive: true });

  for (const relative of ALLOWED_FILES) {
    const from = path.join(SOURCE, relative);
    const to = path.join(OUTPUT, relative);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    let contents = fs.readFileSync(from);
    assertSafeContents(relative, contents);

    if (relative === "404.html") {
      const rewritten = contents
        .toString("utf8")
        .replaceAll("/archetype-systems/", "/");
      if (rewritten.includes("/archetype-systems")) {
        throw new Error("404.html still contains a GitHub Pages project prefix");
      }
      contents = Buffer.from(rewritten, "utf8");
    }

    fs.writeFileSync(to, contents);
  }

  fs.writeFileSync(path.join(OUTPUT, "_headers"), HEADERS);

  const published = walk(OUTPUT).sort();
  const expected = [...ALLOWED_FILES, "_headers"].sort();
  if (published.join("\n") !== expected.join("\n")) {
    throw new Error(`Publish manifest mismatch:\n${published.join("\n")}`);
  }

  process.stdout.write(`Published ${published.length} files to dist/\n`);
}

main();
