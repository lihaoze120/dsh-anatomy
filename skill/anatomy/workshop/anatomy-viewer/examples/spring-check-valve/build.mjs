import "./machine.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAnatomyViewer } from "../../build.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const result = await buildAnatomyViewer(join(HERE, "anatomy.config.mjs"));
console.log(JSON.stringify({ file: "spring-check-valve.html", bytes: result.bytes, parts: result.parts, kit: "anatomy-viewer" }));
