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
import { bar, chrome } from './bar.mjs'
import { AUDIO } from './serve.mjs'
import { number, counted, writeDownloads } from './trust.mjs'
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
  render: ['wavearea', 'gl-waveform', 'gl-spectrogram', 'wavefont', 'linefont'],
  platform: ['web-audio-api', 'audio-buffer', 'mic', 'speaker'],
  build: ['compile', 'assert', 'test'],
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
// compile, whose line and name the owner questions. A line goes from here as its package's description is cut; a line
// here for a module that is not on the home stops the script
const LINES = { shift: 'Pitch shifting', compile: 'Processor contract and targets' }

// A package: its name, its page's (the name without the scope), its name in its family (a family's own and a library
// by theirs whole), what it does, its version, its checkout
const packageOf = (dir, family, whole) => {
  const p = json(join(dir, 'package.json')), short = p.name.replace(/^@audio\//, '')
  return { name: p.name, short, family, dir, label: whole ? short : short.replace(new RegExp(`^${family}-`), ''), description: (p.description ?? '').trim(), version: p.version, license: p.license ?? '', deprecated: p.deprecated, keywords: (p.keywords ?? []).filter(k => !['audio', 'dsp', family].includes(k)), readme: readme(dir) }
}
const families = new Map([['audio', [packageOf(AUDIO, 'audio', true)]]])
for (const repo of readdirSync(FAMILIES).sort()) {
  const dir = join(FAMILIES, repo), head = join(dir, 'package.json')
  if (!existsSync(head) || json(head).private || !json(head).name) continue
  const atoms = existsSync(join(dir, 'packages')) ? readdirSync(join(dir, 'packages')).sort().map(a => join(dir, 'packages', a))
    .filter(a => existsSync(join(a, 'package.json')) && (p => p.name && !p.private && !(p.os && p.cpu))(json(join(a, 'package.json')))) : []
  families.set(repo, [packageOf(dir, repo, true), ...atoms.map(a => packageOf(a, repo, false))])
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
// kept beside the README out; headings a level under the dossier's, given ids for the README's own contents links
const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// its maths ($…$ in a line, $$…$$ set apart) as MathML, which the browser sets with no script or font of ours
const math = { name: 'math', level: 'inline', start: src => src.indexOf('$'),
  tokenizer(src) { const m = src.match(/^\$\$([^$]+)\$\$|^\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?![\w$])/); if (m) return { type: 'math', raw: m[0], tex: m[1] ?? m[2], display: !!m[1] } },
  renderer: t => katex.renderToString(t.tex, { output: 'mathml', displayMode: t.display, throwOnError: false }) }
// each heading's id its own in the page, as GitHub numbers a README's repeats (-1, -2), so its contents links land
let ids, reading
const reserved = () => new Set()
const unique = base => { let id = base; for (let k = 1; ids.has(id); k++) id = `${base}-${k}`; ids.add(id); return id }
const md = new Marked({
  extensions: [math],
  renderer: {
    heading({ tokens, depth }) { const html = this.parser.parseInline(tokens); return `<h${Math.min(6, depth + 1)} id="${unique(slug(html))}">${html}</h${Math.min(6, depth + 1)}>\n` },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens), sibling = href.match(/^(?:\.\.?\/)*(?:packages\/)?([\w-]+)\/?(?:README\.md)?$/i)?.[1]
      if (/^(https?:|mailto:|#)/.test(href)) return `<a href="${esc(href)}">${text}</a>`
      if (sibling && byName.has(sibling)) return `<a href="/modules/${sibling}/">${text}</a>`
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
// Its standing: deprecated; calibrated, a version 1 or later, its interface kept as semver keeps it; pending calibration,
// a version 0, its interface free to change. Each with what it means, for the reader who asks
const standing = p => p.deprecated ? ['deprecated', `Deprecated: ${p.deprecated}`] : +p.version.split('.')[0] >= 1 ? ['calibrated', 'Version 1 or later: its interface kept, as semver keeps it'] : ['pending calibration', 'Version 0: its interface may still change']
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
const titled = p => { const scope = p.name.match(/^@[\w-]+\//)?.[0] ?? ''; return `${scope ? `<span class="scope">${wbr(scope)}</span>` : ''}${wbr(p.name.slice(scope.length))}` }

// The rails. The catalog's: its categories (each a tag of the address, ?tag=), how many packages each holds, the one
// shown marked (modules/index.js filters by it). A dossier's: every unit, the one it is in open to its packages, its
// own marked
const tagged = c => all.filter(p => categoryOf(p) === c).length
const tagRail = () => `<nav class="site-rail" aria-label="Categories">
      <h2>Categories</h2>
      <ul>
        <li><a href="/modules/" data-tag="" aria-current="true"><span class="ticked">all</span><small>${all.length}</small></a></li>${Object.keys(CATEGORIES).map(c => `
        <li><a href="/modules/?tag=${slug(c)}" data-tag="${slug(c)}"><span class="ticked">${esc(c)}</span><small>${tagged(c)}</small></a></li>`).join('')}
      </ul>
    </nav>`
const link = (p, here) => `<a href="/modules/${p.short}/"${p === here ? ' aria-current="page"' : ''}><span class="ticked">${esc(p.label)}</span></a>`
const directory = p => `<nav class="site-rail directory" aria-label="Modules">
      <h2>Modules</h2>
      <ul>${units.map(u => `
        <li>${link(u.head, p)}${unitOf.get(p) === u && u.kin.length ? `<ul>${u.kin.map(q => `<li>${link(q, p)}</li>`).join('')}</ul>` : ''}</li>`).join('')}
      </ul>
    </nav>`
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
  <link rel="stylesheet" href="/modules/modules.css">
  <script type="module" src="/modules/index.js"></script>
</head>
<body>
  <!-- Generated by scripts/modules-page.mjs from the checkouts of audiojs/audio and the @audio families: edit the script, not this file -->
  ${bar(path)}`

// What a reader can check of each package, as npm run trust last gathered it (modules/trust.json, scripts/trust.mjs):
// its licences and its install's, its downloads, its repository's tests in CI. A package the file holds nothing on is
// named as the page is made, its rows left out
const TRUST = `${ROOT}modules/trust.json`, trust = existsSync(TRUST) ? JSON.parse(readFileSync(TRUST, 'utf8')) : null
const untrusted = trust ? all.filter(p => !trust.packages[p.name]) : all
if (untrusted.length) console.warn(`modules: ${trust ? `${untrusted.length} packages not in modules/trust.json (${untrusted.slice(0, 5).map(p => p.name).join(', ')}${untrusted.length > 5 ? ', …' : ''})` : 'no modules/trust.json'}: npm run trust`)
// (a licence as stated, each SPDX id in it whole: none broken at its hyphens, LGPL-3.0-or-later on one line)
const spdx = l => esc(l).replace(/[^\s()]+-[^\s()]+/g, '<span class="spdx">$&</span>')
// (a package of an install by its key, name@version: its dossier where it has one, else npm's page)
const pkgLink = k => { const [, name, v] = k.match(/^(.+)@([^@]+)$/), q = byName.get(name.replace(/^@audio\//, '')); return `<a href="${q?.name === name ? `/modules/${q.short}/` : `https://www.npmjs.com/package/${name}`}" title="${esc(`${name} ${v}`)}">${esc(name)}</a>` }
// The home's figure: the most downloaded package, its count and its window, wherever the home says them
// (data-downloads, writeDownloads), so it is written anew with every run and cannot go stale
const downloaded = home => {
  const [name, r] = Object.entries(trust?.packages ?? {}).filter(([, r]) => r.downloads).sort(([, a], [, b]) => b.downloads.count - a.downloads.count)[0] ?? []
  return r ? writeDownloads(home, name, r.downloads) : home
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
        <section class="licences" aria-label="Licences of its install">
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

// What a dossier lets the reader hear, its part Listen: the editor in the page (<audio-repl>, audiojs/audio's
// repl/embed.js) on a recording of the site's catalogue (samples/index.json), the package's processor applied to it as
// one edit at its defaults, in the editor's chain: its settings moved there, a press bypasses it or takes it away; a
// generator (no input bus) on silence, the sound its own. A processor is what the package's manifest (its ./audio)
// exports as a factory with params of its own (core.js isOp) that the editor runs by its name: its id (batch.js idOf)
// is in the library's registry (audio.plugins) and a script calls it after a dot (the chain reads a.name() calls,
// repl/code.js walk, so a['transient-shaper']() stands outside it). Of a package with several, the first in the
// registry's order. A family's own dossier, where its own package has none, hears its head: of its packages, in the
// order its index.js lists them, the first that has one. None where the processor needs what the chain cannot give, a
// second sound (a key) or notes; none for a manifest's stats and codecs yet
const library = (await import(pathToFileURL(join(AUDIO, 'audio.js')).href)).default, { idOf, sideBuses } = await import(pathToFileURL(join(AUDIO, 'batch.js')).href)
const { labelOf } = await import(pathToFileURL(join(AUDIO, 'repl/ops.js')).href)
const registry = Object.keys(library.plugins)
// a package's manifest as the library hosts it: each processor { id, gen: no input bus, key: a further one, notes:
// played by notes }, and whether it holds stats or codecs; null where the package has none
const manifest = async p => {
  const at = json(join(p.dir, 'package.json')).exports?.['./audio']
  if (!at) return null
  const xs = Object.values(await import(pathToFileURL(join(p.dir, typeof at === 'string' ? at : at.default)).href))
  return {
    ops: xs.filter(x => typeof x === 'function' && Object.hasOwn(x, 'params') && typeof x.params === 'object')
      .map(x => { const buses = sideBuses(x.channels?.inputs); return { id: idOf(x), gen: !buses.length, key: buses.length > 1, notes: !!x.events?.in?.includes('note') } }),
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
  ['historic/florence-nightingale.mp3', 'decrackle', 'dewow', 'repair'],
  // solo piano: a change of time or pitch, heard on notes that ring
  ['music/classical/goldberg-aria.mp3', 'time & pitch'],
  // a band in stereo, drums to flute: the effects and the rest, and a stereo mix's centre, which isolate keeps
  ['music/modern/local-forecast.mp3', 'effects', 'isolate']
]
const catalogue = JSON.parse(readFileSync(`${ROOT}samples/index.json`, 'utf8'))
const recording = (id, category) => { const [file] = HEARD.find(([, ...k]) => k.includes(id)) ?? HEARD.find(([, ...k]) => k.includes(category)) ?? HEARD.at(-1); return catalogue.find(r => r.file === file) ?? (() => { throw Error(`modules: ${file}, heard on a dossier, is not in samples/index.json`) })() }
// a generator's length, s: as the editor's Generate menu makes it (repl/editor/config.js generators), a drum as its
// kick; else 2
const LONG = { noise: 3, chirp: 5, pluck: 2, modal: 3, kick: .6, snare: .6, cymbal: .6, sfx: .6, rhythm: 4 }
// a recording's credit, as the editor writes it over the statement that opens one (repl/library.js credit), so the two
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
        <section class="listen" aria-label="Listen">
          <h2>Listen</h2>
          <div class="player" tabindex="-1">
            <audio-repl panel="none" display="wave" controls="sound play clock loop history save link loudness view" background="page" ui='${quoted(JSON.stringify({ ...PLAYER, ...r && { kind: r.kind, about: r.about } }))}' height="320" title="audio editor: ${esc(what)}, to play and edit">
<pre><code>${esc(script)}</code></pre>
            </audio-repl>
            <button class="still" type="button" aria-label="Load the editor: ${esc(what)}"><span class="row"><span>${esc(r ? r.file.split('/').pop() : 'generated')}</span><span>${esc(label)}</span></span><span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L19.5 12z"/></svg>Load the editor</span></button>
          </div>${r ? `
          <p class="credit">${esc(page ? said.slice(0, -page.length) : said)}${page ? `<a href="${esc(r.page)}">${esc(page)}</a>` : ''}</p>` : ''}
        </section>`
}

// A dossier, a page set as a technical file. Its head: where it is (a breadcrumb up to the catalog through its family),
// the packages before and after it in the catalog, its name; under the rule its standing, its npm version and licence;
// what it does. Its overview: how to install it, when it last changed, its family, its category, the standards it
// names (down its edge too), then what trust.json holds of it (trusted); beside them its README's picture when it has
// one alone; then what it does to a sound, to hear and to set (listen); an umbrella's licences (breakdown). Then its
// README, its parts numbered; then the packages before and after it again
const dossier = p => {
  const u = unitOf.get(p), at = all.indexOf(p), prev = all[at - 1], next = all[at + 1]
  const [state, meaning] = standing(p), cites = standards(p.readme), updated = changed(p)
  let text = body(p), lead = ''
  const figures = text.match(/<figure\b[\s\S]*?<\/figure>/g) ?? []
  if (figures.length === 1) text = text.replace(figures[0], ''), lead = figures[0]
  const facts = [
    ['Install', `<button class="copy" type="button" data-copy="npm i ${p.name}"><code>npm i ${p.name}</code></button>`],
    updated && ['Updated', `<time datetime="${updated}">${updated}</time>`],
    p !== u.head ? ['Family', `<a href="/modules/${u.head.short}/">${esc(u.head.short)}</a>, ${under(u)}`] : u.kin.length && ['Family', under(u)],
    u.category && ['Category', `<a href="/modules/?tag=${slug(u.category)}">${esc(u.category)}</a>`],
    cites.length && ['Standards', cites.join(', ')],
    ...trusted(p)
  ].filter(Boolean)
  const step =(q, rel) => q ? `<a class="${rel}" href="/modules/${q.short}/" rel="${rel}"><small>${rel === 'prev' ? 'Previous' : 'Next'}</small><span class="ticked">${esc(q.short)}</span></a>` : '<span></span>'
  const pace = (q, rel) => q ? `<a href="/modules/${q.short}/" rel="${rel}" title="${rel === 'prev' ? 'Previous' : 'Next'}: ${esc(q.name)}">${rel === 'prev' ? '← ' : ''}<span class="ticked">${esc(q.short)}</span>${rel === 'next' ? ' →' : ''}</a>` : ''
  return `<article class="dossier" data-family="${p.family}">${cites.length ? `
        <p class="edge" aria-hidden="true">${cites.join(' // ')}</p>` : ''}
        <header class="file">
          <nav class="trail" aria-label="Breadcrumb"><a class="ticked" href="/modules/">modules</a> / ${p !== u.head ? `<a class="ticked" href="/modules/${u.head.short}/">${esc(u.head.short)}</a> / ` : ''}<span aria-current="page">${esc(p.label)}</span></nav>
          <nav class="pace" aria-label="Previous and next">${pace(prev, 'prev')}${pace(next, 'next')}</nav>
          <h1>${titled(p)}</h1>
          <div class="marks">
            <p class="standing" title="${esc(meaning)}"><small>Status</small> ${state}</p>
            <p class="badges"><a href="https://www.npmjs.com/package/${p.name}"><span>npm</span><span>${esc(p.version)}</span></a>${p.license ? `<span><span>license</span><span>${esc(p.license)}</span></span>` : ''}</p>
          </div>
          <p class="lead">${esc(p.description)}</p>
        </header>
        <section class="overview${lead ? ' pictured' : ''}" aria-label="Overview">
          <div>
            <h2>Overview</h2>
            <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          </div>${lead}
        </section>${listen(p)}${breakdown(p)}
        <div class="readme">
${text}
        </div>
        <nav class="steps" aria-label="Modules">${step(prev, 'prev')}${step(next, 'next')}</nav>
      </article>`
}

// The catalog: a unit a row, its category under what it does, a family's others folded under its own (their names in
// the fold; a find in the page, or a search, opens it); a library a unit alone; a dossier a press away. Each row
// carries its category, for the rail's (modules/index.js reads it as data-tags)
const row = (p, shown = false) => { const c = categoryOf(p) ?? ''; return `
          <li data-tags="${slug(c)}"><a href="/modules/${p.short}/" data-search="${esc([p.name, p.description, ...p.keywords, c].join(' ').toLowerCase())}"><span class="name"><span class="ticked">${esc(p.label)}</span></span><span class="desc">${esc(p.description)}</span>${shown && c ? `<span class="tags">${esc(c)}</span>` : ''}<span class="ver">${esc(p.version)}</span></a></li>` }
const unit = u => `
      <section class="unit" id="${u.id}" aria-label="${esc(u.head.name)}">
        <ul>${row(u.head, true)}
        </ul>${u.kin.length ? `
        <details class="kin">
          <summary><span class="count">${u.kin.length} ${u.kin.length > 1 ? 'packages' : 'package'}</span><span class="names">${u.kin.map(p => esc(p.label)).join(', ')}</span></summary>
          <ul>${u.kin.map(p => row(p)).join('')}
          </ul>
        </details>` : ''}
      </section>`
const count = all.length
const description = `Every package of audiojs, by what it is for: ${count} modules, from decoding and loudness to filters, time stretching and synthesis, each its own install, each with its dossier.`

// the dossiers made afresh: a package gone from the checkouts leaves no page behind (index.js and modules.css, written
// by hand, stay)
mkdirSync(`${ROOT}modules`, { recursive: true })
for (const d of readdirSync(`${ROOT}modules`, { withFileTypes: true })) if (d.isDirectory()) rmSync(`${ROOT}modules/${d.name}`, { recursive: true })
writeFileSync(`${ROOT}modules/index.html`, `${head({ path: '/modules/', name: 'Modules', description })}
  <div class="site-page">
    ${tagRail()}
    <main class="site-main catalog">
      <h1>Modules</h1>
      <p class="lead">${count} packages of audio work, each installed on its own: what decodes, measures, shapes, repairs, stretches and makes a sound. <a href="/modules/audio/">audio</a> loads them by name.</p>
      <div class="find">
        <input type="search" id="q" placeholder="Search by name or by what it does" aria-label="Search the modules" autocomplete="off" spellcheck="false">
        <output id="n" for="q" aria-live="polite">${count} modules</output>
      </div>
      <p class="none" id="none" hidden>No module by that name or for that. Try fewer words.</p>
      <div class="units">${units.map(unit).join('')}
      </div>
    </main>
  </div>
</body>
</html>
`)
for (const p of all) {
  mkdirSync(`${ROOT}modules/${p.short}`, { recursive: true })
  const page = `${head({ path: `/modules/${p.short}/`, name: p.name, description: p.description })}
  <div class="site-page">
    ${directory(p)}
    <main class="site-main">
      ${dossier(p)}
    </main>
  </div>
</body>
</html>
`
  const pageIds = [...page.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), twice = pageIds.filter((id, i) => pageIds.indexOf(id) !== i)
  if (twice.length) throw Error(`modules/${p.short}: ids used twice: ${[...new Set(twice)].join(', ')}`)
  writeFileSync(`${ROOT}modules/${p.short}/index.html`, page)
}
// how many dossiers a reader can listen in, and why the others cannot: a processor the editor cannot hold is named
{
  const none = Object.groupBy(all.filter(p => !p.heard), p => p.unheard)
  console.log(`modules: Listen on ${all.length - Object.values(none).flat().length} dossiers; none on ${Object.entries(none).map(([why, ps]) => `${ps.length} (${why})`).join(', ')}`)
  for (const [why, ps] of Object.entries(none)) if (ps.some(p => p.ids?.length)) console.log(`  ${why}: ${ps.map(p => `${p.short} (${p.ids.join(', ')})`).join(', ')}`)
}
// The home's modules part (#modules), between its markers, on the sheet's dots: its head, the part's name and how
// many packages there are, the catalogue's search (a GET to /modules/ in ?q=, as modules/index.js reads one; typed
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
  const kin = q => `<li><a href="/modules/${q.short}/" data-what="${esc(gist(q))}">${esc(q.label)}</a></li>`
  // (the chevron, in the site's line hand: the arrow's head of #i-go turned down, home/index.css .i)
  const chevron = '<svg class="i" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.25 6 7.75l3.5-3.5"/></svg>'
  const item = u => { const p = u.head, n = u.kin.length, use = usage(p), called = `${esc(p.short)}: ${many(n)}`; return `
          <li data-module="${u.id}" data-category="${slug(u.category)}"><a href="/modules/${p.short}/" aria-describedby="mod-${u.id}-about">${drawing(u.id)}<span class="name">${esc(p.short)}</span></a>
            <p class="what">${esc(LINES[u.id] ?? brief(p))}</p>${n ? `
            <details class="fold"><summary>${chevron}<span class="vh">${called}</span></summary><ul class="kin" aria-label="${called}">${u.kin.map(kin).join(' ')}</ul></details>` : ''}
            <div class="floater" id="mod-${u.id}" hidden><p class="of">${esc(p.version)}${n ? `, ${many(n)}` : ''}</p><p id="mod-${u.id}-about">${does(p)}</p><p class="get"><code>npm i ${p.name}</code></p>${use ? `<pre class="use"><code>${use.map(said).join('\n')}</code></pre>` : ''}</div></li>` }
  // (a category's modules in two columns, a list each, in CATEGORIES' order (the owner, 17 Nov: "2 cols"), cut where
  // the two come nearest as tall: every row one height, its line one line and its packages folded (18 Nov), so the
  // first column takes half of them, the odd one over)
  const cut = us => Math.ceil(us.length / 2)
  const category = ([c, ids]) => { const us = ids.map(id => byId.get(id)), at = cut(us); return `
        <div class="shelf" data-category="${slug(c)}">
          <div class="words">
            <h3><a href="/modules/?tag=${slug(c)}">${esc(c)}</a><small>${tagged(c)}<span class="vh"> packages</span></small></h3>
          </div>
          <div class="cols">${[us.slice(0, at), us.slice(at)].map(col => `
            <ul class="list">${col.map(item).join('')}
            </ul>`).join('')}
          </div>
        </div>` }
  const field = `
      <header class="head">
        <h2 id="modules-title">Modules<span class="tag"><b data-modules>${count}</b><span class="vh"> packages</span></span></h2>
        <form class="find" action="/modules/" role="search"><input type="search" name="q" placeholder="Search by name or what it does" aria-label="Search the modules" autocomplete="off" spellcheck="false"><button type="submit"><span>Search</span>${go}</button></form>
        <a class="all" href="/modules/"><span>All modules</span>${go}</a>
      </header>
      <p class="nothing" hidden>No module by that name or for that. Try fewer words.</p>
      <div class="shelves mods" data-pics="${drawn.name}">${categories.map(category).join('')}
      </div>
      `
  writeFileSync(f, downloaded(between(home, 'modules', field).replace(/(<b data-modules>)\d+(<\/b>)/g, `$1${count}$2`)))
}
console.log(`modules: ${count} packages in ${units.length} units, ${Object.keys(CATEGORIES).length} categories`)
