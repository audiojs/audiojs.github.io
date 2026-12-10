// The home's plugins part (index.html #plugins), what the menu's plugins row unfolds: a card a family that holds a
// processor (the owner, 30 Nov: "For plugins I think we will need to design proper cards. The icons are pointless.
// They must have status - streaming or not, where compiles (vst, au, clap etc) ... Maybe they also must be by
// categories"), the cards by category, a shelf each as the tools' are ("we can make categories same way as we have
// for tools ... so that effects need no category label"): the category's name, the way to the plugins of it among
// the packages, how many processors it holds, a line on what the category is (SAYS, below: "Plugins miss categories
// description with explainer what's that category, like neural"), and its cards, none saying its category again.
// A card's processors are a list by the pointer, a floater, as a package's is on the packages' part ("I am not sure
// about squares in cards ... Maybe like in packages we could just display floater with list of subpackages?"; a
// mark a processor, a small square filled or hollow by its flow, till then): written after the shelves, outside
// their scrolled rows, named by its card (data-floater), the name's description (aria-describedby).
// Written between the part's markers out of what the site already holds, so a fact is said in one place:
//   the families   the packages' part of the home (#modules): every family or library marked a plugin there
//                  (data-plugin), its category, its dossier, its line, its drawing (home/pictures/modules.js, as
//                  scripts/modules-page.mjs wrote it into the module's link)
//   a processor    its family's dossier (package/<family>/index.html), written by scripts/modules-page.mjs from the
//                  packages' manifests: the list of its plugins (dl.kinds: each processor's id, its package's dossier,
//                  its tags, what it is, whether it streams, how many parameters), or, of a family whose own package
//                  is its one plugin, its facts' Plugin row
// A card: the family's drawing, large (the owner, 30 Nov: "we likely need good illustrations for them or some
// alternative view ... it's too textual now, would be nice to have it more illustrative"; no picture in the first
// hand, on "The icons are pointless", said of them small), the family's name and how many processors it holds, its category, what it does, every processor by its id
// with its flow (streaming, or whole signal: it takes the whole sound before it gives), how many of them stream, and
// where a streaming processor runs or is built. The targets are @audio/plugin's README's, its Status table: an
// AudioWorklet (@audio/plugin-wam, implemented), VST3 and CLAP (@audio/plugin-vst: experimental, macOS; no notes, so no
// instrument), AU (planned). They are the targets open to a processor by its manifest, not builds made and checked:
// nothing records, plugin by plugin, which have been built; a card says experimental and its tooltip says so.
// The categories in the order of how many processors each holds, the most first; a family in the catalogue's order.
// Run by npm run build before scripts/home-menu.mjs, which lists the categories in the menu's row out of this part;
// and by scripts/modules-page.mjs after it has written the dossiers. A family marked a plugin whose dossier lists no
// processor stops it.
import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { ROOT, between } from './page-helpers.mjs'

const part = (home, id) => { const m = home.match(new RegExp(`    <section class="part[^"]*" id="${id}"[\\s\\S]*?\\n    </section>`)); if (!m) throw Error(`home-plugins: the home has no part #${id}`); return m[0] }
// the families that hold a processor, as the packages' part lists them, each with its category
export const families = home => part(home, 'modules').split(/(?=<div class="shelf" data-category=")/).slice(1).flatMap(shelf => {
  const [, tag, category] = shelf.match(/^<div class="shelf" data-category="([^"]+)">\s*<div class="words">\s*<h3><a href="[^"]+">([^<]+)<\/a>/) ?? []
  if (!tag) throw Error(`home-plugins: a category of the packages with no name: ${shelf.slice(0, 80)}`)
  return [...shelf.matchAll(/<li data-module="([^"]+)"[^>]* data-plugin[^>]*><a href="(\/package\/[^"]+\/)"[^>]*>(<svg class="pic"[\s\S]*?<\/svg>)?<span class="name">([^<]+)<\/span><\/a>\s*<p class="what">([^<]*)<\/p>/g)].map(([, id, href, pic, name, what]) => {
    if (!pic) throw Error(`home-plugins: ${id} has no drawing in the packages' part (#modules li[data-module="${id}"] svg.pic)`)
    return { id, href, name, what, tag, category, pic } }) })
