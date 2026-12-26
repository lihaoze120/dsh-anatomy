import { randomBytes, randomUUID } from 'node:crypto'
import { lstat, mkdir, readFile, readdir, realpath, rename, rm, rmdir, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'

export const WORK_SCHEMA_VERSION = 1
export const VARIANTS = Object.freeze(['light', 'dark'])
export const DEFAULT_MAX_HTML_BYTES = 16 * 1024 * 1024
export const MIN_MAX_HTML_BYTES = 256 * 1024
export const MAX_MAX_HTML_BYTES = 64 * 1024 * 1024
export const MAX_TITLE_LENGTH = 120
export const MAX_SUMMARY_LENGTH = 500
const ID_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/
const STAGING_DIR = '.anatomy-staging'

export class AnatomyError extends Error {
  constructor(message, code = 'ANATOMY_ERROR') {
    super(message)
    this.name = 'AnatomyError'
    this.code = code
  }
}

export function resolveDshHome(env = process.env) {
  const configured = env.DSH_HOME?.trim()
  if (configured) return path.resolve(configured)
  return path.join(env.USERPROFILE || env.HOME || homedir(), '.dsh')
}

export function defaultLibraryDir(env = process.env) {
  return path.join(resolveDshHome(env), 'anatomy-library')
}

export function normalizeConfig(config = {}, env = process.env) {
  const source = config && typeof config === 'object' ? config : {}
  let libraryDir = defaultLibraryDir(env)
  if (source.libraryDir !== undefined && source.libraryDir !== '') {
    if (typeof source.libraryDir !== 'string' || !path.isAbsolute(source.libraryDir)) {
      throw new AnatomyError('插件配置 libraryDir 必须是绝对路径。', 'INVALID_CONFIG')
    }
    libraryDir = path.resolve(source.libraryDir)
  }
  let maxHtmlBytes = DEFAULT_MAX_HTML_BYTES
  if (source.maxHtmlBytes !== undefined) {
    if (
      !Number.isInteger(source.maxHtmlBytes) ||
      source.maxHtmlBytes < MIN_MAX_HTML_BYTES ||
      source.maxHtmlBytes > MAX_MAX_HTML_BYTES
    ) {
      throw new AnatomyError(
        `插件配置 maxHtmlBytes 必须是 ${MIN_MAX_HTML_BYTES} 到 ${MAX_MAX_HTML_BYTES} 之间的整数。`,
        'INVALID_CONFIG',
      )
    }
    maxHtmlBytes = source.maxHtmlBytes
  }
  return { libraryDir, maxHtmlBytes }
}

export function validateWorkId(id) {
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    throw new AnatomyError('作品 ID 只能包含小写字母、数字和连字符，长度为 1–48，且不能以连字符开头或结尾。', 'INVALID_ID')
  }
  return id
}

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('操作已取消。')
    error.name = 'AbortError'
    throw error
  }
}

function inside(parent, child) {
  const relative = path.relative(parent, child)
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
}

function cleanText(value, field, maxLength, required) {
  if (value === undefined || value === null) {
    if (required) throw new AnatomyError(`${field} 不能为空。`, 'INVALID_INPUT')
    return ''
  }
  if (typeof value !== 'string') throw new AnatomyError(`${field} 必须是文本。`, 'INVALID_INPUT')
  const trimmed = value.trim()
  if (required && trimmed === '') throw new AnatomyError(`${field} 不能为空。`, 'INVALID_INPUT')
  if ([...trimmed].length > maxLength) {
    throw new AnatomyError(`${field} 不能超过 ${maxLength} 个字符。`, 'INVALID_INPUT')
  }
  return trimmed
}

function generatedId(now) {
  return `work-${now.getTime().toString(36)}-${randomBytes(3).toString('hex')}`
}

function markupWithoutScriptBodies(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, match => match.replace(/>[\s\S]*<\/script\s*>$/i, '></script>'))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, match => match.replace(/>[\s\S]*<\/style\s*>$/i, '></style>'))
}

function attribute(attributes, name) {
  const found = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(attributes)
  return found ? (found[1] ?? found[2] ?? found[3] ?? '').trim() : undefined
}

