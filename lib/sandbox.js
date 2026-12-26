export const PREVIEW_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "font-src data:",
  "media-src data: blob:",
  "connect-src 'none'",
  "worker-src blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

export function sandboxDocument(html) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">`
  const withoutBom = html.replace(/^\uFEFF/, '')
  if (/<head\b[^>]*>/i.test(withoutBom)) {
    return withoutBom.replace(/<head\b[^>]*>/i, match => `${match}${meta}`)
  }
  if (/<html\b[^>]*>/i.test(withoutBom)) {
    return withoutBom.replace(/<html\b[^>]*>/i, match => `${match}<head>${meta}</head>`)
  }
  return `${meta}${withoutBom}`
}