// a family's processors, as its dossier has them: { id, href, tags, n: its parameters }
export const processors = (f, read = href => readFileSync(`${ROOT}${href.slice(1)}index.html`, 'utf8')) => {
  const page = read(f.href), list = page.match(/<dl class="kinds">([\s\S]*?)<\/dl>/)?.[1]
  if (list) return [...list.matchAll(/<div><dt><a href="(\/package\/[^"]+\/#plugin)"><code>([^<]+)<\/code><\/a><\/dt><dd><ul class="tags">([\s\S]*?)<\/ul><\/dd><dd class="n">(\d+) parameters?<\/dd><\/div>/g)]
    .map(([, href, id, tags, n]) => ({ id, href, tags: [...tags.matchAll(/<li[^>]*>([^<]+)<\/li>/g)].map(t => t[1]), n: +n }))
  const own = page.match(/<dt>Plugin<\/dt><dd><a href="#plugin"><code>([^<]+)<\/code><\/a>, (\w+), (whole signal|streaming), (\d+) parameters?<\/dd>/)
  if (own) return [{ id: own[1], href: `${f.href}#plugin`, tags: [own[2], own[3]], n: +own[4] }]
  throw Error(`home-plugins: ${f.href} is marked a plugin on the home, and its dossier lists no processor`)
}
const streams = o => !o.tags.includes('whole signal'), params = n => `${n} ${n === 1 ? 'parameter' : 'parameters'}`
// (a tooltip's two lines, its name and what it says, parted as the page's other titles are)
const tip = (name, says) => `${name}&#10;${says}`
// where a streaming processor runs or is built: [word, state, what it is / what stands behind it]
// (the first by the adapter's own name, the owner's word for it, 30 Nov: "VST/clap/au/wam"; its README: "Run audio.js
// atoms as Web Audio Modules / AudioWorklet nodes ... WAM-shaped metadata does not by itself establish compatibility
// with an independent WAM host"; "worklet" till then)
const TARGETS = [
  ['wam', 'on', tip('Web Audio Module: an AudioWorklet, runs today', '@audio/plugin-wam, no independent WAM host checked'), o => streams(o)],
  ['vst3', 'exp', tip('VST3: experimental, macOS', '@audio/plugin-vst, not checked plugin by plugin'), o => streams(o) && o.tags[0] !== 'instrument'],
  ['clap', 'exp', tip('CLAP: experimental, macOS', '@audio/plugin-vst, not checked plugin by plugin'), o => streams(o) && o.tags[0] !== 'instrument'],
  ['au', 'soon', tip('Audio Unit: planned', 'No adapter yet'), o => streams(o) && o.tags[0] !== 'instrument']
]
// What each category of the plugins is, a line under its name. Drafts, each from what the category's processors are
// (their ids and tags, read off the dossiers), for the owner to rewrite; a category with none stops the build
const SAYS = {
  effects: 'A sound shaped as it runs: filters, EQ, dynamics, delay, saturation, reverb, space.',
  'time-pitch': 'Length without pitch, pitch without length. Most take the whole sound first.',
  synthesis: 'Sound made, not processed: generators, drums, instruments played by notes.',
  repair: 'What a recording should not hold, taken out: noise, clicks, hum, the room, feedback.',
  analysis: 'A signal weighted or read as it runs: weighting curves, pitch.',
  neural: 'A trained network as a processor: RNNoise, in plain JavaScript.'
}
// The same a processor at a time, for the table a module of the packages' part shows by its plugin pill (the owner,
// 1 Dec: "The plugin tooltip is too unstructured - instead it would better be a table with statuses of each plugin"):
// whether it streams, and each target's state for it, on (it runs), exp (experimental), soon (planned) or no (none
// for it: it takes the whole sound, or is played by notes, which the native builder has not).
// scripts/modules-page.mjs gives each processor as { id, tags: [what it is, 'streaming' or 'whole signal'] }
export const targets = TARGETS.map(([word]) => word)
export const states = o => ({ streams: streams(o), to: TARGETS.map(([, state, , open]) => open(o) ? state : 'no') })
// How a family's processors run, in two spans: how many of them stream, and where a streaming one runs or is built,
// a word a target with its state, or offline where none streams: a plugins' card's foot
export const status = ops => {
  const live = ops.filter(streams).length, all = ops.length
  // (none of them streams: offline, the one word; "whole signal" stood before it till 30 Nov, the same said twice)
  if (!live) return `<span class="runs"><span class="off" title="${tip('Offline: it takes the whole sound before it gives', 'In the library and the command line, no real-time host')}">offline</span></span>`
  const flow = live === all ? 'streaming' : `${live} of ${all} streaming`
  const runs = TARGETS.filter(([, , , open]) => ops.some(open)).map(([word, state, says]) => `<span class="${state}" title="${says}">${word}</span>`).join('')
  return `<span class="flow">${flow}</span><span class="runs">${runs}</span>`
}
const card = f => {
  const all = f.ops.length
  // (a name, a line, a category and an id are read off pages: the page's own text, written as it is)
  return `<li data-n="${all}" data-floater="plug-${f.id}"><article><div class="fig">${f.pic}</div><h4><a href="${f.href}" aria-describedby="plug-${f.id}">${f.name}</a><small>${all}<span class="vh"> ${all === 1 ? 'processor' : 'processors'}</span></small></h4><p class="what">${f.what}</p><ul class="ops">${
    f.ops.map(o => `<li${streams(o) ? '' : ' class="whole"'}><a href="${o.href}" title="${tip(o.id, `${o.tags.join(', ')}, ${params(o.n)}`)}">${o.id}</a></li>`).join('')
  }</ul><p class="status">${status(f.ops)}</p></article></li>`
}
// a card's floater: how many processors and their flow, then their ids, those that stream and those that take the
// whole sound each under its word where a family holds both
const floater = f => { const live = f.ops.filter(streams), whole = f.ops.filter(o => !streams(o)), all = f.ops.length
  const ids = list => `<ul class="ids">${list.map(o => `<li>${o.id}</li>`).join('')}</ul>`
  return `<div class="floater" id="plug-${f.id}" hidden><p class="of">${all} ${all === 1 ? 'processor' : 'processors'}, ${!whole.length ? 'streaming' : !live.length ? 'whole signal' : `${live.length} streaming`}</p>${
    live.length && whole.length ? `<p class="flow">streaming</p>${ids(live)}<p class="flow">whole signal</p>${ids(whole)}` : ids(f.ops)}</div>` }
// every family with its processors, the categories by how many they hold, the most first (two alike in the
// catalogue's order), a family in the catalogue's
export const sorted = (home, read) => {
  const fams = families(home).map(f => ({ ...f, ops: processors(f, read) })), tags = [...new Set(fams.map(f => f.tag))], n = tag => fams.filter(f => f.tag === tag).reduce((s, f) => s + f.ops.length, 0)
  if (!fams.length) throw Error('home-plugins: no family of the packages is marked a plugin (#modules: data-plugin)')
  const order = tags.map((tag, i) => ({ tag, i, n: n(tag) })).sort((a, b) => b.n - a.n || a.i - b.i).map(t => t.tag)
  return { order, fams: order.flatMap(tag => fams.filter(f => f.tag === tag)), n: fams.reduce((s, f) => s + f.ops.length, 0) }
}
// a category's shelf: its name, the way to the plugins of it among the packages, how many processors, its cards
const shelf = (tag, fams) => { const of = fams.filter(f => f.tag === tag), n = of.reduce((s, f) => s + f.ops.length, 0)
  if (!SAYS[tag]) throw Error(`home-plugins: no line on the plugins' category ${tag} (SAYS)`)
  return `<div class="shelf" data-category="${tag}"><div class="words"><h3><a href="/package/?plugins&amp;tag=${tag}">${of[0].category}</a><small>${n}<span class="vh"> processors</span></small></h3><p class="say">${SAYS[tag]}</p></div><ol class="cards">${of.map(card).join('')}</ol></div>` }
export function plugins(home, read) {
  const { order, fams, n } = sorted(home, read)
  let page = between(home, 'plugins', order.map(tag => shelf(tag, fams)).join(''))
  page = between(page, 'plugin-floats', fams.map(floater).join(''))
  page = between(page, 'plugins-n', String(n))
  return page.replace(/(<div class="shelves" data-tags=")[^"]*(")/, `$1${order.join(' ')}$2`)
}
export function write() {
  const f = `${ROOT}index.html`, home = readFileSync(f, 'utf8'), next = plugins(home)
  if (next !== home) writeFileSync(f, next), console.log('plugins', 'index.html')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) write()
