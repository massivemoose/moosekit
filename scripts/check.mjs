import { readFile, stat } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const required = [
  "src/css/reset.css",
  "src/css/tokens.css",
  "src/css/base.css",
  "src/css/prose.css",
  "src/css/layout.css",
  "src/css/components.css",
  "src/css/utilities.css",
  "src/css/index.css",
  "src/components/mm-copy.ts",
  "src/components/mm-disclosure.ts",
  "src/components/mm-tabs.ts",
  "src/components/index.ts",
  "dist/moose.css",
  "dist/moose.js",
  "site/specimen.html",
  "examples/plain-html/index.html",
  "examples/go-static/templates/base.html",
  "examples/go-static/templates/index.html",
  "examples/react/App.jsx",
  "examples/svelte/App.svelte",
];

for (const file of required) {
  await stat(path.join(root, file));
}

for (const file of [
  "src/components/mm-copy.ts",
  "src/components/mm-disclosure.ts",
  "src/components/mm-tabs.ts",
  "src/components/index.ts",
  "dist/moose.js",
]) {
  const result = spawnSync(process.execPath, ["--check", file], {
    cwd: root,
    encoding: "utf8",
  });

  if (result.status !== 0) {
    process.stderr.write(result.stderr);
    process.exit(result.status || 1);
  }
}

const distCss = await readFile(path.join(root, "dist", "moose.css"), "utf8");
const distJs = await readFile(path.join(root, "dist", "moose.js"), "utf8");
const specimen = await readFile(path.join(root, "site", "specimen.html"), "utf8");

const checks = [
  [distCss.includes(".mm-site"), "dist CSS includes mm-site"],
  [distCss.includes("input,"), "dist CSS includes form controls"],
  [distCss.includes("table"), "dist CSS includes table styles"],
  [distJs.includes("customElements.define(\"mm-copy\""), "dist JS registers mm-copy"],
  [distJs.includes("customElements.define(\"mm-disclosure\""), "dist JS registers mm-disclosure"],
  [distJs.includes("customElements.define(\"mm-tabs\""), "dist JS registers mm-tabs"],
  [!specimen.includes("style="), "specimen has no inline style attributes"],
  [!specimen.includes("class=\"flex"), "specimen has no Tailwind-style flex class"],
  [!specimen.includes("React"), "specimen does not depend on React"],
];

const failures = checks.filter(([ok]) => !ok);

if (failures.length > 0) {
  for (const [, label] of failures) {
    console.error(`FAIL ${label}`);
  }
  process.exit(1);
}

console.log(`Checked ${required.length} files and ${checks.length} acceptance rules`);
