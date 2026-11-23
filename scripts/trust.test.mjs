// What scripts/trust.mjs reads without the network: licences as SPDX expressions, which of them are permissive, the
// versions npm installs for a range, what an install pulls in, and how many tests a workflow's commands reach.
// Run: node --test scripts/trust.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spdx, permissive, stated, satisfies, closure, workflow, testWorkflow, shell, imports, calls, reach, CORRECTIONS, writeDownloads, days, number, years, starred, organisation } from './trust.mjs'

// SPDX 2.3, Annex D (SPDX license expressions): WITH binds tighter than AND, AND tighter than OR, brackets first; a
// LicenseRef- names a licence of one's own; anything else is no expression
test('spdx: an expression as a tree, AND before OR, brackets first, null for words', () => {
  assert.deepEqual(spdx('MIT'), { id: 'MIT' })
  assert.deepEqual(spdx('MIT OR Apache-2.0 AND GPL-2.0-only'), { or: [{ id: 'MIT' }, { and: [{ id: 'Apache-2.0' }, { id: 'GPL-2.0-only' }] }] })
  assert.deepEqual(spdx('(MIT OR Apache-2.0) AND GPL-2.0-only'), { and: [{ or: [{ id: 'MIT' }, { id: 'Apache-2.0' }] }, { id: 'GPL-2.0-only' }] })
  assert.deepEqual(spdx('(MIT AND OFL-1.1)'), { and: [{ id: 'MIT' }, { id: 'OFL-1.1' }] })
  assert.deepEqual(spdx('GPL-2.0-or-later WITH Classpath-exception-2.0'), { id: 'GPL-2.0-or-later', with: 'Classpath-exception-2.0' })
  assert.deepEqual(spdx('MIT AND LicenseRef-FDK-AAC'), { and: [{ id: 'MIT' }, { id: 'LicenseRef-FDK-AAC' }] })
  for (const words of ['SEE LICENSE IN LICENSE', 'Apache 2.0', 'MIT AND', '(MIT', 'MIT)', 'AND MIT', '', null, undefined]) assert.equal(spdx(words), null, String(words))
})

test('permissive: every licence joined by AND, one offered by OR; an exception leaves it as its licence', () => {
  for (const yes of ['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', '0BSD', 'Zlib', 'CC0-1.0', 'TU-Berlin-2.0', 'BSD-3-Clause AND MIT', 'MIT OR GPL-3.0-only', 'Apache-2.0 WITH LLVM-exception'])
    assert.equal(permissive(yes), true, yes)
  for (const no of ['GPL-2.0', 'GPL-2.0-or-later', 'LGPL-2.1-or-later', 'LGPL-3.0-or-later', 'MIT AND FDK-AAC', '(MIT AND OFL-1.1)', 'MIT AND LGPL-2.1', 'GPL-2.0-only WITH Classpath-exception-2.0', 'UNLICENSED', 'SEE LICENSE IN LICENSE', 'Apache 2.0', null])
    assert.equal(permissive(no), false, String(no))
})

test('stated: a package.json\'s licence, its old forms as one expression, null for none', () => {
  assert.equal(stated({ license: 'MIT AND FDK-AAC' }), 'MIT AND FDK-AAC')
  assert.equal(stated({ license: { type: 'ISC' } }), 'ISC')
  assert.equal(stated({ licenses: [{ type: 'MIT' }, { type: 'Apache-2.0' }] }), '(MIT OR Apache-2.0)')
  assert.equal(stated({ licenses: [{ type: 'BSD-3-Clause' }] }), 'BSD-3-Clause')
  assert.equal(stated({}), null)
  assert.equal(stated({ license: '' }), null)
})

// Each correction says what the code compiled into the package carries beside what it states, with what shows it
test('corrections: a licence each, what is compiled in joined to it, and the evidence for it', () => {
  for (const [name, c] of Object.entries(CORRECTIONS)) {
    assert.ok(spdx(c.licence)?.and, `${name}: an SPDX expression, its own licence AND what it compiles in`)
    assert.ok(c.evidence.length > 20, `${name}: its evidence`)
  }
  assert.equal(permissive(CORRECTIONS['mpg123-decoder'].licence), false, 'mpg123 is LGPL')
  assert.equal(permissive(CORRECTIONS['wasm-media-encoders'].licence), false, 'LAME is LGPL')
})

