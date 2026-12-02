import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const code = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
let loaded = null
const storage = new Map()

// --- minik React: hook durumu + yeniden render -------------------------
const stores = new Map()
let hookCtx = null
let rendering = false
let mountTree = null

const React = {
  Fragment: Symbol('Fragment'),
  createElement(type, props, ...children) {
    const p = Object.assign({}, props)
    if (children.length === 1) p.children = children[0]
    else if (children.length > 1) p.children = children
    return { type, props: p }
  },
  useState(init) {
    const store = hookCtx.store
    const index = hookCtx.cursor++
    if (!(index in store.values)) store.values[index] = typeof init === 'function' ? init() : init
    const set = (value) => {
      store.values[index] = typeof value === 'function' ? value(store.values[index]) : value
      if (!rendering) renderRoot()
    }
    return [store.values[index], set]
  },
  useEffect(fn) {
    const store = hookCtx.store
    const index = hookCtx.cursor++
    if (!store.effects[index]) store.effects[index] = fn()
  },
}

const styleEl = { id: '', textContent: '', setAttribute() {} }
const listeners = {}
const sandbox = {
  window: {
    __ModuleLoader__: { load(cfg) { loaded = cfg } },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn) },
    removeEventListener(type, fn) { listeners[type] = (listeners[type] || []).filter((f) => f !== fn) },
  },
  document: {
    body: { style: {} },
    head: { appendChild() {} },
    getElementById: () => (styleEl.textContent ? styleEl : null),
    createElement: () => styleEl,
  },
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, v),
  },
  console,
}
vm.createContext(sandbox)
vm.runInContext(code, sandbox)
const plugin = loaded.factory((name) => {
  if (name === 'react') return React
  throw new Error('unexpected require ' + name)
})

let override = null
let disposeCount = 0
let registered = null
const ctx = {
  theme: {
    overrideTokens(id, tokens) {
      if (id !== '@local/dsh-palettes' && id !== 'dsh-palettes') throw new Error('bad plugin id ' + id)
      override = tokens
      return () => { disposeCount += 1; override = null }
    },
  },
  slots: {
    inject(name, fn) { if (name !== 'settings.general.item') throw new Error('bad slot ' + name); fn() },
    register(config, Component) { registered = { config, Component }; return { config } },
  },
  effect(fn) { const d = fn(); d() },
}
plugin.apply(ctx)

const renderNode = (node, path) => {
  if (node == null || typeof node !== 'object') return []
  if (Array.isArray(node)) return node.flatMap((item, i) => renderNode(item, path + '/' + i))
  if (node.type === React.Fragment) return renderNode(node.props.children, path + '/f')
  if (typeof node.type === 'function') {
    const store = stores.get(path) || { values: [], effects: [] }
    stores.set(path, store)
    const prev = hookCtx
    hookCtx = { store, cursor: 0 }
    const out = node.type(node.props)
    hookCtx = prev
    return renderNode(out, path + '/r')
  }
  const out = [node]
  const kids = node.props.children
  const arr = Array.isArray(kids) ? kids : kids ? [kids] : []
  arr.forEach((kid, i) => out.push(...renderNode(kid, path + '/' + i)))
  return out
}

const renderRoot = () => {
  rendering = true
  mountTree = renderNode({ type: registered.Component, props: {} }, '0')
  rendering = false
  return mountTree
}
const nodes = () => mountTree || []
const text = (node) => {
  const kids = node.props.children
  if (typeof kids === 'string') return kids
  if (Array.isArray(kids)) return kids.map((k) => (typeof k === 'string' ? k : k ? text(k) : '')).join('')
  return ''
}
const byClass = (cls) => nodes().filter((n) => typeof n.props.className === 'string' && n.props.className.split(' ').includes(cls))
const byRole = (role) => nodes().filter((n) => n.props.role === role)
const click = (node) => { node.props.onClick() }

let failures = 0
const check = (ok, label) => { if (!ok) { failures += 1; console.log('FAIL', label) } }

let tree = renderRoot()
console.log('inject:', plugin.inject.join(','), '| slot:', registered.config.id, 'order', registered.config.order)
check(byClass('dsh-pal-title').some((n) => text(n) === 'Palet'), 'row title')
check(byClass('dsh-pal-desc').length === 1, 'row description')
const trigger = byClass('dsh-pal-trigger')[0]
check(!!trigger, 'trigger button')
check(trigger.props['aria-expanded'] === false, 'trigger closed initially')
check(styleEl.textContent.includes('.dsh-pal-backdrop'), 'styles injected')

