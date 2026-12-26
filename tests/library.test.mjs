import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import {
  AnatomyError,
  assertStandaloneHtml,
  defaultLibraryDir,
  normalizeConfig,
  publishWork,
  readPersonalDocument,
  scanLibrary,
  validateWorkId,
} from '../lib/library.js'

const temporaryRoots = []
after(async () => {
  for (const root of temporaryRoots) await rm(root, { recursive: true, force: true })
})

async function scratch(prefix = 'anatomy-test-') {
  const root = await mkdtemp(path.join(tmpdir(), prefix))
  temporaryRoots.push(root)
  return root
}

function page(title, extra = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>.a{fill:url(#grad)}</style></head><body><svg aria-label="${title}"><defs><linearGradient id="grad"><stop stop-color="#888"/></linearGradient></defs><rect class="a" width="10" height="10"/></svg><script>window.counter = (window.counter || 0) + 1;</script>${extra}</body></html>`
}

async function fixture() {
  const root = await scratch()
  const workspace = path.join(root, 'workspace')
  const libraryDir = path.join(root, 'library')
  await mkdir(workspace, { recursive: true })
  await writeFile(path.join(workspace, 'light.html'), page('Light figure'))
  await writeFile(path.join(workspace, 'dark.html'), page('Dark figure'))
  return { root, workspace, libraryDir }
}

async function rejectsWithCode(promise, code) {
  await assert.rejects(promise, error => {
    assert.ok(error instanceof AnatomyError, `expected AnatomyError, got ${error}`)
    assert.equal(error.code, code)
    return true
  })
}

const timeOne = new Date('2026-12-26T04:00:00.000Z')
const timeTwo = new Date('2026-12-26T05:00:00.000Z')

test('config defaults to DSH home and validates overrides', () => {
  assert.equal(defaultLibraryDir({ DSH_HOME: 'C:\\data\\dsh' }), path.resolve('C:\\data\\dsh', 'anatomy-library'))
  const defaults = normalizeConfig({}, { DSH_HOME: 'C:\\data\\dsh' })
  assert.equal(defaults.libraryDir, path.resolve('C:\\data\\dsh', 'anatomy-library'))
  assert.equal(defaults.maxHtmlBytes, 16 * 1024 * 1024)
  const custom = normalizeConfig({ libraryDir: path.resolve('E:\\custom-lib'), maxHtmlBytes: 512 * 1024 }, {})
  assert.equal(custom.libraryDir, path.resolve('E:\\custom-lib'))
  assert.equal(custom.maxHtmlBytes, 512 * 1024)
  assert.throws(() => normalizeConfig({ libraryDir: 'relative' }), /绝对路径/)
  assert.throws(() => normalizeConfig({ maxHtmlBytes: 1 }), /整数/)
})

test('work ids are strict lowercase slugs', () => {
  assert.equal(validateWorkId('dial-2'), 'dial-2')
  for (const id of ['', 'Upper', '-lead', 'trail-', 'space id', '../escape', 'a'.repeat(49)]) {
    assert.throws(() => validateWorkId(id), error => error.code === 'INVALID_ID')
  }
})

test('standalone check accepts inline SVG, style and script; rejects external dependencies', () => {
  assert.doesNotThrow(() => assertStandaloneHtml(page('ok')))
  assert.doesNotThrow(() => assertStandaloneHtml(page('data', '<img src="data:image/svg+xml;base64,AAAA">')))
  assert.doesNotThrow(() => assertStandaloneHtml(page('inline-frame-slot', '<iframe id="machine" title="inline self-contained viewer"></iframe>')))
  const bad = [
    '<script src="https://example.com/a.js"></script>',
    '<script src="./live.js"></script>',
    '<link rel="stylesheet" href="theme.css">',
    '<link rel="icon" href="https://example.com/favicon.ico">',
    '<img src="https://example.com/a.png">',
    '<img src="./picture.png">',
    '<img srcset="a.png 1x, b.png 2x">',
    '<iframe src="about:blank"></iframe>',
    '<object data="x.svg"></object>',
    '<svg><use href="./symbols.svg#a"></use></svg>',
    '<meta http-equiv="refresh" content="0; url=https://example.com">',
  ]
  for (const extra of bad) {
    assert.throws(() => assertStandaloneHtml(page('bad', extra)), error => error.code === 'EXTERNAL_DEPENDENCY', extra)
  }
  assert.throws(
    () => assertStandaloneHtml('<html><head><style>@import url("https://example.com/a.css");</style></head><body></body></html>'),
    error => error.code === 'EXTERNAL_DEPENDENCY',
  )
  assert.throws(
    () => assertStandaloneHtml('<html><head><style>.x{background:url(https://example.com/a.png)}</style></head><body></body></html>'),
    error => error.code === 'EXTERNAL_DEPENDENCY',
  )
  assert.throws(() => assertStandaloneHtml('<div>fragment only</div>'), error => error.code === 'NOT_STANDALONE')
})

test('publishes both themes byte-for-byte and scans the new work', async () => {
  const { workspace, libraryDir } = await fixture()
  const result = await publishWork({
    libraryDir,
    workspace,
    now: timeOne,
    input: { id: 'my-clock', title: '  Escapement  ', summary: ' A working clock. ', lightPath: 'light.html', darkPath: path.join(workspace, 'dark.html') },
  })
  assert.equal(result.replaced, false)
  assert.equal(result.work.title, 'Escapement')
  assert.equal(result.work.summary, 'A working clock.')
  assert.deepEqual(result.work.variants, ['light', 'dark'])
  assert.equal(result.work.createdAt, timeOne.toISOString())
  assert.equal(await readFile(path.join(libraryDir, 'my-clock', 'light.html'), 'utf8'), await readFile(path.join(workspace, 'light.html'), 'utf8'))
  assert.equal(await readFile(path.join(libraryDir, 'my-clock', 'dark.html'), 'utf8'), await readFile(path.join(workspace, 'dark.html'), 'utf8'))
  const meta = JSON.parse(await readFile(path.join(libraryDir, 'my-clock', 'work.json'), 'utf8'))
  assert.equal(meta.schemaVersion, 1)
  assert.equal(meta.variants.light.file, 'light.html')
  assert.equal(meta.variants.dark.file, 'dark.html')
  const scanned = await scanLibrary(libraryDir)
  assert.deepEqual(scanned.diagnostics, [])
  assert.equal(scanned.works.length, 1)
  assert.deepEqual(scanned.works[0].variants, ['light', 'dark'])
  assert.deepEqual(await readPersonalDocument(libraryDir, 'my-clock', 'light'), await readFile(path.join(workspace, 'light.html')))
})

test('duplicate id conflicts; explicit replace updates themes atomically and keeps createdAt', async () => {
  const { workspace, libraryDir } = await fixture()
  await publishWork({ libraryDir, workspace, now: timeOne, input: { id: 'device', title: 'First', lightPath: 'light.html', darkPath: 'dark.html' } })
  const oldBytes = await readFile(path.join(libraryDir, 'device', 'light.html'))
  await rejectsWithCode(
    publishWork({ libraryDir, workspace, now: timeTwo, input: { id: 'device', title: 'Second', darkPath: 'dark.html' } }),
    'ALREADY_EXISTS',
  )
  assert.deepEqual(await readFile(path.join(libraryDir, 'device', 'light.html')), oldBytes)
  const replaced = await publishWork({
    libraryDir,
    workspace,
    now: timeTwo,
    input: { id: 'device', title: 'Second', summary: 'Only the dark variant now.', darkPath: 'dark.html', replace: true },
  })
  assert.equal(replaced.replaced, true)
  assert.equal(replaced.work.createdAt, timeOne.toISOString())
  assert.equal(replaced.work.updatedAt, timeTwo.toISOString())
  assert.deepEqual(replaced.work.variants, ['dark'])
  assert.equal(await readPersonalDocument(libraryDir, 'device', 'light'), undefined)
  assert.ok(await readPersonalDocument(libraryDir, 'device', 'dark'))
  await assert.rejects(readFile(path.join(libraryDir, 'device', 'light.html')), error => error.code === 'ENOENT')
})

test('a failed replacement leaves the previous work intact', async () => {
  const { workspace, libraryDir } = await fixture()
  await publishWork({ libraryDir, workspace, now: timeOne, input: { id: 'device', title: 'Original', lightPath: 'light.html' } })
  const before = await readFile(path.join(libraryDir, 'device', 'light.html'))
  await rejectsWithCode(
    publishWork({ libraryDir, workspace, now: timeTwo, input: { id: 'device', title: 'Broken', lightPath: 'missing.html', replace: true } }),
    'SOURCE_MISSING',
  )
  assert.deepEqual(await readFile(path.join(libraryDir, 'device', 'light.html')), before)
  assert.equal(JSON.parse(await readFile(path.join(libraryDir, 'device', 'work.json'), 'utf8')).title, 'Original')
})

test('generated ids are unique; inputs, size, encoding and dependency rules fail clearly', async () => {
  const { root, workspace, libraryDir } = await fixture()
  await writeFile(path.join(workspace, 'external.html'), page('external', '<script src="https://example.com/a.js"></script>'))
  await writeFile(path.join(workspace, 'binary.html'), Buffer.from([0xff, 0xfe, 0x00, 0x01]))
  await writeFile(path.join(workspace, 'huge.html'), page('huge', ' '.repeat(2000)))
  await writeFile(path.join(root, 'outside.html'), page('outside'))
  await mkdir(path.join(workspace, 'folder.html'))
  const first = await publishWork({ libraryDir, workspace, now: timeOne, input: { title: 'No id', lightPath: 'light.html' } })
  const second = await publishWork({ libraryDir, workspace, now: timeOne, input: { title: 'No id', lightPath: 'light.html' } })
  assert.match(first.work.id, /^work-[a-z0-9]+-[a-f0-9]{6}$/)
  assert.notEqual(first.work.id, second.work.id)

  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X' } }), 'NO_VARIANTS')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: ' ', lightPath: 'light.html' } }), 'INVALID_INPUT')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: 'light.html', replace: 'yes' } }), 'INVALID_INPUT')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { id: 'Bad_ID', title: 'X', lightPath: 'light.html' } }), 'INVALID_ID')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: 'missing.html' } }), 'SOURCE_MISSING')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: '../outside.html' } }), 'SOURCE_OUTSIDE_WORKSPACE')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: path.join(root, 'outside.html') } }), 'SOURCE_OUTSIDE_WORKSPACE')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: 'folder.html' } }), 'SOURCE_NOT_FILE')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: 'external.html' } }), 'EXTERNAL_DEPENDENCY')
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: 'binary.html' } }), 'SOURCE_ENCODING')
  await rejectsWithCode(publishWork({ libraryDir, workspace, maxHtmlBytes: 1000, input: { title: 'X', lightPath: 'huge.html' } }), 'SOURCE_TOO_LARGE')
})

