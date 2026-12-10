// The home's menu (scripts/home-menu.mjs): its rows' lists are the home's own blocks as the home has them now, each
// name the way to a page that is there. Run: node --test scripts/home-menu.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'fs'
import { ROOT } from './page-helpers.mjs'
import { menu, lists, plugins, pluginPackages, pluginKinds, kinds } from './home-menu.mjs'
import { VIEW, thin, small } from '../home/pictures/small.js'
import { plugins as cards, families, processors, sorted } from './home-plugins.mjs'

const home = readFileSync(`${ROOT}index.html`, 'utf8')

// A list written before its block changed (a tool featured, an article added, a package moved to another category,
// npm run build not run again) would name what the page no longer holds
test('the lists are the blocks as the home has them now', () => {
  assert.equal(cards(home), home, 'index.html: the plugins\' cards, run npm run build')
  assert.equal(menu(home), home, 'index.html: run npm run build')
})

test('the library\'s tabs, its page\'s own; the tools\' shelves, the articles\' kinds and the packages\' categories, each with how many it holds', () => {
  const made = lists(home)
  assert.deepEqual(Object.keys(made), ['menu-lib', 'menu-plugins', 'menu-plugin-kinds', 'menu-utils', 'menu-lab', 'menu-packages'])
  // (no previews in a row: "instead of previews same-line give categories, like in packages")
  assert.ok(!/<svg class="pic"|<img class="pic"|data-short|data-from/.test(Object.values(made).join('') + home.match(/<section class="part[^"]*" id="over"[\s\S]*?\n    <\/section>/)[0]), 'no picture in the menu')
  // the library's ways: the sections of its page's block (#uses), by name and word: api, cli, mcp, plugins, in the
  // page's own order (the owner, 9 Dec: "Afer cli must come mcp"; the agents before the terminal from 1 Dec till
  // then), a page of sections, no tabs ("The library tabs are bad ... I feel like single-page would work better"),
  // no sdk ("it's called what, elements? It seems to belong to editor page")
  const page = [...home.matchAll(/<div class="scene" data-way="([a-z]+)" role="group" aria-labelledby="way-\1-title">\s*<div class="what"><h3 id="way-\1-title">([^<]*)<\/h3>/g)].map(([, id, word]) => ({ id, word }))
  // (set as a row's categories are; after a way's name its mark, named by its section's word; the editor's ways have
  // none: the owner, 4 Dec, "You removed icons from library - keep them, I meant only icons from editor")
  const tabs = [...made['menu-lib'].matchAll(/<li><a href="\/lib\/#([a-z]+)"><span class="name">([a-z]+)<\/span><i class="mark" role="img" aria-label="([^"]*)" title="([^"]*)" style="--src: url\(\/home\/ways\/(\w+)\.svg\)"><\/i><\/a><\/li>/g)].map(([, id, name, line, title, mark]) => ({ id, name, line, title, mark }))
  assert.deepEqual(tabs.map(t => `${t.id} ${t.name} ${t.mark} ${t.title === t.line}`), ['api api js true', 'cli cli cli true', 'mcp mcp agent true'])
  assert.ok(tabs.every(t => existsSync(`${ROOT}home/ways/${t.mark}.svg`)), 'each mark a file of home/ways/')
  assert.deepEqual(page.map(t => `${t.id} ${t.word}`), ['api JavaScript', 'cli Terminal', 'mcp Agents', 'plugins Plugins'])
  // (the menu's three the page's first three, each named by its section's word; the plugins are the packages' row's)
  assert.deepEqual(tabs.map(t => `${t.id} ${t.line}`), page.slice(0, 3).map(t => `${t.id} ${t.word}`))
  // (nothing of usage's tabs in the page: no radio of them, no mark on the library's block)
  assert.ok(!/name="use"|id="start"|class="with"/.test(home), 'usage\'s tabs are out of the page')
  assert.ok(!/class="mark"/.test(home.match(/<section class="part" id="uses"[\s\S]*?\n    <\/section>/)[0]), 'no mark on the library\'s ways')
  assert.ok(!/ticked|class="ink"/.test(Object.values(made).join('')), 'no label for pulses in the menu\'s lists')
  assert.match(home, /<div class="shelf" id="over-library" data-ticks>[\s\S]*?<ul class="run cols single"><!-- menu-lib: -->/)
  assert.match(home, /<div class="shelf" id="over-editor" data-ticks>[\s\S]*?<ul class="run cols">(?:<li><a href="\/editor\/#(?:web|app|embed|elements)"><span class="name">\w+<\/span><span class="vh"> [^<]+<\/span><\/a><\/li>){4}<\/ul>/)
  // (each the way to its part of the editor's own page, which is that block, kept here and not shown: 5 Dec, "go on
  // with the editor page and home rows leading to pages"; a mode of the part the row unfolded till then)
  assert.match(home, /<section class="part" id="editor" aria-labelledby="editor-title" data-block="editor" hidden>/)
  for (const way of ['web', 'app', 'embed', 'elements']) assert.match(home, new RegExp(`<div class="scene" id="${way}" data-way="${way}"`))
  assert.match(home, /<div class="words"><h3><a href="\/editor\/"><span class="ticked">editor<\/span><\/a><\/h3><\/div>/)
  // (no row unfolds: no part says a row, no chevron at a row's end)
  assert.ok(!/data-door=|class="chev"/.test(home), 'nothing of the accordion in the page')
  assert.ok(!/class="with"|class="n w"/.test(made['menu-lib']) && tabs.every(t => t.line), 'a tab named for a screen reader, no word under the name in sight and no row of the page\'s tabs\' marks')
  assert.ok(plugins(home) > 100, `${plugins(home)} plugins`)
  assert.equal(made['menu-plugins'], String(plugins(home)))
  // (the plugins' row, a row as the others, kept in the page and not shown while they are said on the packages, a
  // trial: data-kept, home/index.css; the part it unfolds says the row; both back on the menu's key)
  assert.match(home, new RegExp(`<div class="shelf" id="over-plugins" data-ticks data-kept>\\s*<div class="words"><h3><a href="/package/\\?plugins"><span class="ticked">plugins</span></a><small><b><!-- menu-plugins: -->${plugins(home)}<!-- /menu-plugins --></b>`))
  // (the menu has no key: the rules in what its rows unfold were on it for some hours of 4 Dec, on or off, then "I
  // think we need version with borders"; the plugins' row is in the page, kept, on no key)
  assert.ok(!/<section class="part" id="over"[^>]* data-variants=/.test(home), 'no key on the menu')
  assert.match(home, /<section class="part" id="plugins" aria-labelledby="plugins-title" data-block="plugins" hidden>/)
  // a row's submenu, a category each: its name, the way to its place on its part's own page, how many it holds, the
  // count in the way with the name; no last item, all: the row's name is the way to all of it
  const listed = name => [...made[name].matchAll(/<li><a href="([^"]+)"(?: data-view="(\w+)")?><span class="name">([^<]+)<\/span><small class="n">(\d+)<\/small><\/a><\/li>/g)].map(([, href, view, name, n]) => ({ href, name, n: +n, ...(view && { view }) }))
  const SUBMENUS = ['menu-plugin-kinds', 'menu-utils', 'menu-lab', 'menu-packages']
  assert.ok(SUBMENUS.every(name => listed(name).length === made[name].match(/<li>/g).length), 'every category written alike')
  assert.ok(SUBMENUS.every(name => !listed(name).some(c => c.name === 'all' || !/[#?]/.test(c.href))), 'no last item, all')
  // the plugins: the categories their part's cards are of, the most processors first, each the way to the plugins'
  // view of the packages' page at it; their counts add up to the plugins there are, each a category the catalogue names
  const cats = JSON.parse(readFileSync(`${ROOT}package/catalog.json`, 'utf8')).categories
  assert.deepEqual(listed('menu-plugin-kinds').map(c => c.href.replace('&amp;', '&')), pluginKinds(home).map(c => c.href.replace('&amp;', '&')))
  assert.ok(listed('menu-plugin-kinds').every(c => /^\/package\/\?plugins&amp;tag=[\w-]+$/.test(c.href) && cats.some(k => `/package/?plugins&amp;tag=${k.tag}` === c.href && k.name.replace('&', '&amp;') === c.name)), 'a plugins\' category one of the packages\', by its name')
  assert.equal(listed('menu-plugin-kinds').reduce((n, c) => n + c.n, 0), plugins(home))
  assert.deepEqual(listed('menu-plugin-kinds').map(c => c.n), listed('menu-plugin-kinds').map(c => c.n).sort((a, b) => b - a), 'the most first')
  assert.equal(listed('menu-plugin-kinds')[0].name, 'effects')
  // the tools: their block's shelves, in its order, each with the tools that stand on it; all of them the tools there are
  const tools = home.match(/<section class="part[^"]*" id="tools"[\s\S]*?\n    <\/section>/)[0]
  const shelves = [...tools.matchAll(/<div class="shelf" data-shelf="([^"]+)">\s*<div class="words">\s*<h3><a href="([^"]+)">([^<]+)<\/a><small>(\d+)/g)].map(([, slug, href, name, n]) => ({ slug, href, name: name.toLowerCase(), n: +n }))
  assert.deepEqual(listed('menu-utils'), shelves.map(({ slug, ...s }) => s))
  assert.deepEqual(shelves.map(s => s.slug), ['convert', 'analyze', 'edit', 'make'])
  assert.ok(shelves.every(s => s.href === `/util/#${s.slug}` && s.n === (tools.match(new RegExp(`<li data-shelf="${s.slug}">`, 'g')) ?? []).length), 'a shelf\'s count the tools on it')
  assert.equal(shelves.reduce((n, s) => n + s.n, 0), +tools.match(/<b data-utils>(\d+)<\/b>/)[1])
  // the articles: the kinds their list names, in its order, each with the articles of it; every article of one kind
  const lab = home.match(/<section class="part[^"]*" id="lab"[\s\S]*?\n    <\/section>/)[0], tagged = [...lab.matchAll(/<li data-tag="([^"]+)"><a href="(\/lab\/[^"]+)">/g)].map(([, tag, href]) => ({ tag, href }))
  const named = lab.match(/<ol data-tags="([^"]+)">/)[1].split(' ')
  assert.equal(tagged.length, (lab.match(/<li[ >]/g) ?? []).length, 'every article of a kind')
  assert.ok(tagged.length >= 10)
  assert.deepEqual(listed('menu-lab'), named.map(name => ({ href: `/lab/?tag=${name}`, name, n: tagged.filter(a => a.tag === name).length })))
  assert.deepEqual(kinds(home).map(k => k.count).reduce((a, b) => a + b), tagged.length)
  for (const { href } of tagged) assert.ok(existsSync(`${ROOT}${href.slice(1)}index.html`), `${href}: no such page`)
  // the categories: every one, in the catalogue's order, with its count
  // (and last the plugins, a view of the part and no category of the catalogue's: "I would add plugins as a category btw")
  assert.deepEqual(listed('menu-packages').map(c => `${c.href} ${c.n}`), [...JSON.parse(readFileSync(`${ROOT}package/catalog.json`, 'utf8')).categories.map(c => `/package/?tag=${c.tag} ${c.n}`), `/package/?plugins ${pluginPackages(home)}`])
  // (counted by the package there, as the row's categories are and the packages' page's filter is; fewer than the
  // processors, a package holding one or more)
  assert.ok(pluginPackages(home) > 100 && pluginPackages(home) <= plugins(home))
  assert.match(readFileSync(`${ROOT}package/index.html`, 'utf8'), new RegExp(`<a href="/package/\\?plugins" data-view="plugin">plugins<small>${pluginPackages(home)}</small></a></nav>`))
  assert.deepEqual(listed('menu-packages').filter(c => c.view).map(c => `${c.name} ${c.view}`), ['plugins plugin'])
  assert.ok(!/class="see"/.test(Object.values(made).join('')))
})

// A device's small cut (home/pictures/small.js): the field alone, and every second bar of a wave, of its dotted form
// and of a spectrum's body, those at 3 mod 4; any other path, and a path that is not bars alone, as it is
test('a device cut small: its view the field\'s, every second bar of a wave kept, nothing else touched', () => {
  assert.equal(VIEW, '12 29 192 96')
  assert.equal(thin('M15 55V99M17 50V104M19 61V93M21 40V114M23 66V88'), 'M15 55V99M19 61V93M23 66V88')
  assert.equal(thin('M-81 10V20M-79 10V20M-77 10V20M-75 10V20'), 'M-81 10V20M-77 10V20', 'a strip drawn from before the field')
  assert.equal(thin('M15 55V99L20 30'), 'M15 55V99L20 30', 'not bars alone: as it is')
  const pic = '<svg class="pic" viewBox="0 0 216 136" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="chrome"><text class="g" x="14" y="18.3">WAV</text></g><path class="wv g" d="M15 1V2M17 1V2M19 1V2"/><path class="dotted" d="M15 1V2M17 1V2"/><path class="bd g" d="M107 1V2M109 1V2"/><path class="fn" d="M15 1V2M17 1V2"/><path class="cut" d="M0 0H5V5z"/></svg>'
  assert.equal(small(pic), '<svg class="pic" viewBox="12 29 192 96" aria-hidden="true"><g class="chrome"><text class="g" x="14" y="18.3">WAV</text></g><path class="wv g" d="M15 1V2M19 1V2"/><path class="dotted" d="M15 1V2"/><path class="bd g" d="M107 1V2"/><path class="fn" d="M15 1V2M17 1V2"/><path class="cut" d="M0 0H5V5z"/></svg>')
  // the tools the home features (kept, not shown), drawn whole: each cut holds half the bars of its drawing's waves,
  // give or take the odd one; and the tools' own block is written cut: each of its devices the field's view, a cut of
  // a cut itself
  const bars = svg => [...svg.matchAll(/<path class="(?:wv|dotted|bd)[^"]*" d="([^"]*)"/g)].reduce((n, m) => n + (m[1].match(/M/g) ?? []).length, 0)
  const drawn = [...home.match(/<!-- featured: -->[\s\S]*?<!-- \/featured -->/)[0].matchAll(/<svg class="pic"[\s\S]*?<\/svg>(?=<span class="t-name">)/g)].map(m => m[0])
  assert.equal(drawn.length, 8)
  for (const d of drawn) { const was = bars(d), now = bars(small(d)); assert.ok(!was || Math.abs(now - was / 2) <= 4, `${was} bars, ${now} kept`) }
  const own = [...home.match(/<section class="part[^"]*" id="tools"[\s\S]*?\n    <\/section>/)[0].matchAll(/<svg class="pic"[\s\S]*?<\/svg>(?=<span class="t-name">)/g)].map(m => m[0])
  assert.ok(own.length >= 24 && own.every(d => d.startsWith(`<svg class="pic" viewBox="${VIEW}"`) && small(d) === d), 'the tools\' own devices, each written as its small cut')
})

// A device's figure on its name's edge (the home's menu's tools, home/index.css; the owner, 30 Nov: "Tuner,
// spectrogram, prosody editor and recorder have some padding-left in images - should not"): a drawing says how far
// past the field's left edge its figure begins where it keeps room there for an axis' figures (the tuner's scale, the
// spectrogram's and the prosody's rows), the picture carries it, cut small too, and the page's stylesheet draws the
// picture back by it; the recorder's take begins on a syllable, not in the pause before one
test('a drawing says how far its figure begins past the field\'s edge; the recorder\'s take begins loud', async () => {
  const { default: panel, WAVE, H } = await import('../home/pictures/panel.js'), { preview } = await import('./util-previews.mjs')
  assert.deepEqual(Object.fromEntries(Object.entries(panel.pictures).filter(([, p]) => p.lead).map(([slug, p]) => [slug, p.lead])), { tuner: 12, spectrogram: 18, prosody: 16 })
  assert.ok(Object.values(panel.pictures).every(p => Number.isFinite(p.lead) && p.lead >= 0 && p.lead < 40))
  assert.match(preview('tuner'), /^<svg class="pic" viewBox="0 0 216 136" preserveAspectRatio="xMidYMax slice" style="--lead: 12" aria-hidden="true">/)
  assert.match(preview('convert-audio'), /^<svg class="pic" viewBox="0 0 216 136" preserveAspectRatio="xMidYMax slice" aria-hidden="true">/)
  assert.match(small(preview('spectrogram')), new RegExp(`^<svg class="pic" viewBox="${VIEW}" style="--lead: 18" aria-hidden="true">`))
  const tools = home.match(/<section class="part[^"]*" id="tools"[\s\S]*?\n    <\/section>/)[0]
  for (const [slug, lead] of [['tuner', 12], ['spectrogram', 18], ['prosody', 16]]) assert.match(tools, new RegExp(`<a href="/util/${slug}/"><svg class="pic" viewBox="${VIEW}" style="--lead: ${lead}" aria-hidden="true">`))
  assert.equal((tools.match(/style="--lead: /g) ?? []).length, 3)
  // (the take's outline over its first bar: how far over the wave's line, of the 22 units its loudest bar stands)
  const outline = panel.pictures.recorder.svg.match(/<path class="cut" d="M[\d.]+ [\d.]+V([\d.]+)H/), mid = (14 + 18 + H - 14) / 2
  assert.ok(outline && mid - outline[1] >= WAVE.one / 2, `the take's first bar ${mid - outline?.[1]} units of ${WAVE.one}`)
})

// The plugins' part (scripts/home-plugins.mjs): a card a family that holds a processor, every processor its dossier
// lists, with the flow its manifest declares; the targets by the flow alone, as @audio/plugin's README states them;
// the cards by category, a shelf each, its name and how many processors it holds; a card's head its family's drawing,
// the packages' own
test('the plugins\' cards: a family each, its processors and their flow off its dossier, the targets by the flow', () => {
  const { order, fams, n } = sorted(home), block = home.match(/<section class="part[^"]*" id="plugins"[\s\S]*?\n    <\/section>/)[0]
  assert.equal(n, plugins(home)); assert.ok(n >= 150 && fams.length >= 15)
  assert.deepEqual(fams.map(f => f.id).sort(), [...home.match(/<section class="part[^"]*" id="modules"[\s\S]*?\n    <\/section>/)[0].matchAll(/<li data-module="([^"]+)"[^>]* data-plugin/g)].map(m => m[1]).sort(), 'every family the packages\' part marks a plugin, and no other')
  assert.equal(order[0], 'effects'); assert.match(block, new RegExp(`<div class="shelves" data-tags="${order.join(' ')}">`))
  // (a shelf a category, in the list's order: its name, the way to the plugins of it among the packages, its processors counted)
  const shelves = [...block.matchAll(/<div class="shelf" data-category="([^"]+)"><div class="words"><h3><a href="([^"]+)">([^<]+)<\/a><small>(\d+)<span class="vh"> processors<\/span><\/small><\/h3><p class="say">([^<]+)<\/p><\/div><ol class="cards">([\s\S]*?)<\/ol><\/div>/g)].map(([, tag, href, name, count, say, cards]) => ({ tag, href, name, count: +count, say, cards }))
  assert.deepEqual(shelves.map(sh => sh.tag), order)
  for (const sh of shelves) { const of = fams.filter(f => f.tag === sh.tag)
    assert.equal(sh.href, `/package/?plugins&amp;tag=${sh.tag}`); assert.equal(sh.name, of[0].category); assert.equal(sh.count, of.reduce((k, f) => k + f.ops.length, 0)); assert.equal((sh.cards.match(/<li data-n=/g) ?? []).length, of.length)
    // (a line on the category under its name, a sentence, a full stop at its end)
    assert.ok(sh.say.length > 30 && /\.$/.test(sh.say), `${sh.tag}: a line on what the category is`) }
  const mods = home.match(/<section class="part[^"]*" id="modules"[\s\S]*?\n    <\/section>/)[0]
  assert.match(block, new RegExp(`<!-- plugins-n: -->${n}<!-- /plugins-n -->`))
  const written = [...block.matchAll(/<li data-n="(\d+)" data-floater="plug-[\w-]+"><article><div class="fig">(<svg class="pic"[\s\S]*?<\/svg>)<\/div><h4><a href="([^"]+)" aria-describedby="plug-[\w-]+">([^<]+)<\/a><small>(\d+)<span class="vh"> processors?<\/span><\/small><\/h4><p class="what">([^<]*)<\/p><ul class="ops">([\s\S]*?)<\/ul><p class="status">(?:<span class="flow">([^<]+)<\/span>)?<span class="runs">([\s\S]*?)<\/span><\/p><\/article><\/li>/g)]
    .map(([, n, pic, href, name, shown, what, ops, flow, runs]) => ({ pic, n: +n, href, name, shown: +shown, flow, runs: [...runs.matchAll(/<span class="(\w+)"[^>]*>([^<]+)<\/span>/g)].map(r => `${r[2]} ${r[1]}`).join(), ops: [...ops.matchAll(/<li( class="whole")?><a href="([^"]+)" title="([^"]+)">([^<]+)<\/a><\/li>/g)].map(o => ({ whole: !!o[1], href: o[2], title: o[3], id: o[4] })) }))
  assert.equal(written.length, fams.length, 'every card written alike')
  for (const [i, f] of fams.entries()) { const c = written[i], live = f.ops.filter(o => !o.tags.includes('whole signal')).length
    assert.equal(c.href, f.href); assert.equal(c.n, f.ops.length); assert.equal(c.shown, f.ops.length)
    // (its drawing the one the packages' part has in that family's link, none on the card its own)
    assert.equal(c.pic, f.pic); assert.ok(mods.includes(`<a href="${f.href}" aria-describedby="mod-${f.id}-about">${c.pic}<span class="name">`), `${f.id}: its drawing the packages' own`)
    assert.deepEqual(c.ops.map(o => `${o.id} ${o.whole} ${o.href}`), f.ops.map(o => `${o.id} ${o.tags.includes('whole signal')} ${o.href}`))
    assert.ok(c.ops.every((o, k) => o.title === `${f.ops[k].id}&#10;${f.ops[k].tags.join(', ')}, ${f.ops[k].n} ${f.ops[k].n === 1 ? 'parameter' : 'parameters'}` && ['effect', 'generator', 'instrument'].includes(f.ops[k].tags[0]) && /^(streaming|whole signal)$/.test(f.ops[k].tags[1])), `${f.id}: a processor's tooltip its tags and parameters`)
    for (const o of f.ops) assert.ok(existsSync(`${ROOT}${o.href.replace(/#.*/, '').slice(1)}index.html`), `${o.href}: no such dossier`)
    // (how many stream; none said where none does: offline is the one word then, not "whole signal" before it)
    assert.equal(c.flow, live === f.ops.length ? 'streaming' : !live ? undefined : `${live} of ${f.ops.length} streaming`)
    // (a streaming processor: a Web Audio Module, an AudioWorklet, today, VST3 and CLAP experimental and an Audio
    // Unit planned unless it is played by notes, which the native builder has not; a family that streams none: offline)
    const native = f.ops.some(o => !o.tags.includes('whole signal') && o.tags[0] !== 'instrument')
    assert.equal(c.runs, !live ? 'offline off' : native ? 'wam on,vst3 exp,clap exp,au soon' : 'wam on', `${f.id}: its targets`)
    // The same said on the packages' part, by the family's module (the owner, 30 Nov: "We could just add a pill to
    // packages that some of them are audio plugins, VST/clap/au/wam, offline/streaming"; 1 Dec: "no need for
    // displaying `streaming` tag next to the plugin. The plugin tooltip is too unstructured - instead it would better
    // be a table with statuses of each plugin"): one pill, plugin, and with it a table, a row a processor of the
    // family's, each counted once: its id, whether it streams, and each target's state for it, the card's own
    const line = mods.match(new RegExp(`<li data-module="${f.id}"[^>]*>[^\\n]*\\n\\s*<p class="what">[^<]*</p>\\s*<div class="plug" data-n="(\\d+)"><b class="is">plugin</b><div class="floater" hidden><table><caption>(\\d+) processors?</caption><thead><tr>(.*?)</tr></thead><tbody>(.*?)</tbody></table><p class="key">.*?</p></div></div>\\n`))
    assert.ok(line, `${f.id}: its module's plugin pill and table`); assert.equal(+line[1], f.ops.length); assert.equal(+line[2], f.ops.length)
    assert.equal(line[3].replace(/<[^>]+>/g, ' ').trim().replace(/\s+/g, ' '), 'id runs wam vst3 clap au')
    const rows = [...line[4].matchAll(/<tr><th scope="row">([^<]+)<\/th><td>(streaming|offline)<\/td>((?:<td><i class="\w+"><span class="vh">[^<]+<\/span><\/i><\/td>){4})<\/tr>/g)].map(([, id, flow, to]) => ({ id, flow, to: [...to.matchAll(/<i class="(\w+)">/g)].map(t => t[1]).join() }))
    assert.deepEqual(rows.map(r => r.id), f.ops.map(o => o.id), `${f.id}: a row a processor`)
    for (const [k, o] of f.ops.entries()) { const whole = o.tags.includes('whole signal'), notes = o.tags[0] === 'instrument'
      assert.equal(rows[k].flow, whole ? 'offline' : 'streaming', `${o.id}: whether it streams`)
      assert.equal(rows[k].to, whole ? 'no,no,no,no' : notes ? 'on,no,no,no' : 'on,exp,exp,soon', `${o.id}: its targets' states`) }
    // (a package under it that holds a processor is marked one, for the word at its row's end where they stand a row each)
    assert.ok(/ data-plugin>/.test(mods.match(new RegExp(`<li data-module="${f.id}"[^>]*>[\\s\\S]*?<div class="floater" id="mod-`))[0]) || f.ops.length === 1, `${f.id}: its plugin packages marked`) }
  // (and no module that holds none says it does)
  assert.equal((mods.match(/<div class="plug" /g) ?? []).length, fams.length)
  // the flow is the dossier's own, a processor's manifest's: one family of each kind, by what its dossier says
  const of = id => written.find(c => c.href === `/package/${id}/`)
  assert.equal(of('filter').flow, 'streaming'); assert.equal(of('stretch').flow, undefined); assert.equal(of('stretch').runs, 'offline off'); assert.match(of('denoise').flow, /^\d+ of 15 streaming$/)
  assert.throws(() => processors({ href: '/package/audio-type/' }), /marked a plugin on the home, and its dossier lists no processor/)
  assert.throws(() => cards(home.replace(/ data-plugin/g, '')), /no family of the packages is marked a plugin/)
  assert.ok(!/<p class="of">(?!\d)/.test(block), 'no category said on a card: its shelf says it')
  // a card's floater, written after the shelves: its processors by id, all of them, those that stream and those
  // that take the whole sound each under its word where a family holds both
  const floats = Object.fromEntries([...block.matchAll(/<div class="floater" id="plug-([\w-]+)" hidden><p class="of">([^<]+)<\/p>([\s\S]*?)<\/div>/g)].map(([, id, of, rest]) => [id, { of, ids: [...rest.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), flows: [...rest.matchAll(/<p class="flow">([^<]+)<\/p>/g)].map(m => m[1]).join() }]))
  assert.equal(Object.keys(floats).length, fams.length); assert.ok(block.indexOf('<div class="floats">') > block.lastIndexOf('<ol class="cards">'), 'the floaters after the shelves, outside their rows')
  for (const f of fams) { const fl = floats[f.id], live = f.ops.filter(o => !o.tags.includes('whole signal')).length
    assert.deepEqual([...fl.ids].sort(), f.ops.map(o => o.id).sort(), `${f.id}: its floater lists its processors`)
    assert.equal(fl.flows, live && live < f.ops.length ? 'streaming,whole signal' : ''); assert.match(fl.of, new RegExp(`^${f.ops.length} processors?, `))
    assert.ok(block.includes(`data-floater="plug-${f.id}"`) && block.includes(`aria-describedby="plug-${f.id}"`), `${f.id}: its card names its floater`) }
  assert.ok(!block.includes('class="key"'), 'no key to the marks under the shelves')
})

test('a block the home has not, or a list with nothing in it, is an error, not a row left empty', () => {
  assert.throws(() => menu(home.replace('id="modules"', 'id="modules-gone"')), /the home has no part #modules/)
  assert.throws(() => menu(home.replace('id="tools"', 'id="tools-gone"')), /the home has no part #tools/)
  assert.throws(() => menu(home.replace(/<div class="shelf" data-category="[^"]+"><div class="words"><h3><a href="\/package\/\?plugins/g, '<div class="shelf"><div class="words"><h3><a href="/package/?plugins')), /no plugin on the plugins' part|names no category/)
  assert.throws(() => menu(home.replace('<div class="shelves" data-tags="effects ', '<div class="shelves" data-tags="')), /a shelf is of one it does not name[^:]*: effects/)
  assert.throws(() => menu(home.replace('<div class="scene" data-way="plugins"', '<div class="scene" data-way="plugs"')), /no way plugins for the menu to leave out|with no mark/)
  assert.throws(() => menu(home.replace('id="uses"', 'id="uses-gone"')), /the home has no part #uses/)
  // (the articles' kinds: an article of none, one of a kind the list does not name, a kind with no article)
  assert.throws(() => menu(home.replace('<li data-tag="archived"><a href="/lab/recording/">', '<li><a href="/lab/recording/">')), /an article of no kind the list names \(data-tag\): \/lab\/recording\//)
  assert.throws(() => menu(home.replace('<li data-tag="archived"><a href="/lab/recording/">', '<li data-tag="tape"><a href="/lab/recording/">')), /an article of no kind the list names/)
  assert.throws(() => menu(home.replace('<ol data-tags="drawing listening editor archived">', '<ol data-tags="drawing listening editor archived tape">')), /a kind with no article: tape/)
  assert.throws(() => menu(home.replace('<ol data-tags="drawing listening editor archived">', '<ol>')), /names no kinds/)
})
