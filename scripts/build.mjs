import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const cssOrder = [
  "reset.css",
  "tokens.css",
  "base.css",
  "prose.css",
  "layout.css",
  "components.css",
  "utilities.css",
];

const componentOrder = [
  "mm-copy.ts",
  "mm-disclosure.ts",
  "mm-tabs.ts",
  "index.ts",
];

await mkdir(path.join(root, "dist"), { recursive: true });

const cssParts = [];
for (const file of cssOrder) {
  const source = await readFile(path.join(root, "src", "css", file), "utf8");
  cssParts.push(`/* ${file} */\n${source.trim()}\n`);
}

await writeFile(
  path.join(root, "dist", "moose.css"),
  `${cssParts.join("\n")}\n`,
  "utf8",
);

const jsParts = [];
for (const file of componentOrder) {
  const source = await readFile(path.join(root, "src", "components", file), "utf8");
  const js = source
    .replace(/^import\s+["'][^"']+["'];\s*$/gm, "")
    .replace(/^export\s+\{\};\s*$/gm, "");
  jsParts.push(`/* ${file} */\n${js.trim()}\n`);
}

await writeFile(
  path.join(root, "dist", "moose.js"),
  `${jsParts.join("\n")}\n`,
  "utf8",
);

console.log("Built dist/moose.css and dist/moose.js");
