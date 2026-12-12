// Renders the modules: every package of audiojs, the audio library, the @audio families and the libraries under them,
// as a catalog (modules/index.html), a family's own package with the others folded under it, a library alone, each
// family and library under the one category of what it is for (CATEGORIES); a dossier each from its own README
// (modules/<name>/index.html), a page set as a technical file; and the home's modules part (index.html, between its
// markers), a list of them by category, each its picture. Read from the checkouts, at the versions they hold:
// audiojs/audio beside this repo (AUDIO, as npm run dev serves it), the @audio family repos (AUDIO_ROOT,
// ~/projects/@audio) and each library's repo beside this one (PROJECTS, ~/projects). Run: npm run modules
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'fs'
import { execFileSync } from 'child_process'
import { join, resolve, relative } from 'path'
import { homedir } from 'os'
import { pathToFileURL } from 'url'
import { Marked } from 'marked'
import katex from 'katex'
import { ROOT, esc, between } from './page-helpers.mjs'
import { write as section, sprite, foot } from './section-pages.mjs'
import { write as menu } from './home-menu.mjs'
import { write as plugs, targets as plugTargets, states as plugStates } from './home-plugins.mjs'
import { bar, chrome } from './bar.mjs'
import { AUDIO } from './serve.mjs'
import { number, counted, writeDownloads, days, years, starred } from './trust.mjs'
import drawn from '../home/pictures/modules.js'

const FAMILIES = resolve(process.env.AUDIO_ROOT || join(homedir(), 'projects/@audio')), PROJECTS = resolve(process.env.PROJECTS || join(homedir(), 'projects'))
if (!existsSync(join(AUDIO, 'package.json')) || !existsSync(FAMILIES)) throw Error(`modules: needs the checkouts of audiojs/audio (${AUDIO}) and the @audio families (${FAMILIES}, or AUDIO_ROOT)`)
const json = path => JSON.parse(readFileSync(path, 'utf8'))
const readme = dir => { const f = readdirSync(dir).find(f => /^readme\.md$/i.test(f)); return f ? readFileSync(join(dir, f), 'utf8') : '' }

// What each is for: a category, the families and libraries it holds, each under one (a family with all of its
// packages), the first the most asked for. A library, a repo of its own beside this one with no family package over
// it, is read from there for being named here. audio, which loads them all, under none; a family under none, or one
// under two, stops the page
const CATEGORIES = {
  codecs: ['decode', 'encode', 'midi', 'audio-type', 'pcm-convert'],
  analysis: ['loudness', 'measure', 'spectral', 'pitch', 'beat', 'mir', 'auditory', 'weighting'],
  effects: ['filter', 'eq', 'dynamics', 'effect', 'saturate', 'amp', 'reverb', 'spatial'],
  repair: ['denoise', 'defeedback', 'vocals', 'chain'],
  'time & pitch': ['stretch', 'shift', 'tune', 'scrub', 'sinusoidal'],
  synthesis: ['synth', 'voice'],
  neural: ['neural'],
  render: ['wavearea', 'gl-waveform', 'gl-spectrogram', 'wavefont', 'linefont'],
  platform: ['web-audio-api', 'audio-buffer', 'mic', 'speaker'],
  build: ['plugin', 'assert', 'test'],
  dsp: ['digital-filter', 'fourier-transform', 'window-function', 'periodic-function', 'a-weighting', 'stft', 'window', 'resample', 'note']
}
// What each does, said on the home in a line: its package's own description, which is that line now (the owner, 18
// Nov: "consistent 1-liners", "under 5 words/semantic tokens", then "it would worth to update the main packages ones,
// not have some internal map to manage it": each package.json's description and its GitHub repository's were cut to
// the line that day, what they dropped added to its keywords; .work/descriptions-2026-11-18.md). Sentence case, no full
// stop; like things alike: a codec a verb and what it takes, an analysis what it finds, an effect its kinds. Where a
// description still runs on past a dash or a colon (some twenty packages whose line needed no new words: decode,
// loudness, stretch…), the home says what stands before it (brief), as it did; those are still to be cut. LINES
// holds only the few whose own description is still the long one: shift, a round writing in its checkout that day, and
// plugin (compile till 23 Nov: the owner, 18 Nov, "let's do the rename of compile to plugin"), whose line he questioned
// with its name. A line goes from here as its package's description is cut; a line here for a module that is not on the
// home stops the script
const LINES = { shift: 'Pitch shifting', plugin: 'Processor contract and targets', neural: 'Denoising, stems, speech and pitch models' }