function isInlineUrl(value) {
  return /^(?:data:|blob:|#)/i.test(value.trim())
}

function externalDependency(reason) {
  return new AnatomyError(
    `HTML 不是完全自包含的独立文件：${reason}。请把所有脚本、样式、字体与图像内嵌到 HTML 后再发布。`,
    'EXTERNAL_DEPENDENCY',
  )
}

export function assertStandaloneHtml(html) {
  const text = html.replace(/^\uFEFF/, '')
  if (!/<html(?:\s|>)/i.test(text) || !/<body(?:\s|>)/i.test(text)) {
    throw new AnatomyError('作品必须是包含 <html> 与 <body> 的完整独立 HTML 文档。', 'NOT_STANDALONE')
  }

  const styles = []
  for (const match of text.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi)) styles.push(match[2])
  const markup = markupWithoutScriptBodies(text)

  for (const match of markup.matchAll(/<script\b([^>]*)>/gi)) {
    const src = attribute(match[1], 'src')
    if (src !== undefined) throw externalDependency(`<script src="${src}"> 引用了外部脚本`)
  }
  for (const match of markup.matchAll(/<link\b([^>]*)>/gi)) {
    const rel = (attribute(match[1], 'rel') || '').toLowerCase()
    const href = attribute(match[1], 'href')
    if (href !== undefined && /\b(?:stylesheet|preload|modulepreload|manifest|icon|apple-touch-icon)\b/.test(rel) && !isInlineUrl(href)) {
      throw externalDependency(`<link rel="${rel}" href="${href}"> 引用了外部资源`)
    }
  }
  for (const match of markup.matchAll(/<(img|source|video|audio|track)\b([^>]*)>/gi)) {
    const attrs = match[2]
    for (const name of ['src', 'poster']) {
      const value = attribute(attrs, name)
      if (value !== undefined && value !== '' && !isInlineUrl(value)) {
        throw externalDependency(`<${match[1].toLowerCase()} ${name}="${value}"> 引用了外部资源`)
      }
    }
    const srcset = attribute(attrs, 'srcset')
    if (srcset !== undefined && srcset.trim() !== '' && !/^data:/i.test(srcset.trim())) {
      throw externalDependency(`<${match[1].toLowerCase()} srcset="..."> 引用了外部资源`)
    }
  }
  for (const match of markup.matchAll(/<(image|use)\b([^>]*)>/gi)) {
    const attrs = match[2]
    for (const name of ['href', 'xlink:href']) {
      const value = attribute(attrs, name)
      if (value !== undefined && value !== '' && !isInlineUrl(value) && !value.startsWith('#')) {
        throw externalDependency(`<${match[1].toLowerCase()} ${name}="${value}"> 引用了外部资源`)
      }
    }
  }
  for (const match of markup.matchAll(/<(iframe|frame|object|embed)\b([^>]*)>/gi)) {
    const tag = match[1].toLowerCase()
    // A src-less iframe is an inert self-contained-frame slot. Anatomy Viewer uses
    // it to mount its own inline srcdoc child and talks to it with postMessage.
    // Any iframe with a src, and every frame/object/embed, remains forbidden.
    if (tag === 'iframe' && attribute(match[2], 'src') === undefined) continue
    throw externalDependency(`文档内嵌了依赖外部地址的 ${tag}`)
  }
  if (/<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(markup)) {
    throw externalDependency('文档包含会跳转到其他地址的 meta refresh')
  }

  for (const style of styles) {
    for (const match of style.matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)/gi)) {
      if (!isInlineUrl(match[1])) throw externalDependency(`样式 @import 引用了 ${match[1]}`)
    }
    for (const match of style.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      const value = match[1].trim()
      if (!isInlineUrl(value) && !/^(?:about:|javascript:)/i.test(value)) {
        throw externalDependency(`样式 url(${value}) 引用了外部资源`)
      }
    }
  }
}

