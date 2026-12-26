#!/usr/bin/env node
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { embedJsonForHtml } from "../primitives/anatomy-view.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const escapeHtml = value => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Build a self-contained mechanical anatomy viewer.
 * configPath is an ESM module exporting default:
 * { pageTitle, brand, eyebrow, subtitle, machineTitle, loadingText, language: "en"|"zh",
 *   machineHtml: "relative/path.html", parts: "relative/parts.js",
 *   out: "relative/result.html", indexOut?: "relative/index.html",
 *   demo?: {enabled, startId, resetId, ...}, childCss?: "…" }
 */
export async function buildAnatomyViewer(configPath) {
  const configAbs = resolve(configPath);
  const projectDir = dirname(configAbs);
  const configModule = await import(`${pathToFileURL(configAbs).href}?t=${Date.now()}`);
  const config = configModule.default || configModule.config;
  if (!config || typeof config !== "object") throw new Error("anatomy config must export a default object");
  if (!config.machineHtml || !config.parts || !config.out) throw new Error("anatomy config needs machineHtml, parts and out");
  const partsModule = await import(`${pathToFileURL(resolve(projectDir, config.parts)).href}?t=${Date.now()}`);
  const parts = partsModule.PARTS || partsModule.parts;
  if (!Array.isArray(parts) || parts.length === 0) throw new Error("parts module must export a non-empty PARTS array");
  const machineHtml = await readFile(resolve(projectDir, config.machineHtml), "utf8");
  const language = config.language === "zh" ? "zh" : "en";
  const data = {
    parts,
    systems: partsModule.SYSTEMS || partsModule.systems || [],
    relations: partsModule.RELATIONS || partsModule.relations || {},
    workflow: partsModule.WORKFLOW || partsModule.workflow || [],
    machineHtml,
    viewBox: config.viewBox || null,
    demo: config.demo || { enabled: false },
    language,
    ui: config.ui || null,
    childCss: config.childCss || "",
    flowNoteDefault: config.flowNoteDefault || (language === "zh" ? "悬停查看零件；点击部件，说明会出现在结构旁边。" : "Hover to inspect a part; click it to read the explanation beside the structure."),
    allLabel: config.allLabel || (language === "zh" ? "全部" : "All"),
  };
  let html = await readFile(resolve(HERE, "template.html"), "utf8");
  const css = await readFile(resolve(HERE, "viewer.css"), "utf8");
  const bridgeSource = await readFile(resolve(HERE, "embed-bridge.js"), "utf8");
  const viewer = (await readFile(resolve(HERE, "viewer.js"), "utf8")).replace("/*__BRIDGE_SOURCE__*/ \"\"", JSON.stringify(bridgeSource));
  const replacements = {
    "__VIEW_TITLE__": escapeHtml(config.pageTitle || config.brand || "Mechanical Anatomy"),
    "__VIEW_EYEBROW__": escapeHtml(config.eyebrow || "INTERACTIVE MECHANICAL ANATOMY"),
    "__VIEW_BRAND__": escapeHtml(config.brand || "ANATOMY VIEWER"),
    "__VIEW_SUBTITLE__": escapeHtml(config.subtitle || (language === "zh" ? "交互式机械结构解剖" : "Interactive mechanical anatomy")),
    "__MACHINE_TITLE__": escapeHtml(config.machineTitle || "Interactive mechanical anatomy drawing"),
    "__LOADING_TEXT__": escapeHtml(config.loadingText || "LOADING MECHANICAL ASSEMBLY…"),
    "__FLOW_NOTE__": escapeHtml(config.flowNoteDefault || (language === "zh" ? "悬停查看零件；点击部件，说明会出现在结构旁边。" : "Hover to inspect a part; click it to read the explanation beside the structure.")),
    "/*__CSS__*/": () => css,
  };
  for (const [token, value] of Object.entries(replacements)) {
    if (typeof value === "function") html = html.replace(token, value);
    else html = html.split(token).join(value);
  }
  const dataScript = `<script>window.__ANATOMY_VIEW__ = ${embedJsonForHtml(data)};<\/script>`;
  html = html.replace("<script>/*__VIEWER__*/</script>", `${dataScript}<script>${viewer.replace(/<\/script>/gi, "<\\/script>")}</script>`);
  if (html.includes("/*__VIEWER__*/") || html.includes("/*__CSS__*/") || html.includes("__VIEW_")) throw new Error("template placeholder replacement failed");
  const outPath = resolve(projectDir, config.out);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, html);
  if (config.indexOut && resolve(projectDir, config.indexOut) !== outPath) {
    await writeFile(resolve(projectDir, config.indexOut), html);
  }
  return { outPath, bytes: Buffer.byteLength(html), parts: parts.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target) { console.error("Usage: node build.mjs <config.mjs>"); process.exit(1); }
  const result = await buildAnatomyViewer(target);
  console.log(JSON.stringify({ built: result.outPath, bytes: result.bytes, parts: result.parts }));
}