// A package: its name, its page's (the name without the scope), its name in its family (a family's own and a library
// by theirs whole), what it does, its version, its checkout
const packageOf = (dir, family, whole) => {
  const p = json(join(dir, 'package.json')), short = p.name.replace(/^@audio\//, '')
  return { name: p.name, short, family, dir, private: !!p.private, label: whole ? short : short.replace(new RegExp(`^${family}-`), ''), description: (p.description ?? '').trim(), version: p.version, license: p.license ?? '', deprecated: p.deprecated, keywords: (p.keywords ?? []).filter(k => !['audio', 'dsp', family].includes(k)), readme: readme(dir) }
}
const families = new Map([['audio', [packageOf(AUDIO, 'audio', true)]]])
for (const repo of readdirSync(FAMILIES).sort()) {
  const dir = join(FAMILIES, repo), head = join(dir, 'package.json')
  // (a family whose own package is private is left out, but one the categories name: an umbrella that is not on npm
  // as one package, its packages each on their own: @audio/neural, listed since 27 Nov, the owner: "Where's neural? I
  // don't see that in packages neither in plugins")
  if (!existsSync(head) || !json(head).name || json(head).private && !Object.values(CATEGORIES).flat().includes(json(head).name.replace(/^@audio\//, ''))) continue
  const atoms = existsSync(join(dir, 'packages')) ? readdirSync(join(dir, 'packages')).sort().map(a => join(dir, 'packages', a))
    .filter(a => existsSync(join(a, 'package.json')) && (p => p.name && !p.private)(json(join(a, 'package.json')))) : []
  // (a package built for one platform alone is a package of its family as any is: mic's five and speaker's five, the
  // native addons each installs the one of. The owner, 30 Nov, of speaker with one package under it and mic with none:
  // "These are umbrellas!"; left out till then, by their os and cpu)
  // (a family by its own package's name, not by its checkout's folder: @audio/plugin's is still .../@audio/compile)
  const id = json(head).name.replace(/^@audio\//, '')
  families.set(id, [packageOf(dir, id, true), ...atoms.map(a => packageOf(a, id, false))])
}
// the libraries, what the categories name that is no family: each a family of one, read from its own repo
const filed = Object.values(CATEGORIES).flat()
for (const id of filed.filter(id => !families.has(id))) {
  const dir = join(PROJECTS, id)
  if (!existsSync(join(dir, 'package.json'))) throw Error(`modules: ${id}, under a category, is no @audio family nor a checkout at ${dir} (or under PROJECTS)`)
  families.set(id, [packageOf(dir, id, true)])
}
const unfiled = [...families.keys()].filter(id => id !== 'audio' && !filed.includes(id)), twice = [...new Set(filed.filter((id, i) => filed.indexOf(id) !== i))]
if (unfiled.length || twice.length || filed.includes('audio')) throw Error(`modules: each family and library under one category, audio under none (CATEGORIES): ${[unfiled.length && `under none, ${unfiled.join(', ')}`, twice.length && `under two, ${twice.join(', ')}`, filed.includes('audio') && 'audio under one'].filter(Boolean).join('; ')}`)
// and each of them, every module on the home, its picture (home/pictures/modules.js, by its name there), none drawn
// for a module not on it
const undrawn = filed.filter(id => !drawn.pictures[id]), stray = Object.keys(drawn.pictures).filter(id => !filed.includes(id))
if (undrawn.length || stray.length) throw Error(`modules: every module on the home its picture, in home/pictures/modules.js: ${[undrawn.length && `none drawn for ${undrawn.join(', ')}`, stray.length && `drawn for no module on the home, ${stray.join(', ')}`].filter(Boolean).join('; ')}`)
// and its line: its own description, or the one LINES holds for it till that is cut; none in LINES for a module not on
// the home, and none that is its package's description already (then it is to go from LINES)
const strayLines = Object.keys(LINES).filter(id => !filed.includes(id)), spent = Object.keys(LINES).filter(id => families.get(id)?.[0].description === LINES[id])
if (strayLines.length || spent.length) throw Error(`modules: LINES: ${[strayLines.length && `a line for no module on the home, ${strayLines.join(', ')}`, spent.length && `a line its package's description already says, to take out: ${spent.join(', ')}`].filter(Boolean).join('; ')}`)
// two of a family by the same name in it (@audio/biquad and @audio/filter-biquad) each by its whole name
for (const kin of families.values()) for (const p of kin) if (kin.some(q => q !== p && q.label === p.label)) p.label = p.short
// The catalog's units: a family over a package of its own, the others under it (a library alone), its category.
// audio first, the rest by name; the packages in that order, a dossier's previous and next
const units = [...families].map(([id, [head, ...kin]]) => ({ id, head, kin, category: Object.keys(CATEGORIES).find(c => CATEGORIES[c].includes(id)) }))
  .sort((a, b) => (b.id === 'audio') - (a.id === 'audio') || a.id.localeCompare(b.id))
const members = u => [u.head, ...u.kin]
const all = units.flatMap(members), byName = new Map(all.map(p => [p.short, p])), unitOf = new Map(units.flatMap(u => members(u).map(p => [p, u])))
// each package's category, its family's (audio's none)
const categoryOf = p => unitOf.get(p).category
// how many packages a family holds besides its own, in words (a dossier's fact, a card's)
const under = u => u.kin.length ? `${u.kin.length} ${u.kin.length > 1 ? 'packages' : 'package'} under it` : ''

// From a package's checkout: when it last changed, and a picture its README sets by a path of its repo's, from the commit
// last pushed, at jsDelivr (which serves it from GitHub as an image); one not pushed yet left out
const git = (dir, ...args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { return null } }
const repos = new Map()
const repoOf = dir => {
  const top = git(dir, 'rev-parse', '--show-toplevel')
  if (top && !repos.has(top)) repos.set(top, { top, url: git(top, 'remote', 'get-url', 'origin')?.match(/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1], sha: git(top, 'rev-parse', '@{u}') })
  return repos.get(top) ?? {}
}
const pushed = (dir, src) => {
  const { top, url, sha } = repoOf(dir)
  if (!url || !sha) return null
  for (const at of [dir, top]) {
    const path = relative(top, join(at, src.replace(/[?#].*$/, '')))
    if (!path.startsWith('..') && git(top, 'cat-file', '-e', `${sha}:${path}`) != null) return `https://cdn.jsdelivr.net/gh/${url}@${sha}/${path}`
  }
  return null
}
// (a badge none)
const picture = (dir, src) => /shields\.io|badge|actions\/workflows|nodei\.co/.test(src) ? null : /^https?:/.test(src) ? src : pushed(dir, src)

// A README as a dossier shows it: its title line (name and badges) and its install block left to the dossier's head;
// a link to another package of the family to its dossier, a relative link elsewhere to its words, badges and pictures
// kept beside the README out; its headings under the page's name (a part an h2: the page's contents list them), given
// ids for the README's own contents links
const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// its maths ($…$ in a line, $$…$$ set apart) as MathML, which the browser sets with no script or font of ours
const math = { name: 'math', level: 'inline', start: src => src.indexOf('$'),
  tokenizer(src) { const m = src.match(/^\$\$([^$]+)\$\$|^\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?![\w$])/); if (m) return { type: 'math', raw: m[0], tex: m[1] ?? m[2], display: !!m[1] } },
  renderer: t => katex.renderToString(t.tex, { output: 'mathml', displayMode: t.display, throwOnError: false }) }
// each heading's id its own in the page, as GitHub numbers a README's repeats (-1, -2), so its contents links land
let ids, reading
let taken = []
const reserved = () => new Set(['main', 'pkg-title', 'facts', 'listen', 'licences', 'readme', ...taken])
const unique = base => { let id = base; for (let k = 1; ids.has(id); k++) id = `${base}-${k}`; ids.add(id); return id }
const md = new Marked({
  extensions: [math],
  renderer: {
    heading({ tokens, depth }) { const html = this.parser.parseInline(tokens), level = Math.min(6, Math.max(2, depth)); return `<h${level} id="${unique(slug(html))}">${html}</h${level}>\n` },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens), sibling = href.match(/^(?:\.\.?\/)*(?:packages\/)?([\w-]+)\/?(?:README\.md)?$/i)?.[1]
      if (/^(https?:|mailto:|#)/.test(href)) return `<a href="${esc(href)}">${text}</a>`
      if (sibling && byName.has(sibling)) return `<a href="/package/${sibling}/">${text}</a>`
      return text
    },
    image({ href, text }) { const src = picture(reading.dir, href); return src ? `<img src="${esc(src)}" alt="${esc(text)}" loading="lazy">` : '' }
  }
})
// (and its first paragraph, where it only says again what the package's description says, under its name already)
const same = (a, b) => a.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === b.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
// A picture set in HTML found as one set in Markdown is; a picture standing alone a figure, numbered by the page, its
// words (alt) its caption; a plot of the package's own (an SVG from its repo, drawn on no ground in dark inks) set on the
// screen's dark as the playground's pictures are, its inks turned over to read there
const figure = img => `${/\ssrc="https:\/\/(?:cdn\.jsdelivr\.net\/gh|raw\.githubusercontent\.com)\/[^"]+\.svg[?"#]/.test(img) ? `<figure class="plot"><div class="plate">${img}</div>` : `<figure>${img}`}<figcaption>${img.match(/\salt="([^"]*)"/)?.[1] ?? ''}</figcaption></figure>`
const body = p => (ids = reserved(), reading = p, md).parse(p.readme.replace(/^#\s[^\n]*\n/, '').replace(/^```\w*\n\s*npm (?:i|install) [^\n]+\n```\n/m, '')
  .replace(/^\s*([^\n#`|<][^\n]*(?:\n[^\n#`|<\s][^\n]*)*)\n/, (all, para) => same(para.replace(/<br>/g, ''), p.description) ? '' : all))
  .replace(/<img\b[^>]*>/g, img => { const src = img.match(/\ssrc="([^"]+)"/)?.[1], to = src && picture(p.dir, src.replace(/&amp;/g, '&')); return to ? img.replace(/\ssrc="[^"]+"/, ` src="${esc(to)}"`).replace(/^<img\b(?![^>]*\sloading=)/, '<img loading="lazy"') : '' })
  .replace(/<p>((?:\s*<img\b[^>]*>)+)\s*<\/p>/g, (all, imgs) => imgs.match(/<img\b[^>]*>/g).map(figure).join('\n'))
  .replace(/^<img\b[^>]*>$/gm, figure)
  // (a run of no-break spaces parting the links of a README's own contents line, as GitHub sets them, an em space that
  // breaks: held together, audio's ran 540 px wide in a phone's 320, and the page scrolled sideways)
  .replace(/(?:&nbsp;| ){2,}/g, '&emsp;')
// Its standing: deprecated; calibrated, a version 1 or later, its interface kept as semver keeps it; pending calibration,
// a version 0, its interface free to change. Each with what it means, for the reader who asks
const standing = p => p.private ? ['not published as one', 'An umbrella that is not on npm as a package: each of its packages is, on its own'] : p.deprecated ? ['deprecated', `Deprecated: ${p.deprecated}`] : +p.version.split('.')[0] >= 1 ? ['calibrated', 'Version 1 or later: its interface kept, as semver keeps it'] : ['pending calibration', 'Version 0: its interface may still change']
// the standards its README names, as their bodies number them (one named both with and without its part or revision,
// once, as named most closely), the first five
const STANDARD = /\b(?:ISO\/IEC ?\d{4,5}(?:-\d+)*|ITU-R ?(?:BS|BT)\. ?\d+(?:-\d+)?|ITU-R ?468|EBU ?R ?\d+|EBU ?Tech ?\d+|IEC ?\d{4,5}(?:-\d+)*|ISO ?\d{3,5}(?:-\d+)*|AES ?-?\d+(?:-\d+)?|ANSI ?S\d+(?:\.\d+)*|RFC ?\d{3,4}|IEEE ?\d{3,4}(?:\.\d+)?)\b/g
const standards = text => {
  const named = [...new Set([...text.matchAll(STANDARD)].map(([s]) => s.replace(/^(ISO\/IEC|ITU-R|EBU|IEC|ISO|ANSI|RFC|IEEE) ?/, '$1 ').replace(/^AES ?-?/, 'AES').replace(/\. /, '.').replace(/^EBU R ?/, 'EBU R ')))]
  return named.filter(s => !named.some(t => t.startsWith(`${s}-`))).slice(0, 5)
}
// when it last changed (git); its name as a title, its scope apart, a line free to break after a slash or a dash
const changed = p => git(p.dir, 'log', '-1', '--format=%cs', '--', '.')
const wbr = s => s.replace(/[/-]/g, '$&<wbr>')
const titled = p => { const scope = p.name.match(/^@[\w-]+\//)?.[0] ?? ''; return `${scope ? `<span class="ns">${wbr(scope)}</span>` : ''}${wbr(p.name.slice(scope.length))}` }

// (no list of packages beside a dossier: the owner, 20 Nov, "the list of modules on the left makes no sense, it can be
// thousands. Main packages search page is enough"; what stands in its first column is the page's own contents)
// (how many packages a category holds: those on npm, an umbrella that is not one of them left out)
const tagged = c => all.filter(p => !p.private && categoryOf(p) === c).length
const HOME = readFileSync(`${ROOT}index.html`, 'utf8'), SPRITE = sprite(HOME), FOOT = foot(HOME)
// (the ids the page's chrome holds, its signs', the header's and the foot's, kept from a README's headings)
taken = [...`${SPRITE}${bar('/package/')}${FOOT}`.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
const head = ({ path, name, description }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(name)} – audiojs</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#0d1014">
  <link rel="canonical" href="https://audio.js.org${path}">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://audio.js.org${path}">
  <meta property="og:title" content="${esc(name)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:site_name" content="audiojs">
  <meta property="og:image" content="https://audio.js.org/icon-512.png">
${chrome()}  <link rel="preload" href="/fonts/geist-mono.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/home/index.css">
  <link rel="stylesheet" href="/package/package.css">
  <script type="module" src="/home/index.js"></script>
  <script type="module" src="/package/package.js"></script>
</head>
<body class="under">
  <!-- Generated by scripts/modules-page.mjs from the checkouts of audiojs/audio and the @audio families: edit the script, not this file -->
  <a class="skip" href="#main">Skip to content</a>
${SPRITE}  ${bar(path)}`

// What a reader can check of each package, as npm run trust last gathered it (package/trust.json, scripts/trust.mjs):
// its licences and its install's, its downloads, its repository's tests in CI. A package the file holds nothing on is
// named as the page is made, its rows left out
const TRUST = `${ROOT}package/trust.json`, trust = existsSync(TRUST) ? JSON.parse(readFileSync(TRUST, 'utf8')) : null
// (a private umbrella, @audio/neural, is no package of npm's: the trust file has no row for it, by its rule)
const untrusted = trust ? all.filter(p => !p.private && !trust.packages[p.name]) : all
if (untrusted.length) console.warn(`modules: ${trust ? `${untrusted.length} packages not in package/trust.json (${untrusted.slice(0, 5).map(p => p.name).join(', ')}${untrusted.length > 5 ? ', …' : ''})` : 'no package/trust.json'}: npm run trust`)
// (a licence as stated, each SPDX id in it whole: none broken at its hyphens, LGPL-3.0-or-later on one line)
const spdx = l => esc(l).replace(/[^\s()]+-[^\s()]+/g, '<span class="spdx">$&</span>')
// (a package of an install by its key, name@version: its dossier where it has one, else npm's page)
const pkgLink = k => { const [, name, v] = k.match(/^(.+)@([^@]+)$/), q = byName.get(name.replace(/^@audio\//, '')); return `<a href="${q?.name === name ? `/package/${q.short}/` : `https://www.npmjs.com/package/${name}`}" title="${esc(`${name} ${v}`)}">${esc(name)}</a>` }
// The home's figure: the most downloaded package, its count and its window, wherever the home says them
// (data-downloads, writeDownloads), so it is written anew with every run and cannot go stale
// And the home's first number (data-downloaded; the owner, 20 Nov: "the number of downloads write as X.XM -
// accumulate across audio-type, decode and others meaningful, the tooltip can give a little breakdown"): every
// package's downloads in the file's month, added, in millions; how many packages that is; in its tooltip the three
// most downloaded, the rest and the month. A count of downloads, package by package: one install of a family counts
// each package it brings
const millions = n => `${(n / 1e6).toFixed(1)}M`
const downloaded = home => {
  const counts = Object.entries(trust?.packages ?? {}).filter(([, r]) => r.downloads).sort(([, a], [, b]) => b.downloads.count - a.downloads.count)
  const [name, r] = counts[0] ?? []
  if (!r) return home
  const sum = counts.reduce((s, [, r]) => s + r.downloads.count, 0), top = counts.slice(0, 3), rest = sum - top.reduce((s, [, r]) => s + r.downloads.count, 0)
  const tip = `${top.map(([n, r]) => `${n} ${millions(r.downloads.count)}`).join(', ')}&#10;${counts.length - top.length} more packages ${millions(rest)}, ${days(r.downloads)}`
  if (!/<a\b[^>]*\sdata-downloaded\b/.test(home)) throw Error('index.html: no number of all the downloads (data-downloaded)')
  return writeDownloads(home, name, r.downloads).replace(/(<a\b[^>]*\sdata-downloaded) title="[^"]*"><b>[^<]*<\/b><span>[\s\S]*?<\/span><\/a>/, (all, a) => `${a} title="${tip}"><b>${millions(sum)}</b><span>npm downloads a month, <span class="whole">${counts.length} packages</span></span></a>`)
}
// The home's years and its stars (data-since, data-stars; the owner, 21 Nov: "10 years is good, 2.5k stars - maybe, if
// live-updated"): the organisation's record in the trust file, as GitHub gave it that day (scripts/trust.mjs
// organisation), written anew with every run; the page asks GitHub again as it is read (home/index.js)
const day = d => new Date(`${d}T00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const organised = home => {
  const o = trust?.org
  if (!o) return home
  if (!/<a\b[^>]*\sdata-since=/.test(home) || !/<a\b[^>]*\sdata-stars\b/.test(home)) throw Error('index.html: no number of the years (data-since) or of the stars (data-stars)')
  return home
    .replace(/(<a\b[^>]*\sdata-since=")[^"]*(" title=")[^"]*("><b>)[^<]*(<\/b><span>)[\s\S]*?(<\/span><\/a>)/, (all, a, b, c, d, e) => `${a}${o.since}${b}${o.name} on GitHub since ${day(o.since)}${c}${years(o.since, new Date(`${o.date}T00:00Z`))}${d}years in the open, <span class="whole">since ${o.since.slice(0, 4)}</span>${e}`)
    .replace(/(<a\b[^>]*\sdata-stars title=")[^"]*("><b>)[^<]*(<\/b><span>)[\s\S]*?(<\/span><\/a>)/, (all, a, b, c, d) => `${a}${number(o.stars)} stars over ${o.repos} repositories&#10;${day(o.date)}${b}${starred(o.stars)}${c}GitHub stars, <span class="whole">${o.repos} repositories</span>${d}`)
}
const VERDICT = { success: 'passed', failure: 'failed' }
// A dossier's rows of them, each where its fact is: its licence as stated; the libraries it bundles, each its licence
// file; its dependencies, the packages its install brings, how many and those under a licence that is not permissive,
// each by the package that carries it (optional where only an optional dependency brings it); npm's downloads of its
// last month, the window in the title; its repository's tests in CI, counted in the source at the commit GitHub has at
// its head ("at least" where CI also runs what the source does not show), and CI's verdict on that commit, to the run
const trusted = p => {
  const r = trust?.packages[p.name]
  if (!r) return []
  const held = Object.entries(r.nonPermissive ?? {}), optional = new Set(r.optional), n = r.installs.length
  const kinds = [...new Set(r.installs.map(k => trust.licences[k]))].sort()
  const install = [n ? `${number(n)} ${n > 1 ? 'packages' : 'package'}${optional.size ? `, ${number(optional.size)} of them optional` : ''}${held.length ? `; ${held.length} not permissive:` : `, all permissive: ${kinds.map(spdx).join(', ')}`}` : 'none',
    ...held.map(([k, l]) => `${pkgLink(k)} ${spdx(l)}${optional.has(k) ? ' (optional)' : ''}`),
    ...r.unread ? [`not read: ${r.unread.map(esc).join(', ')} (no copy in the checkouts)`] : []]
  const ci = trust.repos[r.repo], at = ci?.commit.slice(0, 7)
  const count = ci?.tests != null && `<span title="${esc(`The test calls in the files ${ci.workflow} runs, counted in the source at ${at}${ci.open ? '; CI also runs what the source does not show' : ''}`)}">${ci.open ? 'at least ' : ''}${number(ci.tests)}</span>`
  const verdict = ci?.ci && `<a href="${esc(ci.ci.run)}">${VERDICT[ci.ci.verdict] ?? esc(ci.ci.verdict.replace(/_/g, ' '))}</a> at ${at}, <time datetime="${ci.ci.date}">${ci.ci.date}</time>`
  return [
    ['Licence', spdx(r.licence ?? 'none stated')],
    r.bundles && ['Bundles', r.bundles.map(l => { const src = pushed(p.dir, `LICENSE.${l}`); return src ? `<a href="${esc(src)}">${esc(l)}</a>` : esc(l) }).join(', ')],
    ['Dependencies', install.join('<br>')],
    r.downloads && ['Downloads', `<a href="${counted(p.name, r.downloads)}" title="npm, ${r.downloads.start} to ${r.downloads.end}">${number(r.downloads.count)}</a> last month`],
    (count || verdict) && ['Tests', count && verdict ? `${count} in ${esc(r.repo)}'s CI, ${verdict}` : count ? `${count} in ${esc(r.repo)}'s CI at ${at}` : `${esc(r.repo)}'s CI ${verdict}`]
  ].filter(Boolean)
}
// Where what the install pulls in is the point, the umbrellas that bring the codecs (audio, decode, encode and
// audio-decode, the name decode had): its packages by licence, a row each, those not permissive first, a long list
// folded under its count
const BREAKDOWN = new Set(['audio', '@audio/decode', '@audio/encode', 'audio-decode'])
const breakdown = p => {
  const r = trust?.packages[p.name]
  if (!BREAKDOWN.has(p.name) || !r?.installs.length) return ''
  const held = new Set(Object.values(r.nonPermissive ?? {})), by = new Map(), optional = r.optional?.length ?? 0
  for (const k of r.installs) { const l = trust.licences[k] ?? 'none stated'; by.set(l, [...by.get(l) ?? [], k]) }
  const rows = [...by].sort(([a, x], [b, y]) => held.has(b) - held.has(a) || y.length - x.length || a.localeCompare(b))
  const list = ks => ks.length > 12 ? `<details><summary>${number(ks.length)} packages</summary>${ks.map(pkgLink).join(', ')}</details>` : ks.map(pkgLink).join(', ')
  return `
        <section class="licences" id="licences" aria-label="Licences of its install">
          <h2>Licences</h2>
          <p>npm i ${esc(p.name)} installs ${number(r.installs.length)} packages besides it${optional ? `, ${number(optional)} of them only as optional dependencies` : ''}${r.unread ? `, and ${r.unread.length} not read here (${r.unread.map(esc).join(', ')})` : ''}. By licence, ${held.size ? 'those not permissive first' : 'all permissive'}:</p>
          <table>
            <thead><tr><th>Licence</th><th>Permissive</th><th>Packages</th></tr></thead>
            <tbody>${rows.map(([l, ks]) => `
              <tr><td>${spdx(l)}</td><td>${held.has(l) ? 'no' : 'yes'}</td><td>${list(ks)}</td></tr>`).join('')}
            </tbody>
          </table>
        </section>`
}

// What a dossier lets the reader hear, its part Listen: the editor in the page (<audio-app>, audiojs/audio's
// app/embed.js) on a recording of the site's catalogue (samples/index.json), the package's processor applied to it as
// one edit at its defaults, in the editor's chain: its settings moved there, a press bypasses it or takes it away; a
// generator (no input bus) on silence, the sound its own. A processor is what the package's manifest (its ./audio)
// exports as a factory with params of its own (core.js isOp) that the editor runs by its name: its id (batch.js idOf)
// is in the library's registry (audio.plugins) and a script calls it after a dot (the chain reads a.name() calls,
// app/code.js walk, so a['transient-shaper']() stands outside it). Of a package with several, the first in the
// registry's order. A family's own dossier, where its own package has none, hears its head: of its packages, in the
// order its index.js lists them, the first that has one. None where the processor needs what the chain cannot give, a
// second sound (a key) or notes; none for a manifest's stats and codecs yet
const library = (await import(pathToFileURL(join(AUDIO, 'audio.js')).href)).default, { idOf, sideBuses } = await import(pathToFileURL(join(AUDIO, 'batch.js')).href)
const { labelOf } = await import(pathToFileURL(join(AUDIO, 'app/ops.js')).href)
const registry = Object.keys(library.plugins)
// a package's manifest as the library hosts it: each processor { id, gen: no input bus, key: a further one, notes:
// played by notes }, with what a host reads off it for its dossier's plugin part (its parameters as declared, whether
// it runs as the sound comes or takes it whole, its latency and tail where it declares one: the contract's fields,
// @audio/plugin's CONTRACT.md), and whether the manifest holds stats or codecs; null where the package has none
const manifest = async p => {
  const at = json(join(p.dir, 'package.json')).exports?.['./audio']
  if (!at) return null
  const xs = Object.values(await import(pathToFileURL(join(p.dir, typeof at === 'string' ? at : at.default)).href))
  const lag = v => typeof v === 'function' ? 'set' : v > 0 ? v : 0
  return {
    ops: xs.filter(x => typeof x === 'function' && Object.hasOwn(x, 'params') && typeof x.params === 'object')
      .map(x => { const buses = sideBuses(x.channels?.inputs); return { id: idOf(x), gen: !buses.length, key: buses.length > 1, notes: !!x.events?.in?.includes('note'),
        params: Object.entries(x.params).map(([name, d]) => ({ name, ...d })), whole: x.streaming === false, latency: lag(x.latency), tail: lag(x.tail) } }),
    stats: xs.some(x => typeof x?.stat === 'string'), codecs: xs.some(x => typeof x?.codec === 'string')
  }
}
// What it is heard on, by what the package is for: a row a recording of the catalogue and what it serves, a processor
// by its id, else a package by its category (CATEGORIES); the rest the last row's
const HEARD = [
  // a voice read aloud: what is made for a voice's level, its sibilants and its pitch
  ['speech/gettysburg-address.mp3', 'deesser', 'leveler', 'tune'],
  // a wax cylinder of 1890, a voice under hiss and crackle: old media, whose crackle and wavering speed these two take
  // out, and the repairs, which are made for a voice (the owner, 17 Nov: no recording of the Apollo flights on the site)
  ['historic/florence-nightingale.mp3', 'decrackle', 'dewow', 'repair', 'neural'],
  // solo piano: a change of time or pitch, heard on notes that ring
  ['music/classical/goldberg-aria.mp3', 'time & pitch'],
  // a band in stereo, drums to flute: the effects and the rest, and a stereo mix's centre, which isolate keeps
  ['music/modern/local-forecast.mp3', 'effects', 'isolate']
]
const catalogue = JSON.parse(readFileSync(`${ROOT}samples/index.json`, 'utf8'))
const recording = (id, category) => { const [file] = HEARD.find(([, ...k]) => k.includes(id)) ?? HEARD.find(([, ...k]) => k.includes(category)) ?? HEARD.at(-1); return catalogue.find(r => r.file === file) ?? (() => { throw Error(`modules: ${file}, heard on a dossier, is not in samples/index.json`) })() }
// a generator's length, s: as the editor's Generate menu makes it (app/editor/config.js generators), a drum as its
// kick; else 2
const LONG = { noise: 3, chirp: 5, pluck: 2, modal: 3, kick: .6, snare: .6, cymbal: .6, sfx: .6, rhythm: 4 }
// a recording's credit, as the editor writes it over the statement that opens one (app/library.js credit), so the two
// agree; its licence asks for it
const credit = r => `// "${r.name.replace(/\n/g, ' ')}"${r.by ? ` by ${r.by}` : ''}${r.license ? `, ${r.license}` : ''}${r.page ? `, ${r.page.replace(/^https?:\/\//, '')}` : ''}`
// the processors that do nothing useful without a second sound; a key bus elsewhere is optional (the processor keys
// itself when nothing feeds it), so a further input bus is not the test
const NEEDS_KEY = ['ducker', 'debleed']
// each package's processor to hear (heard: { id, gen, recording }), or why it has none (unheard)
for (const p of all) {
  const m = await manifest(p).catch(e => ({ failed: e.message }))
  if (!m) { p.unheard = 'no manifest'; continue }
  if (m.failed) { p.unheard = 'a manifest Node could not load'; console.warn(`modules: ${p.name}'s manifest: ${m.failed}`); continue }
  p.plugin = m.ops.length > 0
  p.ops = m.ops
  const why = o => !registry.includes(o.id) ? 'not in the registry' : !/^[\w$]+$/.test(o.id) ? 'a name with dashes' : NEEDS_KEY.includes(o.id) ? 'needs a second sound' : o.notes ? 'needs notes' : ''
  const ops = m.ops.filter(o => !why(o)).sort((a, b) => registry.indexOf(a.id) - registry.indexOf(b.id))
  if (ops.length) { const [o] = ops; p.heard = { id: o.id, gen: o.gen, recording: o.gen ? null : recording(o.id, categoryOf(p)) }; continue }
  p.unheard = m.ops.length ? why(m.ops[0]) : m.stats && m.codecs ? 'stats and codecs' : m.stats ? 'stats' : m.codecs ? 'codecs' : 'no processor'
  p.ids = m.ops.map(o => o.id)
}
// (a family's own dossier, where its package has none: its head, the first of its packages that has one, in the order
// its index.js lists them, those it does not list after)
for (const u of units) if (!u.head.heard && u.kin.length) {
  const index = join(u.head.dir, 'index.js'), listed = existsSync(index) ? [...readFileSync(index, 'utf8').matchAll(/from\s+'(@audio\/[\w-]+)'/g)].map(m => m[1]) : []
  const by = [...u.kin].sort((a, b) => (listed.indexOf(a.name) + 1 || Infinity) - (listed.indexOf(b.name) + 1 || Infinity)).find(q => q.heard)
  if (by) u.head.heard = { ...by.heard, of: by }, delete u.head.unheard
  else if (u.head.unheard === 'no manifest') u.head.unheard = 'a family none of whose packages has one'
}
// The part: the editor's element in the page from the first, its script its text, its attributes the home's (index.html)
// less what a dossier needs not (its quick edits, a format's facts), on the site's dark (background page: the colour
// under it), its words a step in from the panel's sides; over it till the first press a still (modules/index.js asks for
// the editor then and not before: its frame is megabytes): the sound's name and the edit as the chain names them, a
// play mark where the editor's play stands. Under it the recording's credit, as the editor writes it, its page a link
const PLAYER = { zoom: { out: 1 }, overshoot: 0, scroll: 'hover', grid: 'paper', axis: 'inside', edits: 'chain', font: 'sans', wave: { fill: 'rms' }, inset: 'var(--space-md)' }
const quoted = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;')
const listen = p => {
  const h = p.heard
  if (!h) return ''
  const r = h.recording, label = labelOf(h.id), what = r ? `${r.name} with ${label}` : label, said = r && credit(r), page = r?.page.replace(/^https?:\/\//, '')
  const script = r ? `${said}\naudio('/samples/${r.file}').${h.id}()` : `audio.from(${LONG[h.id] ?? 2}).${h.id}()`
  return `
        <section class="listen" id="listen" aria-label="Listen">
          <h2>Listen</h2>
          <div class="player" tabindex="-1">
            <audio-app panel="none" display="wave" controls="sound play clock loop history save link loudness view" background="page" ui='${quoted(JSON.stringify({ ...PLAYER, ...r && { kind: r.kind, about: r.about } }))}' height="320" title="audio editor: ${esc(what)}, to play and edit">
<pre><code>${esc(script)}</code></pre>
            </audio-app>
            <button class="still" type="button" aria-label="Load the editor: ${esc(what)}"><span class="row"><span>${esc(r ? r.file.split('/').pop() : 'generated')}</span><span>${esc(label)}</span></span><span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L19.5 12z"/></svg>Load the editor</span></button>
          </div>${r ? `
          <p class="credit">${esc(page ? said.slice(0, -page.length) : said)}${page ? `<a href="${esc(r.page)}">${esc(page)}</a>` : ''}</p>` : ''}
        </section>`
}

// A package's plugin part (the owner, 27 Nov: "it feels like plugins are just a subset of packages. Maybe we should just
// make a really nice single package info IA structuring? Like tags for kinds of plugins it is, nested packages etc.";
// before, of the plugins: "Plugins can have streaming or not param - they have really many params, they may have
// proper dossiers"): what a host reads off its processors, the manifest's own. A processor's tags: what it is (an
// instrument is played by notes, a generator has no input, the rest are effects), whether it runs as the sound comes
// or takes it whole, a key input, a latency or a tail it declares. Then a row a parameter: its name as a script
// writes it, its range as a scale with its default marked, the default with its unit, the range; an enum its
// values, the default the heavier; one read once as the processor is built marked fixed. A family's own dossier
// lists its plugins instead, a row each: the processor, its package's dossier, its tags, how many parameters
const minus = v => String(v).replace(/^-/, '\u2212')
const amount = v => typeof v === 'number' ? minus(+v.toPrecision(6)) : esc(String(v))
const kind = o => o.notes ? 'instrument' : o.gen ? 'generator' : 'effect'
const tags = o => [kind(o), o.whole ? ['whole signal', 'Takes the whole sound before it gives: no real-time host'] : ['streaming', 'Runs as the sound comes, block by block'], o.key && ['key input', 'A second input it listens to'],
  o.latency && ['latency', o.latency === 'set' ? 'Its output lags its input, by its settings' : `Its output lags its input by ${o.latency} samples`], o.tail && ['tail', o.tail === 'set' ? 'It rings on after its input stops, by its settings' : `It rings on ${o.tail} s after its input stops`]]
  .filter(Boolean).map(t => typeof t === 'string' ? `<li>${t}</li>` : `<li title="${esc(t[1])}">${t[0]}</li>`).join('')
const param = d => {
  const unit = d.unit ? ` ${esc(d.unit)}` : '', fixed = d.restart || d.flags?.includes?.('restart') ? '<small title="Read once, as the processor is built">fixed</small>' : ''
  const head = `<dt><code>${esc(d.name)}</code>${fixed}</dt>`
  if (Array.isArray(d.values)) return `<div>${head}<dd class="of">${d.values.map(v => v === d.default ? `<b>${esc(String(v))}</b>` : esc(String(v))).join(', ')}</dd></div>`
  if (d.type === 'bool' || d.type === 'boolean' || typeof d.default === 'boolean') return `<div>${head}<dd class="of">${d.default ? '<b>on</b>, off' : 'on, <b>off</b>'}</dd></div>`
  const ranged = Number.isFinite(d.min) && Number.isFinite(d.max) && d.max > d.min, at = ranged && Number.isFinite(d.default) ? Math.min(1, Math.max(0, (d.default - d.min) / (d.max - d.min))) : null
  return `<div>${head}<dd class="scale"${at == null ? ' data-none' : ` style="--at: ${+at.toFixed(4)}"`}></dd><dd class="is">${d.default == null ? '' : `${amount(d.default)}${unit}`}</dd><dd class="span">${ranged ? `${amount(d.min)} to ${amount(d.max)}${unit}` : ''}</dd></div>`
}
const plugin = p => {
  const u = unitOf.get(p), kin = p === u.head ? u.kin.filter(q => q.ops?.length) : []
  if (kin.length) return `
        <section class="plugin" id="plugin" aria-label="Plugins">
          <h2>Plugins</h2>
          <dl class="kinds">${kin.flatMap(q => q.ops.map(o => `<div><dt><a href="/package/${q.short}/#plugin"><code>${esc(o.id)}</code></a></dt><dd><ul class="tags">${tags(o)}</ul></dd><dd class="n">${o.params.length} ${o.params.length === 1 ? 'parameter' : 'parameters'}</dd></div>`)).join('')}</dl>
        </section>`
  if (!p.ops?.length) return ''
  return `
        <section class="plugin" id="plugin" aria-label="${p.ops.length > 1 ? 'Plugins' : 'Plugin'}">
          <h2>${p.ops.length > 1 ? 'Plugins' : 'Parameters'}</h2>${p.ops.map(o => `${p.ops.length > 1 ? `
          <h3><code>${esc(o.id)}</code></h3>` : ''}
          <ul class="tags">${tags(o)}</ul>${o.params.length ? `
          <dl class="params">${o.params.map(param).join('')}</dl>` : ''}`).join('')}
        </section>`
}

// A dossier, a package's page: npm's view of it and more, in the site's own make (the owner, 20 Nov: "we provide an
// upgrade over npm view for package specific ecosystem"; a technical file in the mono, a rail of every package beside
// it, before). Its head a part's, a band of the dark: its name, its scope quieter, and its version on a tag; what it
// does; the line that installs it, pressed to copy. Under it, in the page's first column, the page's own contents;
// in the other three its facts (its standing, when it last changed, its family, its category, the standards it names,
// then what trust.json holds of it, trusted), its README's picture beside them when it has one alone; what it does to
// a sound, to hear and to set (listen); an umbrella's licences (breakdown); its README
const dossier = p => {
  const u = unitOf.get(p)
  const [state, meaning] = standing(p), cites = standards(p.readme), updated = changed(p)
  let text = body(p), lead = ''
  const figures = text.match(/<figure\b[\s\S]*?<\/figure>/g) ?? []
  if (figures.length === 1) text = text.replace(figures[0], ''), lead = figures[0]
  const facts = [
    ['Status', `<span title="${esc(meaning)}">${state}</span>`],
    updated && ['Updated', `<time datetime="${updated}">${updated}</time>`],
    // (a family's packages by name, each the way to its dossier: "nested packages")
    p !== u.head ? ['Family', `<a href="/package/${u.head.short}/">${esc(u.head.short)}</a>, ${under(u)}`] : u.kin.length && ['Family', `${under(u)}: ${u.kin.map(q => `<a href="/package/${q.short}/">${esc(q.label)}</a>`).join(', ')}`],
    p.ops?.length === 1 && ['Plugin', `<a href="#plugin"><code>${esc(p.ops[0].id)}</code></a>, ${kind(p.ops[0])}, ${p.ops[0].whole ? 'whole signal' : 'streaming'}, ${p.ops[0].params.length} ${p.ops[0].params.length === 1 ? 'parameter' : 'parameters'}`],
    p.ops?.length > 1 && ['Plugins', `<a href="#plugin">${p.ops.length} processors</a>`],
    u.category && ['Category', `<a href="/package/?tag=${slug(u.category)}">${esc(u.category)}</a>`],
    cites.length && ['Standards', cites.join(', ')],
    ...trusted(p)
  ].filter(Boolean)
  const hear = listen(p), held = breakdown(p), plug = plugin(p)
  // (in its head what it does in a line, what stands before a description's first dash or colon; a longer one whole
  // over its facts)
  // (a family's own, where the home says a line of its own for it, LINES: that line, the description whole over the facts)
  const said = p === u.head && LINES[u.id] || p.description.split(/\s[\u2014\u2013]\s|:\s|;\s|\s\(/)[0], whole = said !== p.description
  const parts = [['facts', 'Facts'], hear && ['listen', 'Listen'], plug && ['plugin', /<h2>([^<]+)<\/h2>/.exec(plug)[1]], held && ['licences', 'Licences'], ...[...text.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(m => [m[1], m[2].replace(/<[^>]+>/g, '')])].filter(Boolean)
  return `<section class="part" aria-labelledby="pkg-title">
      <div class="pkg wrap" data-family="${p.family}">
      <header class="head">
        <h1 id="pkg-title">${titled(p)}${p.private ? '' : `<small><a href="https://www.npmjs.com/package/${p.name}" title="${esc(p.name)} ${esc(p.version)} on npm">${esc(p.version)}</a></small>`}</h1>
        <p>${esc(said)}</p>${p.private ? '' : `
        <button class="install" type="button" aria-label="Copy npm i ${p.name}"><span class="prompt" aria-hidden="true">$</span> npm i ${p.name}</button>`}
      </header>
      <div class="file">
        <nav class="contents" aria-label="On this page">
          <a class="up" href="/package/"><svg class="i" aria-hidden="true"><use href="#i-go"/></svg><span>All packages</span></a>
          <ul>${parts.map(([id, name]) => `
            <li><a href="#${id}">${name}</a></li>`).join('')}
          </ul>
        </nav>
        <article class="dossier">${whole ? `
        <p class="whole">${esc(p.description)}</p>` : ''}
        <section class="facts${lead ? ' pictured' : ''}" id="facts" aria-label="Facts">
          <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${lead}
        </section>${hear}${plug}${held}
        <div class="readme" id="readme">
${text}
        </div>
        </article>
      </div>
      </div>
    </section>`
}

const count = all.filter(p => !p.private).length

// the dossiers made afresh: a package gone from the checkouts leaves no page behind (index.js and modules.css, written
// by hand, stay)
mkdirSync(`${ROOT}package`, { recursive: true })
for (const d of readdirSync(`${ROOT}package`, { withFileTypes: true })) if (d.isDirectory()) rmSync(`${ROOT}package/${d.name}`, { recursive: true })
// (the catalogue, /package/, is the home's modules part on a page of its own: scripts/section-pages.mjs writes it once
// the home holds the part, below)
for (const p of all) {
  mkdirSync(`${ROOT}package/${p.short}`, { recursive: true })
  const page = `${head({ path: `/package/${p.short}/`, name: p.name, description: p.description })}

  <main id="main">
    <div class="sheet">
    ${dossier(p)}
    </div>
  </main>

${FOOT}
</body>
</html>
`
  const pageIds = [...page.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), twice = pageIds.filter((id, i) => pageIds.indexOf(id) !== i)
  if (twice.length) throw Error(`package/${p.short}: ids used twice: ${[...new Set(twice)].join(', ')}`)
  writeFileSync(`${ROOT}package/${p.short}/index.html`, page)
}
// The old addresses, /modules/ and /modules/<name>/ (till 20 Nov; indexed, linked from the packages' own pages, and
// Pages cannot redirect): each a page that forwards to the new one, its ?query and #part kept, as lab/logo/
// forwards the logo's; made afresh, so a package gone leaves none
const moved = to => `<!doctype html>
<meta charset="utf-8">
<title>audiojs packages</title>
<link rel="canonical" href="https://audio.js.org${to}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${to}">
<!-- moved to /package/, as npm names a package's page (the owner, 20 Nov): the path forwarded, its ?query and #part kept -->
<script>location.replace('${to}' + location.search + location.hash)</script>
<p>Moved to <a href="${to}">audio.js.org${to}</a>
`
rmSync(`${ROOT}modules`, { recursive: true, force: true })
mkdirSync(`${ROOT}modules`, { recursive: true })
writeFileSync(`${ROOT}modules/index.html`, moved('/package/'))
for (const p of all) mkdirSync(`${ROOT}modules/${p.short}`, { recursive: true }), writeFileSync(`${ROOT}modules/${p.short}/index.html`, moved(`/package/${p.short}/`))
// A package renamed or retired keeps its old address, which is indexed and linked: /modules/<old>/ forwards to the
// dossier of what took its place. @audio/compile and its two are @audio/plugin's (on npm 23 Nov; the owner, 18 Nov:
// "let's do the rename of compile to plugin"); audio-decode, deprecated on npm for @audio/decode, is decode's. (No
// stub under /package/: those three stood there only in commits never pushed.) A name here that is a package again,
// or one forwarded to no package, stops the script
const RENAMED = { compile: 'plugin', 'compile-wam': 'plugin-wam', 'compile-vst': 'plugin-vst', 'audio-decode': 'decode' }
for (const [was, now] of Object.entries(RENAMED)) {
  if (byName.has(was) || !byName.has(now)) throw Error(`modules: RENAMED: ${was} to ${now}: ${byName.has(was) ? `${was} is a package here again` : `${now} is no package here`}`)
  mkdirSync(`${ROOT}modules/${was}`, { recursive: true }), writeFileSync(`${ROOT}modules/${was}/index.html`, moved(`/package/${now}/`))
}
// how many dossiers a reader can listen in, and why the others cannot: a processor the editor cannot hold is named
{
  const none = Object.groupBy(all.filter(p => !p.heard), p => p.unheard)
  console.log(`modules: ${all.filter(p => p.plugin).length} plugins (packages whose manifest holds a processor)`)
  console.log(`modules: Listen on ${all.length - Object.values(none).flat().length} dossiers; none on ${Object.entries(none).map(([why, ps]) => `${ps.length} (${why})`).join(', ')}`)
  for (const [why, ps] of Object.entries(none)) if (ps.some(p => p.ids?.length)) console.log(`  ${why}: ${ps.map(p => `${p.short} (${p.ids.join(', ')})`).join(', ')}`)
}
// The home's modules part (#modules), between its markers, on the sheet's dots: its head, the part's name and how
// many packages there are, the catalogue's search (a GET to /package/ in ?q=, as modules/index.js reads one; typed
// into, home/index.js narrows the part in place) and the way to the catalogue; then every family and library but
// audio (the home's own part is audio's), by category in CATEGORIES' order, a category a row of the part as a tool
// shelf is (.shelves > .shelf, the tools' own make): its words, its name, the way to it in the catalogue, and how many
// packages it holds; its modules in CATEGORIES' order, a row each, in two columns (.cols, a list each, cut where they
// come nearest as tall), all in sight (the owner, 17 Nov: "v2", "grouping by categories same way we did for tools",
// "2 cols"). A
// module its link to its dossier, its icon (home/pictures/modules.js, the set named on the block, data-pics, its
// stylesheet in the home's head) and its name; beside them what it does in a line, its package's description (.what; LINES for the few not yet cut); the
// whole of it is its floater's, the link's description. An umbrella's packages folded under a chevron after its name
// (the owner, 18 Nov: "make submodules collapsible, like some modules may have a dropdown chevron", where on 17 Nov he
// had them always open, no sign, no fold): a details (.fold), shut as written, so the keys, the browser's search in the
// page and a page with no script open it; its summary the chevron, named for a screen reader with how many packages it
// opens; in it every one's name in its family, each the way to its dossier, what each does kept for the search
// (data-what), the list named as the summary is. A module of one package none. Its floater, hidden as written
// (home/index.js shows it by the pointer, or by the module whose link has the focus): its version and how many packages
// an umbrella covers, what it does whole (its line, what stands before its first dash or colon, marked in it: the
// opening's rows read it), the line that installs it, and the module in use as its README first shows it. And how many
// packages there are in all, wherever the home says (data-modules); and the most downloaded of them, with its count and
// its window (data-downloads)
// what a package does, said once: the umbrella's words left out (its packages, under it, say what is under it)
const gist = p => p.description.replace(/\s*(?:\u2014|:)\s*umbrella for @audio\/[\w-]+-\* atoms\s*\(([^)]*)\)/, ': $1')
// and in a line: what stands before its first dash, colon, semicolon or bracket, the runtimes left out (every package
// runs in each)
const brief = p => gist(p).split(/\s[\u2014\u2013]\s|:\s|;\s|\s\(/)[0].replace(/\s+(?:in|for)\s+(?:node|browser)\b.*$/i, '')
// A module in use, as its README first shows it: its first JavaScript block that does more than import (a shell block
// there installs it or sets up its repo), its paragraphs while they fit in five lines, the first whole however long,
// cut there at a whole line with … after; none where the README shows none. Its comments in the quieter ink
const SAMPLE = 5, bare = l => !l.trim() || /^\s*(?:import\b|\/\/)/.test(l)
const usage = p => {
  const code = [...p.readme.matchAll(/^```(?:js|javascript)[ \t]*\n([\s\S]*?)^```/gm)].map(m => m[1].replace(/\s+$/, '')).find(b => !b.split('\n').every(bare))
  if (!code) return null
  const out = []
  for (const lines of code.split(/\n[ \t]*\n/).map(g => g.split('\n'))) {
    if (!out.every(bare) && out.length + 1 + lines.length > SAMPLE) break
    out.push(...out.length ? [''] : [], ...lines)
  }
  return out.length > SAMPLE ? [...out.slice(0, SAMPLE), '\u2026'] : out
}
const said = l => l === '\u2026' ? `<i>${l}</i>` : esc(l).replace(/(^|\s)(\/\/.*)$/, '$1<i>$2</i>')
const many = n => `${n} ${n > 1 ? 'packages' : 'package'}`
const go = '<svg class="i" aria-hidden="true"><use href="#i-go"/></svg>'
// A module's icon, as drawn for it (home/pictures/modules.js: one box for all), inked by home/pictures/modules.css
// under the set's name on the block
const drawing = id => `<svg class="pic" viewBox="${drawn.pictures[id].viewBox}" aria-hidden="true">${drawn.pictures[id].svg}</svg>`
{
  const f = `${ROOT}index.html`, home = readFileSync(f, 'utf8'), byId = new Map(units.map(u => [u.id, u])), categories = Object.entries(CATEGORIES)
  const SHEET = '<link rel="stylesheet" href="/home/pictures/modules.css">'
  if (!home.includes(SHEET)) throw Error(`index.html: no stylesheet of the modules' pictures in its head (${SHEET})`)
  // (what it does: its line first, the rest after it)
  const does = p => { const what = gist(p), line = brief(p); return `<span class="line">${esc(line)}</span>${esc(what.slice(line.length))}` }
  // (a package that is a plugin, its manifest holding a processor: data-plugin, which the packages' page narrows to at
  // /package/?plugins, home/index.js; an umbrella is one where a package of its own or under it is, data-own where
  // its own is)
  const plays = q => q.plugin
  // (a processor as the plugins' words take it, scripts/home-plugins.mjs: its id, what it is, and whether it streams)
  const tagged2 = o => ({ id: o.id, tags: [kind(o), o.whole ? 'whole signal' : 'streaming'] })
  const kin = q => `<li><a href="/package/${q.short}/" data-what="${esc(gist(q))}"${plays(q) ? ' data-plugin' : ''}>${esc(q.label)}</a></li>`
  // (the chevron, in the site's line hand: the arrow's head of #i-go turned down, home/index.css .i)
  const chevron = '<svg class="i" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.25 6 7.75l3.5-3.5"/></svg>'
  // (a module that holds a processor says so: one pill, plugin, by its name. The owner, 30 Nov: "plugins are just
  // kind of packages. We could just add a pill to packages that some of them are audio plugins, VST/clap/au/wam,
  // offline/streaming"; 1 Dec, of a pill with their count, the flow and a word a target: "It makes no sense to write
  // \"26\" and then 25 plugins ... one signal of plugins and streaming is enough"; then, of the pill with a word
  // after it, streaming or offline, and a tooltip of two lines: "no need for displaying `streaming` tag next to the
  // plugin. The plugin tooltip is too unstructured - instead it would better be a table with statuses of each
  // plugin". So the pill alone, and by the pointer over it a table (.floater, home/index.js floats): a row a
  // processor, by its id, whether it streams, and each target's state for it, scripts/home-plugins.mjs states():
  // it runs, experimental, planned, or none; the key to the marks under the table)
  // (a family's processors are its packages', as its dossier lists them: its own package's manifest holds them all
  // again, and counted with theirs each was counted twice; its own where no package under it holds one)
  const MARKS = { on: 'runs', exp: 'experimental, macOS', soon: 'planned', no: 'none' }
  const plugged = u => { const under = u.kin.filter(q => q.ops?.length), ops = (under.length ? under : [u.head]).flatMap(q => (q.ops ?? []).map(tagged2))
    if (!ops.length) return ''
    const row = o => { const st = plugStates(o); return `<tr><th scope="row">${esc(o.id)}</th><td>${st.streams ? 'streaming' : 'offline'}</td>${st.to.map(t => `<td><i class="${t}"><span class="vh">${MARKS[t]}</span></i></td>`).join('')}</tr>` }
    return `
            <div class="plug" data-n="${ops.length}"><b class="is">plugin</b><div class="floater" hidden><table><caption>${ops.length} ${ops.length === 1 ? 'processor' : 'processors'}</caption><thead><tr><th scope="col">id</th><th scope="col">runs</th>${plugTargets.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${ops.map(row).join('')}</tbody></table><p class="key"><i class="on"></i>runs <i class="exp"></i>experimental, macOS <i class="soon"></i>planned</p></div></div>` }
  const item = u => { const p = u.head, n = u.kin.length, use = usage(p), called = `${esc(p.short)}: ${many(n)}`; return `
          <li data-module="${u.id}" data-category="${slug(u.category)}"${members(u).some(plays) ? ' data-plugin' : ''}${plays(p) ? ' data-own' : ''}><a href="/package/${p.short}/" aria-describedby="mod-${u.id}-about">${drawing(u.id)}<span class="name">${esc(p.short)}</span></a>
            <p class="what">${esc(LINES[u.id] ?? brief(p))}</p>${plugged(u)}${n ? `
            <details class="fold"><summary>${chevron}<span class="vh">${called}</span></summary><ul class="kin" aria-label="${called}">${u.kin.map(kin).join(' ')}</ul></details>` : ''}
            <div class="floater" id="mod-${u.id}" hidden><p class="of">${p.private ? many(n) : `${esc(p.version)}${n ? `, ${many(n)}` : ''}`}</p><p id="mod-${u.id}-about">${does(p)}</p><p class="get">${p.private ? `Each on npm by its own name: <code>npm i ${u.kin[0]?.name ?? p.name}</code>` : `<code>npm i ${p.name}</code>`}</p>${use ? `<pre class="use"><code>${use.map(said).join('\n')}</code></pre>` : ''}</div></li>` }
  // (a category's modules in two columns, a list each, in CATEGORIES' order (the owner, 17 Nov: "2 cols"), cut where
  // the two come nearest as tall: every row one height, its line one line and its packages folded (18 Nov), so the
  // first column takes half of them, the odd one over)
  const cut = us => Math.ceil(us.length / 2)
  const category = ([c, ids]) => { const us = ids.map(id => byId.get(id)), at = cut(us); return `
        <div class="shelf" data-category="${slug(c)}">
          <div class="words">
            <h3><a href="/package/?tag=${slug(c)}">${esc(c)}</a><small>${tagged(c)}<span class="vh"> packages</span></small></h3>
          </div>
          <div class="cols">${[us.slice(0, at), us.slice(at)].map(col => `
            <ul class="list">${col.map(item).join('')}
            </ul>`).join('')}
          </div>
        </div>` }
  const field = `
      <header class="head">
        <h2 id="modules-title">Packages<span class="tag"><b data-modules>${count}</b><span class="vh"> in all</span></span></h2>
        <form class="find" action="/package/" role="search"><input type="search" name="q" placeholder="Search by name or what it does" aria-label="Search the packages" autocomplete="off" spellcheck="false"><button type="submit"><span>Search</span>${go}</button></form>
        <a class="all" href="/package/"><span>All packages</span>${go}</a>
      </header>
      <p class="nothing" hidden>No package by that name or for that. Try fewer words.</p>
      <div class="shelves mods" data-pics="${drawn.name}">${categories.map(category).join('')}
      </div>
      `
  // (and audio's version, the badge by the overview's library: the checkout's)
  writeFileSync(f, organised(downloaded(between(home, 'modules', field).replace(/(<b data-modules>)\d+(<\/b>)/g, `$1${count}$2`).replace(/(<b data-version>)[^<]*(<\/b>)/g, `$1${byName.get('audio').version}$2`))))
}
// The catalogue as data, /package/catalog.json: every category and how many packages it holds, every unit (a family's
// own package or a library) with its category, its npm name and version, what it does and its family's other packages:
// what the page that listed them held, for a script or an agent to read; scripts/home-test.mjs holds the home's
// modules part to it
writeFileSync(`${ROOT}package/catalog.json`, JSON.stringify({
  categories: Object.keys(CATEGORIES).map(c => ({ tag: slug(c), name: c, n: tagged(c) })),
  units: units.map(u => ({ id: u.id, href: `/package/${u.head.short}/`, tag: slug(u.category ?? ''), npm: u.head.name, ver: u.head.version, description: u.head.description, kin: u.kin.map(q => ({ href: `/package/${q.short}/`, name: q.label, description: q.description })) })),
}, null, 1) + '\n')
// (the home's plugins part is made of the dossiers just written, scripts/home-plugins.mjs; and its menu names the
// plugins and the categories: its lists written again, scripts/home-menu.mjs)
plugs()
menu()
section('package')
console.log(`modules: ${count} packages in ${units.length} units, ${Object.keys(CATEGORIES).length} categories`)
