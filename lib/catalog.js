import { readFile } from 'node:fs/promises'
import path from 'node:path'
import {
  AnatomyError,
  readPersonalDocument,
  scanLibrary,
  toPublicPersonalWork,
  VARIANTS,
} from './library.js'

// DSH prefix routes match p and p/<anything>. A trailing slash here would only match p//..., never p/<anything>.
export const ROUTE_PREFIX = '/anatomy'
export const CATALOG_PATH = '/anatomy/api/catalog'
export const DOCUMENT_PREFIX = '/anatomy/api/document/'
export const PREVIEW_PREFIX = '/anatomy/assets/previews/'

const PUBLIC_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
}

function headers(extra = {}) {
  return { ...PUBLIC_HEADERS, ...extra }
}

function send(res, method, status, body, contentType) {
  const payload = body === undefined ? undefined : Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8')
  res.writeHead(status, headers({
    'Content-Type': contentType,
    ...(payload ? { 'Content-Length': String(payload.length) } : {}),
  }))
  res.end(method === 'HEAD' ? undefined : payload)
}

function sendJson(res, method, status, value) {
  send(res, method, status, `${JSON.stringify(value)}\n`, 'application/json; charset=utf-8')
}

export function validateBuiltinCatalog(entries, rootDir) {
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('内置展廊元数据为空。')
  const ids = new Set()
  return entries.map(entry => {
    if (!entry || typeof entry !== 'object') throw new Error('内置展廊条目不合法。')
    if (typeof entry.id !== 'string' || !/^[a-z0-9-]+$/.test(entry.id) || ids.has(entry.id)) {
      throw new Error(`内置展廊 ID 不合法或重复：${entry.id}`)
    }
    ids.add(entry.id)
    const variants = {}
    const previews = {}
    for (const variant of VARIANTS) {
      if (entry.variants?.[variant]) {
        const file = path.resolve(rootDir, 'skill', 'anatomy', entry.variants[variant])
        if (!file.startsWith(path.resolve(rootDir, 'skill', 'anatomy') + path.sep)) {
          throw new Error(`内置作品 ${entry.id} 的路径越界。`)
        }
        variants[variant] = file
      }
      if (entry.previews?.[variant]) {
        if (!/^[a-z0-9-]+\.png$/.test(entry.previews[variant])) throw new Error(`内置作品 ${entry.id} 的预览名不合法。`)
        previews[variant] = `${PREVIEW_PREFIX}${entry.previews[variant]}`
      }
    }
    if (Object.keys(variants).length === 0) throw new Error(`内置作品 ${entry.id} 没有可预览版本。`)
    return { ...entry, resolvedVariants: variants, resolvedPreviews: previews }
  })
}

function publicBuiltin(entry) {
  return {
    key: `builtin:${entry.id}`,
    source: 'builtin',
    id: entry.id,
    title: entry.title,
    summary: entry.summary,
    kind: entry.kind,
    variants: Object.keys(entry.resolvedVariants),
    previews: entry.resolvedPreviews,
    createdAt: null,
    updatedAt: null,
  }
}

export function createAnatomyHandler({ rootDir, libraryDir, maxHtmlBytes, builtins }) {
  const skillDir = path.resolve(rootDir, 'skill', 'anatomy')
  const previewFiles = new Set()
  const byId = new Map()
  for (const entry of builtins) {
    byId.set(entry.id, entry)
    for (const file of Object.values(entry.resolvedPreviews)) previewFiles.add(file.slice(PREVIEW_PREFIX.length))
  }

  return async function anatomyHandler(req, res) {
    const method = req.method || 'GET'
    if (method !== 'GET' && method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD')
      sendJson(res, method, 405, { error: 'METHOD_NOT_ALLOWED', message: '此接口只支持只读请求。' })
      return
    }
    let pathname
    try {
      pathname = new URL(req.url ?? '/', 'http://127.0.0.1').pathname
    } catch {
      sendJson(res, method, 400, { error: 'BAD_REQUEST', message: '请求地址不合法。' })
      return
    }

    try {
      if (pathname === CATALOG_PATH || pathname === `${CATALOG_PATH}/`) {
        const personal = await scanLibrary(libraryDir, { maxHtmlBytes })
        sendJson(res, method, 200, {
          schemaVersion: 1,
          works: [...builtins.map(publicBuiltin), ...personal.works.map(toPublicPersonalWork)],
          diagnostics: personal.diagnostics,
        })
        return
      }

      if (pathname.startsWith(DOCUMENT_PREFIX)) {
        const rest = pathname.slice(DOCUMENT_PREFIX.length).replace(/\/$/, '')
        const parts = rest.split('/')
        if (parts.length !== 3) {
          sendJson(res, method, 404, { error: 'NOT_FOUND', message: '没有这个作品或版本。' })
          return
        }
        let [source, rawId, variant] = parts
        try {
          rawId = decodeURIComponent(rawId)
        } catch {
          sendJson(res, method, 400, { error: 'BAD_REQUEST', message: '作品 ID 编码不合法。' })
          return
        }
        if (!VARIANTS.includes(variant)) {
          sendJson(res, method, 404, { error: 'NOT_FOUND', message: '没有这个主题版本。' })
          return
        }
        let buffer
        if (source === 'builtin') {
          const entry = byId.get(rawId)
          if (!entry || !entry.resolvedVariants[variant]) {
            sendJson(res, method, 404, { error: 'NOT_FOUND', message: '没有这个内置作品或版本。' })
            return
          }
          const file = entry.resolvedVariants[variant]
          if (!file.startsWith(skillDir + path.sep)) {
            sendJson(res, method, 403, { error: 'FORBIDDEN', message: '作品路径不合法。' })
            return
          }
          buffer = await readFile(file)
        } else if (source === 'personal') {
          try {
            buffer = await readPersonalDocument(libraryDir, rawId, variant, maxHtmlBytes)
          } catch (error) {
            if (error instanceof AnatomyError && error.code === 'INVALID_ID') buffer = undefined
            else throw error
          }
          if (!buffer) {
            sendJson(res, method, 404, { error: 'NOT_FOUND', message: '没有这个个人作品或版本。' })
            return
          }
        } else {
          sendJson(res, method, 404, { error: 'NOT_FOUND', message: '未知的作品来源。' })
          return
        }
        send(res, method, 200, buffer, 'text/html; charset=utf-8')
        return
      }

      if (pathname.startsWith(PREVIEW_PREFIX)) {
        const file = pathname.slice(PREVIEW_PREFIX.length)
        if (!previewFiles.has(file)) {
          sendJson(res, method, 404, { error: 'NOT_FOUND', message: '没有这张内置预览图。' })
          return
        }
        const buffer = await readFile(path.join(rootDir, 'assets', 'previews', file))
        send(res, method, 200, buffer, 'image/png')
        return
      }

      sendJson(res, method, 404, { error: 'NOT_FOUND', message: '没有这个 Anatomy 工坊资源。' })
    } catch (error) {
      console.error('[anatomy] read route failed:', error)
      if (!res.headersSent) sendJson(res, method, 500, { error: 'INTERNAL_ERROR', message: 'Anatomy 工坊暂时无法读取数据。' })
      else res.end()
    }
  }
}
