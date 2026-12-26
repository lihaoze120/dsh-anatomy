#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateMechanismContract } from "../contract.mjs";

const target = process.argv[2];
if (!target) {
  console.error("Usage: node workshop/scripts/check-contract.mjs <mechanism.contract.json>");
  process.exit(2);
}
let value;
try {
  value = JSON.parse(readFileSync(resolve(target), "utf8"));
} catch (error) {
  console.error(`Could not read JSON contract: ${error.message}`);
  process.exit(2);
}
const result = validateMechanismContract(value);
if (!result.ok) {
  console.error(`Contract rejected (${result.errors.length}):`);
  for (const error of result.errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Contract accepted: ${JSON.stringify(result.summary)}`);
