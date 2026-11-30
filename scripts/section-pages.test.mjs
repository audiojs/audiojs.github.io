// The sections' pages (scripts/section-pages.mjs): each the home's own blocks as the home has them now, one name, its
// own questions. Run: node --test scripts/section-pages.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'fs'
import { ROOT } from './page-helpers.mjs'
import { section } from './section-pages.mjs'

const PAGES = { lib: ['start'], util: ['tools'], package: ['modules'], lab: ['lab'], about: ['about', 'numbers', 'road', 'wild'], comparison: ['compare'] }
const home = readFileSync(`${ROOT}index.html`, 'utf8')

// A page written before the home changed (a block edited, its styles or its script, npm run build not run again) would
// show the block as it was, under old stamps
test('each is the home\'s blocks as the home has them now', () => {
  for (const name of Object.keys(PAGES)) assert.equal(readFileSync(`${ROOT}${name}/index.html`, 'utf8'), section(name, home), `${name}/index.html: run npm run build`)
})

// (the tools' and the packages' pages have no questions: the owner, 28 Nov, "I don't think utils/packages need faq")
const BARE = ['util', 'package']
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
  assert.throws(() => section('lib', home.replace('<details id="faq-web-audio">', '<details>')), /the home has no question #faq-web-audio/)
})
