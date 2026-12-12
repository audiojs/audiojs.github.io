// Gathers what the site says of each package of the catalogue that a reader can check, into one dated file,
// package/trust.json, which scripts/modules-page.mjs sets in each dossier and on the home: its licence, as its
// package.json states it (an SPDX expression); the libraries it bundles, a LICENSE.<library> file each in the package;
// what its install pulls in, each package of it under its licence, those not permissive named apart; its npm downloads
// of the last month, with the window's dates (api.npmjs.org); how many tests its repository's CI runs, the test calls
// in the files the test workflow's commands reach, counted in the source at the commit GitHub has at the repository's
// head; and CI's verdict on that commit, with its run (api.github.com; GH_TOKEN or GITHUB_TOKEN optional: without one
// GitHub answers 60 requests an hour, about one a repository). The packages are the modules' (the checkouts beside this
// repo: AUDIO, AUDIO_ROOT, PROJECTS), each dependency read where npm installs it from: the checkout of that name whose
// version meets the range asked, else the first copy on Node's way up through node_modules that does. A fact not read
// is left out, never guessed. Run: npm run trust, then npm run modules
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs'
import { execFileSync } from 'child_process'
import { join, resolve, dirname, basename, posix } from 'path'
import { homedir } from 'os'
import { pathToFileURL } from 'url'
import { ROOT, esc } from './page-helpers.mjs'
import { AUDIO } from './serve.mjs'

// Permissive: a licence that asks of who ships the code no more than its notice. TU-Berlin-2.0 is the GSM 06.10
// library's: "Any use of this software is permitted provided that this notice is not removed" (@audio/decode-gsm,
// LICENSE.libgsm)
export const PERMISSIVE = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', '0BSD', 'Zlib', 'CC0-1.0', 'TU-Berlin-2.0'])

// Licences stated that are not the whole of what a package is: the code it compiles in carries its own. Each with what
// shows it
export const CORRECTIONS = {
  'mpg123-decoder': { licence: 'MIT AND LGPL-2.1-only', evidence: 'its README: "Based on mpg123", compiled to WebAssembly in it; mpg123\'s COPYING: "free software under the terms of the LGPL v2.1" (@audio/decode-mp3 carries it, LICENSE.mpg123)' },
  'wasm-media-encoders': { licence: 'MIT AND LGPL-2.0-or-later AND BSD-3-Clause', evidence: 'its README: "The LAME MP3 and Ogg Vorbis audio encoders, compiled to minimal WebAssembly"; its wasm/mp3.wasm holds LAME\'s version line ("LAME %s version %s", http://lame.sf.net); LAME is under the GNU Library GPL, version 2 or any later version (lame.h; @audio/encode-mp3 carries it, LICENSE.lame); its wasm/ogg.wasm holds libvorbis\'s ("Xiph.Org libVorbis I 20200704"), under BSD-3-Clause (its COPYING)' },
  '@wasm-audio-decoders/flac': { licence: 'MIT AND BSD-3-Clause', evidence: 'its README: "Based on libFLAC and codec-parser", libFLAC compiled to WebAssembly in it; libFLAC is under Xiph.Org\'s BSD licence, BSD-3-Clause (its COPYING.Xiph); codec-parser, LGPL-3.0-or-later, is a dependency of its own' },
  '@wasm-audio-decoders/ogg-vorbis': { licence: 'MIT AND BSD-3-Clause', evidence: 'its README: "Based on libvorbis and codec-parser", libvorbis compiled to WebAssembly in it; libvorbis is under BSD-3-Clause (its COPYING); codec-parser, LGPL-3.0-or-later, is a dependency of its own' }
}

// An SPDX expression as a tree: { id } a licence (a LicenseRef too), { id, with } one with an exception, { and: [a, b] },
// { or: [a, b] }; null where the text is no expression (SEE LICENSE IN …, a licence named in words)
export const spdx = text => {
  const tokens = String(text ?? '').match(/[()]|[^\s()]+/g) ?? [], op = (t, o) => t?.toUpperCase() === o
  let i = 0
  const atom = () => {
    if (tokens[i] === '(') { i++; const e = or(); if (tokens[i++] !== ')') throw Error('unclosed'); return e }
    const id = tokens[i++]
    if (!id || ['AND', 'OR', 'WITH', ')'].includes(id.toUpperCase()) || !/^(?:DocumentRef-[\w.-]+:)?[\w.-]+\+?$/.test(id)) throw Error('no licence')
    if (!op(tokens[i], 'WITH')) return { id }
    const ex = tokens[++i]; i++
    if (!ex || !/^[\w.-]+$/.test(ex)) throw Error('no exception')
    return { id, with: ex }
  }
  const and = () => { let e = atom(); while (op(tokens[i], 'AND')) { i++; e = { and: [e, atom()] } } return e }
  const or = () => { let e = and(); while (op(tokens[i], 'OR')) { i++; e = { or: [e, and()] } } return e }
  if (!tokens.length) return null
  try { const e = or(); return i === tokens.length ? e : null } catch { return null } // (not an expression: null says so)
}
// Permissive where every licence it joins with AND is, and one of those it offers with OR; an exception only adds
// leave, so a licence with one is as its licence
export const permissive = text => { const ok = t => t.or ? t.or.some(ok) : t.and ? t.and.every(ok) : PERMISSIVE.has(t.id), t = spdx(text); return !!t && ok(t) }
// The licence a package.json states: its expression, the old forms ({ type }, licenses: [...]) as one; null where none
export const stated = p => typeof p.license === 'string' ? p.license.trim() || null : p.license?.type ?? (Array.isArray(p.licenses) && p.licenses.length
  ? (l => l.length > 1 ? `(${l.join(' OR ')})` : l[0])(p.licenses.map(l => l.type ?? l)) : null)

