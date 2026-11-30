// Check of the dossiers' Listen (scripts/modules-page.mjs listen), what a reader hears a package do.
// Read from the pages as written, every dossier's: one editor's element, its attributes the same on every dossier but
// what is said of its sound (its kind, its line, its title), its script a recording of the catalogue (samples/index.json)
// and the package's own processor at its defaults (a family's own dossier, one of its family's), as the library's registry
// holds it (audio.plugins), or a generator on silence; the
// recording's credit over the script and under the part, as the editor writes it (repl/library.js credit).
// In a browser, a sample across what packages are for (an effect, dynamics, a reverb, a filter, time and pitch, a
// repair, a generator, a family's own dossier): the part there, its room kept; before a press no frame and nothing of
// the editor asked for; pressed, the editor in its place, nothing on the page moved, the processor's call in its chain
// and in the script its frame runs, its settings there; its sound rendered, not silent, and other than the recording as
// it was (its levels with the edit, then with it bypassed, differ); removed, the chain empty; no page error, no overflow;
// on a phone (390 px, touch) the same with taps. What it cannot tell: how it sounds, that it reaches the speakers.
// Serves the site as npm run dev does, /audio/ from the checkout beside this one. Usage: node scripts/modules-test.mjs [chromium] [firefox] [webkit]
import { createServer } from 'http'
import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'
import { pathToFileURL } from 'url'
import { site, ROOT, AUDIO } from './serve.mjs'

let pw
try { pw = await import('playwright') } catch { console.error('playwright is not installed: npm i -D playwright'); process.exit(2) }

const engines = process.argv.slice(2).length ? process.argv.slice(2) : ['chromium']
let failed = 0
const check = (ok, msg) => { console.log((ok ? '  ok ' : '  FAIL ') + msg); if (!ok) failed++ }
const lib = await import(pathToFileURL(join(AUDIO, 'audio.js')).href), { labelOf } = await import(pathToFileURL(join(AUDIO, 'repl/ops.js')).href)
// the editor's own credit, where the checkout has it (repl/library.js); else the form it writes, as modules-page.mjs has it
const LIBRARY = join(AUDIO, 'repl/library.js')
const credit = existsSync(LIBRARY) ? (await import(pathToFileURL(LIBRARY).href)).credit : null
const catalogue = JSON.parse(readFileSync(join(ROOT, 'samples/index.json'), 'utf8'))
const text = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const SCRIPT = /^audio(?:\('\/samples\/([^']+)'\)|\.from\(([\d.]+)\))\.(\w+)\(\)$/

