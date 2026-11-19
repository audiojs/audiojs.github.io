// What the generators share (page-helpers.mjs). Run: node --test scripts/page-helpers.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { between } from './page-helpers.mjs'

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
