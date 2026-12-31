import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { apply, inject } from '../index.js'
import {
  CATALOG_PATH,
  createAnatomyHandler,
  DOCUMENT_PREFIX,
  validateBuiltinCatalog,
} from '../lib/catalog.js'
import { assertStandaloneHtml, publishWork } from '../lib/library.js'

const rootDir = path.resolve(fileURLToPath(new URL('../', import.meta.url)))
const builtinRaw = JSON.parse(await readFile(path.join(rootDir, 'assets', 'builtin.json'), 'utf8'))
const builtins = validateBuiltinCatalog(builtinRaw, rootDir)
const samples = []

after(async () => {
  for (const dir of samples) await rm(dir, { recursive: true, force: true })
})

test('package manifest targets the current DSH 0.4 line and keeps the local bundle contract', async () => {
  const pkg = JSON.parse(await readFile(path.join(rootDir, 'package.json'), 'utf8'))
  assert.equal(pkg.name, '@local/dsh-anatomy')
  assert.equal(pkg.version, '0.8.0')
  assert.equal(pkg.engines.dsh, '^0.4.0-rc.2')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.deepEqual(pkg.dsh.client.inject, ['@deepseek-ai/dsh-client-ui-layout', '@deepseek-ai/dsh-client-ui-sidebar', '@deepseek-ai/dsh-client-ui-theme'])
})

async function scratch(prefix = 'anatomy-plugin-test-') {
  const root = await mkdtemp(path.join(tmpdir(), prefix))
  samples.push(root)
  return root
}