test('symlinks are refused when the platform permits creating one', async t => {
  const { root, workspace, libraryDir } = await fixture()
  try {
    await symlink(path.join(root, 'outside.html'), path.join(workspace, 'link.html'), 'file')
  } catch (error) {
    if (error.code === 'EPERM' || error.code === 'EACCES') {
      t.skip('Creating symlinks is not permitted for this process.')
      return
    }
    throw error
  }
  await rejectsWithCode(publishWork({ libraryDir, workspace, input: { title: 'X', lightPath: 'link.html' } }), 'SOURCE_SYMLINK')
})

test('bad work directories are isolated and never expose arbitrary metadata paths', async () => {
  const { workspace, libraryDir } = await fixture()
  await publishWork({ libraryDir, workspace, input: { id: 'good', title: 'Good', lightPath: 'light.html' } })
  await mkdir(path.join(libraryDir, 'corrupt'))
  await writeFile(path.join(libraryDir, 'corrupt', 'work.json'), '{ broken')
  await mkdir(path.join(libraryDir, 'escape'))
  await writeFile(path.join(libraryDir, 'escape', 'work.json'), JSON.stringify({
    schemaVersion: 1,
    id: 'escape',
    title: 'Escape',
    updatedAt: timeOne.toISOString(),
    variants: { light: { file: '../../outside.html' } },
  }))
  await mkdir(path.join(libraryDir, '.anatomy-staging', 'partial'), { recursive: true })
  const scanned = await scanLibrary(libraryDir)
  assert.deepEqual(scanned.works.map(work => work.id), ['good'])
  assert.equal(scanned.diagnostics.length, 3)
  assert.ok(scanned.diagnostics.every(item => !String(item.message).includes(libraryDir)))
  assert.equal(await readPersonalDocument(libraryDir, 'escape', 'light'), undefined)
})