// Every dossier, as written
console.log('dossiers, as written')
const parts = new Map()
for (const name of readdirSync(join(ROOT, 'package'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)) {
  const html = readFileSync(join(ROOT, 'package', name, 'index.html'), 'utf8'), part = html.match(/<section class="listen"[\s\S]*?<\/section>/)?.[0]
  if (!part) { if (html.includes('<audio-repl')) check(false, `${name}: an editor outside its Listen`); continue }
  const attrs = Object.fromEntries([...part.match(/<audio-repl ([^>]*)>/)[1].matchAll(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map(([, k, a, b]) => [k, text(a ?? b)]))
  const lines = text(part.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)[1]).split('\n'), [, file, , id] = lines.at(-1).match(SCRIPT) ?? []
  parts.set(name, { attrs, ui: JSON.parse(attrs.ui), lines, file, id, family: html.match(/<div class="pkg wrap" data-family="([^"]+)"/)?.[1], said: part.match(/<p class="credit">([\s\S]*?)<\/p>/)?.[1].replace(/<[^>]+>/g, ''), editors: html.match(/<audio-repl\b/g).length })
}
const all = [...parts.values()], [first] = all
const shared = p => JSON.stringify([Object.entries(p.attrs).filter(([k]) => !['ui', 'title'].includes(k)), Object.entries(p.ui).filter(([k]) => !['kind', 'about'].includes(k))])
check(all.length > 0, `${all.length} dossiers with a Listen`)
check(all.every(p => p.editors === 1), 'one editor on each')
check(all.every(p => shared(p) === shared(first)), `its attributes the same on every one, but its sound's kind, line and title: ${shared(first)}`)
// (or a recipe of the library's, audio.recipe (audio.macro for a day): enhance (auto till 27 Nov), chain's, which lands as a
// group of the ops it plans and is no processor of the registry)
const recipes = new Set((lib.default.recipe?.() ?? lib.default.macro?.() ?? []).map(m => typeof m === 'string' ? m : m.name))
check(all.every(p => p.id && (lib.default.plugins[p.id] || recipes.has(p.id))), 'a script of one call each, its processor in the registry (audio.plugins), or a recipe of the library\'s')
// (its family's, where the registry loads it from: @audio/<family>/audio, one entry a family holding its members'
// manifests, since audio 2.19.0; @audio/<family>/<name>/audio before)
// (a family whose umbrella is not on npm as a package, neural's: the registry loads a processor from its own package,
// @audio/<family>-<member>/audio, there being no family's entry to load it from)
const apart = family => existsSync(join(ROOT, 'package', family, 'index.html')) && readFileSync(join(ROOT, 'package', family, 'index.html'), 'utf8').includes('>not published as one<')
const home = (spec, family) => spec === `@audio/${family}/audio` || apart(family) && new RegExp(`^@audio/${family}-[\\w-]+/audio$`).test(spec)
const strange = [...parts].filter(([, p]) => !recipes.has(p.id) && !home(lib.default.plugins[p.id], p.family)).map(([name]) => name)
check(!strange.length, `its processor its family's own, as the registry loads it (@audio/<family>/audio; its own package's where the family's umbrella is not published)${strange.length ? `: ${strange.join(', ')}` : ''}`)
const unsaid = all.filter(p => {
  if (!p.file) return p.lines.length !== 1 || p.said != null || p.ui.kind != null
  const r = catalogue.find(r => r.file === p.file), line = credit ? credit(r) : p.lines[0]
  return !r || p.lines.length !== 2 || p.lines[0] !== line || text(p.said ?? '') !== line || p.ui.kind !== r.kind || p.ui.about !== r.about
})
check(!unsaid.length, `a recording of the catalogue, its credit over the script and under the part as the editor writes it${credit ? '' : ' (no repl/library.js in the checkout: its form as written)'}, its kind and line the catalogue's; a generator none${unsaid.length ? `: ${[...parts].filter(([, p]) => unsaid.includes(p)).map(([n]) => n).join(', ')}` : ''}`)

// A dossier's plugin part (scripts/modules-page.mjs plugin; the owner, 27 Nov: "a really nice single package info IA
// structuring ... tags for kinds of plugins it is, nested packages"), as written: what a host reads off the package's
// processors. Each processor tagged once for what it is and once for how it takes a sound; a parameter's default
// within its range as the row says them, its mark on the scale where that default stands; a family's rows the ways to
// dossiers that have the part; and one held to the library: the compressor's parameters by name, in the order the
// registry's own copy declares them (the copy audio installs: a checkout ahead of it would differ, and say so here)
{ const pages = readdirSync(join(ROOT, 'package'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name), plug = new Map()
  for (const name of pages) { const part = readFileSync(join(ROOT, 'package', name, 'index.html'), 'utf8').match(/<section class="plugin"[\s\S]*?<\/section>/)?.[0]; if (part) plug.set(name, part) }
  const num = t => +t.replace('−', '-'), tagged = part => [...part.matchAll(/<ul class="tags">([\s\S]*?)<\/ul>/g)].map(m => [...m[1].matchAll(/<li[^>]*>([^<]+)<\/li>/g)].map(x => x[1]))
  const rows = part => [...part.matchAll(/<div><dt><code>([^<]+)<\/code>(?:<small[^>]*>fixed<\/small>)?<\/dt><dd class="scale"(?: data-none| style="--at: ([\d.]+)")><\/dd><dd class="is">([^<]*)<\/dd><dd class="span">([^<]*)<\/dd><\/div>/g)].map(([, name, at, is, span]) => ({ name, at, is, span }))
  const off = [...plug].flatMap(([name, part]) => rows(part).filter(r => { if (r.at == null) return false; const [min, max] = r.span.split(' to ').map(t => num(t.split(' ')[0])), v = num(r.is.split(' ')[0]); return !(min <= v && v <= max) || Math.abs((v - min) / (max - min) - r.at) > 1e-3 }).map(r => `${name} ${r.name}`))
  const untagged = [...plug].filter(([, part]) => !tagged(part).length || tagged(part).some(t => t.filter(x => ['effect', 'generator', 'instrument'].includes(x)).length !== 1 || t.filter(x => ['streaming', 'whole signal'].includes(x)).length !== 1)).map(([name]) => name)
  const families = [...plug].filter(([, part]) => part.includes('<dl class="kinds">')), stray = families.flatMap(([name, part]) => [...part.matchAll(/<a href="\/package\/([^/]+)\/#plugin">/g)].filter(m => !plug.get(m[1])?.includes('<dl class="params">') && !plug.get(m[1])?.includes('<ul class="tags">')).map(m => `${name} -> ${m[1]}`))
  const named = [...plug].filter(([, part]) => part.includes('<dl class="params">')).length
  await lib.default.use('compressor')
  const declared = lib.default.op('compressor').params.join(), written = rows(plug.get('dynamics-compressor') ?? '').map(r => r.name).join()
  check(plug.size > 100 && named > 100 && families.length >= 10, `${plug.size} dossiers with a plugin part: ${named} with their parameters, ${families.length} families listing their plugins`)
  check(!untagged.length, `each processor tagged once for what it is (effect, generator, instrument) and once for how it takes a sound (streaming, whole signal)${untagged.length ? `: not ${untagged.slice(0, 8).join(', ')}` : ''}`)
  check(!off.length, `a parameter's default within its range as its row says them, its mark on the scale where the default stands${off.length ? `: not ${off.slice(0, 8).join(', ')}` : ''}`)
  check(!stray.length, `a family's rows the ways to dossiers that have the part${stray.length ? `: not ${stray.slice(0, 8).join(', ')}` : ''}`)
  check(written === declared && written.split(',').length > 5, `the compressor's parameters by name, as the library's registry declares them (${written})`) }

// In a browser: a sample across what packages are for
const SAMPLE = ['effect-chorus', 'dynamics-compressor', 'reverb-freeverb', 'filter-moog-ladder', 'shift-paulstretch', 'denoise-omlsa', 'synth-pluck', 'effect']
const PHONE = ['dynamics-compressor', 'synth-pluck']
const server = createServer(site)
await new Promise(r => server.listen(0, r))
const base = `http://127.0.0.1:${server.address().port}`
// the frame's levels of all of it (the bar's readout's table): Peak, RMS, Crest, Loudness, as it says them
const levels = f => f.locator('#levels .levels-table').evaluate(t => [...t.rows].map(r => [...r.cells].map(c => c.textContent.trim()).filter(Boolean).join(' ')).join('; '))
const peak = s => { const v = s.match(/Peak\s*([−-]?(?:[\d.]+|∞))/)?.[1].replace('−', '-'); return v == null ? NaN : v.endsWith('∞') ? -Infinity : +v }
// what a read is once `check` holds of it, read again till it does, `ms` at most
const until = async (read, holds, ms = 60000) => { let got; for (const end = Date.now() + ms; !holds(got = await read().catch(() => null)) && Date.now() < end;) await new Promise(r => setTimeout(r, 250)); return got }
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function listen(browser, name, phone) {
  const p = parts.get(name), at = `${name}${phone ? ' (390, touch)' : ''}`
  if (!p) return check(false, `${name}: no Listen`)
  const label = labelOf(p.id)
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })
  const page = await context.newPage(), errors = [], asked = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (/^\/audio\/(?:playground|repl)\//.test(new URL(r.url()).pathname)) asked.push(r.url()) })
  const press = l => phone ? l.tap() : l.click()
  try {
    await page.goto(`${base}/package/${name}/`, { waitUntil: 'load' })
    await page.locator('.listen .player').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1000)
    const box = () => page.evaluate(() => { const p = document.querySelector('.listen .player'), r = p.getBoundingClientRect(); return [Math.round(r.height), Math.round(p.offsetTop), Math.round(document.querySelector('.listen').nextElementSibling.offsetTop)] })
    const was = await box()
    check(was[0] === 320, `${at}: its Listen, 320 px kept for the editor`)
    check(page.frames().length === 1 && !asked.length, `${at}: before a press, no frame and nothing of the editor asked for${asked.length ? `: ${asked.join(', ')}` : ''}`)
    check(await overflow(page) <= 0, `${at}: no overflow before a press`)
    await press(page.locator('.listen .still'))
    const f = page.frameLocator('.listen audio-repl iframe')
    await f.locator('.readout[data-of="all"]').waitFor({ state: 'attached', timeout: 180000 })
    await page.waitForFunction(() => document.querySelector('.listen audio-repl')?.hasAttribute('data-ready'), null, { timeout: 180000 })
    check(JSON.stringify(await box()) === JSON.stringify(was), `${at}: pressed, the editor in its place, nothing on the page moved`)
    check(await overflow(page) <= 0, `${at}: no overflow with the editor in`)
    const made = () => f.locator('.chain-step > .chain-edit').allTextContents()
    const chain = await until(made, ks => ks?.length === 1 && ks[0].startsWith(label))
    check(chain?.length === 1 && chain[0].startsWith(label), `${at}: ${label}, the one edit in its chain (${JSON.stringify(chain)})`)
    // the script its frame runs, as its way to the whole editor carries it: the dossier's
    const href = await f.locator('.embed-open').getAttribute('href'), script = await page.evaluate(async hash => {
      const bytes = Uint8Array.from(atob(hash.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
    }, new URL(href, base).hash.slice('#code='.length))
    check(script === p.lines.join('\n'), `${at}: its frame runs the dossier's script, .${p.id}() in it`)
    const on = await until(() => levels(f), s => peak(s ?? '') > -Infinity)
    check(peak(on) > -60, `${at}: its sound rendered, not silent (${on})`)
    // its settings, the edit pressed; bypassed, the sound as without it: other levels; removed, none in the chain
    await press(f.locator('.chain-step > .chain-edit').first())
    const open = await until(() => f.locator('#step-settings').evaluate(e => e.matches(':popover-open')), o => o, 15000)
    const knobs = await f.locator('#step-settings input[type="range"]').count()
    check(open && knobs > 0, `${at}: its settings open, ${knobs} to move`)
    await press(f.locator('#step-settings .step-bypass'))
    const off = await until(() => levels(f), s => s && s !== on)
    check(off && off !== on, `${at}: bypassed, the sound other than with it (${off})`)
    check(await f.locator('.chain-step > .chain-edit[data-off]').count() === 1, `${at}: bypassed, it stands in the chain, off`)
    await press(f.locator('#step-settings .step-remove'))
    check((await until(made, ks => ks?.length === 0, 15000))?.length === 0, `${at}: removed, the chain empty`)
    check(!errors.length, `${at}: no page error${errors.length ? `: ${errors.join('; ')}` : ''}`)
  } catch (e) { check(false, `${at}: ${e.message.split('\n')[0]}`) }
  await context.close()
}

try {
  for (const name of engines) {
    console.log(`\n▶ ${name}`)
    const browser = await pw[name].launch()
    try {
      for (const d of SAMPLE) await listen(browser, d, false)
      for (const d of PHONE) await listen(browser, d, true)
    } finally { await browser.close() }
  }
} finally { server.close() }
console.log(`\n# modules ${failed ? 'failed ' + failed : 'ok'}`)
process.exit(failed ? 1 : 0)
