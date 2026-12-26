import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const { buildAnatomyViewer } = await import(pathToFileURL(join(HERE, "..", "..", "skill", "anatomy", "workshop", "anatomy-viewer", "build.mjs")).href);
const result = await buildAnatomyViewer(join(HERE, "anatomy.config.mjs"));
console.log(JSON.stringify({ file: "espresso-lab.html", bytes: result.bytes, parts: result.parts, kit: "anatomy-viewer" }));
