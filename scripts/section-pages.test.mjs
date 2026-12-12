// The sections' pages (scripts/section-pages.mjs): each the home's own blocks as the home has them now, one name, its
// own questions. Run: node --test scripts/section-pages.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'fs'
import { ROOT } from './page-helpers.mjs'
import { section, sprite, foot, dossiers } from './section-pages.mjs'

const PAGES = { lib: ['uses'], util: ['tools'], package: ['modules'], lab: ['lab'], editor: ['editor'], about: ['about', 'numbers', 'road', 'wild'], comparison: ['compare'] }
const home = readFileSync(`${ROOT}index.html`, 'utf8')

// A page written before the home changed (a block edited, its styles or its script, npm run build not run again) would
// show the block as it was, under old stamps
test('each is the home\'s blocks as the home has them now', () => {
  for (const name of Object.keys(PAGES)) assert.equal(readFileSync(`${ROOT}${name}/index.html`, 'utf8'), section(name, home), `${name}/index.html: run npm run build`)
})

// and every package's dossier carries the home's sprite and foot as they are now: written by npm run modules alone, the
// dossiers' foot stood as it was on 1 Dec, pushed so on 9 Dec, till 11 Dec; the build refreshes them now
test('every dossier carries the home\'s sprite and foot as the home has them now', () => {
  const [s, f] = [sprite(home), foot(home)], pages = dossiers()
  const stale = pages.filter(p => { const html = readFileSync(ROOT + p, 'utf8'); return !html.includes(s) || !html.includes(f) })
  assert.ok(pages.length > 300, `${pages.length} dossiers`)
  assert.deepEqual(stale, [], 'run npm run build')
})

// (the tools' and the packages' pages have no questions: the owner, 28 Nov, "I don't think utils/packages need faq";
// nor the library's, 4 Dec, "We are going to need to hide FAQ")
// (nor the lab's and the editor's: 5 Dec, "Research page should not have faq")
const BARE = ['util', 'package', 'lib', 'lab', 'editor']
test('each shows its blocks in sight, in order, then its questions, the tools\' and the packages\' none; one h1, the first block\'s name; no way down the home left in it', () => {
  for (const [name, blocks] of Object.entries(PAGES)) {
    const html = section(name, home), parts = [...html.matchAll(/<section class="part[^"]*" id="([a-z]+)"([^>]*)>/g)]
    assert.deepEqual(parts.map(p => p[1]), BARE.includes(name) ? blocks : [...blocks, 'faq'], name)
    assert.ok(parts.every(p => !/\shidden\b/.test(p[2]) && !/data-block/.test(p[2])), `${name}: a block not in sight, or the home's key on it`)
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${name}: one h1`)
    assert.match(html, new RegExp(`<h1(?: class="vh")? id="${blocks[0]}-title">`), `${name}: its first block's name the page's`)
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))
    const lost = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(id => !ids.has(id))
    assert.deepEqual(lost, [], `${name}: a way to a part the page has not`)
    assert.equal((html.match(/<details id="faq-/g) ?? []).length >= 3, !BARE.includes(name), `${name}: its questions`)
    assert.equal(/<section class="thanks"[^>]*>/.test(html) && !/<section class="thanks"[^>]*\shidden/.test(html), name === 'about', `${name}: the acknowledgements in about's foot alone`)
  }
})

test('a page asked for a block or a question the home has not is an error, not a page without it', () => {
  assert.throws(() => section('util', home.replace('id="tools"', 'id="tools-gone"')), /the home has no part #tools/)
  assert.throws(() => section('about', home.replace('<details id="faq-web-audio">', '<details>')), /the home has no question #faq-web-audio/)
})

// The library's page (the owner, 9 Dec: "I feel like single-page would work better"): one block, a way a section, each
// named in the address by its way, which is the page's alone (the home has a part named plugins already); the
// head's ways lead to them; its head loads audio's elements, the page wearing its own inks for a script's words
test('the library\'s page: a section a way, named in the address; the home\'s block carries no such ids', () => {
  const html = section('lib', home), block = home.match(/<section class="part" id="uses"[\s\S]*?\n    <\/section>/)[0]
  assert.deepEqual([...html.matchAll(/<div class="scene" id="([a-z]+)" data-way="([a-z]+)"/g)].map(m => `${m[1]} ${m[2]}`), ['api api', 'cli cli', 'mcp mcp', 'plugins plugins'])
  assert.deepEqual([...html.matchAll(/<nav class="kinds"[^>]*>([\s\S]*?)<\/nav>/g)].map(m => [...m[1].matchAll(/href="(#[a-z]+)"/g)].map(a => a[1]).join())[0], '#api,#cli,#mcp,#plugins')
  assert.ok(!/<div class="scene" id=/.test(block), 'the home\'s block names its ways by data-way alone')
  assert.equal((home.match(/\sid="plugins"/g) ?? []).length, 1, 'one #plugins on the home')
  assert.match(html, /<html lang="en" data-worn>/)
  assert.match(html, /<script type="module" src="\/audio\/elements\/index\.js"><\/script>/)
  // (what a way lists and what it shows, one to one and in one order: a pane is chosen by its place)
  for (const way of ['api', 'cli', 'mcp', 'plugins']) {
    const scene = block.slice(block.indexOf(`data-way="${way}"`)).split('<div class="scene" data-way=')[0]
    const names = [...scene.matchAll(new RegExp(`<input type="radio" name="${way}" id="${way}-([a-z]+)"`, 'g'))].map(m => m[1])
    const panes = [...scene.matchAll(/<div class="case" data-case="([a-z]+)">/g)].map(m => m[1])
    assert.ok(names.length > 0 && names.length <= 16, `${way}: ${names.length} names, sixteen at the most (home/index.css)`)
    assert.deepEqual(panes, names, `${way}: its panes in its names' order`)
    assert.equal((scene.match(/ checked>/g) ?? []).length, 1, `${way}: one chosen`)
  }
})