function page(title) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head><body><svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg><script>document.title = document.title;</script></body></html>`
}

function call(handler, url, method = 'GET') {
  const headers = {}
  let status = 0
  let body = Buffer.alloc(0)
  const res = {
    headersSent: false,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value
    },
    writeHead(code, values = {}) {
      status = code
      this.headersSent = true
      for (const [name, value] of Object.entries(values)) headers[name.toLowerCase()] = value
    },
    end(chunk) {
      this.headersSent = true
      if (chunk !== undefined) body = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    },
  }
  return Promise.resolve(handler({ url, method }, res)).then(() => ({ status, headers, body }))
}

test('builtin catalog has the six runnable figures with both themes', () => {
  assert.deepEqual(builtins.map(entry => entry.id), ['dial-indicator', 'desk-computer', 'arcade-cabinet', 'raptor-engine', 'ripple-tank', 'turning-dial'])
  for (const entry of builtins) {
    assert.deepEqual(Object.keys(entry.resolvedVariants), ['light', 'dark'])
    assert.deepEqual(Object.keys(entry.resolvedPreviews), ['light', 'dark'])
  }
})

test('all twelve builtin pages pass the same self-contained html checks as personal imports', async () => {
  for (const entry of builtins) {
    for (const file of Object.values(entry.resolvedVariants)) {
      const html = await readFile(file, 'utf8')
      assert.doesNotThrow(() => assertStandaloneHtml(html), `${entry.id}: ${file}`)
    }
  }
})

test('read routes expose catalog and documents without returning filesystem paths', async () => {
  const root = await scratch()
  const workspace = path.join(root, 'workspace')
  const libraryDir = path.join(root, 'private-library')
  await mkdir(workspace, { recursive: true })
  await writeFile(path.join(workspace, 'clock.html'), page('Clock fixture'))
  await publishWork({ libraryDir, workspace, input: { id: 'fixture', title: 'Test fixture', summary: 'Route check', lightPath: 'clock.html' } })
  const handler = createAnatomyHandler({ rootDir, libraryDir, maxHtmlBytes: 16 * 1024 * 1024, builtins })

  const catalog = await call(handler, CATALOG_PATH)
  assert.equal(catalog.status, 200)
  assert.match(catalog.headers['content-type'], /^application\/json/)
  assert.equal(catalog.headers['cache-control'], 'no-store')
  const parsed = JSON.parse(catalog.body.toString('utf8'))
  assert.equal(parsed.schemaVersion, 1)
  assert.equal(parsed.works.filter(work => work.source === 'builtin').length, 6)
  assert.deepEqual(parsed.works.filter(work => work.source === 'personal').map(work => work.key), ['personal:fixture'])
  assert.deepEqual(parsed.diagnostics, [])
  assert.ok(!catalog.body.toString('utf8').includes(libraryDir))
  assert.ok(!catalog.body.toString('utf8').includes(workspace))
  assert.equal(parsed.works.find(work => work.id === 'dial-indicator').previews.light, '/anatomy/assets/previews/dial-indicator-light.png')

  const builtIn = await call(handler, `${DOCUMENT_PREFIX}builtin/dial-indicator/light`)
  assert.equal(builtIn.status, 200)
  assert.match(builtIn.headers['content-type'], /^text\/html; charset=utf-8/)
  assert.ok(builtIn.body.toString('utf8').includes('Dial indicator'))
  const personal = await call(handler, `${DOCUMENT_PREFIX}personal/fixture/light`)
  assert.equal(personal.status, 200)
  assert.equal(personal.body.toString('utf8'), await readFile(path.join(workspace, 'clock.html'), 'utf8'))

  const head = await call(handler, `${DOCUMENT_PREFIX}personal/fixture/light`, 'HEAD')
  assert.equal(head.status, 200)
  assert.equal(head.body.length, 0)
  assert.equal(Number(head.headers['content-length']), Buffer.byteLength(personal.body))

  for (const missing of [
    `${DOCUMENT_PREFIX}builtin/no-such/light`,
    `${DOCUMENT_PREFIX}builtin/dial-indicator/sepia`,
    `${DOCUMENT_PREFIX}personal/no-such/light`,
    `${DOCUMENT_PREFIX}personal/fixture/dark`,
    `${DOCUMENT_PREFIX}personal/..%2Fescape/light`,
    `${DOCUMENT_PREFIX}personal/..%5Cescape/light`,
    `${DOCUMENT_PREFIX}elsewhere/fixture/light`,
    '/anatomy/api/nope',
    '/anatomy/assets/previews/..%2F..%2Fpackage.json',
  ]) {
    const response = await call(handler, missing)
    assert.equal(response.status, 404, missing)
    assert.match(response.headers['content-type'], /^application\/json/)
  }

  const wrongMethod = await call(handler, CATALOG_PATH, 'POST')
  assert.equal(wrongMethod.status, 405)
  assert.equal(wrongMethod.headers.allow, 'GET, HEAD')
})

test('Host activation registers the skill, tool and authenticated read route; disposal removes all three', async () => {
  const root = await scratch()
  const workspace = path.join(root, 'workspace')
  const libraryDir = path.join(root, 'library')
  await mkdir(workspace, { recursive: true })
  await writeFile(path.join(workspace, 'probe.html'), page('Probe figure'))
  const registered = { skills: [], tools: [], routes: [], disposed: [] }
  const ctx = {
    skills: { register(value) { registered.skills.push(value); return () => registered.disposed.push('skill') } },
    tools: { register(value) { registered.tools.push(value); return () => registered.disposed.push('tool') } },
    webServer: { register(value) { registered.routes.push(value); return () => registered.disposed.push('route') } },
    workingDirectory: { get(session) { assert.deepEqual(session, { id: 'fake-session' }); return workspace } },
  }
  assert.deepEqual(inject, ['skills', 'tools', 'webServer', 'workingDirectory'])
  const dispose = apply(ctx, { libraryDir })

  assert.equal(registered.skills.length, 1)
  const skill = registered.skills[0]
  assert.equal(skill.name, 'anatomy')
  assert.equal(skill.source, 'bundled')
  assert.equal(skill.provider, 'anatomy')
  assert.ok(skill.description.includes('interactive isometric'))
  assert.ok(skill.content.startsWith('# Anatomy'))
  assert.ok(skill.content.includes('## DeepSeek Harness'))
  assert.ok(skill.content.includes('anatomy_publish'))
  assert.equal(skill.resourceBase.kind, 'directory')
  assert.equal(path.basename(skill.resourceBase.path), 'anatomy')
  assert.ok((await readFile(path.join(skill.resourceBase.path, 'kit', 'iso-kit.mjs'), 'utf8')).length > 1000)

  assert.equal(registered.tools.length, 1)
  const tool = registered.tools[0]
  assert.equal(tool.name, 'anatomy_publish')
  assert.ok(tool.description.includes('我的作品'))
  assert.deepEqual(tool.parameters.required, ['title'])
  const signal = new AbortController().signal
  const publishResult = await tool.execute(
    { id: 'probe', title: '探针作品', summary: '只用于测试', lightPath: 'probe.html' },
    { agent: { session: { id: 'fake-session' } }, signal },
  )
  assert.equal(publishResult.id, 'probe')
  assert.deepEqual(publishResult.variants, ['light'])
  assert.equal(publishResult.replaced, false)
  assert.equal(publishResult.libraryDir, libraryDir)
  const rendered = tool.output.render({}, publishResult)
  assert.match(rendered[0].text, /已发布到 Anatomy 工坊 → 我的作品/)
  assert.match(rendered[0].text, /探针作品/)
  assert.deepEqual(tool.output.presentationMeta({}, publishResult), {
    kind: 'anatomy-published', id: 'probe', title: '探针作品', summary: '只用于测试', variants: ['light'], theme: 'light',
  })
  assert.ok(await readFile(path.join(libraryDir, 'probe', 'light.html'), 'utf8'))
  await assert.rejects(tool.execute({ title: 'x', lightPath: 'probe.html' }, { signal }), /只能在代理会话/)

  assert.equal(registered.routes.length, 1)
  assert.equal(registered.routes[0].kind, 'prefix')
  assert.equal(registered.routes[0].path, '/anatomy')
  assert.equal(registered.routes[0].auth, 'required')
  // DSH's prefix matcher accepts p and p/<anything>, not p/ + <anything>.
  assert.ok(CATALOG_PATH.startsWith(`${registered.routes[0].path}/`))
  assert.equal(registered.routes[0].path.endsWith('/'), false)
  const api = await call(registered.routes[0].handler, CATALOG_PATH)
  assert.equal(api.status, 200)
  assert.ok(JSON.parse(api.body.toString('utf8')).works.some(work => work.key === 'personal:probe'))

  dispose()
  assert.deepEqual(registered.disposed.sort(), ['route', 'skill', 'tool'])
  dispose()
  assert.deepEqual(registered.disposed.sort(), ['route', 'skill', 'tool'])
})