// A version against a range as npm reads one: ^, ~, x-ranges, comparators and hyphens, sets parted by ||; a prerelease
// only by a set that names a prerelease of its own release (1.2.3-beta by >=1.2.3-alpha, not by ^1.0.0). A range
// that is no semver (a tag, a path, a URL, an alias) is met by any copy: there is nothing in it to hold one to
const version = v => { const m = String(v).trim().replace(/^[=v]+/, '').match(/^(\d+|[xX*])?(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([\w.-]+))?(?:\+[\w.-]+)?$/)
  return m && { at: [m[1], m[2], m[3]].map(p => p == null || /[xX*]/.test(p) ? null : +p), pre: m[4] ?? '' } }
const order = (a, b) => {
  for (let k = 0; k < 3; k++) if (a.at[k] !== b.at[k]) return a.at[k] - b.at[k]
  if (!a.pre || !b.pre) return !a.pre - !b.pre
  const x = a.pre.split('.'), y = b.pre.split('.')
  for (let k = 0; k < Math.max(x.length, y.length); k++) {
    if (x[k] == null || y[k] == null) return x[k] == null ? -1 : 1
    if (x[k] !== y[k]) return /^\d+$/.test(x[k]) && /^\d+$/.test(y[k]) ? x[k] - y[k] : /^\d+$/.test(x[k]) ? -1 : /^\d+$/.test(y[k]) ? 1 : x[k] < y[k] ? -1 : 1
  }
  return 0
}
// (a partial version's bounds: 1.2 is from 1.2.0 up to, not to, 1.3.0)
const floor = v => ({ at: v.at.map(p => p ?? 0), pre: v.pre })
const ceiling = v => { const k = v.at.indexOf(null); return k < 0 ? null : k === 0 ? { at: [Infinity, 0, 0], pre: '' } : { at: v.at.map((p, j) => j < k - 1 ? p : j === k - 1 ? p + 1 : 0), pre: '' } }
const bounds = (o, v) => {
  if (o === '^') { const k = v.at.findIndex((p, j) => p !== 0 || j === 2 || v.at[j + 1] == null), up = v.at.map((p, j) => j < k ? 0 : j === k ? (p ?? 0) + 1 : 0)
    return [['>=', floor(v)], ['<', { at: v.at[0] == null ? [Infinity, 0, 0] : up, pre: '' }]] }
  if (o === '~') return [['>=', floor(v)], ['<', v.at[1] == null ? ceiling(v) : { at: [v.at[0], v.at[1] + 1, 0], pre: '' }]]
  const top = ceiling(v)
  if (!o || o === '=') return top ? [['>=', floor(v)], ['<', top]] : [['=', v]]
  if (o === '>') return top ? [['>=', top]] : [['>', v]]
  if (o === '<=') return top ? [['<', top]] : [['<=', v]]
  return [[o, floor(v)]]
}
const holds = (o, a, b) => (c => o === '>=' ? c >= 0 : o === '>' ? c > 0 : o === '<' ? c < 0 : o === '<=' ? c <= 0 : c === 0)(order(a, b))
export const satisfies = (have, range) => {
  const v = version(have), sets = String(range ?? '').trim().split('||').map(s => s.trim())
  const parsed = sets.map(s => {
    const h = s.match(/^(\S+)\s+-\s+(\S+)$/)
    if (h) { const a = version(h[1]), b = version(h[2]); return a && b && [['>=', floor(a)], ...(ceiling(b) ? [['<', ceiling(b)]] : [['<=', b]])] }
    const cs = s ? s.replace(/(>=|<=|[<>=^~])\s+/g, '$1').split(/\s+/) : ['*']
    const all = cs.map(c => { const m = c.match(/^(>=|<=|[<>=^~])?(.*)$/), w = version(m[2] || '*'); return w && bounds(m[1], w) })
    return all.every(Boolean) && all.flat()
  })
  if (!v || !v.at.every(p => p != null) || parsed.some(p => !p)) return true
  return parsed.some(cs => cs.every(([o, w]) => holds(o, v, w)) && (!v.pre || cs.some(([, w]) => w.pre && w.at.every((p, k) => p === v.at[k]))))
}