async function readSourceHtml(workspace, sourcePath, variant, maxBytes, signal) {
  if (typeof sourcePath !== 'string' || sourcePath.trim() === '') {
    throw new AnatomyError(`${variant} 版本的 HTML 路径不能为空。`, 'INVALID_INPUT')
  }
  if (typeof workspace !== 'string' || workspace === '') {
    throw new AnatomyError('当前会话没有可用的工作区目录。', 'NO_WORKSPACE')
  }
  throwIfAborted(signal)
  let realWorkspace
  try {
    realWorkspace = await realpath(workspace)
  } catch {
    throw new AnatomyError('当前会话的工作区目录不存在或不可访问。', 'NO_WORKSPACE')
  }
  const candidate = path.resolve(workspace, sourcePath)
  let sourceInfo
  try {
    sourceInfo = await lstat(candidate)
  } catch {
    throw new AnatomyError(`${variant} 版本的 HTML 文件不存在：${sourcePath}`, 'SOURCE_MISSING')
  }
  if (sourceInfo.isSymbolicLink()) throw new AnatomyError('不能发布符号链接；请提供工作区里的普通 HTML 文件。', 'SOURCE_SYMLINK')
  if (!sourceInfo.isFile()) throw new AnatomyError(`${variant} 路径必须是普通文件，不能是目录。`, 'SOURCE_NOT_FILE')
  let realSource
  try {
    realSource = await realpath(candidate)
  } catch {
    throw new AnatomyError(`${variant} 版本的 HTML 文件无法访问。`, 'SOURCE_MISSING')
  }
  if (!inside(realWorkspace, realSource)) {
    throw new AnatomyError('只能发布当前会话工作区内的文件；路径解析后不在工作区内。', 'SOURCE_OUTSIDE_WORKSPACE')
  }
  if (!/\.html?$/i.test(realSource)) throw new AnatomyError('发布的作品必须是 .html 文件。', 'SOURCE_NOT_HTML')
  if (sourceInfo.size > maxBytes) {
    throw new AnatomyError(`HTML 文件为 ${sourceInfo.size} 字节，超过上限 ${maxBytes} 字节。`, 'SOURCE_TOO_LARGE')
  }
  if (sourceInfo.size === 0) throw new AnatomyError('HTML 文件为空。', 'SOURCE_EMPTY')
  const buffer = await readFile(realSource, { signal })
  throwIfAborted(signal)
  if (buffer.length > maxBytes) {
    throw new AnatomyError(`HTML 文件超过上限 ${maxBytes} 字节。`, 'SOURCE_TOO_LARGE')
  }
  let html
  try {
    html = new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    throw new AnatomyError('HTML 必须是有效的 UTF-8 文本。', 'SOURCE_ENCODING')
  }
  assertStandaloneHtml(html)
  return buffer
}

function isIsoDate(value) {
  return typeof value === 'string' && value !== '' && Number.isFinite(Date.parse(value))
}

function readStoredMeta(raw, expectedId) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new AnatomyError('work.json 不是对象。', 'BAD_METADATA')
  if (raw.schemaVersion !== WORK_SCHEMA_VERSION) throw new AnatomyError('work.json 的 schemaVersion 不受支持。', 'BAD_METADATA')
  if (raw.id !== expectedId) throw new AnatomyError('work.json 的 id 与文件夹不一致。', 'BAD_METADATA')
  if (typeof raw.title !== 'string' || raw.title.trim() === '') throw new AnatomyError('work.json 缺少标题。', 'BAD_METADATA')
  return raw
}

