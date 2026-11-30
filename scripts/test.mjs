// The quick suite, its steps at once (the owner, 26 Nov: "can we parallelize them maybe, or reduce heaviness?"): each
// step is a process of its own with its own server, so they run side by side and the whole takes as long as the
// longest, the home's. A step's lines are printed whole as it ends. With --tools, the tools' own tests too.
// Usage: node scripts/test.mjs [--tools]
import { spawn } from 'child_process'
import { readFileSync } from 'fs'

const scripts = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).scripts
const node = (...args) => [process.execPath, args], sh = name => ['sh', ['-c', scripts[name]]]
const steps = [['docs', sh('test:docs')], ['tools\' shell', node('scripts/util-test.mjs')], ['packages', sh('test:modules')], ['home', node('scripts/home-test.mjs')],
  ...process.argv.includes('--tools') ? [['tools\' pages', node('scripts/pages-test.mjs')], ['tools end to end', node('scripts/util-e2e.mjs', 'chromium')]] : []]
const t0 = Date.now()
const done = await Promise.all(steps.map(([name, [cmd, args]]) => new Promise(end => {
  let out = ''
  const p = spawn(cmd, args, { cwd: new URL('..', import.meta.url), stdio: ['ignore', 'pipe', 'pipe'] })
  p.stdout.on('data', d => out += d), p.stderr.on('data', d => out += d)
  p.on('close', status => { console.log(`\n▶ ${name} (${((Date.now() - t0) / 1000).toFixed(0)} s, ${status ? 'failed' : 'ok'})\n${out.trimEnd()}`); end([name, status]) })
})))
const failed = done.filter(([, status]) => status).map(([name]) => name)
console.log(`\n# ${failed.length ? 'failed: ' + failed.join(', ') : 'ok'}, ${steps.length} steps in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
process.exit(failed.length ? 1 : 0)
