// Runs every scripts/pages/<slug>.test.mjs (one Playwright check per page module) and sums the results. A few at a
// time (JOBS, 4 unless said): each is a process of its own with its own server and browser, and one after another the
// fifteen took five minutes of a thirteen-minute suite. A test's lines are printed whole as it ends, not mixed.
// Usage: node scripts/pages-test.mjs [slug…]
import { readdirSync } from 'fs'
import { spawn, spawnSync } from 'child_process'
import { fileURLToPath } from 'url'

const dir = fileURLToPath(new URL('./pages/', import.meta.url))
const only = process.argv.slice(2)
// render first: the pages under test must be the current modules, and a build that dies on a stray module is a failure here
if (spawnSync(process.execPath, [fileURLToPath(new URL('./util-pages.mjs', import.meta.url))], { stdio: 'inherit' }).status !== 0) { console.log('build failed'); process.exit(1) }
const tests = readdirSync(dir).filter(f => f.endsWith('.test.mjs') && (!only.length || only.includes(f.replace('.test.mjs', '')))).sort()
const run = f => new Promise(done => {
  let out = ''
  const p = spawn(process.execPath, [dir + f], { stdio: ['ignore', 'pipe', 'pipe'] })
  p.stdout.on('data', d => out += d), p.stderr.on('data', d => out += d)
  p.on('close', status => { console.log(`\n▶ ${f.replace('.test.mjs', '')}\n${out.trimEnd()}`); done(status) })
})
const queue = [...tests], jobs = Math.max(1, Math.min(tests.length, +process.env.JOBS || 4))
let failed = 0
await Promise.all(Array.from({ length: jobs }, async () => { for (let f; (f = queue.shift());) if (await run(f) !== 0) failed++ }))
console.log(`\n# pages ${tests.length}  failed ${failed}`)
process.exit(failed ? 1 : 0)
