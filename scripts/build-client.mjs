import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sandbox = await readFile(path.join(rootDir, 'lib', 'sandbox.js'), 'utf8')
const inlineSandbox = sandbox.replace(/^export\s+/gm, '').trim()
const template = await readFile(path.join(rootDir, 'src', 'client.js'), 'utf8')
const marker = '//__INJECT_SANDBOX__'
if (!template.includes(marker)) throw new Error('Client template is missing the sandbox marker.')
const output = template.replace(marker, inlineSandbox)
await writeFile(path.join(rootDir, 'client.js'), output, 'utf8')
console.log(`built client.js (${Buffer.byteLength(output)} bytes)`)