click(trigger)
tree = renderRoot()
check(byRole('dialog').length === 1, 'dialog opens')
check(byRole('tab').length === 3, 'three tabs')
check(byClass('dsh-pal-search').length === 1, 'search input')
check(byClass('dsh-pal-card').length === 6, 'base tab shows 6 cards')

const groupCounts = {}
for (const label of ['Temel', 'Gökyüzü', 'Doku']) {
  const tab = byRole('tab').find((n) => text(n).startsWith(label))
  click(tab)
  tree = renderRoot()
  groupCounts[label] = byClass('dsh-pal-card').length
  console.log('tab', label, 'cards', groupCounts[label])
}
check(groupCounts.Temel === 6 && groupCounts.Gökyüzü === 10 && groupCounts.Doku === 20, 'tab counts 6/10/20')

const hex = /^#[0-9A-F]{6}$/
const keys = ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-overlay', '--dsw-alias-border-l1', '--dsw-alias-border-l2', '--dsw-alias-brand-primary', '--dsw-alias-label-primary', '--dsw-alias-label-secondary', '--dsw-specific-sidebar-fill']
let audited = 0
let bad = 0
for (const [label, expected] of [['Temel', 6], ['Gökyüzü', 10], ['Doku', 20]]) {
  for (let i = 0; i < expected; i += 1) {
    const openTrigger = byClass('dsh-pal-trigger')[0]
    if (!byRole('dialog').length) { click(openTrigger); tree = renderRoot() }
    const tab = byRole('tab').find((n) => text(n).startsWith(label))
    if (tab && tab.props['aria-selected'] !== true) { click(tab); tree = renderRoot() }
    const cards = byClass('dsh-pal-card')
    if (cards.length !== expected) { bad += 1; console.log('bad card count', label, cards.length); break }
    const card = cards[i]
    override = null
    click(card)
    tree = renderRoot()
    audited += 1
    if (card.props['aria-pressed'] === true && byRole('dialog').length) { bad += 1; console.log('dialog stayed open') }
    if (text(card).includes('Varsayılan')) {
      if (override !== null) { bad += 1; console.log('default should not override') }
      continue
    }
    const names = Object.keys(override || {})
    const okKeys = keys.every((k) => names.includes(k))
    const okHex = okKeys && Object.values(override).every((t) => hex.test(t.dark) && hex.test(t.light))
    if (!okHex) { bad += 1; console.log('BAD tokens', text(card), names.length) }
  }
}
console.log('palette token audit:', bad === 0 ? 'OK' : bad + ' bad', '| audited', audited)
check(bad === 0, 'token audit')

// arama + Escape + Varsayılana dön
click(byClass('dsh-pal-trigger')[0])
tree = renderRoot()
const input = byClass('dsh-pal-search')[0]
input.props.onChange({ target: { value: 'Indigo' } })
tree = renderRoot()
const results = byClass('dsh-pal-card')
check(results.length === 1 && text(results[0]).includes('Indigo Hour'), 'search filters to one card')
input.props.onChange({ target: { value: 'zzzz' } })
tree = renderRoot()
check(byClass('dsh-pal-empty').length === 1, 'empty search state')
input.props.onChange({ target: { value: '' } })
tree = renderRoot()
const escapeHandlers = listeners.keydown || []
check(escapeHandlers.length > 0, 'escape listener attached')
escapeHandlers.forEach((fn) => fn({ key: 'Escape' }))
tree = renderRoot()
check(byRole('dialog').length === 0, 'escape closes dialog')

click(byClass('dsh-pal-trigger')[0])
tree = renderRoot()
override = 'sentinel'
click(byClass('dsh-pal-reset')[0])
tree = renderRoot()
check(override === null && storage.get('dsh.palettes.selected') === 'default', 'reset restores default')
check(byRole('dialog').length === 0, 'reset closes dialog')

console.log('applied saved selection?', storage.get('dsh.palettes.selected'))
console.log('failures:', failures)
if (failures) process.exit(1)
console.log('palette UI test: OK')
