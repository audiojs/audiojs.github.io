// node fetch.mjs → cache/: every recording the bench reads, from the address its list gives (sources.json: the generated
// tracks, Wikimedia Commons' files and a cleaner's demos; reference.json: the productions on the Internet Archive).
// One at a time, a pause between: Commons answers a quick run of downloads with 429. A file there at its size is kept.
import fs from 'node:fs'
import path from 'node:path'
const here = path.dirname(new URL(import.meta.url).pathname), cache = path.join(here, 'cache')
const read = f => JSON.parse(fs.readFileSync(path.join(here, f)))
const wants = [...read('reference.json').map(r => [r.file, r.url, r.size]), ...read('sources.json').flatMap(s => [[s.file, s.url], ...Object.entries(s.rival || {}).map(([k, f]) => [f, s.rivalUrl?.[k]])])]
const pause = ms => new Promise(r => setTimeout(r, ms))
for (const [file, url, size] of wants) {
  const to = path.join(cache, file)
  if (!url || fs.existsSync(to) && (!size || fs.statSync(to).size === size)) continue
  fs.mkdirSync(path.dirname(to), { recursive: true })
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'audiojs-bench/1.0' } })
    if (r.ok) { fs.writeFileSync(to, Buffer.from(await r.arrayBuffer())); console.log('got', file); break }
    console.log(r.status, file, 'again in', 60 * (attempt + 1), 's'); await pause(60000 * (attempt + 1))
  }
  await pause(url.includes('wikimedia') ? 20000 : 1000)
}