// The ranges as node-semver's README defines them (github.com/npm/node-semver, "Advanced Range Syntax"): ^1.2.3 is
// >=1.2.3 <2.0.0, ^0.2.3 >=0.2.3 <0.3.0, ^0.0.3 >=0.0.3 <0.0.4, ~1.2.3 >=1.2.3 <1.3.0, 1.x >=1.0.0 <2.0.0,
// ^0.0 >=0.0.0 <0.1.0, ^0.x >=0.0.0 <1.0.0, 1.2.3 - 2.3.4 >=1.2.3 <=2.3.4, 1.2 - 2 >=1.2.0 <3.0.0, >1.2 >=1.3.0; a
// prerelease is under its release, and is met only by a set with a prerelease of its own [major, minor, patch]
// ("Prerelease Tags": >1.2.3-alpha.3 matches 1.2.3-alpha.7 and 3.4.5, not 3.4.5-alpha.9)
test('satisfies: a version against a range as npm reads it', () => {
  const holds = [['1.2.3', '^1.2.3'], ['1.9.9', '^1.2.3'], ['0.2.9', '^0.2.3'], ['0.0.3', '^0.0.3'], ['1.2.9', '~1.2.3'], ['1.4.0', '~1'],
    ['1.0.0', '1.x'], ['1.9.0', '1'], ['2.3.4', '1.2.3 - 2.3.4'], ['2.9.9', '1.2 - 2'], ['1.3.0', '>1.2'], ['1.2.3', '>= 1.2.3 < 2'], ['5.0.0', '*'],
    ['0.6.2', '^0.5.0 || ^0.6.0 || ^0.7.0'], ['3.11.1', '^3.11.1'], ['1.2.3', '=1.2.3'], ['1.2.3', 'v1.2.3'], ['0.0.9', '^0.0'], ['0.9.0', '^0'],
    ['1.2.3-alpha.7', '>1.2.3-alpha.3'], ['3.4.5', '>1.2.3-alpha.3'], ['1.2.3-beta', '^1.2.3-alpha']]
  const fails = [['2.0.0', '^1.2.3'], ['0.3.0', '^0.2.3'], ['0.0.4', '^0.0.3'], ['1.3.0', '~1.2.3'], ['2.0.0', '1.x'], ['2.3.5', '1.2.3 - 2.3.4'],
    ['3.0.0', '1.2 - 2'], ['1.2.9', '>1.2'], ['1.0.0-beta.1', '^1.0.0'], ['0.8.0', '^0.5.0 || ^0.6.0 || ^0.7.0'], ['4.3.0', '^3.11.1'], ['1.2.4', '1.2.3'], ['0.1.0', '^0.0'], ['1.0.0', '^0'],
    ['3.4.5-alpha.9', '>1.2.3-alpha.3'], ['1.5.0-beta', '^1.2.3'], ['1.5.0-beta', '*']]
  for (const [v, r] of holds) assert.equal(satisfies(v, r), true, `${v} in ${r}`)
  for (const [v, r] of fails) assert.equal(satisfies(v, r), false, `${v} not in ${r}`)
  for (const r of ['latest', 'file:../x', 'npm:other@^1', 'github:audiojs/x', 'workspace:*']) assert.equal(satisfies('9.9.9', r), true, `${r}: nothing to hold a copy to`)
})

test('closure: each package once; optional reached only through optional dependencies; what was not found', () => {
  const graph = { a: [['b'], ['c', true], ['gone']], b: [['d'], ['a']], c: [['e'], ['d']], d: [], e: [] }
  const deps = n => graph[n].map(([d, optional]) => graph[d] ? { node: d, optional: !!optional } : { missing: d })
  const { nodes, optional, missing } = closure('a', deps)
  assert.deepEqual(nodes.sort(), ['b', 'c', 'd', 'e'], 'itself left out, a cycle walked once')
  assert.deepEqual(optional.sort(), ['c', 'e'], 'd is also reached through b, which is not optional')
  assert.deepEqual(missing, ['gone'])
  assert.deepEqual(closure('d', deps), { nodes: [], optional: [], missing: [] })
})

test('workflow: its name and its steps\' commands, a block read to where its indent ends', () => {
  const { name, commands } = workflow(`name: test
on: [push]
jobs:
  test:
    steps:
      - uses: actions/checkout@v4
      # a comment
      - run: npm ci
      - name: Run tests
        run: npm test # the suite
      - run: |
          npx playwright install
          npm run test:browser
        env:
          CI: 1
      - run: "node --test test.js"
`)
  assert.equal(name, 'test')
  assert.deepEqual(commands, ['npm ci', 'npm test', 'npx playwright install\nnpm run test:browser', 'node --test test.js'])
})

