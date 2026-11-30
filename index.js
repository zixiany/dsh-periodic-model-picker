/**
 * Host half of the periodic-table model picker.
 *
 * The element book is user data, not session history: it must never enter a
 * Session log. It lives in one small JSON file owned by this package (or the
 * path configured as `storePath`) and is served to the browser through one
 * exact Fetch route on the authenticated `/api` channel. Reads and writes are
 * whole-file; the route never deletes anything, it only rewrites the book.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Route below `/api` that carries the element book. */
export const BOOK_PATH = '/api/periodic-model-picker/book'

/** Services required before the route can be registered. */
export const inject = ['connection']

/** Largest accepted book body; the book is a few kilobytes in practice. */
const MAX_BODY_BYTES = 512 * 1024

/** Element symbols the client may store: one or two letters, first uppercase. */
const SYMBOL_RE = /^[A-Z][a-z]?$/

/** Longest stored provider display name; notes are at most 80 characters. */
const MAX_PROVIDER_LABEL = 40

/** Longest provider id accepted as a key of the provider-name map. */
const MAX_PROVIDER_ID = 120

/** Default location: the package's own directory, never the user's home. */
function defaultStorePath() {
  return join(dirname(fileURLToPath(import.meta.url)), 'book.json')
}

/**
 * Copy one incoming book into the canonical shape. Unknown symbols, missing
 * provider/model ids, and over-long notes are dropped rather than rejected, so
 * a book written by a newer client still loads here.
 * @param value - whatever the request body or file carried.
 * @returns the sanitized book.
 */
function sanitize(value) {
  const cells = {}
  const providers = {}
  const source = value !== null && typeof value === 'object' ? value.cells : undefined
  if (source !== null && typeof source === 'object' && !Array.isArray(source)) {
    for (const [symbol, cell] of Object.entries(source)) {
      if (!SYMBOL_RE.test(symbol)) continue
      if (cell === null || typeof cell !== 'object') continue
      if (typeof cell.provider !== 'string' || cell.provider === '') continue
      if (typeof cell.model !== 'string' || cell.model === '') continue
      const note = typeof cell.note === 'string' ? cell.note.slice(0, 80) : ''
      const effort = typeof cell.effort === 'string' && cell.effort !== '' ? cell.effort : null
      cells[symbol] = { provider: cell.provider, model: cell.model, note, effort }
    }
  }
  // User-chosen provider display names. They are display-only aliases: an empty
  // or over-long name is dropped rather than rejected, so the catalog name wins.
  const labels = value !== null && typeof value === 'object' ? value.providers : undefined
  if (labels !== null && typeof labels === 'object' && !Array.isArray(labels)) {
    for (const [id, label] of Object.entries(labels)) {
      if (id === '' || id.length > MAX_PROVIDER_ID) continue
      if (typeof label !== 'string') continue
      const trimmed = label.trim().slice(0, MAX_PROVIDER_LABEL)
      if (trimmed !== '') providers[id] = trimmed
    }
  }
  return { version: 1, cells, providers }
}

/**
 * Build one JSON response.
 * @param status - HTTP status.
 * @param body - JSON-compatible body.
 * @returns the response.
 */
function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

/**
 * Read the book from disk.
 * @param storePath - absolute book path.
 * @returns the book, or the reason it could not be read; a missing file is an empty book.
 */
async function readBook(storePath) {
  let text
  try {
    text = await readFile(storePath, 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) {
      return { ok: true, value: { version: 1, cells: {}, providers: {} } }
    }
    return { ok: false, message: `${error && error.message ? error.message : String(error)}` }
  }
  try {
    return { ok: true, value: sanitize(JSON.parse(text)) }
  } catch (error) {
    // A corrupt file is reported, never silently replaced: the client keeps its
    // cached copy and does not push an empty book over the user's data.
    return { ok: false, message: `book file is not valid JSON: ${error && error.message ? error.message : String(error)}` }
  }
}

/**
 * Write the book, creating its directory.
 * @param storePath - absolute book path.
 * @param book - sanitized book.
 * @returns nothing; a failure rejects.
 */
async function writeBook(storePath, book) {
  await mkdir(dirname(storePath), { recursive: true })
  await writeFile(storePath, `${JSON.stringify(book, null, 2)}\n`, 'utf8')
}

/**
 * Host plugin body: register the book route.
 * @param ctx - host context.
 * @param config - optional `{ storePath }` from the bundle row.
 */
export function apply(ctx, config) {
  const configured = config !== null && typeof config === 'object' ? config.storePath : undefined
  const storePath = typeof configured === 'string' && configured.trim() !== '' ? configured.trim() : defaultStorePath()
  ctx.logger?.info?.(`periodic-model-picker: element book at ${storePath}`)

  const handler = async (request) => {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const result = await readBook(storePath)
      return result.ok ? json(200, { ok: true, value: result.value }) : json(500, { ok: false, error: { code: 'book/unreadable', message: result.message } })
    }
    if (request.method !== 'POST') {
      return json(405, { ok: false, error: { code: 'book/method', message: 'the element book accepts GET and POST' } })
    }
    const declared = Number(request.headers.get('content-length') ?? '0')
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
      return json(413, { ok: false, error: { code: 'book/too-large', message: 'the element book exceeds its size limit' } })
    }
    let body
    try {
      body = await request.json()
    } catch {
      return json(400, { ok: false, error: { code: 'book/invalid-json', message: 'the request body is not JSON' } })
    }
    const book = sanitize(body)
    try {
      await writeBook(storePath, book)
    } catch (error) {
      return json(500, {
        ok: false,
        error: { code: 'book/unwritable', message: `${error && error.message ? error.message : String(error)}` },
      })
    }
    return json(200, { ok: true, value: book })
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: BOOK_PATH,
    methods: ['GET', 'HEAD', 'POST'],
    requestBody: 'buffered',
    fetch: async (request) => handler(request),
  }), 'periodic-model-picker: element book route')
}