async function inspectWorkDir(libraryDir, id, maxBytes, diagnostics) {
  validateWorkId(id)
  const dir = path.join(libraryDir, id)
  const info = await lstat(dir)
  if (info.isSymbolicLink() || !info.isDirectory()) throw new AnatomyError('作品目录不是普通文件夹。', 'UNSAFE_LIBRARY_ENTRY')
  const realLibrary = await realpath(libraryDir)
  const realDir = await realpath(dir)
  if (!inside(realLibrary, realDir)) throw new AnatomyError('作品目录不在作品库内。', 'UNSAFE_LIBRARY_ENTRY')
  let raw
  try {
    raw = JSON.parse(await readFile(path.join(realDir, 'work.json'), 'utf8'))
  } catch {
    throw new AnatomyError('work.json 缺失或不是有效 JSON。', 'BAD_METADATA')
  }
  readStoredMeta(raw, id)
  const updatedAt = isIsoDate(raw.updatedAt) ? raw.updatedAt : new Date(0).toISOString()
  const createdAt = isIsoDate(raw.createdAt) ? raw.createdAt : updatedAt
  const variants = []
  for (const variant of VARIANTS) {
    const entry = raw.variants?.[variant]
    if (entry === undefined) continue
    try {
      if (!entry || typeof entry !== 'object' || entry.file !== `${variant}.html`) {
        throw new AnatomyError('主题文件名不符合作品库约定。', 'BAD_METADATA')
      }
      const file = path.join(realDir, entry.file)
      const fileInfo = await lstat(file)
      if (fileInfo.isSymbolicLink() || !fileInfo.isFile()) throw new AnatomyError('主题文件不是普通文件。', 'UNSAFE_LIBRARY_ENTRY')
      if (fileInfo.size === 0 || fileInfo.size > maxBytes) throw new AnatomyError('主题文件为空或超过大小上限。', 'BAD_METADATA')
      variants.push(variant)
    } catch (error) {
      diagnostics?.push({ id, message: error instanceof Error ? error.message : String(error) })
    }
  }
  if (variants.length === 0) throw new AnatomyError('作品没有可读取的主题文件。', 'BAD_METADATA')
  return {
    id,
    title: [...raw.title.trim()].slice(0, MAX_TITLE_LENGTH).join(''),
    summary: typeof raw.summary === 'string' ? [...raw.summary.trim()].slice(0, MAX_SUMMARY_LENGTH).join('') : '',
    createdAt,
    updatedAt,
    variants,
  }
}

export async function scanLibrary(libraryDir, options = {}) {
  const maxBytes = options.maxHtmlBytes ?? DEFAULT_MAX_HTML_BYTES
  let entries
  try {
    entries = await readdir(libraryDir, { withFileTypes: true })
  } catch (error) {
    if (error?.code === 'ENOENT') return { works: [], diagnostics: [] }
    throw error
  }
  const works = []
  const diagnostics = []
  for (const entry of entries) {
    if (entry.name.startsWith('.') || !entry.isDirectory() || !ID_PATTERN.test(entry.name)) continue
    try {
      works.push(await inspectWorkDir(libraryDir, entry.name, maxBytes, diagnostics))
    } catch (error) {
      diagnostics.push({ id: entry.name, message: error instanceof Error ? error.message : String(error) })
    }
  }
  works.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || a.id.localeCompare(b.id))
  return { works, diagnostics }
}

export async function readPersonalDocument(libraryDir, id, variant, maxBytes = DEFAULT_MAX_HTML_BYTES) {
  if (!VARIANTS.includes(variant)) throw new AnatomyError('未知的主题版本。', 'UNKNOWN_VARIANT')
  validateWorkId(id)
  const diagnostics = []
  let work
  try {
    work = await inspectWorkDir(libraryDir, id, maxBytes, diagnostics)
  } catch {
    return undefined
  }
  if (!work.variants.includes(variant)) return undefined
  const file = path.join(libraryDir, id, `${variant}.html`)
  const buffer = await readFile(file)
  if (buffer.length === 0 || buffer.length > maxBytes) return undefined
  return buffer
}

function diagnosticMessage(error) {
  if (error instanceof AnatomyError) return error.message
  return '无法读取这个作品条目。'
}

