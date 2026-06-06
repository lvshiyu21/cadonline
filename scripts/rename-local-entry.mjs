import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.argv[2] || "dist-local");
const entryName = process.argv[3] || "local.html";
const sourceHtml = path.join(outDir, entryName);
const indexHtml = path.join(outDir, "index.html");

if (!fs.existsSync(sourceHtml)) {
  console.warn(`[rename-local-entry] ${entryName} not found in ${outDir}, skip`);
  process.exit(0);
}

fs.copyFileSync(sourceHtml, indexHtml);
fs.unlinkSync(sourceHtml);
console.log(`[rename-local-entry] renamed ${sourceHtml} -> ${indexHtml}`);
