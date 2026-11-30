window.__ModuleLoader__.load({
  id: 'dsh-periodic-model-picker',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const useSyncExternalStore = React.useSyncExternalStore
    /** Portals keep the dropdown outside the docked composer's containing block. */
    let createPortal = null
    try {
      createPortal = require('react-dom').createPortal
    } catch (_noReactDom) {
      createPortal = null
    }

    // ---------------------------------------------------------------------
    // Element table: symbol, Chinese name, category, grid column, grid row.
    // Rows 1-7 are the main table, rows 9-10 hold the f-block.
    // ---------------------------------------------------------------------
    const ELEMENT_TABLE = `
H,氢,nonmetal,1,1
He,氦,noble,18,1
Li,锂,alkali,1,2
Be,铍,alkaline,2,2
B,硼,metalloid,13,2
C,碳,nonmetal,14,2
N,氮,nonmetal,15,2
O,氧,nonmetal,16,2
F,氟,halogen,17,2
Ne,氖,noble,18,2
Na,钠,alkali,1,3
Mg,镁,alkaline,2,3
Al,铝,post,13,3
Si,硅,metalloid,14,3
P,磷,nonmetal,15,3
S,硫,nonmetal,16,3
Cl,氯,halogen,17,3
Ar,氩,noble,18,3
K,钾,alkali,1,4
Ca,钙,alkaline,2,4
Sc,钪,transition,3,4
Ti,钛,transition,4,4
V,钒,transition,5,4
Cr,铬,transition,6,4
Mn,锰,transition,7,4
Fe,铁,transition,8,4
Co,钴,transition,9,4
Ni,镍,transition,10,4
Cu,铜,transition,11,4
Zn,锌,transition,12,4
Ga,镓,post,13,4
Ge,锗,metalloid,14,4
As,砷,metalloid,15,4
Se,硒,nonmetal,16,4
Br,溴,halogen,17,4
Kr,氪,noble,18,4
Rb,铷,alkali,1,5
Sr,锶,alkaline,2,5
Y,钇,transition,3,5
Zr,锆,transition,4,5
Nb,铌,transition,5,5
Mo,钼,transition,6,5
Tc,锝,transition,7,5
Ru,钌,transition,8,5
Rh,铑,transition,9,5
Pd,钯,transition,10,5
Ag,银,transition,11,5
Cd,镉,transition,12,5
In,铟,post,13,5
Sn,锡,post,14,5
Sb,锑,metalloid,15,5
Te,碲,metalloid,16,5
I,碘,halogen,17,5
Xe,氙,noble,18,5
Cs,铯,alkali,1,6
Ba,钡,alkaline,2,6
La,镧,lanthanide,3,9
Ce,铈,lanthanide,4,9
Pr,镨,lanthanide,5,9
Nd,钕,lanthanide,6,9
Pm,钷,lanthanide,7,9
Sm,钐,lanthanide,8,9
Eu,铕,lanthanide,9,9
Gd,钆,lanthanide,10,9
Tb,铽,lanthanide,11,9
Dy,镝,lanthanide,12,9
Ho,钬,lanthanide,13,9
Er,铒,lanthanide,14,9
Tm,铥,lanthanide,15,9
Yb,镱,lanthanide,16,9
Lu,镥,lanthanide,17,9
Hf,铪,transition,4,6
Ta,钽,transition,5,6
W,钨,transition,6,6
Re,铼,transition,7,6
Os,锇,transition,8,6
Ir,铱,transition,9,6
Pt,铂,transition,10,6
Au,金,transition,11,6
Hg,汞,transition,12,6
Tl,铊,post,13,6
Pb,铅,post,14,6
Bi,铋,post,15,6
Po,钋,post,16,6
At,砹,halogen,17,6
Rn,氡,noble,18,6
Fr,钫,alkali,1,7
Ra,镭,alkaline,2,7
Ac,锕,actinide,3,10
Th,钍,actinide,4,10
Pa,镤,actinide,5,10
U,铀,actinide,6,10
Np,镎,actinide,7,10
Pu,钚,actinide,8,10
Am,镅,actinide,9,10
Cm,锔,actinide,10,10
Bk,锫,actinide,11,10
Cf,锎,actinide,12,10
Es,锿,actinide,13,10
Fm,镄,actinide,14,10
Md,钔,actinide,15,10
No,锘,actinide,16,10
Lr,铹,actinide,17,10
Rf,Rutherfordium,transition,4,7
Db,Dubnium,transition,5,7
Sg,Seaborgium,transition,6,7
Bh,Bohrium,transition,7,7
Hs,Hassium,transition,8,7
Mt,Meitnerium,transition,9,7
Ds,Darmstadtium,transition,10,7
Rg,Roentgenium,transition,11,7
Cn,Copernicium,transition,12,7
Nh,Nihonium,post,13,7
Fl,Flerovium,post,14,7
Mc,Moscovium,post,15,7
Lv,Livermorium,post,16,7
Ts,Tennessine,halogen,17,7
Og,Oganesson,noble,18,7
`

    const ELEMENTS = ELEMENT_TABLE.trim().split('\n').map((line, index) => {
      const parts = line.split(',')
      return {
        symbol: parts[0].trim(),
        name: parts[1].trim(),
        category: parts[2].trim(),
        x: Number(parts[3]),
        y: Number(parts[4]),
        z: index + 1,
      }
    })
    const ELEMENT_BY_SYMBOL = new Map(ELEMENTS.map(element => [element.symbol, element]))

    /** Category tints; artwork colours, so literals are allowed here. */
    const CATEGORY_COLOR = {
      alkali: '#e8a06a',
      alkaline: '#d8bf62',
      transition: '#7fb2d4',
      post: '#93bba5',
      metalloid: '#8aa9a4',
      nonmetal: '#79c39a',
      halogen: '#78c9c4',
      noble: '#b39ee0',
      lanthanide: '#d69fc4',
      actinide: '#c793a2',
    }

    // ---------------------------------------------------------------------
    // Copy. The seat also receives the host's bound translator when the
    // composition mounts the locale service; these dictionaries are the
    // fallback and the source the seat registers with it.
    // ---------------------------------------------------------------------
    const DICT_ZH = {
      'provider.account': 'DeepSeek 账号',
      'trigger.pick': '选择模型',
      'trigger.aria': '模型元素',
      'cell.empty': '空位',
      'level.natural': '自然态',
      'level.naturalHint': '不指定，按模型默认强度',
      'level.hint': '拖动电子，松手吸附到档位',
      'level.hintLive': '拖动即生效，松手吸附',
      'level.ground': '基态',
      'level.first': '第一激发态',
      'level.second': '第二激发态',
      'level.ionized': '电离态',
      'panel.title': '元素周期表 · 模型元素簿',
      'panel.search': '搜索备注 / 模型 / 符号',
      'panel.edit': '编辑元素簿',
      'panel.editOn': '完成编辑',
      'panel.layout': '落位',
      'panel.layoutSequential': '按目录顺序',
      'panel.layoutByProvider': '按提供方分区',
      'panel.clearAll': '清空',
      'panel.clearAllConfirm': '确认清空？',
      'panel.clearAllHint': '清空全部元素，保留提供方名',
      'panel.close': '关闭',
      'panel.unassigned': '未分配模型',
      'panel.current': '当前会话',
      'panel.note': '备注（主标题）',
      'panel.noteAuto': '自动',
      'panel.providerName': '提供方名（备注）',
      'panel.provider': 'API 提供方',
      'panel.model': '模型',
      'panel.energy': '思考能级',
      'panel.apply': '应用',
      'panel.clear': '清除',
      'panel.done': '完成',
      'panel.empty': '目录里还没有可用模型',
      'panel.narrow': '窄窗口：列表视图',
      'panel.listTitle': '已分配元素',
      'panel.noMatch': '没有匹配的元素',
      'panel.unsaved': '未分配',
      'book.loading': '元素簿载入中…',
      'save.saved': '已保存',
      'save.pending': '保存中…',
      'save.local': '仅本地暂存',
      'applied': '已应用 · 面板保持打开',
      'cleared': '元素簿已清空',
      'error.select': '选择失败',
      'error.unmapped': '该元素指派的模型不在当前目录中',
    }
    const DICT_EN = {
      'provider.account': 'DeepSeek account',
      'trigger.pick': 'Select model',
      'trigger.aria': 'Model element',
      'cell.empty': 'Unassigned',
      'level.natural': 'natural',
      'level.naturalHint': 'provider default effort',
      'level.hint': 'Drag the electron; it snaps to a level',
      'level.hintLive': 'Drag to apply; release to snap',
      'level.ground': 'ground',
      'level.first': '1st excited',
      'level.second': '2nd excited',
      'level.ionized': 'ionized',
      'panel.title': 'Periodic table · model elements',
      'panel.search': 'Search note / model / symbol',
      'panel.edit': 'Edit book',
      'panel.editOn': 'Done editing',
      'panel.layout': 'Place',
      'panel.layoutSequential': 'Catalog order',
      'panel.layoutByProvider': 'Group by provider',
      'panel.clearAll': 'Clear',
      'panel.clearAllConfirm': 'Confirm clear?',
      'panel.clearAllHint': 'Remove every element; provider names stay',
      'panel.close': 'Close',
      'panel.unassigned': 'Unassigned models',
      'panel.current': 'This session',
      'panel.note': 'Note (headline)',
      'panel.noteAuto': 'auto',
      'panel.providerName': 'Provider name (note)',
      'panel.provider': 'API provider',
      'panel.model': 'Model',
      'panel.energy': 'Thinking energy',
      'panel.apply': 'Apply',
      'panel.clear': 'Clear',
      'panel.done': 'Done',
      'panel.empty': 'No models in the catalog yet',
      'panel.narrow': 'Narrow window: list view',
      'panel.listTitle': 'Assigned elements',
      'panel.noMatch': 'No matching element',
      'panel.unsaved': 'unassigned',
      'book.loading': 'Loading the element book…',
      'save.saved': 'Saved',
      'save.pending': 'Saving…',
      'save.local': 'Local only',
      'applied': 'Applied — table stays open',
      'cleared': 'Book cleared',
      'error.select': 'Selection failed',
      'error.unmapped': 'This element points at a model that is not in the catalog',
    }

    /** Resolve one key through the seat translator, then the built-in copy. */
    function makeTranslator(t) {
      return function translate(key) {
        if (typeof t === 'function') {
          try {
            const value = t(key)
            if (typeof value === 'string' && value !== '' && value !== key) return value
          } catch (_translatorFailed) {
            // Fall through to the built-in copy.
          }
        }
        const fallback = DICT_ZH[key]
        return fallback === undefined ? key : fallback
      }
    }

    // ---------------------------------------------------------------------
    // Element book: one module-level store shared by every session's seat.
    // Shapes: { version, cells: { [symbol]: { provider, model, note, effort } }, providers: { [id]: name } }.
    // ---------------------------------------------------------------------
    const BOOK_ROUTE = 'api/periodic-model-picker/book'
    const CACHE_KEY = 'dsh.periodic-model-picker.book.v1'

    const EMPTY_DIRECTORY_STATE = {
      current: null, routable: null, groups: [], failures: [], status: 'idle', pending: null, error: null,
    }
    const NO_OP_STORE = {
      subscribe() { return () => {} },
      getSnapshot() { return EMPTY_DIRECTORY_STATE },
    }

    let bookSnapshot = { status: 'idle', cells: {}, providers: {}, save: 'idle', offline: false, error: null }
    const bookListeners = new Set()

    function publishBook(patch) {
      bookSnapshot = Object.assign({}, bookSnapshot, patch)
      for (const listener of Array.from(bookListeners)) listener()
    }

    function subscribeBook(listener) {
      bookListeners.add(listener)
      return () => { bookListeners.delete(listener) }
    }

    function getBook() {
      return bookSnapshot
    }

    /** Best-effort browser cache; the host file remains the durable copy. */
    function readCache() {
      try {
        const raw = window.localStorage.getItem(CACHE_KEY)
        if (raw === null) return { cells: {}, providers: {} }
        const parsed = JSON.parse(raw)
        if (parsed === null || typeof parsed !== 'object') return { cells: {}, providers: {} }
        const cells = parsed.cells !== null && typeof parsed.cells === 'object' && !Array.isArray(parsed.cells) ? parsed.cells : {}
        const providers = parsed.providers !== null && typeof parsed.providers === 'object' && !Array.isArray(parsed.providers)
          ? parsed.providers
          : {}
        return { cells, providers }
      } catch (_cacheUnavailable) {
        return { cells: {}, providers: {} }
      }
    }

    function writeCache(cells, providers) {
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify({ version: 1, cells, providers }))
      } catch (_cacheUnavailable) {
        // Private mode or quota: the in-memory book still works this run.
      }
    }

    /** One authenticated call to this package's host route. */
    async function requestBook(method, body) {
      const url = new URL(BOOK_ROUTE, document.baseURI)
      const init = { method, headers: {}, cache: 'no-store' }
      if (body !== undefined) {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify(body)
      }
      const carrier = globalThis.__DSH_TRANSPORT__ !== undefined && globalThis.__DSH_TRANSPORT__ !== null
        ? globalThis.__DSH_TRANSPORT__.fetch
        : undefined
      const response = typeof carrier === 'function' ? await carrier(url.href, init) : await fetch(url.href, init)
      if (!response.ok) {
        let text = ''
        try { text = await response.text() } catch (_unreadable) { text = '' }
        return { ok: false, error: { code: `http/${response.status}`, message: text.slice(0, 200) } }
      }
      return response.json()
    }

    let bookLoadPromise = null

    /** Load the book once per page; a successful host read wins over the cache. */
    function ensureBook() {
      if (bookLoadPromise !== null) return bookLoadPromise
      bookLoadPromise = (async () => {
        const cached = readCache()
        publishBook({ status: 'loading', cells: cached.cells, providers: cached.providers, error: null })
        try {
          const response = await requestBook('GET')
          if (response !== null && response.ok === true && response.value !== undefined && response.value !== null) {
            const hostValue = response.value
            const hostCells = hostValue.cells !== null && typeof hostValue.cells === 'object' ? hostValue.cells : {}
            // A host from before 0.2.0 answers without a `providers` key at all; it
            // cannot store provider names, so the cached ones stay authoritative
            // until the host is updated rather than being dropped.
            const hostHasProviders = Object.prototype.hasOwnProperty.call(hostValue, 'providers')
            const hostProviders = hostHasProviders && hostValue.providers !== null && typeof hostValue.providers === 'object'
              ? hostValue.providers
              : {}
            const providers = hostHasProviders ? hostProviders : cached.providers
            if (Object.keys(hostCells).length === 0 && Object.keys(cached.cells).length > 0) {
              publishBook({ status: 'ready', cells: cached.cells, providers: cached.providers, offline: false, error: null })
              void flushBook()
            } else {
              publishBook({ status: 'ready', cells: hostCells, providers, offline: false, error: null })
              writeCache(hostCells, providers)
            }
          } else {
            const message = response !== null && response.error !== undefined ? response.error.message : null
            publishBook({ status: 'ready', cells: cached.cells, providers: cached.providers, offline: true, error: message })
          }
        } catch (error) {
          publishBook({
            status: 'ready',
            cells: cached.cells,
            providers: cached.providers,
            offline: true,
            error: error !== null && typeof error === 'object' && error.message !== undefined ? String(error.message) : String(error),
          })
        }
        return bookSnapshot
      })()
      return bookLoadPromise
    }

    let saveTimer = null

    /** Push the current book; a failure keeps the local copy authoritative. */
    async function flushBook() {
      const cells = bookSnapshot.cells
      const providers = bookSnapshot.providers
      try {
        const response = await requestBook('POST', { version: 1, cells, providers })
        if (response !== null && response.ok === true) {
          publishBook({ save: 'saved', offline: false, error: null })
          return
        }
        publishBook({
          save: 'failed',
          offline: true,
          error: response !== null && response.error !== undefined ? response.error.message : null,
        })
      } catch (error) {
        publishBook({
          save: 'failed',
          offline: true,
          error: error !== null && typeof error === 'object' && error.message !== undefined ? String(error.message) : String(error),
        })
      }
    }

    /** Queue one debounced save after a local change. */
    function queueSave() {
      writeCache(bookSnapshot.cells, bookSnapshot.providers)
      publishBook({ save: 'pending' })
      if (saveTimer !== null) window.clearTimeout(saveTimer)
      saveTimer = window.setTimeout(() => { saveTimer = null; void flushBook() }, 350)
    }

    function assignCell(symbol, cell) {
      const cells = Object.assign({}, bookSnapshot.cells)
      cells[symbol] = cell
      publishBook({ cells })
      queueSave()
    }

    function clearCell(symbol) {
      const cells = Object.assign({}, bookSnapshot.cells)
      delete cells[symbol]
      publishBook({ cells })
      queueSave()
    }

    // ---------------------------------------------------------------------
    // Catalog helpers over the shared per-session ModelDirectory snapshot.
    // ---------------------------------------------------------------------
    function orderedGroups(state) {
      const groups = Array.isArray(state.groups) ? state.groups : []
      const account = groups.filter(group => group.id === 'deepseek-account')
      const rest = groups.filter(group => group.id !== 'deepseek-account')
      return account.concat(rest)
    }

    /** The readable name of one provider: the user's own name first, the catalog's after. */
    function providerName(group, labels, t) {
      if (group === undefined || group === null) return ''
      const custom = labels !== undefined && labels !== null ? labels[group.id] : undefined
      if (typeof custom === 'string' && custom.trim() !== '') return custom.trim()
      return group.id === 'deepseek-account' ? t('provider.account') : group.name
    }

    /** The automatic note: provider name, a hyphen, then the model name. */
    function autoNote(group, model, labels, t) {
      const modelName = model === undefined || model === null || typeof model.name !== 'string' ? '' : model.name
      return `${providerName(group, labels, t)}-${modelName}`.slice(0, 80)
    }

    /**
     * Whether a stored note is one the book derives by itself: empty, the bare
     * model name, or the current automatic note. Only such notes follow a
     * provider rename; a note the user typed is never rewritten.
     */
    function noteIsAuto(note, group, modelId, labels, t) {
      if (typeof note !== 'string' || note === '') return true
      const models = group !== undefined && group !== null && Array.isArray(group.models) ? group.models : []
      const found = models.find(entry => entry.id === modelId)
      const modelName = found === undefined ? modelId : found.name
      return note === modelName || note === autoNote(group, found, labels, t)
    }

    /** Rename one provider for the whole book and follow it in the auto notes. */
    function setProviderLabel(group, label, state, t) {
      const providers = Object.assign({}, bookSnapshot.providers)
      const previous = providerName(group, providers, t)
      const trimmed = typeof label === 'string' ? label.trim().slice(0, 40) : ''
      if (trimmed === '') delete providers[group.id]
      else providers[group.id] = trimmed
      const next = providerName(group, providers, t)
      if (next === previous) {
        publishBook({ providers })
        queueSave()
        return
      }
      const cells = {}
      for (const [symbol, cell] of Object.entries(bookSnapshot.cells)) {
        if (cell.provider !== group.id) {
          cells[symbol] = cell
          continue
        }
        cells[symbol] = noteIsAuto(cell.note, group, cell.model, bookSnapshot.providers, t)
          ? Object.assign({}, cell, { note: autoNote(group, { name: modelNameOf(group, cell.model) }, providers, t) })
          : cell
      }
      publishBook({ cells, providers })
      queueSave()
    }

    /** A model name from the group's catalog list, falling back to the stored id. */
    function modelNameOf(group, modelId) {
      const models = group !== undefined && group !== null && Array.isArray(group.models) ? group.models : []
      const found = models.find(entry => entry.id === modelId)
      return found === undefined ? modelId : found.name
    }

    function findModel(state, provider, model) {
      const groups = Array.isArray(state.groups) ? state.groups : []
      for (const group of groups) {
        if (group.id !== provider) continue
        const models = Array.isArray(group.models) ? group.models : []
        for (const entry of models) {
          if (entry.id === model) return { group, model: entry }
        }
      }
      return undefined
    }

    function effortsOf(model) {
      const reasoning = model !== null && typeof model === 'object' ? model.reasoning : undefined
      if (reasoning === null || typeof reasoning !== 'object') return []
      return Array.isArray(reasoning.efforts) ? reasoning.efforts : []
    }

    /** 0 = natural state (no explicit effort), n = the n-th advertised level. */
    function levelIndex(cell, model) {
      if (cell === undefined || cell === null || !cell.effort) return 0
      const efforts = effortsOf(model)
      for (let index = 0; index < efforts.length; index += 1) {
        if (efforts[index].id === cell.effort) return index + 1
      }
      return 0
    }

    function levelName(t, index) {
      if (index <= 0) return t('level.natural')
      if (index === 1) return t('level.ground')
      if (index === 2) return t('level.first')
      if (index === 3) return t('level.second')
      return t('level.ionized')
    }

    function selectionOf(cell) {
      const selection = { provider: cell.provider, model: cell.model }
      if (cell.effort) selection.reasoningEffort = cell.effort
      return selection
    }

    function nextFreeSymbol(cells) {
      for (const element of ELEMENTS) {
        if (cells[element.symbol] === undefined) return element.symbol
      }
      return null
    }

    function firstAssignedSymbol(cells) {
      for (const element of ELEMENTS) {
        if (cells[element.symbol] !== undefined) return element.symbol
      }
      return null
    }

    /** Whether the catalog model already sits in some cell. */
    function isAssigned(cells, provider, model) {
      for (const symbol of Object.keys(cells)) {
        const cell = cells[symbol]
        if (cell.provider === provider && cell.model === model) return true
      }
      return false
    }

    /** Fill empty cells from the catalog order; never moves an existing element. */
    function autoFill(state, t) {
      const cells = Object.assign({}, bookSnapshot.cells)
      const labels = bookSnapshot.providers
      const assigned = new Set()
      for (const key of Object.keys(cells)) assigned.add(`${cells[key].provider}/${cells[key].model}`)
      let cursor = 0
      for (const group of orderedGroups(state)) {
        const models = Array.isArray(group.models) ? group.models : []
        for (const model of models) {
          const id = `${group.id}/${model.id}`
          if (assigned.has(id)) continue
          while (cursor < ELEMENTS.length && cells[ELEMENTS[cursor].symbol] !== undefined) cursor += 1
          if (cursor >= ELEMENTS.length) return
          cells[ELEMENTS[cursor].symbol] = { provider: group.id, model: model.id, note: autoNote(group, model, labels, t), effort: null }
          cursor += 1
        }
      }
      publishBook({ cells })
      queueSave()
    }

    /** Table order for region layout: rows top to bottom, then columns left to right. */
    const REGION_ORDER = ELEMENTS.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x))

    /**
     * Fill empty cells provider by provider: each catalog provider takes one
     * contiguous run of table order, so its elements form a single band rather
     * than interleaving with other providers. Run sizes follow how many models
     * the provider still lacks; occupied cells are skipped and nothing moves.
     */
    function autoFillByProvider(state, t) {
      const cells = Object.assign({}, bookSnapshot.cells)
      const labels = bookSnapshot.providers
      const plan = []
      for (const group of orderedGroups(state)) {
        const models = Array.isArray(group.models) ? group.models : []
        const pending = models.filter(model => !isAssigned(cells, group.id, model.id))
        if (pending.length > 0) plan.push({ group, models: pending })
      }
      if (plan.length === 0) return
      const free = REGION_ORDER.filter(element => cells[element.symbol] === undefined)
      let cursor = 0
      for (const entry of plan) {
        for (const model of entry.models) {
          if (cursor >= free.length) {
            publishBook({ cells })
            queueSave()
            return
          }
          const element = free[cursor]
          cursor += 1
          cells[element.symbol] = { provider: entry.group.id, model: model.id, note: autoNote(entry.group, model, labels, t), effort: null }
        }
      }
      publishBook({ cells })
      queueSave()
    }

    /** Empty every element but keep the provider names the user typed. */
    function clearAllCells() {
      publishBook({ cells: {} })
      queueSave()
    }

    function matchesQuery(element, cell, state, query) {
      if (query === '') return true
      const needle = query.toLowerCase()
      if (element.symbol.toLowerCase().includes(needle)) return true
      if (element.name.includes(needle)) return true
      if (cell === undefined) return false
      if ((cell.note || '').toLowerCase().includes(needle)) return true
      const found = findModel(state, cell.provider, cell.model)
      if (found === undefined) return false
      if (found.model.name.toLowerCase().includes(needle)) return true
      return found.group.name.toLowerCase().includes(needle)
    }

    // ---------------------------------------------------------------------
    // Markup
    // ---------------------------------------------------------------------
    const CSS = `
.pmp-root{position:relative;display:inline-flex;align-items:center}
.pmp-trigger{display:inline-flex;align-items:center;gap:6px;height:28px;max-width:360px;padding:0 7px 0 4px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;transition:background .12s ease}
.pmp-trigger:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.pmp-trigger[aria-expanded="true"]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.pmp-trigger:disabled{opacity:.5;cursor:default}
.pmp-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.pmp-sym{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:6px;font-weight:650;font-size:11px;line-height:1;color:var(--dsw-alias-label-primary);background:color-mix(in srgb, var(--pmp-cat, #8aa) 30%, transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--pmp-cat, #8aa) 55%, transparent)}
.pmp-sym.is-empty{color:var(--dsw-alias-label-secondary);background:transparent;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2)}
.pmp-caption{display:var(--dsh-composer-model-text-display, block);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:500}
.pmp-rings{display:var(--dsh-composer-model-text-display, flex);align-items:center;gap:2px;margin-left:1px}
.pmp-rings i{width:3px;height:3px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.pmp-spin{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:pmp-spin .8s linear infinite}
@keyframes pmp-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){.pmp-spin{animation:none}}
.pmp-panel{position:fixed;z-index:1200;display:flex;flex-direction:column;border-radius:14px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);box-shadow:0 20px 60px rgba(0,0,0,.28);overflow:hidden;font-size:12px}
.pmp-head{flex:none;display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap;row-gap:6px}
.pmp-title{font-size:12px;font-weight:600;letter-spacing:.02em;white-space:nowrap}
.pmp-search{flex:1;min-width:80px;height:26px;padding:0 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none}
.pmp-search:focus{border-color:var(--dsw-alias-brand-primary)}
.pmp-btn{height:26px;padding:0 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.pmp-btn:hover{background:var(--dsw-alias-bg-layer-1)}
.pmp-btn[aria-pressed="true"]{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);border-color:var(--dsw-alias-brand-primary)}
.pmp-btn:disabled{opacity:.5;cursor:default}
.pmp-body{flex:1;display:flex;min-height:0}
.pmp-gridwrap{flex:1;min-width:0;overflow:auto;padding:12px}
.pmp-grid{display:grid;grid-template-columns:repeat(18, 34px);grid-template-rows:repeat(7, 34px) 12px repeat(2, 34px);gap:3px}
.pmp-cell{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:2px 1px;border:0;border-radius:6px;background:color-mix(in srgb, var(--pmp-cat, #7a8) 14%, transparent);color:var(--dsw-alias-label-primary);cursor:pointer;font:inherit;overflow:hidden;box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--pmp-cat, #7a8) 35%, transparent)}
.pmp-cell .z{position:absolute;top:1px;left:2px;font-size:6px;line-height:1;color:var(--dsw-alias-label-secondary);opacity:.85}
.pmp-cell .s{font-size:11px;font-weight:650;line-height:1}
.pmp-cell .n{max-width:100%;font-size:7px;line-height:1.1;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pmp-cell .r{display:flex;gap:1px;margin-top:1px}
.pmp-cell .r i{width:2px;height:2px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.pmp-cell.is-empty{background:transparent;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1);opacity:.62}
.pmp-cell:hover{box-shadow:inset 0 0 0 1.5px var(--dsw-alias-brand-primary)}
.pmp-cell.is-current{box-shadow:inset 0 0 0 2px var(--dsw-alias-brand-primary)}
.pmp-cell.is-dim{opacity:.16}
.pmp-cell.is-unavailable{filter:saturate(.2);opacity:.4}
.pmp-cell:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.pmp-inspector{flex:none;width:266px;border-left:1px solid var(--dsw-alias-border-l1);padding:12px;display:flex;flex-direction:column;gap:9px;overflow:auto}
.pmp-row{display:flex;flex-direction:column;gap:4px}
.pmp-label{font-size:10px;font-weight:600;letter-spacing:.05em;color:var(--dsw-alias-label-secondary)}
.pmp-select,.pmp-input{height:28px;padding:0 6px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none}
.pmp-input:focus,.pmp-select:focus{border-color:var(--dsw-alias-brand-primary)}
.pmp-levels{display:flex;gap:4px;flex-wrap:wrap}
.pmp-level{height:26px;min-width:26px;padding:0 6px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;cursor:pointer;display:inline-flex;align-items:center;gap:3px}
.pmp-level[aria-pressed="true"]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);background:color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)}
.pmp-actions{display:flex;gap:6px;flex-wrap:wrap}
.pmp-rail{display:flex;gap:10px;align-items:stretch;min-height:138px}
.pmp-rail-track{position:relative;flex:none;width:30px;height:138px;border-radius:999px;background:linear-gradient(to top, color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, transparent), color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1);cursor:pointer;touch-action:none;outline:none}
.pmp-rail-track:focus-visible{box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1), 0 0 0 2px var(--dsw-alias-brand-primary)}
.pmp-rail-track[aria-disabled="true"]{opacity:.45;cursor:default}
.pmp-rail-fill{position:absolute;left:50%;bottom:0;width:3px;margin-left:-1.5px;border-radius:2px;background:linear-gradient(to top, color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, transparent), var(--dsw-alias-brand-primary));transition:height .18s ease}
.pmp-rail-notch{position:absolute;left:50%;width:20px;height:2px;margin-left:-10px;margin-top:-1px;padding:0;border:0;border-radius:1px;background:color-mix(in srgb, var(--dsw-alias-label-secondary) 40%, transparent);cursor:pointer}
.pmp-rail-notch.is-on{background:var(--dsw-alias-brand-primary)}
.pmp-rail-notch:hover{height:3px;background:var(--dsw-alias-brand-primary)}
.pmp-rail-thumb{position:absolute;left:50%;width:14px;height:14px;margin-left:-7px;margin-top:-7px;pointer-events:none;transition:top .16s cubic-bezier(.2,.8,.2,1)}
.pmp-rail-core{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:var(--dsw-alias-brand-primary);box-shadow:0 0 10px color-mix(in srgb, var(--dsw-alias-brand-primary) 75%, transparent)}
.pmp-orbit{position:absolute;left:50%;top:50%;border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, transparent);border-radius:50%;transform:translate(-50%,-50%);animation:pmp-orbit 3.6s linear infinite}
.pmp-orbit::after{content:"";position:absolute;top:-2px;left:50%;width:3px;height:3px;margin-left:-1.5px;border-radius:50%;background:var(--dsw-alias-brand-primary);box-shadow:0 0 6px var(--dsw-alias-brand-primary)}
@keyframes pmp-orbit{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}
.pmp-rail.is-pulse .pmp-rail-thumb{animation:pmp-settle .34s ease-out}
@keyframes pmp-settle{0%{filter:brightness(1)}40%{filter:brightness(1.35)}100%{filter:brightness(1)}}
@media (prefers-reduced-motion: reduce){.pmp-orbit{animation:none}.pmp-rail-fill,.pmp-rail-thumb{transition:none}.pmp-rail.is-pulse .pmp-rail-thumb{animation:none}}
.pmp-rail-readout{display:flex;flex-direction:column;gap:3px;justify-content:flex-start;min-width:0}
.pmp-rail-name{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap}
.pmp-rail-detail{font-size:11px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px}
.pmp-rail-hint{font-size:10px;color:var(--dsw-alias-label-secondary);line-height:1.4;max-width:150px;margin-top:auto}
.pmp-chip{display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:7px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px}
.pmp-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;border-top:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-size:11px}
.pmp-list{flex:1;min-width:0;overflow:auto;padding:8px}
.pmp-group{display:flex;flex-direction:column;gap:2px;margin-bottom:10px}
.pmp-grouphead{font-size:10px;font-weight:600;letter-spacing:.05em;color:var(--dsw-alias-label-secondary);padding:2px 6px}
.pmp-item{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:7px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer;width:100%}
.pmp-item:hover{background:var(--dsw-alias-bg-layer-2)}
.pmp-item.is-current{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent)}
.pmp-item .meta{color:var(--dsw-alias-label-secondary);font-size:11px;margin-left:auto;white-space:nowrap;padding-left:8px}
.pmp-err{color:var(--dsw-alias-state-error-primary)}
.pmp-empty{padding:18px 10px;color:var(--dsw-alias-label-secondary);font-size:12px;text-align:center}
.pmp-menu{position:relative;flex:none}
.pmp-menupop{position:absolute;top:100%;right:0;margin-top:4px;min-width:136px;padding:4px;border-radius:9px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);box-shadow:0 12px 32px rgba(0,0,0,.24);display:flex;flex-direction:column;gap:1px;z-index:4}
.pmp-menuitem{height:26px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}
.pmp-menuitem:hover{background:var(--dsw-alias-bg-layer-2)}
.pmp-menuitem:disabled{opacity:.5;cursor:default}
.pmp-btn.is-danger{border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, transparent);color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent)}
.pmp-inline{display:flex;align-items:center;gap:6px}
.pmp-inline .pmp-input{flex:1;min-width:0}
  `

    /**
     * One element cell.
     * @returns the grid button.
     */
    function ElementCell(props) {
      const { element, cell, state, t, current, query, focused, editMode, onPick, onMove } = props
      const found = cell === undefined ? undefined : findModel(state, cell.provider, cell.model)
      const available = cell !== undefined && found !== undefined
      const isCurrent = current !== undefined && cell !== undefined
        && current.provider === cell.provider && current.model === cell.model
      const dim = query !== '' && !matchesQuery(element, cell, state, query)
      const title = `${element.z} ${element.symbol} ${element.name} · ${cell === undefined
        ? t('cell.empty')
        : `${cell.note || (found === undefined ? cell.model : found.model.name)}${available ? '' : ` (${t('error.unmapped')})`}`}`
      const className = ['pmp-cell']
      if (cell === undefined) className.push('is-empty')
      if (isCurrent) className.push('is-current')
      if (dim) className.push('is-dim')
      if (cell !== undefined && !available) className.push('is-unavailable')
      const level = available ? levelIndex(cell, found.model) : 0
      const rings = []
      for (let index = 0; index < Math.min(level, 4); index += 1) rings.push(h('i', { key: index }))
      return h('button', {
        type: 'button',
        className: className.join(' '),
        style: { gridColumn: element.x, gridRow: element.y, '--pmp-cat': CATEGORY_COLOR[element.category] },
        'data-pmp-sym': element.symbol,
        tabIndex: focused ? 0 : -1,
        'aria-label': title,
        'aria-pressed': isCurrent ? true : undefined,
        title,
        onClick: () => onPick(element),
        onKeyDown: (event) => {
          if (event.key === 'ArrowRight') { event.preventDefault(); onMove(element, 1, 0) }
          else if (event.key === 'ArrowLeft') { event.preventDefault(); onMove(element, -1, 0) }
          else if (event.key === 'ArrowDown') { event.preventDefault(); onMove(element, 0, 1) }
          else if (event.key === 'ArrowUp') { event.preventDefault(); onMove(element, 0, -1) }
          else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPick(element) }
          else if (event.key === 'e' || event.key === 'E') { event.preventDefault(); props.onEdit(element) }
        },
      }, [
        h('span', { key: 'z', className: 'z' }, String(element.z)),
        h('span', { key: 's', className: 's' }, element.symbol),
        cell === undefined ? null : h('span', { key: 'n', className: 'n' }, cell.note || (found === undefined ? cell.model : found.model.name)),
        rings.length === 0 ? null : h('span', { key: 'r', className: 'r' }, rings),
        editMode ? h('span', { key: 'edit', className: 'z', style: { left: 'auto', right: '2px' } }, '\u270E') : null,
      ])
    }

    /**
     * Vertical excitation rail: drag the electron up and down, and it settles on
     * one of the levels the model actually advertises. The rail is rebuilt from
     * that level list, so a model with two levels shows three stops (natural plus
     * two), and a model without reasoning metadata shows a static chip.
     * @returns the rail and its readout.
     */
    function EnergyRail(props) {
      const { count, index, labelFor, detailFor, hint, disabled, t, onPick } = props
      const [drag, setDrag] = React.useState(null)
      const [pulse, setPulse] = React.useState(0)
      const trackRef = React.useRef(null)
      const TRACK_HEIGHT = 138
      const THUMB_INSET = 13
      const SPAN = TRACK_HEIGHT - THUMB_INSET * 2

      React.useEffect(() => {
        if (pulse === 0) return undefined
        const timer = window.setTimeout(() => setPulse(0), 380)
        return () => window.clearTimeout(timer)
      }, [pulse])

      if (count <= 1) {
        return h('div', { className: 'pmp-rail' }, [
          h('div', { key: 'static', style: { display: 'flex', flexDirection: 'column', gap: '6px', justifyContent: 'center' } }, [
            h('span', { key: 'chip', className: 'pmp-chip' }, labelFor(0)),
            h('span', { key: 'hint', className: 'pmp-rail-hint' }, hint === undefined ? t('level.naturalHint') : hint),
          ]),
        ])
      }

      const rawFrom = (event) => {
        const node = trackRef.current
        if (node === null) return 0
        const rect = node.getBoundingClientRect()
        if (rect.height <= 0) return 0
        const ratio = 1 - (event.clientY - rect.top) / rect.height
        return Math.max(0, Math.min(count - 1, ratio * (count - 1)))
      }
      const topOf = (value) => `${THUMB_INSET + (1 - (value / (count - 1))) * SPAN}px`
      const visual = drag === null ? index : drag
      const active = Math.max(0, Math.min(count - 1, Math.round(visual)))
      const orbits = []
      for (let orbit = 1; orbit <= Math.min(Math.ceil(visual), 3); orbit += 1) {
        const size = 20 + orbit * 10
        orbits.push(h('span', {
          key: orbit, className: 'pmp-orbit',
          style: { width: size, height: size, animationDelay: `${-orbit * 0.9}s` },
        }))
      }
      const notches = []
      for (let stop = 0; stop < count; stop += 1) {
        notches.push(h('button', {
          key: `n${stop}`,
          type: 'button',
          className: stop <= active ? 'pmp-rail-notch is-on' : 'pmp-rail-notch',
          style: { top: topOf(stop) },
          title: labelFor(stop),
          'aria-label': labelFor(stop),
          tabIndex: -1,
          onPointerDown: (event) => { event.stopPropagation() },
          onClick: (event) => {
            event.stopPropagation()
            if (disabled || stop === index) return
            onPick(stop)
            setPulse((value) => value + 1)
          },
        }))
      }
      return h('div', { className: pulse > 0 ? 'pmp-rail is-pulse' : 'pmp-rail' }, [
        h('div', {
          key: 'track',
          ref: trackRef,
          className: 'pmp-rail-track',
          role: 'slider',
          tabIndex: disabled ? -1 : 0,
          'aria-orientation': 'vertical',
          'aria-valuemin': 0,
          'aria-valuemax': count - 1,
          'aria-valuenow': active,
          'aria-valuetext': labelFor(active),
          'aria-disabled': disabled === true ? true : undefined,
          style: { height: `${TRACK_HEIGHT}px` },
          onPointerDown: (event) => {
            if (disabled) return
            event.preventDefault()
            try { event.currentTarget.setPointerCapture(event.pointerId) } catch (_noCapture) { /* older engines */ }
            setDrag(rawFrom(event))
          },
          onPointerMove: (event) => {
            if (drag === null) return
            setDrag(rawFrom(event))
          },
          onPointerUp: () => {
            if (drag === null) return
            const nearest = Math.max(0, Math.min(count - 1, Math.round(drag)))
            setDrag(null)
            setPulse((value) => value + 1)
            if (nearest !== index) onPick(nearest)
          },
          onPointerCancel: () => { setDrag(null) },
          onKeyDown: (event) => {
            if (disabled) return
            let next = active
            if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = Math.min(count - 1, active + 1)
            else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = Math.max(0, active - 1)
            else if (event.key === 'Home') next = 0
            else if (event.key === 'End') next = count - 1
            else return
            event.preventDefault()
            if (next === index) return
            onPick(next)
            setPulse((value) => value + 1)
          },
        }, [
          h('span', { key: 'fill', className: 'pmp-rail-fill', style: { height: `${(visual / (count - 1)) * 100}%` } }),
        ].concat(notches, [
          h('span', { key: 'thumb', className: 'pmp-rail-thumb', style: { top: topOf(visual) } },
            [h('span', { key: 'core', className: 'pmp-rail-core' })].concat(orbits)),
        ])),
        h('div', { key: 'readout', className: 'pmp-rail-readout' }, [
          h('span', { key: 'name', className: 'pmp-rail-name' }, labelFor(active)),
          h('span', { key: 'detail', className: 'pmp-rail-detail' }, detailFor(active)),
          h('span', { key: 'hint', className: 'pmp-rail-hint' }, hint === undefined ? t('level.hint') : hint),
        ]),
      ])
    }

    /**
     * Provider/model/note/energy editor for one element. The note follows the
     * automatic "provider name - model name" until the user types in it, and the
     * provider name can be renamed for the whole book right here.
     * @returns the inspector form.
     */
    function CellEditor(props) {
      const { symbol, cell, groups, labels, t, onApply, onClear, onDone } = props
      const labelMap = labels === undefined || labels === null ? {} : labels
      const element = ELEMENT_BY_SYMBOL.get(symbol)
      const firstGroup = groups[0]
      const [provider, setProvider] = React.useState(cell === undefined ? (firstGroup === undefined ? '' : firstGroup.id) : cell.provider)
      const group = groups.find(entry => entry.id === provider) || firstGroup
      const models = group !== undefined && Array.isArray(group.models) ? group.models : []
      const [model, setModel] = React.useState(cell === undefined ? (models[0] === undefined ? '' : models[0].id) : cell.model)
      // A saved element may point at a model this provider no longer lists:
      // show and submit the first real option instead of a stale id.
      const knownModel = models.some(entry => entry.id === model) ? model : (models[0] === undefined ? '' : models[0].id)
      const selectedModel = models.find(entry => entry.id === knownModel) || models[0]
      const efforts = effortsOf(selectedModel)
      // null means the note is still automatic and follows provider name + model name.
      const [noteDraft, setNoteDraft] = React.useState(cell === undefined || noteIsAuto(cell.note, group, cell.model, labelMap, t)
        ? null
        : cell.note)
      const [labelDraft, setLabelDraft] = React.useState(group === undefined || labelMap[group.id] === undefined ? '' : labelMap[group.id])
      const [effort, setEffort] = React.useState(cell === undefined || !cell.effort ? '' : cell.effort)
      const [dirty, setDirty] = React.useState(false)

      const effectiveEffort = efforts.some(entry => entry.id === effort) ? effort : ''
      const canApply = group !== undefined && knownModel !== ''
      const draftName = labelDraft.trim()
      const effectiveLabels = group === undefined || draftName === ''
        ? labelMap
        : Object.assign({}, labelMap, { [group.id]: draftName })
      const automaticNote = autoNote(group, selectedModel, effectiveLabels, t)
      const shownNote = noteDraft === null ? automaticNote : noteDraft
      const storedLabel = group === undefined || labelMap[group.id] === undefined ? '' : labelMap[group.id]

      const apply = () => {
        if (!canApply) return
        const typed = shownNote.trim()
        onApply(symbol, {
          provider: group.id,
          model: knownModel,
          note: (typed === '' ? automaticNote : typed).slice(0, 80),
          effort: effectiveEffort === '' ? null : effectiveEffort,
        }, draftName === storedLabel ? null : draftName)
        setDirty(false)
      }

      const railCount = efforts.length + 1
      const railIndex = effectiveEffort === ''
        ? 0
        : Math.max(0, efforts.findIndex(entry => entry.id === effectiveEffort) + 1)

      return h('div', { className: 'pmp-row', style: { gap: '9px' } }, [
        h('div', { key: 'head', style: { display: 'flex', alignItems: 'baseline', gap: '6px' } }, [
          h('span', { key: 'sym', style: { fontSize: '18px', fontWeight: 700 } }, element === undefined ? symbol : element.symbol),
          h('span', { key: 'nm', className: 'pmp-label' }, element === undefined ? '' : element.name),
          h('span', { key: 'z', className: 'pmp-label', style: { marginLeft: 'auto' } }, element === undefined ? '' : `#${element.z}`),
        ]),
        h('label', { key: 'p', className: 'pmp-row' }, [
          h('span', { key: 'l', className: 'pmp-label' }, t('panel.provider')),
          h('select', {
            key: 's',
            className: 'pmp-select',
            value: group === undefined ? '' : group.id,
            onChange: (event) => {
              const next = groups.find(entry => entry.id === event.target.value)
              setProvider(event.target.value)
              const nextModels = next !== undefined && Array.isArray(next.models) ? next.models : []
              setModel(nextModels[0] === undefined ? '' : nextModels[0].id)
              setEffort('')
              setLabelDraft(next !== undefined && labelMap[next.id] !== undefined ? labelMap[next.id] : '')
              setDirty(true)
            },
          }, groups.map(entry => h('option', { key: entry.id, value: entry.id }, providerName(entry, labelMap, t)))),
        ]),
        h('label', { key: 'pn', className: 'pmp-row' }, [
          h('span', { key: 'l', className: 'pmp-label' }, t('panel.providerName')),
          h('input', {
            key: 'i',
            className: 'pmp-input',
            type: 'text',
            maxLength: 40,
            value: labelDraft,
            placeholder: group === undefined ? '' : providerName(group, {}, t),
            onChange: (event) => { setLabelDraft(event.target.value); setDirty(true) },
          }),
        ]),
        h('label', { key: 'm', className: 'pmp-row' }, [
          h('span', { key: 'l', className: 'pmp-label' }, t('panel.model')),
          h('select', {
            key: 's',
            className: 'pmp-select',
            value: knownModel,
            onChange: (event) => { setModel(event.target.value); setEffort(''); setDirty(true) },
          }, models.map(entry => h('option', { key: entry.id, value: entry.id }, entry.name))),
        ]),
        h('label', { key: 'n', className: 'pmp-row' }, [
          h('span', { key: 'l', className: 'pmp-label' },
            noteDraft === null ? `${t('panel.note')} · ${t('panel.noteAuto')}` : t('panel.note')),
          h('div', { key: 'r', className: 'pmp-inline' }, [
            h('input', {
              key: 'i',
              className: 'pmp-input',
              type: 'text',
              maxLength: 80,
              value: shownNote,
              placeholder: t('panel.note'),
              onChange: (event) => { setNoteDraft(event.target.value); setDirty(true) },
              onKeyDown: (event) => { if (event.key === 'Enter') apply() },
            }),
            noteDraft === null ? null : h('button', {
              key: 'auto',
              type: 'button',
              className: 'pmp-btn',
              title: t('panel.noteAuto'),
              onClick: () => { setNoteDraft(null); setDirty(true) },
            }, t('panel.noteAuto')),
          ]),
        ]),
        h('div', { key: 'e', className: 'pmp-row' }, [
          h('span', { key: 'l', className: 'pmp-label' }, t('panel.energy')),
          h(EnergyRail, {
            key: 'b',
            count: railCount,
            index: railIndex,
            t,
            labelFor: (stop) => levelName(t, stop),
            detailFor: (stop) => (stop <= 0 ? t('level.naturalHint') : efforts[stop - 1].name),
            onPick: (stop) => { setEffort(stop <= 0 ? '' : efforts[stop - 1].id); setDirty(true) },
          }),
        ]),
        h('div', { key: 'a', className: 'pmp-actions' }, [
          h('button', {
            key: 'apply', type: 'button', className: 'pmp-btn', 'aria-pressed': dirty ? true : false, disabled: !canApply, onClick: apply,
          }, t('panel.apply')),
          cell === undefined ? null : h('button', {
            key: 'clear', type: 'button', className: 'pmp-btn', onClick: () => onClear(symbol),
          }, t('panel.clear')),
          h('button', { key: 'done', type: 'button', className: 'pmp-btn', onClick: onDone }, t('panel.done')),
        ]),
      ])
    }

    // ---------------------------------------------------------------------
    // The seat
    // ---------------------------------------------------------------------
    function Seat(props) {
      const t = makeTranslator(props.t)
      const directory = props.directory === undefined || props.directory === null ? NO_OP_STORE : props.directory
      const select = props.select
      const load = props.load
      const available = props.available !== false
      const locked = props.locked === true

      const state = useSyncExternalStore(
        React.useCallback((notify) => directory.subscribe(notify), [directory]),
        React.useCallback(() => directory.getSnapshot(), [directory]),
      )
      const book = useSyncExternalStore(subscribeBook, getBook)

      const [open, setOpen] = React.useState(false)
      const [editMode, setEditMode] = React.useState(false)
      const [query, setQuery] = React.useState('')
      const [focusSymbol, setFocusSymbol] = React.useState('H')
      const [editing, setEditing] = React.useState(null)
      const [layout, setLayout] = React.useState(null)
      const [notice, setNotice] = React.useState(null)
      const [applied, setApplied] = React.useState(null)
      const [menuOpen, setMenuOpen] = React.useState(false)
      const [confirmClear, setConfirmClear] = React.useState(false)
      const triggerRef = React.useRef(null)
      const panelRef = React.useRef(null)
      const searchRef = React.useRef(null)
      const menuRef = React.useRef(null)

      const current = state.current
      const currentKey = current === null ? '' : `${current.provider}/${current.model}`
      const currentElement = React.useMemo(() => {
        if (current === null) return undefined
        for (const element of ELEMENTS) {
          const cell = book.cells[element.symbol]
          if (cell !== undefined && cell.provider === current.provider && cell.model === current.model) return element
        }
        return undefined
      }, [currentKey, book.cells])

      const groups = orderedGroups(state)
      const currentEntry = current === null ? undefined : findModel(state, current.provider, current.model)
      const currentCell = currentElement === undefined ? undefined : book.cells[currentElement.symbol]
      const shownModel = currentElement === undefined
        ? (currentEntry === undefined ? undefined : currentEntry.model)
        : (findModel(state, currentCell.provider, currentCell.model) || {}).model
      const caption = currentElement === undefined
        ? (currentEntry === undefined ? t('trigger.pick') : currentEntry.model.name)
        : (currentCell.note || (shownModel === undefined ? currentCell.model : shownModel.name))
      const shownLevel = currentElement === undefined ? 0 : levelIndex(currentCell, shownModel)
      const busy = state.status === 'selecting' || state.pending !== null

      React.useEffect(() => {
        if (!available) return
        try {
          if (typeof load === 'function') load()
        } catch (_loadFailed) {
          // The directory store carries the failure.
        }
        void ensureBook()
      }, [available])

      React.useEffect(() => {
        if (applied === null) return undefined
        const timer = window.setTimeout(() => setApplied(null), 1800)
        return () => window.clearTimeout(timer)
      }, [applied])

      const flashApplied = () => { setApplied(t('applied')) }

      React.useEffect(() => {
        if (!menuOpen) return undefined
        const onDown = (event) => {
          const menu = menuRef.current
          if (menu !== null && menu.contains(event.target)) return
          setMenuOpen(false)
        }
        document.addEventListener('mousedown', onDown)
        return () => { document.removeEventListener('mousedown', onDown) }
      }, [menuOpen])

      // A destructive clear asks for a second click, then forgets the question.
      React.useEffect(() => {
        if (!confirmClear) return undefined
        const timer = window.setTimeout(() => setConfirmClear(false), 4000)
        return () => { window.clearTimeout(timer) }
      }, [confirmClear])

      React.useEffect(() => {
        if (open) return
        setMenuOpen(false)
        setConfirmClear(false)
      }, [open])

      const runFill = (mode) => {
        setMenuOpen(false)
        setNotice(null)
        if (mode === 'provider') autoFillByProvider(state, t)
        else autoFill(state, t)
      }

      const askClear = () => {
        setNotice(null)
        if (!confirmClear) {
          setConfirmClear(true)
          return
        }
        setConfirmClear(false)
        clearAllCells()
        setEditing(null)
        setNotice(t('cleared'))
      }

      const measure = React.useCallback(() => {
        const element = triggerRef.current
        if (element === null) return
        const rect = element.getBoundingClientRect()
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        const width = Math.min(Math.max(viewportWidth - 24, 320), 968)
        const height = Math.min(Math.max(viewportHeight - 80, 320), 620)
        const left = Math.max(12, Math.min(rect.left, viewportWidth - width - 12))
        const above = rect.top > height + 24
        const top = above
          ? Math.max(12, rect.top - height - 8)
          : Math.min(viewportHeight - height - 12, rect.bottom + 8)
        setLayout({ left, top, width, height, narrow: width < 760 })
      }, [])

      React.useLayoutEffect(() => {
        if (!open) return undefined
        measure()
        const update = () => measure()
        window.addEventListener('resize', update)
        window.addEventListener('scroll', update, true)
        return () => {
          window.removeEventListener('resize', update)
          window.removeEventListener('scroll', update, true)
        }
      }, [open, measure])

      React.useEffect(() => {
        if (!open) return undefined
        const onDown = (event) => {
          const panel = panelRef.current
          const trigger = triggerRef.current
          if (panel !== null && panel.contains(event.target)) return
          if (trigger !== null && trigger.contains(event.target)) return
          setOpen(false)
        }
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          setOpen(false)
          if (triggerRef.current !== null) triggerRef.current.focus()
        }
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('mousedown', onDown)
          document.removeEventListener('keydown', onKey)
        }
      }, [open])

      const openPanel = () => {
        if (locked || !available) return
        setNotice(null)
        const preferred = currentElement !== undefined ? currentElement.symbol : (firstAssignedSymbol(book.cells) || 'H')
        setFocusSymbol(preferred)
        setOpen(true)
        void ensureBook()
        try {
          if (typeof load === 'function') load()
        } catch (_loadFailed) {
          // Surfaced in the directory store.
        }
      }

      const closePanel = () => {
        setOpen(false)
        if (triggerRef.current !== null) triggerRef.current.focus()
      }

      const choose = async (cell) => {
        if (typeof select !== 'function') return
        setNotice(null)
        let result
        try {
          result = await select(selectionOf(cell))
        } catch (error) {
          setNotice(`${t('error.select')}: ${error !== null && typeof error === 'object' && error.message !== undefined ? error.message : String(error)}`)
          return
        }
        if (result !== undefined && result !== null && result.ok === false) {
          const message = result.error !== undefined && result.error !== null ? result.error.message : ''
          setNotice(`${t('error.select')}: ${message}`)
          return
        }
        // Applying a model deliberately leaves the table open: the user closes it
        // by clicking outside, pressing Escape, or clicking the seat again.
        flashApplied()
      }

      const pickElement = (element) => {
        const cell = book.cells[element.symbol]
        if (editMode || cell === undefined) {
          setEditMode(true)
          setEditing(element.symbol)
          return
        }
        const found = findModel(state, cell.provider, cell.model)
        if (found === undefined) {
          setNotice(`${t('error.unmapped')} (${element.symbol})`)
          return
        }
        void choose(cell)
      }

      const moveFocus = (element, dx, dy) => {
        const exact = ELEMENTS.find(entry => entry.x === element.x + dx && entry.y === element.y + dy)
        let next = exact
        if (next === undefined) {
          // The f-block separation leaves a gap at group 3; walk past it in the
          // pressed direction, nearest cell first.
          const candidates = ELEMENTS.filter(entry => Math.sign(entry.y - element.y) === dy)
            .filter(entry => dy !== 0 || Math.sign(entry.x - element.x) === dx)
            .sort((a, b) => (Math.abs(a.y - element.y) * 100 + Math.abs(a.x - element.x))
              - (Math.abs(b.y - element.y) * 100 + Math.abs(b.x - element.x)))
          next = candidates[0]
        }
        if (next === undefined) return
        setFocusSymbol(next.symbol)
        const node = panelRef.current === null ? null : panelRef.current.querySelector(`[data-pmp-sym="${next.symbol}"]`)
        if (node !== null) node.focus()
      }

      const setCellEnergy = (cell, index) => {
        if (currentElement === undefined) return
        const found = findModel(state, cell.provider, cell.model)
        const efforts = found === undefined ? [] : effortsOf(found.model)
        const effort = index <= 0 || efforts[index - 1] === undefined ? null : efforts[index - 1].id
        const next = { provider: cell.provider, model: cell.model, note: cell.note, effort }
        assignCell(currentElement.symbol, next)
        // Adjusting the level keeps the table open: the user is tuning, not picking.
        void choose(next)
      }

      const applyCell = (symbol, cell, labelChange) => {
        if (labelChange !== null && labelChange !== undefined) {
          const target = groups.find(entry => entry.id === cell.provider)
          if (target !== undefined) setProviderLabel(target, labelChange, state, t)
        }
        assignCell(symbol, cell)
        setEditing(null)
        const found = findModel(state, cell.provider, cell.model)
        if (found === undefined) {
          setNotice(`${t('error.unmapped')} (${symbol})`)
          return
        }
        void choose(cell)
      }

      const clearEditing = (symbol) => {
        clearCell(symbol)
        setEditing(null)
      }

      const statusText = (() => {
        if (notice !== null) return notice
        if (applied !== null) return applied
        if (state.error !== undefined && state.error !== null) return `${t('error.select')}: ${String(state.error)}`
        if (book.status === 'loading') return t('book.loading')
        if (book.save === 'pending') return t('save.pending')
        if (book.save === 'failed' || book.offline) return t('save.local')
        return t('save.saved')
      })()

      const panel = open && layout !== null ? h('div', {
        ref: panelRef,
        className: 'pmp-panel',
        role: 'dialog',
        'aria-modal': false,
        'aria-label': t('panel.title'),
        style: { left: layout.left, top: layout.top, width: layout.width, height: layout.height },
      }, [
        h('div', { key: 'head', className: 'pmp-head' }, [
          h('span', { key: 't', className: 'pmp-title' }, t('panel.title')),
          h('input', {
            key: 'q',
            ref: searchRef,
            className: 'pmp-search',
            type: 'search',
            value: query,
            placeholder: t('panel.search'),
            onChange: (event) => setQuery(event.target.value),
            onKeyDown: (event) => {
              if (event.key !== 'Enter') return
              const hit = ELEMENTS.find(element => matchesQuery(element, book.cells[element.symbol], state, query)
                && book.cells[element.symbol] !== undefined)
              if (hit !== undefined) {
                setQuery('')
                pickElement(hit)
              }
            },
          }),
          h('button', {
            key: 'edit',
            type: 'button',
            className: 'pmp-btn',
            'aria-pressed': editMode ? true : false,
            onClick: () => { setEditMode(!editMode); setEditing(null) },
          }, editMode ? t('panel.editOn') : t('panel.edit')),
          h('div', { key: 'fill', ref: menuRef, className: 'pmp-menu' }, [
            h('button', {
              key: 'b',
              type: 'button',
              className: 'pmp-btn',
              'aria-haspopup': 'menu',
              'aria-expanded': menuOpen ? 'true' : 'false',
              disabled: groups.length === 0,
              onClick: () => { setMenuOpen(!menuOpen); setConfirmClear(false) },
            }, `${t('panel.layout')} \u25BE`),
            menuOpen ? h('div', { key: 'pop', className: 'pmp-menupop', role: 'menu' }, [
              h('button', {
                key: 'seq', type: 'button', role: 'menuitem', className: 'pmp-menuitem',
                disabled: groups.length === 0, onClick: () => runFill('sequential'),
              }, t('panel.layoutSequential')),
              h('button', {
                key: 'byp', type: 'button', role: 'menuitem', className: 'pmp-menuitem',
                disabled: groups.length === 0, onClick: () => runFill('provider'),
              }, t('panel.layoutByProvider')),
            ]) : null,
          ]),
          h('button', {
            key: 'clear',
            type: 'button',
            className: confirmClear ? 'pmp-btn is-danger' : 'pmp-btn',
            disabled: Object.keys(book.cells).length === 0,
            title: t('panel.clearAllHint'),
            onClick: askClear,
          }, confirmClear ? t('panel.clearAllConfirm') : t('panel.clearAll')),
          h('button', { key: 'close', type: 'button', className: 'pmp-btn', onClick: closePanel }, t('panel.close')),
        ]),
        h('div', { key: 'body', className: 'pmp-body' }, layout.narrow
          ? h('div', { key: 'list', className: 'pmp-list' }, editing === null
            ? renderList()
            : h(CellEditor, {
              key: editing,
              symbol: editing,
              cell: book.cells[editing],
              groups,
              labels: book.providers,
              t,
              onApply: applyCell,
              onClear: clearEditing,
              onDone: () => setEditing(null),
            }))
          : [
            h('div', { key: 'gridwrap', className: 'pmp-gridwrap' },
              h('div', { key: 'grid', className: 'pmp-grid' }, ELEMENTS.map(element => h(ElementCell, {
                key: element.symbol,
                element,
                cell: book.cells[element.symbol],
                state,
                t,
                current: current === null ? undefined : current,
                query,
                focused: focusSymbol === element.symbol,
                editMode,
                onPick: pickElement,
                onEdit: (entry) => { setEditMode(true); setEditing(entry.symbol) },
                onMove: moveFocus,
              })))),
            h('div', { key: 'inspector', className: 'pmp-inspector' }, editing === null
              ? [
                h('div', { key: 'cur', className: 'pmp-row' }, [
                  h('span', { key: 'l', className: 'pmp-label' }, t('panel.current')),
                  h('span', { key: 'v' }, current === null
                    ? t('panel.unsaved')
                    : `${current.provider} / ${current.model}`),
                ]),
                currentElement === undefined || currentCell === undefined
                  ? h('div', { key: 'hint', className: 'pmp-empty' }, groups.length === 0 ? t('panel.empty') : t('panel.listTitle'))
                  : [
                    h('div', { key: 'el', style: { display: 'flex', alignItems: 'baseline', gap: '6px' } }, [
                      h('span', { key: 's', style: { fontSize: '18px', fontWeight: 700 } }, currentElement.symbol),
                      h('span', { key: 'n', className: 'pmp-label' }, currentElement.name),
                      h('span', { key: 'z', className: 'pmp-label', style: { marginLeft: 'auto' } }, `#${currentElement.z}`),
                    ]),
                    h('div', { key: 'note', className: 'pmp-row' }, [
                      h('span', { key: 'l', className: 'pmp-label' }, t('panel.note')),
                      h('span', { key: 'v' }, currentCell.note || currentCell.model),
                    ]),
                    h('div', { key: 'energy', className: 'pmp-row' }, [
                      h('span', { key: 'l', className: 'pmp-label' }, t('panel.energy')),
                      h(EnergyRail, {
                        key: 'b',
                        count: effortsOf(shownModel).length + 1,
                        index: levelIndex(currentCell, shownModel),
                        t,
                        labelFor: (stop) => levelName(t, stop),
                        detailFor: (stop) => (stop <= 0 ? t('level.naturalHint') : effortsOf(shownModel)[stop - 1].name),
                        hint: t('level.hintLive'),
                        onPick: (stop) => setCellEnergy(currentCell, stop),
                      }),
                    ]),
                    h('div', { key: 'acts', className: 'pmp-actions' }, [
                      h('button', {
                        key: 'e', type: 'button', className: 'pmp-btn',
                        onClick: () => { setEditMode(true); setEditing(currentElement.symbol) },
                      }, t('panel.edit')),
                    ]),
                  ],
              ]
              : h(CellEditor, {
                key: editing,
                symbol: editing,
                cell: book.cells[editing],
                groups,
                labels: book.providers,
                t,
                onApply: applyCell,
                onClear: clearEditing,
                onDone: () => setEditing(null),
              })),
          ]),
        h('div', { key: 'foot', className: 'pmp-foot' }, [
          h('span', { key: 'st', className: notice === null && (book.save === 'failed' || book.offline) ? 'pmp-err' : '' }, statusText),
          h('span', { key: 'hint' }, layout.narrow ? t('panel.narrow') : `${Object.keys(book.cells).length} / 118`),
        ]),
      ]) : null

      /** Narrow-window fallback: provider groups of assigned and unassigned models. */
      function renderList() {
        const rows = []
        const assignedKeys = new Set()
        for (const symbol of Object.keys(book.cells)) {
          const cell = book.cells[symbol]
          assignedKeys.add(`${cell.provider}/${cell.model}`)
        }
        for (const group of groups) {
          const models = Array.isArray(group.models) ? group.models : []
          const assignedModels = models.filter(entry => assignedKeys.has(`${group.id}/${entry.id}`))
          if (assignedModels.length === 0) continue
          const items = assignedModels.filter(entry => {
            const holder = ELEMENTS.find(element => {
              const cell = book.cells[element.symbol]
              return cell !== undefined && cell.provider === group.id && cell.model === entry.id
            })
            return holder !== undefined && matchesQuery(holder, book.cells[holder.symbol], state, query)
          }).map(entry => {
            const holder = ELEMENTS.find(element => {
              const cell = book.cells[element.symbol]
              return cell !== undefined && cell.provider === group.id && cell.model === entry.id
            })
            const cell = book.cells[holder.symbol]
            const isCurrent = current !== null && current.provider === group.id && current.model === entry.id
            return h('button', {
              key: entry.id,
              type: 'button',
              className: isCurrent ? 'pmp-item is-current' : 'pmp-item',
              onClick: () => pickElement(holder),
            }, [
              h('span', { key: 's', className: 'pmp-sym', style: { '--pmp-cat': CATEGORY_COLOR[holder.category] } }, holder.symbol),
              h('span', { key: 'n' }, cell.note || entry.name),
              h('span', { key: 'm', className: 'meta' }, levelName(t, levelIndex(cell, entry))),
            ])
          })
          if (items.length === 0) continue
          rows.push(h('div', { key: group.id, className: 'pmp-group' }, [
            h('div', { key: 'h', className: 'pmp-grouphead' }, providerName(group, book.providers, t)),
          ].concat(items)))
        }
        const unassigned = []
        for (const group of groups) {
          const models = Array.isArray(group.models) ? group.models : []
          for (const entry of models) {
            if (assignedKeys.has(`${group.id}/${entry.id}`)) continue
            unassigned.push(h('button', {
              key: `${group.id}/${entry.id}`,
              type: 'button',
              className: 'pmp-item',
              onClick: () => {
                const symbol = nextFreeSymbol(book.cells)
                if (symbol === null) return
                const cell = { provider: group.id, model: entry.id, note: autoNote(group, entry, book.providers, t), effort: null }
                assignCell(symbol, cell)
                setEditing(symbol)
                setEditMode(true)
                void choose(cell)
              },
            }, [
              h('span', { key: 's', className: 'pmp-sym is-empty' }, '+'),
              h('span', { key: 'n' }, entry.name),
              h('span', { key: 'm', className: 'meta' }, providerName(group, book.providers, t)),
            ]))
          }
        }
        if (unassigned.length > 0) {
          rows.push(h('div', { key: 'unassigned', className: 'pmp-group' }, [
            h('div', { key: 'h', className: 'pmp-grouphead' }, t('panel.unassigned')),
          ].concat(unassigned)))
        }
        const failures = Array.isArray(state.failures) ? state.failures : []
        for (const failure of failures) {
          rows.push(h('div', { key: `f/${failure.id}`, className: 'pmp-empty pmp-err' }, `${failure.name}: ${failure.message}`))
        }
        if (rows.length === 0) rows.push(h('div', { key: 'empty', className: 'pmp-empty' }, groups.length === 0 ? t('panel.empty') : t('panel.noMatch')))
        return rows
      }

      const rings = []
      for (let slot = 0; slot < Math.min(shownLevel, 4); slot += 1) rings.push(h('i', { key: slot }))

      return h(React.Fragment, null, [
        h('style', { key: 'css' }, CSS),
        h('div', { key: 'root', className: 'pmp-root' }, [
          h('button', {
            key: 'trigger',
            ref: triggerRef,
            type: 'button',
            className: 'pmp-trigger',
            disabled: locked || !available,
            'aria-haspopup': 'dialog',
            'aria-expanded': open ? 'true' : 'false',
            'aria-label': `${t('trigger.aria')}: ${caption}`,
            title: current === null
              ? t('trigger.pick')
              : `${current.provider}/${current.model}${current.reasoningEffort === undefined ? '' : ` · ${current.reasoningEffort}`}`,
            onClick: () => { if (open) setOpen(false); else openPanel() },
          }, [
            h('span', {
              key: 'sym',
              className: currentElement === undefined ? 'pmp-sym is-empty' : 'pmp-sym',
              style: currentElement === undefined ? undefined : { '--pmp-cat': CATEGORY_COLOR[currentElement.category] },
            }, currentElement === undefined ? '?' : currentElement.symbol),
            h('span', { key: 'cap', className: 'pmp-caption' }, caption),
            busy ? h('span', { key: 'busy', className: 'pmp-spin', 'aria-hidden': true }) : null,
            rings.length === 0 ? null : h('span', { key: 'rings', className: 'pmp-rings', 'aria-hidden': true }, rings),
          ]),
          createPortal !== null && panel !== null ? createPortal(panel, document.body) : panel,
        ]),
      ])
    }

    // ---------------------------------------------------------------------
    // Plugin body
    // ---------------------------------------------------------------------
    return {
      inject: ['slots'],
      apply(ctx) {
        // Every rule this plugin adds lives in one effect-owned stylesheet.
        // The locale service is optional in a composition, so never require it.
        let locale
        try {
          locale = ctx.get('locale')
        } catch (_noLocaleService) {
          locale = undefined
        }
        if (locale !== undefined && locale !== null && typeof locale.register === 'function') {
          ctx.effect(() => locale.register('pmp', 'zh', DICT_ZH), 'periodic-model-picker: zh copy')
          ctx.effect(() => locale.register('pmp', 'en', DICT_EN), 'periodic-model-picker: en copy')
        }

        ctx.inject(['slots', 'modelDirectories', 'sessions'], (scope) => {
          const models = scope.modelDirectories
          const sessions = scope.sessions
          scope.slots.inject('conversation.input.model', () => scope.slots.register({
            name: 'conversation.input.model',
            priority: -1,
            locale: 'pmp',
            inject: (sessionId) => {
              const available = sessions.subagentAddress(sessionId) === undefined
              if (!available) {
                return { available: false, directory: NO_OP_STORE, load: () => {}, select: () => Promise.resolve(undefined) }
              }
              let directory
              try {
                directory = models.directoryFor(sessionId)
              } catch (_noScope) {
                return { available: false, directory: NO_OP_STORE, load: () => {}, select: () => Promise.resolve(undefined) }
              }
              return {
                available: true,
                directory: directory.store,
                load: () => { directory.load().catch(() => { /* surfaced on the store */ }) },
                select: (selection) => directory.select(selection),
              }
            },
          }, Seat))
        })
      },
    }
  },
})