test('testWorkflow: test.yml, else the one named test, else the one that runs the tests; none where two answer', () => {
  const f = (path, name, ...commands) => ({ path, name, commands })
  assert.equal(testWorkflow([f('.github/workflows/pages.yml', 'test'), f('.github/workflows/test.yml', 'ci')]).path, '.github/workflows/test.yml')
  assert.equal(testWorkflow([f('.github/workflows/test.js.yml', 'test'), f('.github/workflows/pages.yml', 'pages', 'npm test')]).path, '.github/workflows/test.js.yml')
  assert.equal(testWorkflow([f('.github/workflows/ci.yml', 'ci', 'npm i', 'npm run test:all'), f('.github/workflows/deploy.yml', 'deploy', 'npm run build')]).path, '.github/workflows/ci.yml')
  assert.equal(testWorkflow([f('.github/workflows/a.yml', 'a', 'npm test'), f('.github/workflows/b.yml', 'b', 'npm test')]), null)
  assert.equal(testWorkflow([f('.github/workflows/deploy.yml', 'deploy', 'npm run build')]), null)
})

test('shell: a line\'s simple commands, each its words, quotes kept whole', () => {
  assert.deepEqual(shell('CI=1 npm test && npm run b || echo "a b" ; x | y & z'), [['CI=1', 'npm', 'test'], ['npm', 'run', 'b'], ['echo', 'a b'], ['x'], ['y'], ['z']])
  assert.deepEqual(shell("node --test 'test/**/*.test.js' # all\n(cd pkg && npm test)"), [['node', '--test', 'test/**/*.test.js'], ['cd', 'pkg'], ['npm', 'test']])
  assert.deepEqual(shell('npm run \\\n  build'), [['npm', 'run', 'build']])
  assert.deepEqual(shell('for b in x $(echo y); do (cd p-$b && npm test); done'), [['for', 'b', 'in', 'x', '$(echo y)'], ['do'], ['cd', 'p-$b'], ['npm', 'test'], ['done']])
})

test('imports: what a file takes by a path, and whether it builds one as it runs', () => {
  assert.deepEqual(imports(`import a, { b } from './a.js'
import './b.js'
export * from "../c.js"
import {
  d
} from './d.mjs'
const e = await import('./e.js'), f = require('./f.cjs'), g = new URL('./g.js', import.meta.url), h = new URL('./h.wav', import.meta.url)
// import x from './commented.js'
import test from 'tst'`).specs, ['./a.js', './b.js', '../c.js', './d.mjs', 'tst', './e.js', './f.cjs', './g.js'])
  assert.equal(imports("const m = await import('fs')").built, false)
  assert.equal(imports('const m = await import(path)').built, true)
  assert.equal(imports('const u = new URL(`./${name}.js`, import.meta.url)').built, true)
  assert.equal(imports('const u = new URL(`./fixtures/${name}.wav`, import.meta.url)').built, false, 'a fixture, no module')
})

test('calls: the tests a file calls by what it takes from a test framework, none skipped or to do', () => {
  assert.equal(calls(`import test, { ok, is } from 'tst'
test('a', () => ok(1))
test.only('b', () => {})
test.mute('c', () => {})
test.skip('d', () => {})
test.todo('e')
// test('in a comment')
/* test('in a block') */
const retest = () => {}; retest(); x.test(1)`), 3)
  assert.equal(calls(`import t, { is } from 'tst'\nt('a', () => is(1, 1))\nt('b', () => {})`), 2)
  assert.equal(calls(`import { test as check, it } from 'node:test'\ncheck('a', () => {})\nit('b', () => {})\ndescribe('c', () => {})`), 2)
  assert.equal(calls(`const test = require('tape')\ntest('a', t => t.end())`), 1)
  assert.equal(calls(`import { almost } from 'tst'\nfunction test() {}\ntest()`), 0, 'no test function taken')
})

