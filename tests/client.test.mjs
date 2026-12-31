import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PREVIEW_CSP, sandboxDocument } from '../lib/sandbox.js'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = await readFile(path.join(rootDir, 'client.js'), 'utf8')
const template = await readFile(path.join(rootDir, 'src', 'client.js'), 'utf8')

let definition
globalThis.window = {
  __ModuleLoader__: {
    load(value) { definition = value },
  },
}
await import(pathToFileURL(path.join(rootDir, 'client.js')).href)

const ReactStub = {
  createElement(type, props, ...children) { return { type, props: props || {}, children } },
  Fragment: 'Fragment',
  useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
  useEffect() {},
  useCallback(fn) { return fn },
  useMemo(fn) { return fn() },
  useRef(initial) { return { current: initial } },
}
const client = definition.factory(id => {
  if (id === 'react') return ReactStub
  throw new Error(`unexpected browser module: ${id}`)
})

test('browser module registers under its package name and injects only public client services', () => {
  assert.equal(definition.id, '@local/dsh-anatomy')
  assert.deepEqual(client.inject, ['slots', 'locale', 'theme'])
  assert.equal(template.includes('//__INJECT_SANDBOX__'), true)
  assert.equal(source.includes('//__INJECT_SANDBOX__'), false)
  assert.equal(source.includes('sandbox: \'allow-scripts\''), true)
  assert.equal(source.includes('allow-same-origin'), false)
  assert.equal(source.includes('allow-forms'), false)
  assert.equal(source.includes('allow-popups'), false)
  assert.equal(source.includes('allow-top-navigation'), false)
})

test('source keeps accessible tab, card naming and focus-management contracts', () => {
  assert.ok(template.includes("'aria-labelledby': titleId, 'aria-describedby'"))
  assert.ok(template.includes("className: 'an-detail-title', tabIndex: -1"))
  assert.ok(template.includes("root.scrollTop = 0"))
  assert.ok(template.includes("element.getAttribute('data-work-key') === previous.key"))
  assert.ok(template.includes('if (target) target.focus({ preventScroll: true })'))
  assert.ok(template.includes("role: 'group', 'aria-label': t('tabs.label')"))
  assert.ok(template.includes("'aria-pressed': tab === 'builtin'"))
  assert.equal(template.includes("role: 'tab'"), false)
  assert.equal(template.includes('aria-selected'), false)
  assert.ok(template.includes("t('preview.errorBody')"))
  assert.ok(template.includes("label: t('empty.mine.cta')"))
})

test('injected sandbox document forbids network and privileges while preserving the artwork', () => {
  assert.match(PREVIEW_CSP, /default-src 'none'/)
  assert.match(PREVIEW_CSP, /script-src 'unsafe-inline'/)
  assert.match(PREVIEW_CSP, /connect-src 'none'/)
  assert.doesNotMatch(PREVIEW_CSP, /unsafe-eval|https?:|\*/)
  const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Fig</title></head><body><script>window.answer=42</script></body></html>'
  const wrapped = sandboxDocument(`\uFEFF${html}`)
  assert.ok(wrapped.startsWith('<!doctype html>'))
  assert.ok(wrapped.includes(`<head><meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}"><meta charset="utf-8">`))
  assert.ok(wrapped.includes('<script>window.answer=42</script>'))
  const noHead = sandboxDocument('<html><body>ok</body></html>')
  assert.ok(noHead.includes(`<html><head><meta http-equiv="Content-Security-Policy"`))
  const fragment = sandboxDocument('<div>ok</div>')
  assert.ok(fragment.startsWith('<meta http-equiv="Content-Security-Policy"'))
  assert.equal(client.__test.sandboxDocument(html), sandboxDocument(html))
})

test('both locales are complete and pure display helpers behave safely', () => {
  const { ZH, EN, format, localized, safeDownloadName } = client.__test
  assert.deepEqual(Object.keys(ZH).sort(), Object.keys(EN).sort())
  assert.equal(ZH._lang, 'zh')
  assert.equal(EN._lang, 'en')
  for (const dictionary of [ZH, EN]) {
    for (const [key, value] of Object.entries(dictionary)) assert.equal(typeof value, 'string', key)
  }
  assert.equal(ZH['prompt.reference'].includes('{title}'), true)
  assert.equal(EN['prompt.reference'].includes('{title}'), true)
  assert.equal(format('Open {title} ({missing})', { title: 'Clock' }), 'Open Clock ({missing})')
  assert.equal(localized({ zh: '中文', en: 'English' }, 'zh'), '中文')
  assert.equal(localized('Personal title', 'zh'), 'Personal title')
  assert.equal(safeDownloadName('a/b:c*?"<>|\n.html'), 'a-b-c-.html')
  assert.equal(safeDownloadName('  ...  '), 'anatomy-work')
  const { anatomyMetaFrom, anatomyLegacyViewer } = client.__test
  assert.deepEqual(anatomyMetaFrom({ kind: 'anatomy-published', id: 'clock', title: 'Clock', summary: 'A clock', variants: ['dark', 'light'], theme: 'light' }), { id: 'clock', title: 'Clock', summary: 'A clock', variants: ['dark', 'light'], theme: 'light' })
  assert.equal(anatomyMetaFrom({ kind: 'wrong', id: 'clock', title: 'Clock', variants: ['light'], theme: 'light' }), undefined)
  assert.equal(anatomyMetaFrom({ kind: 'anatomy-published', id: '', title: 'Clock', variants: ['light'], theme: 'light' }), undefined)
  assert.equal(anatomyLegacyViewer('<iframe></iframe><script>window.__ANATOMY_VIEW__=1</script>'), true)
  assert.equal(anatomyLegacyViewer('<iframe></iframe><script>window.__ANATOMY_VIEW__=1;/* anatomy-embed */</script>'), false)
  assert.equal(anatomyLegacyViewer('<iframe></iframe><script>legacy v3 single page</script>'), false)
})

