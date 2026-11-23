// The home's variants, to choose from: a review's tool, not the page's own. A block that comes in more than one form
// names them (data-variants on its section, the first the one written into the page); each such block gets a key at
// the sheet's right edge: a button a variant, the one showing lit, its name written up the key. A variant is a layout: a stylesheet of its own,
// home/variants/<block>-<name>.css, taking the block by data-variant. Or it is other words: the block holds each
// as a <template data-variant="name">, said in the place of what it says as written. The choice stands in the
// address (?start=banner), so a link shows what was chosen. Once a block's form is chosen
// its other variants go, with its data-variants; with the last of them, this file

const said = s => s[0].toUpperCase() + s.slice(1)
const GROUNDS = ['light', 'dark']
// a stylesheet in the head, once: resolved as it has loaded (or failed: the page goes on without it)
const sheets = new Map()
const sheet = href => sheets.get(href) ?? sheets.set(href, new Promise(done => {
  if (document.querySelector(`link[href="${href}"]`)) return done()
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror: done }))
})).get(href)

// Other words: the template's, in the place of all the block says (its templates and its key stay); the first, what
// it said as written, kept as the first other one is taken
const written = new Map()
function say(part, name, first) {
  const stays = n => n.nodeName === 'TEMPLATE' || n.classList?.contains('pick')
  if (!written.has(part)) written.set(part, [...part.childNodes].filter(n => !stays(n)).map(n => n.cloneNode(true)))
  for (const n of [...part.childNodes]) if (!stays(n)) n.remove()
  part.prepend(...name === first ? written.get(part).map(n => n.cloneNode(true)) : [part.querySelector(`:scope > template[data-variant="${name}"]`).content.cloneNode(true)])
}

// A variant shown: other words said, or a layout: the block's attribute, its stylesheet first; the one written into
// the page has neither. What draws itself to its box's size (the road's stripe, an embedded playground) is told the
// boxes have changed. (No form changes the page's own lengths, the left bar and the dark at the sheet's side, which
// an embedded playground reads once as its frame loads)
async function show(part, name, first) {
  if (part.querySelector(':scope > template[data-variant]')) say(part, name, first)
  // (a ground, light or dark, is no layout: home/index.css lays a part on either by its data-variant, no stylesheet of its own)
  else if (name !== first && !GROUNDS.includes(name)) await sheet(`/home/variants/${part.id}-${name}.css`)
  if (name === first) delete part.dataset.variant
  else part.dataset.variant = name
  dispatchEvent(new Event('resize'))
}

// (a block not shown has no key: home/blocks.js, whose line in the head comes first, has said which stand)
for (const part of document.querySelectorAll('[data-variants]')) {
  if (part.closest('[hidden]')) continue
  const names = part.dataset.variants.split(/\s+/).filter(Boolean), key = part.id, [first] = names
  const notch = Object.assign(document.createElement('div'), { className: 'pick', role: 'group', ariaLabel: `${said(key)}: its variants` })
  const label = notch.appendChild(Object.assign(document.createElement('span'), { className: 'pick-name', ariaHidden: 'true' }))
  // (a key says its variant to a screen reader alone: a tooltip over it would cover the key above; the key names the one showing)
  const keys = names.map((name, i) => notch.appendChild(Object.assign(document.createElement('button'), { type: 'button', textContent: i + 1, ariaLabel: said(name), value: name })))
  let shown = first
  async function pick(name, written = true) {
    if (!names.includes(name)) return
    await show(part, name, first)
    shown = name
    label.textContent = name
    for (const k of keys) k.ariaPressed = String(k.value === name)
    if (!written) return
    const url = new URL(location)
    if (name === first) url.searchParams.delete(key)
    else url.searchParams.set(key, name)
    history.replaceState(null, '', url)
  }
  notch.addEventListener('click', e => { const k = e.target.closest('button'); if (k && k.value !== shown) pick(k.value) })
  // (at the sheet's right edge, its section's; a heading's after it, so its words alone name it)
  if (/^H[1-6]$/.test(part.tagName)) part.after(notch)
  else part.append(notch)
  label.textContent = first
  for (const k of keys) k.ariaPressed = String(k.value === first)
  const asked = new URLSearchParams(location.search).get(key)
  if (asked && asked !== first) pick(asked, false)
}