export async function publishWork({ libraryDir, workspace, input, maxHtmlBytes = DEFAULT_MAX_HTML_BYTES, signal, now = new Date() }) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new AnatomyError('发布参数必须是对象。', 'INVALID_INPUT')
  throwIfAborted(signal)
  const title = cleanText(input.title, 'title', MAX_TITLE_LENGTH, true)
  const summary = cleanText(input.summary, 'summary', MAX_SUMMARY_LENGTH, false)
  if (input.replace !== undefined && typeof input.replace !== 'boolean') {
    throw new AnatomyError('replace 必须是布尔值。', 'INVALID_INPUT')
  }
  const replace = input.replace === true
  const hasLight = input.lightPath !== undefined && input.lightPath !== null && input.lightPath !== ''
  const hasDark = input.darkPath !== undefined && input.darkPath !== null && input.darkPath !== ''
  if (!hasLight && !hasDark) throw new AnatomyError('至少需要 lightPath 或 darkPath 指向一个独立 HTML 成品。', 'NO_VARIANTS')

  let id
  if (input.id !== undefined && input.id !== null && input.id !== '') id = validateWorkId(input.id)
  await mkdir(libraryDir, { recursive: true })
  if (!id) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = generatedId(now)
      try {
        await lstat(path.join(libraryDir, candidate))
      } catch (error) {
        if (error?.code === 'ENOENT') {
          id = candidate
          break
        }
        throw error
      }
    }
    if (!id) throw new AnatomyError('无法生成唯一的作品 ID，请显式提供 id。', 'INVALID_ID')
  }

  const sources = {}
  if (hasLight) sources.light = await readSourceHtml(workspace, input.lightPath, 'light', maxHtmlBytes, signal)
  if (hasDark) sources.dark = await readSourceHtml(workspace, input.darkPath, 'dark', maxHtmlBytes, signal)

  const finalDir = path.join(libraryDir, id)
  let existingInfo
  try {
    existingInfo = await lstat(finalDir)
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }
  if (existingInfo) {
    if (existingInfo.isSymbolicLink() || !existingInfo.isDirectory()) {
      throw new AnatomyError('同 ID 的现有条目不是普通文件夹，拒绝覆盖。', 'UNSAFE_LIBRARY_ENTRY')
    }
    if (!replace) {
      throw new AnatomyError(`作品 ID “${id}” 已存在。若要替换，请显式传 replace: true。`, 'ALREADY_EXISTS')
    }
  }

  let createdAt = now.toISOString()
  let previousCreatedAt = ''
  if (existingInfo) {
    try {
      const oldRaw = JSON.parse(await readFile(path.join(finalDir, 'work.json'), 'utf8'))
      if (isIsoDate(oldRaw.createdAt)) {
        previousCreatedAt = oldRaw.createdAt
        createdAt = oldRaw.createdAt
      }
    } catch {
      // An invalid old entry can still be replaced explicitly.
    }
  }

  const stagingRoot = path.join(libraryDir, STAGING_DIR)
  const stageDir = path.join(stagingRoot, randomUUID())
  let committed = false
  try {
    await mkdir(stageDir, { recursive: true })
    const variants = {}
    for (const variant of VARIANTS) {
      if (!sources[variant]) continue
      const file = `${variant}.html`
      await writeFile(path.join(stageDir, file), sources[variant], { flag: 'wx' })
      variants[variant] = { file, bytes: sources[variant].length }
    }
    const meta = {
      schemaVersion: WORK_SCHEMA_VERSION,
      id,
      title,
      summary,
      createdAt,
      updatedAt: now.toISOString(),
      variants,
    }
    await writeFile(path.join(stageDir, 'work.json'), `${JSON.stringify(meta, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' })
    throwIfAborted(signal)

    if (existingInfo) {
      const backupDir = path.join(stagingRoot, `previous-${randomUUID()}`)
      await rename(finalDir, backupDir)
      try {
        await rename(stageDir, finalDir)
        committed = true
      } catch (error) {
        try {
          await rename(backupDir, finalDir)
        } catch {
          // Leave the backup in place rather than destroying the only copy.
        }
        throw error
      }
      await rm(backupDir, { recursive: true, force: true }).catch(() => {})
    } else {
      await rename(stageDir, finalDir)
      committed = true
    }

    return {
      work: {
        id,
        title,
        summary,
        createdAt,
        updatedAt: meta.updatedAt,
        variants: Object.keys(variants),
      },
      replaced: Boolean(existingInfo),
    }
  } catch (error) {
    if (!committed) await rm(stageDir, { recursive: true, force: true }).catch(() => {})
    throw error
  } finally {
    await rmdir(stagingRoot).catch(() => {})
  }
}

export function toPublicPersonalWork(work) {
  return {
    key: `personal:${work.id}`,
    source: 'personal',
    id: work.id,
    title: work.title,
    summary: work.summary,
    kind: 'custom',
    variants: [...work.variants],
    createdAt: work.createdAt,
    updatedAt: work.updatedAt,
    preview: null,
  }
}

export { diagnosticMessage }