// A checkout as at a commit, its files by path
const tree = files => ({ paths: new Set(Object.keys(files)), has: p => p in files, read: p => files[p] ?? null })
test('reach: the files a workflow\'s commands run, through scripts, workspaces, node and imports', () => {
  const t = tree({
    'package.json': JSON.stringify({ workspaces: ['packages/*'], scripts: { pretest: 'node lint.js', test: 'node test.js && npm run more', more: "node --test 'test/*.test.js'", other: 'node never.js' } }),
    'lint.js': '', 'test.js': "import './test/a.js'", 'test/a.js': "import test from 'tst'\ntest('a', () => {})", 'test/b.test.js': '', 'test/c.test.js': '', 'test/d.js': '', 'never.js': '',
    'packages/x/package.json': JSON.stringify({ scripts: { test: 'node test.js' } }), 'packages/x/test.js': '', 'packages/y/package.json': '{}',
    'site/package.json': JSON.stringify({ scripts: { test: 'node t.js' } }), 'site/t.js': '', 'dir/index.js': ''
  })
  assert.deepEqual(reach(t, ['npm ci', 'npm test']), { files: ['lint.js', 'test.js', 'test/a.js', 'test/b.test.js', 'test/c.test.js'], unknown: [] })
  assert.deepEqual(reach(t, ['npm test --workspaces --if-present']).files, ['packages/x/test.js'])
  assert.deepEqual(reach(t, ['cd site && npm test', 'node dir', 'bun test/d.js']).files, ['dir/index.js', 'site/t.js', 'test/d.js'])
  assert.deepEqual(reach(t, ['python3 check.py', 'npx playwright install --with-deps', 'npx playwright test', 'node -e "1"', 'sudo apt-get install x', '${{ matrix.run }}']).unknown,
    ['python3', 'npx playwright', 'node -e', 'a step run from an expression'])
})

// The home's figure is rewritten by every npm run modules, so it cannot go stale: the counts and dates as npm's
// downloads API answers them (api.npmjs.org/downloads/point/last-month/audio-type, 17 Nov 2026: 1564209, 2026-10-18 to
// 2026-11-16)
test('writeDownloads: a page\'s downloads written anew where it marks them, a meta that no longer says them stopping it', () => {
  const d = { count: 1564209, start: '2026-10-18', end: '2026-11-16' }, api = 'https://api.npmjs.org/downloads/point/2026-10-18:2026-11-16/audio-type'
  assert.equal(days(d), '18 Oct – 16 Nov 2026')
  assert.equal(days({ start: '2026-12-18', end: '2027-01-16' }), '18 Dec 2026 – 16 Jan 2027', 'the first day\'s year where it is another')
  assert.equal(number(1564209), '1,564,209')
  const page = `<meta name="description" content="Open audio. 9 npm downloads of x, 1 Sept – 30 Sept 2026. W3C." data-downloads>
<meta name="other" content="9M+ downloads">
<p>Open; <a href="https://www.npmjs.com/org/audio" data-downloads>9 npm downloads of x, 1 Sept – 30 Sept 2026</a>.</p>
<li><a href="https://www.npmjs.com/org/audio" data-downloads><b>9</b><span>npm downloads</span></a></li>
<li><a href="https://www.npmjs.com/org/audio"><b>300+</b><span>packages</span></a></li>`
  const once = writeDownloads(page, 'audio-type', d)
  assert.equal(once, `<meta name="description" content="Open audio. 1,564,209 npm downloads of audio-type, 18 Oct – 16 Nov 2026. W3C." data-downloads>
<meta name="other" content="9M+ downloads">
<p>Open; <a href="${api}" data-downloads>1,564,209 npm downloads of audio-type, 18 Oct – 16 Nov 2026</a>.</p>
<li><a href="${api}" data-downloads><b>1,564,209</b><span>npm downloads of <span class="whole">audio-type</span>, <span class="whole">18 Oct – 16 Nov 2026</span></span></a></li>
<li><a href="https://www.npmjs.com/org/audio"><b>300+</b><span>packages</span></a></li>`, 'what is unmarked untouched')
  assert.equal(writeDownloads(once, 'audio-type', d), once, 'written again, the same')
  assert.throws(() => writeDownloads('<meta name="description" content="9M+ npm downloads/month" data-downloads>', 'audio-type', d), /a meta marked data-downloads says no downloads/)
})

test('the organisation: whole years since its day, its stars in thousands, its record from GitHub\'s two answers', async () => {
  const at = day => new Date(`${day}T00:00Z`)
  assert.equal(years('2016-05-28', at('2026-11-22')), 10)
  assert.equal(years('2016-05-28', at('2026-05-27')), 9, 'the day before its day')
  assert.equal(years('2016-05-28', at('2026-05-28')), 10, 'on its day')
  assert.deepEqual([starred(999), starred(2529), starred(12040)], ['999', '2.5k', '12.0k'])
  const github = async path => path === 'orgs/audiojs' ? { created_at: '2016-05-28T06:56:37Z' } : [{ stargazers_count: 7 }, { stargazers_count: 35 }, {}]
  const org = await organisation(github)
  assert.deepEqual({ ...org, date: null }, { name: 'audiojs', since: '2016-05-28', repos: 3, stars: 42, date: null })
  assert.equal(await organisation(async () => null), null, 'GitHub silent: no record')
})
