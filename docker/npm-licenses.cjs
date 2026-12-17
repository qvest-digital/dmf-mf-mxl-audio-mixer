// Licence texts of the console's production npm packages, from the lockfile
// and node_modules, without the build-only ones. Run in the web directory.
const fs = require("fs");
const path = require("path");

const lock = require("./package-lock.json");
const seen = new Set();
const out = [];

for (const [dir, p] of Object.entries(lock.packages)) {
  if (!dir || p.dev) continue;
  const name = dir.replace(/^.*node_modules\//, "");
  if (seen.has(`${name}@${p.version}`)) continue;
  seen.add(`${name}@${p.version}`);
  const file = fs.readdirSync(dir).find((f) => /^(licen[sc]e|copying)/i.test(f));
  if (!file) throw new Error(`no licence file in ${dir}`);
  out.push(
    `${name} ${p.version} (${p.license})\n${"=".repeat(60)}\n` +
      fs.readFileSync(path.join(dir, file), "utf8").trim() + "\n",
  );
}

if (!out.length) throw new Error("no npm packages");
fs.mkdirSync("/licenses", { recursive: true });
fs.writeFileSync("/licenses/npm-licenses.txt", out.join("\n\n"));