// What installing a package brings, by npm's rules: its dependencies, its optional ones (installed where they install)
// and its peers but those marked optional, then theirs, each once. `deps(node)` lists a node's as { node, optional },
// or { missing } where none is found. The closure: the nodes reached, the keys of those reached only through an
// optional dependency, and what was not found
export const closure = (root, deps, key = n => n) => {
  const all = new Map(), firm = new Set(), missing = new Set()
  const walk = strict => {
    const seen = new Set([key(root)]), queue = [root]
    for (let n; (n = queue.shift()) !== undefined;) for (const d of deps(n)) {
      if (d.missing) { missing.add(d.missing); continue }
      const k = key(d.node)
      if ((strict && d.optional) || seen.has(k)) continue
      seen.add(k), queue.push(d.node), strict ? firm.add(k) : all.set(k, d.node)
    }
  }
  walk(false), walk(true)
  return { nodes: [...all.values()], optional: [...all.keys()].filter(k => !firm.has(k)), missing: [...missing] }
}

// A workflow's name and the commands its steps run (a block, | or >, read to where its indent ends)
export const workflow = yaml => {
  const lines = yaml.split('\n'), commands = [], unquote = s => s.replace(/^(['"])(.*)\1$/, '$2')
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(?:-\s+)?run:\s*(.*?)\s*$/)
    if (!m) continue
    if (!/^[|>][-+]?\d*(?:\s+#.*)?$/.test(m[1])) { commands.push(unquote(m[1].replace(/\s+#.*$/, ''))); continue }
    const key = lines[i].indexOf('run:'), block = []
    while (i + 1 < lines.length && (!lines[i + 1].trim() || lines[i + 1].search(/\S/) > key)) block.push(lines[++i])
    const cut = Math.min(...block.filter(l => l.trim()).map(l => l.search(/\S/)))
    commands.push(block.map(l => l.slice(cut)).join('\n').trim())
  }
  return { name: unquote(yaml.match(/^name:\s*(.*?)\s*$/m)?.[1] ?? ''), commands }
}
// The test workflow of a repository: test.yml, as the publish gates read it (@audio/plugin's tools/tested.js); else the
// one named test; else the one that runs the test script. One, or none where two answer
export const testWorkflow = flows => {
  for (const by of [f => /(?:^|\/)test\.ya?ml$/.test(f.path), f => f.name === 'test', f => f.commands?.some(c => /\bnpm\s+(?:t|test|tst|run(?:-script)?\s+test[\w:-]*)(?:\s|$)/.test(c))]) {
    const found = flows.filter(by)
    if (found.length) return found.length === 1 ? found[0] : null
  }
  return null
}
// A shell line's simple commands, each its words: parted at &&, ||, ;, |, & and line ends outside quotes, a
// backslash at a line's end joining it to the next, the brackets of a group dropped ($( … ) kept in its word)
export const shell = line => {
  const out = []
  let words = [], word = null, q = null, sub = 0
  const end = () => { if (word != null) words.push(word), word = null }, cut = () => { end(); if (words.length) out.push(words), words = [] }
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) { if (c === q) q = null; else if (c === '\\' && q === '"' && i + 1 < line.length) word += line[++i]; else word += c; continue }
    if (c === '\\' && line[i + 1] === '\n') { i++; continue }
    if (c === '\\') { word = (word ?? '') + (line[++i] ?? ''); continue }
    if (c === "'" || c === '"') { q = c, word ??= ''; continue }
    if (c === '#' && word == null) { while (i + 1 < line.length && line[i + 1] !== '\n') i++; continue }
    if (c === '(' && word?.endsWith('$')) { sub++, word += c; continue }
    if (sub) { if (c === ')') sub--; word += c; continue }
    if (/[;&|\n()]/.test(c)) { cut(); continue }
    if (/\s/.test(c)) { end(); continue }
    word = (word ?? '') + c
  }
  cut()
  return out
}
// What a file imports by a path (import, export from, import(), require, new URL to a module), and whether it loads
// a module by a path built as it runs, which the source does not show
export const imports = src => {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\\w])\/\/[^\n]*/g, '$1'), specs = []
  let built = false
  for (const m of code.matchAll(/\b(?:import|export)\s+(?:[\w$*{}\s,]+?\s+from\s*)?(['"])([^'"\n]+)\1/g)) specs.push(m[2])
  for (const m of code.matchAll(/\b(import|require)\s*\(/g)) {
    const l = code.slice(m.index + m[0].length).match(/^\s*(?:(['"])([^'"\n]*)\1|`([^`$]*)`)\s*[,)]/)
    l ? specs.push(l[2] ?? l[3]) : built = true
  }
  for (const m of code.matchAll(/\bnew URL\(\s*(['"`])([^'"`]*)\1/g)) if (/\.[cm]?js$/.test(m[2])) m[2].includes('${') ? built = true : specs.push(m[2])
  return { specs, built }
}
// How many tests a file calls: the calls of what it takes from a test framework (tst, node:test, tape) by name, its
// focused and quiet forms with them (only, mute, demo, fork), not those skipped or to do
export const calls = src => {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\\w])\/\/[^\n]*/g, '$1'), names = new Set()
  for (const m of code.matchAll(/\bimport\s+([\w$]+)?\s*,?\s*(?:\{([^}]*)\})?\s*from\s*(['"])(tst|node:test|tape)\3/g)) {
    if (m[1]) names.add(m[1])
    for (const s of (m[2] ?? '').split(',')) { const [a, b] = s.trim().split(/\s+as\s+/); if (a === 'test' || (a === 'it' && m[4] === 'node:test')) names.add(b ?? a) }
  }
  for (const m of code.matchAll(/\b(?:const|let|var)\s+(?:([\w$]+)|\{([^}]*)\})\s*=\s*require\(\s*(['"])(tst|node:test|tape)\3\s*\)/g)) {
    if (m[1]) names.add(m[1])
    for (const s of (m[2] ?? '').split(',')) { const [a, b] = s.trim().split(/\s*:\s*/); if (a === 'test' || a === 'it') names.add(b ?? a) }
  }
  return [...names].reduce((n, name) => n + (code.match(new RegExp(`(?<![\\w$.])${name.replace(/\$/g, '\\$')}(?:\\.(?:only|mute|demo|fork))?\\s*\\(`, 'g'))?.length ?? 0), 0)
}

// The files a workflow's commands run in a checkout (`tree`: has, read, paths, as at a commit): each command followed
// through npm's scripts (with their pre and post, a workspace's), node's, bun's and deno's files, then each file
// through what it imports by a relative path. `unknown` names what runs that the source cannot show (a tool not known
// here, a path built as it runs): where a file of tests is left that none of these reach, CI may run it too
const QUIET = new Set(['cd', 'echo', 'printf', 'test', '[', 'exit', 'true', 'false', 'export', 'set', 'unset', 'mkdir', 'rm', 'cp', 'mv', 'ls', 'cat', 'touch', 'curl', 'wget', 'sudo', 'apt', 'apt-get', 'brew', 'pip', 'pip3', 'git', 'tar', 'unzip', 'chmod', 'sleep', 'source', '.', 'tsc', 'node-gyp', 'esbuild', 'pulseaudio', 'pactl'])
const NODE_VALUE = new Set(['-r', '--require', '--import', '--loader', '--experimental-loader', '-C', '--conditions', '--input-type', '--env-file', '--test-reporter', '--test-reporter-destination', '--test-name-pattern', '--test-skip-pattern', '--test-concurrency', '--test-timeout'])
export const reach = (tree, commands) => {
  const files = new Set(), unknown = new Set(), done = new Set()
  const at = (cwd, p) => posix.normalize(posix.join(cwd, p)).replace(/^(?:\.\/)+|\/$/g, '').replace(/^\.$/, '')
  const json = p => { const s = tree.read(p); return s == null ? null : JSON.parse(s) }
  const glob = (cwd, g) => { const re = RegExp(`^${at(cwd, g).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '\0').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\0/g, '(?:.*/)?')}$`); return [...tree.paths].filter(p => re.test(p)) }
  // (a file as node finds it: the path, with an extension, or a folder's index)
  const file = (cwd, p) => { if (p.includes('$')) return unknown.add(p); const f = at(cwd, p), to = [f, `${f}.js`, `${f}.mjs`, `${f}.cjs`, `${f}/index.js`].find(x => tree.has(x)); to ? files.add(to) : unknown.add(f) }
  const script = (dir, s) => {
    const p = json(at(dir, 'package.json'))
    if (done.has(`${dir}:${s}`) || p?.scripts?.[s] == null) return
    done.add(`${dir}:${s}`)
    for (const x of [`pre${s}`, s, `post${s}`]) if (p.scripts[x] != null) run(p.scripts[x], dir)
  }
  const workspaces = (dir, only) => (w => Array.isArray(w) ? w : w?.packages ?? [])(json(at(dir, 'package.json'))?.workspaces).flatMap(w => glob(dir, `${w}/package.json`)).map(posix.dirname)
    .filter(d => !only.length || only.some(o => at(dir, o) === d || json(`${d}/package.json`)?.name === o))
  const npm = (args, cwd) => {
    let sub, name, ws = false, dir = cwd
    const only = []
    for (let k = 0; k < args.length; k++) {
      const a = args[k]
      if (a === '--') break
      if (a === '--workspaces' || a === '-ws') ws = true
      else if (a === '--prefix' || a === '-C') dir = at(cwd, args[++k] ?? '')
      else if (a.startsWith('--prefix=')) dir = at(cwd, a.slice(9))
      else if (a === '-w' || a === '--workspace') only.push(args[++k])
      else if (a.startsWith('--workspace=')) only.push(a.slice(12))
      else if (a.startsWith('-')) continue
      else if (!sub) sub = a
      else name ??= a
    }
    const s = ['t', 'test', 'tst'].includes(sub) ? 'test' : ['start', 'stop', 'restart'].includes(sub) ? sub : ['run', 'run-script', 'rum', 'urn'].includes(sub) ? name : null
    if (s) for (const d of ws || only.length ? workspaces(dir, only) : [dir]) script(d, s)
  }
  const node = (args, cwd, test = false) => {
    let k = 0
    for (; k < args.length && args[k].startsWith('-'); k++) {
      if (args[k] === '--test') test = true
      else if (['-e', '--eval', '-p', '--print'].includes(args[k])) return unknown.add('node -e')
      else if (NODE_VALUE.has(args[k])) k++
    }
    const rest = args.slice(k)
    if (!test) return rest[0] ? file(cwd, rest[0]) : unknown.add('node')
    const named = rest.filter(a => !a.startsWith('-'))
    if (!named.length) return unknown.add('node --test, its files found as it runs')
    for (const g of named) /[*?]/.test(g) ? glob(cwd, g).forEach(f => files.add(f)) : file(cwd, g)
  }
  const command = (words, cwd) => {
    const w = words.slice()
    while (w.length && /^\w+=/.test(w[0])) w.shift()
    if (['time', 'nice', 'env'].includes(w[0])) { w.shift(); while (w.length && /^\w+=/.test(w[0])) w.shift() }
    if (w[0] === 'xvfb-run') { w.shift(); while (w[0]?.startsWith('-')) if (['-s', '--server-args', '-n', '--server-num', '-e', '--error-file', '-f', '--auth-file'].includes(w.shift())) w.shift() }
    const [cmd, ...args] = w
    if (!cmd) return cwd
    if (cmd === 'cd') return at(cwd, args[0] ?? '')
    if (cmd === 'npm') npm(args, cwd)
    else if (cmd === 'node') node(args, cwd)
    else if (cmd === 'npx') {
      const [tool, sub] = args.filter(a => !a.startsWith('-')), name = tool?.replace(/(.)@.*$/, '$1')
      if (!(name === 'playwright' && sub === 'install') && !QUIET.has(name)) unknown.add(`npx ${name}`)
    }
    else if (cmd === 'bun') { const [a, b] = args.filter(x => !x.startsWith('-')); if (['install', 'i', 'add'].includes(a)) return cwd; if (a === 'test') unknown.add('bun test'); else { const f = a === 'run' ? b : a; f && tree.has(at(cwd, f)) ? file(cwd, f) : f ? script(cwd, f) : unknown.add('bun') } }
    else if (cmd === 'deno') { const [a, ...b] = args.filter(x => !x.startsWith('-')); a === 'run' && b[0] ? file(cwd, b[0]) : unknown.add(`deno ${a ?? ''}`.trim()) }
    else if (!QUIET.has(cmd) && !QUIET.has(basename(cmd))) unknown.add(cmd.startsWith('${{') ? 'a step run from an expression' : cmd)
    return cwd
  }
  const run = (line, cwd) => { for (const words of shell(line)) cwd = command(words, cwd) }
  for (const c of commands) run(c, '')
  for (const f of files) {
    if (!/\.[cm]?[jt]s$/.test(f)) continue
    const { specs, built } = imports(tree.read(f) ?? '')
    if (built) unknown.add(`${f} loads a module by a path built as it runs`)
    for (const s of specs) {
      if (!/^\.\.?\//.test(s)) continue
      const base = at(posix.dirname(f), s), to = [base, `${base}.js`, `${base}.mjs`, `${base}.cjs`, `${base}/index.js`].find(p => tree.has(p))
      if (to) files.add(to)
    }
  }
  return { files: [...files].sort(), unknown: [...unknown] }
}

// What a page says of the downloads, as scripts/modules-page.mjs writes it: a count in its digits' groups; a window's
// days (18 Oct – 16 Nov 2026, the first day's year where it is another); npm's own answer for those days
export const number = n => n.toLocaleString('en-US')
export const days = ({ start, end }) => { const day = (d, year) => new Date(`${d}T00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...year && { year: 'numeric' } }); return `${day(start, start.slice(0, 4) !== end.slice(0, 4))} – ${day(end, true)}` }
export const counted = (name, d) => `https://api.npmjs.org/downloads/point/${d.start}:${d.end}/${name}`
// A package's downloads (its name, { count, start, end }) written anew wherever a page says them (data-downloads): in a
// meta's words; in a link, its words, or a figure (<b>) and its line, the link npm's answer for those days. A meta
// whose words no longer say them stops it
export const DOWNLOADS = /[\d,]+ npm downloads of [\w@./-]+, \d{1,2} [A-Z][a-z]{2,3}(?: \d{4})? – \d{1,2} [A-Z][a-z]{2,3} \d{4}/
// The organisation as GitHub has it (api.github.com orgs/<name>, orgs/<name>/repos): since when, how many public
// repositories, and their stars added: { name, since, repos, stars, date } (the home's years and stars,
// scripts/modules-page.mjs; the page asks GitHub again as it is read, home/index.js). `github(path)` → the reply's
// JSON, or null; null where either is not had
export const ORG = 'audiojs'
export const starred = n => n < 1000 ? String(n) : `${(n / 1000).toFixed(1)}k`
export const years = (since, now = new Date()) => { const from = new Date(`${since}T00:00Z`); let n = now.getUTCFullYear() - from.getUTCFullYear(); if (now.getUTCMonth() < from.getUTCMonth() || now.getUTCMonth() === from.getUTCMonth() && now.getUTCDate() < from.getUTCDate()) n--; return n }
export const organisation = async (github, name = ORG) => {
  const [org, repos] = await Promise.all([github(`orgs/${name}`), github(`orgs/${name}/repos?per_page=100&type=public`)])
  if (!org?.created_at || !Array.isArray(repos)) return null
  if (repos.length === 100) console.warn(`GitHub: ${name} has 100 repositories or more, its stars counted over the first 100`)
  return { name, since: org.created_at.slice(0, 10), repos: repos.length, stars: repos.reduce((n, r) => n + (r.stargazers_count ?? 0), 0), date: new Date().toISOString().slice(0, 10) }
}
const asking = () => {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN
  let spent = false
  return async path => {
    if (spent) return null
    const res = await fetch(`https://api.github.com/${path}`, { headers: { accept: 'application/vnd.github+json', ...token && { authorization: `Bearer ${token}` } } }).catch(e => (console.warn(`GitHub ${path}: ${e.message}`), null))
    if (res && (res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') return spent = true, console.warn(`GitHub: no requests left till ${new Date(res.headers.get('x-ratelimit-reset') * 1000).toISOString()}, the rest left out (set GH_TOKEN)`), null
    return res?.ok ? res.json() : (res && console.warn(`GitHub ${path}: ${res.status}`), null)
  }
}
export const writeDownloads = (page, name, d) => {
  const said = `${number(d.count)} npm downloads of ${name}, ${days(d)}`
  return page.replace(/<meta\b[^>]*\sdata-downloads\b[^>]*>/g, tag => { if (!DOWNLOADS.test(tag)) throw Error(`a meta marked data-downloads says no downloads as the page writes them: ${tag}`); return tag.replace(DOWNLOADS, esc(said)) })
    .replace(/<a\b([^>]*)\sdata-downloads\b([^>]*)>([\s\S]*?)<\/a>/g, (all, a, b, words) => `<a${`${a} data-downloads${b}`.replace(/\shref="[^"]*"/, ` href="${counted(name, d)}"`)}>${/<b>/.test(words)
      ? `<b>${number(d.count)}</b><span>npm downloads of <span class="whole">${esc(name)}</span>, <span class="whole">${days(d)}</span></span>` : esc(said)}</a>`)
}

// ---- what is read from the checkouts, npm and GitHub
const run = async () => {
  const FAMILIES = resolve(process.env.AUDIO_ROOT || join(homedir(), 'projects/@audio')), PROJECTS = resolve(process.env.PROJECTS || join(homedir(), 'projects'))
  const { default: drawn } = await import('../home/pictures/modules.js')
  const json = f => JSON.parse(readFileSync(f, 'utf8'))
  const git = (dir, ...args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }) } catch { return null } } // (git's exit is the answer: null)
  // The catalogue's packages as scripts/modules-page.mjs lists them: audio; each @audio family's own and its packages,
  // none private; each library, a checkout of its own beside this repo. The families and libraries are the modules the
  // home draws, one picture each (modules-page.mjs holds those to its categories). A package built for one platform
  // alone is one of them, as modules-page.mjs has it since 30 Nov (mic's five and speaker's five); left out here till
  // 12 Dec, and their dossiers with no row of their own
  const listed = p => p.name && !p.private
  const checkouts = [{ dir: AUDIO, top: AUDIO, listed: true }]
  // (a family by its own package's name, as modules-page.mjs names it, not by its checkout's folder: @audio/plugin's
  // is still .../@audio/compile)
  const folders = readdirSync(FAMILIES).sort().map(f => join(FAMILIES, f)).filter(d => existsSync(join(d, 'package.json')))
  const family = new Map(folders.map(d => [(json(join(d, 'package.json')).name ?? '').replace(/^@audio\//, ''), d])), taken = new Set()
  for (const id of Object.keys(drawn.pictures).sort()) {
    const top = family.get(id), library = join(PROJECTS, id)
    if (!top) { checkouts.push({ dir: library, top: library, listed: true }); continue }
    taken.add(top)
    checkouts.push({ dir: top, top, listed: listed(json(join(top, 'package.json'))) })
    if (existsSync(join(top, 'packages'))) for (const a of readdirSync(join(top, 'packages')).sort()) if (existsSync(join(top, 'packages', a, 'package.json'))) checkouts.push({ dir: join(top, 'packages', a), top, listed: listed(json(join(top, 'packages', a, 'package.json'))) })
  }
  // (the families under no category, private ones, read for what depends on them)
  for (const top of folders) if (!taken.has(top)) {
    checkouts.push({ dir: top, top }, ...(existsSync(join(top, 'packages')) ? readdirSync(join(top, 'packages')).sort().map(a => ({ dir: join(top, 'packages', a), top })).filter(c => existsSync(join(c.dir, 'package.json'))) : []))
  }
  const read = new Map(), node = (dir, top) => {
    if (!read.has(dir)) { const f = join(dir, 'package.json'), p = existsSync(f) ? json(f) : null; read.set(dir, p && { name: p.name, version: p.version, dir, top, json: p }) }
    return read.get(dir)
  }
  const named = new Map()
  for (const c of checkouts) { const n = node(c.dir, c.top); if (n?.name) named.set(n.name, [...named.get(n.name) ?? [], n]) }
  const key = n => `${n.name}@${n.version}`
  const licence = n => CORRECTIONS[n.name]?.licence ?? stated(n.json)
  // where npm installs a dependency from (the checkout of its name that meets the range, else the first copy up the
  // way through node_modules, to the top of the checkout asking, that does)
  const find = (from, name, range) => {
    const own = named.get(name)?.find(n => satisfies(n.version, range))
    if (own) return own
    for (let d = from.dir; ; d = dirname(d)) {
      const n = basename(d) !== 'node_modules' && node(join(d, 'node_modules', name), from.top)
      if (n && satisfies(n.version, range)) return n
      if (d === from.top || d === dirname(d)) return null
    }
  }
  const deps = n => {
    const p = n.json, peerOptional = p.peerDependenciesMeta ?? {}
    const asked = [...Object.entries(p.dependencies ?? {}).filter(([d]) => !p.optionalDependencies?.[d]).map(([d, r]) => [d, r, false]),
      ...Object.entries(p.optionalDependencies ?? {}).map(([d, r]) => [d, r, true]),
      ...Object.entries(p.peerDependencies ?? {}).filter(([d]) => !peerOptional[d]?.optional && !p.dependencies?.[d]).map(([d, r]) => [d, r, false])]
    return asked.map(([d, r, optional]) => { const found = find(n, d, r); return found ? { node: found, optional } : { missing: `${d}@${r}` } })
  }
  const packages = checkouts.filter(c => c.listed).map(c => node(c.dir, c.top))
  const licences = {}, records = {}
  for (const p of packages) {
    const { nodes, optional, missing } = closure(p, deps, key)
    for (const n of [p, ...nodes]) licences[key(n)] = licence(n)
    const bundles = readdirSync(p.dir).map(f => f.match(/^licen[cs]e\.(.+)$/i)?.[1]).filter(l => l && !/^(?:md|txt|rst|markdown)$/i.test(l)).sort()
    const held = nodes.map(key).filter(k => !permissive(licences[k])).sort()
    records[p.name] = { licence: licence(p), ...bundles.length && { bundles }, installs: nodes.map(key).sort(), ...optional.length && { optional: optional.sort() },
      ...held.length && { nonPermissive: Object.fromEntries(held.map(k => [k, licences[k]])) }, ...missing.length && { unread: missing.sort() } }
  }

  // npm's downloads of the last month, two asked at a time, asked again after a while where npm says to wait (429) or
  // gives no answer; a count still not given is left out
  const pause = ms => new Promise(r => setTimeout(r, ms))
  const downloads = async name => {
    for (let k = 0; k < 8; k++) {
      const res = await fetch(`https://api.npmjs.org/downloads/point/last-month/${name}`).catch(e => e)
      if (res instanceof Error || res.status === 429 || res.status >= 500) { await pause((+res.headers?.get('retry-after') || 2 ** k) * 1000); continue }
      if (!res.ok) return res.status !== 404 && console.warn(`npm ${name}: ${res.status}`), null
      const d = await res.json()
      return Number.isInteger(d.downloads) ? { count: d.downloads, start: d.start, end: d.end } : null
    }
    return console.warn(`npm ${name}: no count after 8 tries`), null
  }
  const queue = Object.keys(records)
  await Promise.all(Array.from({ length: 2 }, async () => { for (let name; (name = queue.shift());) { const d = await downloads(name); if (d) records[name].downloads = d } }))

  // CI, a repository at a time: the commit GitHub has at its head (git ls-remote, no request spent), its test
  // workflow and the tests that reaches, read at that commit where the checkout holds it, and GitHub's runs for it
  const github = asking()
  // (a repository as a package.json or a remote names it: owner/name)
  const nameOf = s => String(s ?? '').match(/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/)?.[1] ?? String(s ?? '').match(/^(?:github:)?([\w.-]+\/[\w.-]+)$/)?.[1]
  const repos = {}
  // (what the file had, read on an earlier day: where GitHub does not answer now, its requests spent, CI's verdict on a
  // commit is the one read then for that same commit, a run's verdict being the commit's, whichever name the
  // repository went by; an unauthenticated run has 60 requests an hour, about one a repository, and on 12 Dec ran out
  // four short, which left four dossiers without the verdict they had)
  const before = existsSync(join(ROOT, 'package/trust.json')) ? JSON.parse(readFileSync(join(ROOT, 'package/trust.json'), 'utf8')) : {}
  const earlier = sha => Object.values(before.repos ?? {}).find(x => x.commit === sha && x.ci)
  for (const top of [...new Set(packages.map(p => p.top))]) {
    // (asked as its package.json names it, then as the checkout's remote does; kept by the name GitHub gives its runs)
    const url = git(top, 'remote', 'get-url', 'origin')?.trim(), head = node(top, top)?.json
    const names = [...new Set([nameOf(head?.repository?.url ?? head?.repository), nameOf(url)].filter(Boolean))]
    if (!url || !names.length) continue
    const sha = git(top, 'ls-remote', url, 'HEAD')?.match(/^[0-9a-f]{40}/)?.[0], r = { commit: sha }
    let repo = names[0], flow = null
    const file = () => { repos[repo] = r; for (const p of packages) if (p.top === top) records[p.name].repo = repo }
    if (!sha) { console.warn(`${repo}: its head not read from GitHub`); continue }
    const held = git(top, 'cat-file', '-e', `${sha}^{commit}`) != null
    if (held) {
      const paths = new Set(git(top, 'ls-tree', '-r', '-z', '--name-only', sha).split('\0').filter(Boolean)), texts = new Map()
      const tree = { paths, has: p => paths.has(p), read: p => paths.has(p) ? texts.get(p) ?? texts.set(p, git(top, 'show', `${sha}:${p}`)).get(p) : null }
      flow = testWorkflow([...paths].filter(p => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(p)).map(path => ({ path, ...workflow(tree.read(path)) })))
      if (flow) {
        // (the count the least CI runs where what runs unseen may reach a file of tests none of the commands do: one
        // that takes a test framework, as git finds them at the commit)
        const { files, unknown } = reach(tree, flow.commands), reached = new Set(files), count = f => /\.[cm]?[jt]s$/.test(f) ? calls(tree.read(f) ?? '') : 0
        const left = (git(top, 'grep', '-l', '-E', 'from[[:space:]]*[\'"](tst|node:test|tape)[\'"]|require\\([[:space:]]*[\'"](tst|node:test|tape)[\'"]', sha, '--', '*.js', '*.mjs', '*.cjs') ?? '')
          .split('\n').filter(Boolean).map(l => l.slice(sha.length + 1)).filter(f => !reached.has(f) && count(f))
        Object.assign(r, { workflow: flow.path, tests: files.reduce((n, f) => n + count(f), 0), ...unknown.length && left.length && { open: unknown } })
        if (left.length) console.log(`${repo}: ${left.length} file${left.length > 1 ? 's' : ''} of tests CI's commands do not reach (${left.slice(0, 4).join(', ')}${left.length > 4 ? ', …' : ''})${unknown.length ? `; it runs what the source does not show (${unknown.slice(0, 3).join('; ')}${unknown.length > 3 ? '; …' : ''})` : ''}`)
      }
    } else console.warn(`${repo}: ${sha.slice(0, 7)}, GitHub's head, is not in the checkout (${top}): its tests not counted`)
    // (no test workflow at the commit, no run to ask for)
    let runs = null
    if (!held || flow) for (const name of names) {
      const got = await github(`repos/${name}/actions/runs?head_sha=${sha}&per_page=50`)
      if (got) { runs = got.workflow_runs; repo = runs[0]?.html_url.match(/github\.com\/([\w.-]+\/[\w.-]+)\//)?.[1] ?? name; break }
    }
    file()
    const then = !runs && (!held || flow) && earlier(sha)
    if (then) { r.workflow ??= then.workflow; r.ci = then.ci; continue }
    // (the commit not in the checkout: its test workflow told by its runs, by path or name)
    const ran = (runs ?? []).filter(x => x.path?.replace(/@.*$/, '') === (flow?.path ?? testWorkflow(runs.map(x => ({ path: x.path?.replace(/@.*$/, ''), name: x.name })))?.path))
    if (!ran.length) continue
    const last = ran[0]
    r.workflow ??= last.path.replace(/@.*$/, '')
    r.ci = { verdict: last.status === 'completed' ? last.conclusion : last.status, run: last.html_url, date: (last.run_started_at ?? last.created_at).slice(0, 10) }
  }

  // (the organisation's record as GitHub answers now; where it does not, the one the file had)
  const org = await organisation(github) ?? before.org
  const out = { date: new Date().toISOString().slice(0, 10), permissive: [...PERMISSIVE], corrections: CORRECTIONS, ...org && { org },
    packages: Object.fromEntries(Object.entries(records).sort(([a], [b]) => a.localeCompare(b))), licences: Object.fromEntries(Object.entries(licences).sort(([a], [b]) => a.localeCompare(b))),
    repos: Object.fromEntries(Object.entries(repos).sort(([a], [b]) => a.localeCompare(b))) }
  writeFileSync(join(ROOT, 'package/trust.json'), JSON.stringify(out, null, 1) + '\n')
  const counted = Object.values(records).filter(r => r.downloads).length, judged = Object.values(repos).filter(r => r.ci).length
  console.log(`trust: ${packages.length} packages, ${counted} with their downloads; ${Object.keys(repos).length} repositories, ${judged} with CI's verdict`)
}

// node scripts/trust.mjs --org: the organisation's record alone, written into the file as it is (two requests)
const orgAlone = async () => {
  const f = join(ROOT, 'package/trust.json'), file = JSON.parse(readFileSync(f, 'utf8')), org = await organisation(asking())
  if (!org) throw Error('GitHub did not say: the file left as it was')
  const { date, permissive, corrections, org: _, ...rest } = file
  writeFileSync(f, JSON.stringify({ date, permissive, corrections, org, ...rest }, null, 1) + '\n')
  console.log(`trust: ${org.name} on GitHub since ${org.since}, ${org.repos} repositories, ${org.stars} stars`)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await (process.argv.includes('--org') ? orgAlone() : run())
