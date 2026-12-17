// The engines over a set of the corpus: node run.mjs <set> [engine ...], a JavaScript one or its variant as engines.mjs
// names it, or a Python one as engines/<name>.py (engines/README.md: its venv in cache/engines/<name>/venv).
// Reads cache/corpus/<set>/index.json ({ clips: [{ id, audio }] }, audio relative to it), writes each clip's notes to
// cache/out/<set>/<engine>/<id>.json. A clip already written is skipped unless FORCE=1. JavaScript: $WORKERS (default 4)
// workers, a clip per job; Python: one process an engine, its model loaded once, the engines one after another.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ENGINES, known, decode, transcribe } from './engines.mjs'

const HERE = dirname(fileURLToPath(import.meta.url)), CACHE = process.env.BENCH_CACHE || join(HERE, 'cache')

if (isMainThread) {
  const [set, ...names] = process.argv.slice(2)
  if (!set) { console.error('usage: node run.mjs <set> [' + Object.keys(ENGINES).join('|') + ' ...]'); process.exit(1) }
  const dir = join(CACHE, 'corpus', set), index = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8'))
  const jobs = [], py = e => existsSync(join(HERE, 'engines', e + '.py'))
  for (const engine of names.length ? names : Object.keys(ENGINES)) {
    if (!known(engine) && !py(engine)) throw Error('no engine ' + engine)
    mkdirSync(join(CACHE, 'out', set, engine), { recursive: true })
    for (const c of index.clips) {
      const out = join(CACHE, 'out', set, engine, c.id + '.json')
      if (process.env.FORCE || !existsSync(out)) jobs.push({ engine, audio: join(dir, c.audio), out })
    }
  }
  for (const engine of new Set(jobs.filter(j => py(j.engine)).map(j => j.engine))) {
    const list = join(CACHE, 'out', set, engine + '.todo'), mine = jobs.filter(j => j.engine === engine), t = Date.now()
    writeFileSync(list, mine.map(j => j.audio + '\t' + j.out).join('\n'))
    const r = spawnSync(join(CACHE, 'engines', engine, 'venv', 'bin', 'python'), ['-I', join(HERE, 'engines', engine + '.py'), '@' + list], { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8', maxBuffer: 2 ** 28 })
    const done = mine.filter(j => existsSync(j.out)).length
    console.log(`${set}: ${engine} ${done}/${mine.length} clips, ${((Date.now() - t) / 1000).toFixed(0)} s` + (r.status ? `, exit ${r.status}: ${r.stderr.trim().split('\n').slice(-3).join(' | ')}` : ''))
  }
  jobs.splice(0, jobs.length, ...jobs.filter(j => !py(j.engine)))
  let done = 0, failed = 0, next = 0
  const total = jobs.length, t0 = Date.now(), W = Math.min(+(process.env.WORKERS || 4), total)
  const work = () => new Promise(resolve => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: {} })
    const give = () => next < total ? w.postMessage(jobs[next++]) : (w.terminate(), resolve())
    w.on('message', m => {
      done++; if (m.error) failed++, console.error(m.out, m.error)
      if (done % 10 === 0 || done === total) process.stdout.write(`\r${set}: ${done}/${total} clips, ${failed} failed, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
      give()
    })
    w.on('error', e => { console.error(e); resolve() })
    give()
  })
  await Promise.all(Array.from({ length: W }, work))
  console.log(total ? '' : `${set}: nothing to run`)
} else {
  parentPort.on('message', async ({ engine, audio, out }) => {
    try {
      const fs = 44100, r = await transcribe(engine, decode(audio, fs), fs)
      writeFileSync(out, JSON.stringify(r))
      parentPort.postMessage({ out })
    } catch (e) { parentPort.postMessage({ out, error: String(e.stack || e) }) }
  })
}