test('apply registers a native sidebar icon, main panel and anatomy_publish inline toolview; disposal removes all', () => {
  const registrations = []
  const disposed = []
  const locales = []
  const fakeCtx = {
    effect(fn) { return fn() },
    locale: {
      register(ns, dictionaries) { locales.push({ ns, dictionaries }); return () => {} },
      bind(ns) { return key => key },
      subscribe() { return () => {} },
    },
    slots: {
      inject(ownerKey, callback) { assert.ok(ownerKey === 'sidebar.panellist' || ownerKey === 'main' || ownerKey === 'tool.call.toolview'); return callback() },
      register(registration, component) {
        registrations.push({ registration, component })
        return () => disposed.push(registration.name)
      },
    },
  }
  const dispose = client.apply(fakeCtx)
  assert.equal(locales.length, 1)
  assert.equal(locales[0].ns, 'anatomy')
  assert.deepEqual(registrations.map(item => item.registration.name), ['sidebar.panellist', 'main', 'tool.call.toolview'])
  const sidebar = registrations[0].registration
  assert.equal(sidebar.id, 'anatomy')
  assert.equal(sidebar.order, 40)
  assert.equal(sidebar.label(), 'nav.label')
  const navNode = registrations[0].component({ size: 22, active: true })
  assert.equal(navNode.type.name, 'NavGlyph')
  assert.equal(navNode.props.size, 22)
  assert.equal(navNode.props.active, true)
  const main = registrations[1].registration
  assert.equal(main.key, 'anatomy')
  assert.equal(main.locale, 'anatomy')
  const slotWrapper = registrations[1].component({ t: key => key, subscribeLocale: () => () => {}, useTheme: selector => selector({ active: { colorScheme: 'dark' } }) })
  assert.equal(slotWrapper.type.name, 'AnatomySlot')
  const slot = slotWrapper.type(slotWrapper.props)
  assert.equal(slot.type, client.__test.AnatomyApp)
  assert.equal(slot.props.scheme, 'dark')
  const tool = registrations[2].registration
  assert.equal(tool.key, 'anatomy_publish')
  assert.equal(tool.locale, 'anatomy')
  assert.equal(tool.name, 'tool.call.toolview')
  const preparing = registrations[2].component({ callId: 'c1', phase: 'preparing', block: { args: {} }, t: key => key })
  assert.equal(preparing.type, 'div')
  const running = registrations[2].component({ callId: 'c1', phase: 'start', block: { kind: 'tool-call', args: {} }, t: key => key })
  assert.equal(running.type, 'div')
  const legacyRunning = registrations[2].component({ callId: 'c1', block: { args: {} }, t: key => key })
  assert.equal(legacyRunning.type, 'div')
  const failed = registrations[2].component({ callId: 'c1', phase: 'result', block: { kind: 'tool-result', isError: true, content: 'bad\nmore' }, t: key => key })
  assert.equal(failed.type, 'div')
  assert.equal(failed.children[0].children[0].includes('embed.failedTitle'), true)
  const missing = registrations[2].component({ callId: 'c1', phase: 'result', block: { kind: 'tool-result', meta: {} }, t: key => key })
  assert.equal(missing.children[0].children[0], 'embed.missingMeta')
  const inline = registrations[2].component({ callId: 'c1', phase: 'result', block: { kind: 'tool-result', meta: { kind: 'anatomy-published', id: 'clock', title: 'Clock', variants: ['light'], theme: 'light' } }, t: key => key })
  assert.equal(inline.type, client.__test.AnatomyInlinePreview)
  const legacyInline = registrations[2].component({ callId: 'c1', block: { kind: 'tool-result', meta: { kind: 'anatomy-published', id: 'clock', title: 'Clock', variants: ['light'], theme: 'light' } }, t: key => key })
  assert.equal(legacyInline.type, client.__test.AnatomyInlinePreview)
  dispose()
  assert.deepEqual(disposed, ['tool.call.toolview', 'main', 'sidebar.panellist'])
  dispose()
  assert.deepEqual(disposed, ['tool.call.toolview', 'main', 'sidebar.panellist'])
})
