// What the generators share (page-helpers.mjs). Run: node --test scripts/page-helpers.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { between, forwards } from './page-helpers.mjs'

// A generator writes into a page between a pair of markers; a second comment opening as a marker does once swallowed
// a section's head (2026-11-11), so each marker must stand once, the opening first
test('between: what stands between a page\'s markers written anew, the markers once each', () => {
  assert.equal(between('a<!-- x: what goes here -->OLD<!-- /x -->b', 'x', 'NEW'), 'a<!-- x: what goes here -->NEW<!-- /x -->b')
  assert.equal(between('<!-- x: --><!-- /x -->', 'x', ''), '<!-- x: --><!-- /x -->', 'nothing between, nothing written')
  assert.equal(between('<!-- x: --><!-- /x --><!-- xy: -->o<!-- /xy -->', 'x', '1'), '<!-- x: -->1<!-- /x --><!-- xy: -->o<!-- /xy -->', 'another name that starts the same is not it')
  for (const [page, why] of [
    ['a<!-- x: one --><p>head</p><!-- x: two -->o<!-- /x -->', 'two openings'],
    ['a<!-- x: -->o<!-- /x --><!-- /x -->', 'two closings'],
    ['a<!-- /x --><!-- x: -->', 'the closing first'],
    ['a<!-- x: -->o', 'no closing'],
    ['no markers', 'none']
  ]) assert.throws(() => between(page, 'x', 'NEW', 'page.html'), /page\.html: the x markers must stand once each/, why)
})

// An old address is kept by a page that only forwards it (Pages cannot redirect); the generators leave such a page
// out of the chrome, the lab's frame and the sitemap. The logo's lab is at /logo/, its address of a while forwards
test('forwards: a page that only forwards an old address, not the page it forwards to', () => {
  for (const f of ['lab/logo/index.html', 'modules/index.html', 'playground.html']) assert.ok(forwards(f), f)
  for (const f of ['logo/index.html', 'lab/index.html', 'index.html']) assert.ok(!forwards(f), f)
})
