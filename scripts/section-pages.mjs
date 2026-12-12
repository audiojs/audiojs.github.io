// The pages made of the home's own blocks (the owner, 19 Nov: "All other pages should port the design of current blocks
// that we have: modules, tools, articles", "Other pages should look like the blocks that we have", "about section can
// actually be a separate page - we can have everything there - exactly as the sections now", "Faq section should be on
// each page - and relevant to each page"). The home (index.html) holds every block whole, shown there or not
// (home/blocks.js); a section's page is its block as the home has it, in sight, its name the page's (the head's h2 an
// h1), under the site's header, with the page's own questions under it and the home's foot: /util/ the tools, /package/
// the modules, /lab/ the articles, /about/ about, the roadmap and in the wild, /comparison/ the comparison's chart
// (a page of its own: the owner, 27 Nov, "Comparison - yes complete separate page with table would be good, now it's
// just rendered markdown - verbose, hard to make sense"). So a block has one
// source, the home's, written there by its generator (scripts/util-pages.mjs, scripts/modules-page.mjs,
// scripts/compare-page.mjs) or by hand (the articles, about, the roadmap, in the wild), and each of those calls this
// once the home is written; node scripts/section-pages.mjs writes them all (npm run build runs it).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'fs'
import { preview } from './util-previews.mjs'
import { thinned } from '../home/pictures/small.js'
import { fileURLToPath } from 'url'
import { ROOT, sha } from './page-helpers.mjs'
import { bar, chrome } from './bar.mjs'

const SITE = 'https://audio.js.org'
// The tools', the packages', the library's, the lab's and the editor's pages have no questions (the owner, 28 Nov: "I
// don't think utils/packages need faq"; 4 Dec, of the library's, "We are going to need to hide FAQ"; 5 Dec, "Research
// page should not have faq": its three, two of them the page's own, went with it); about's and the comparison's
// are the home's own, by their ids
// A page: its address, its head's words, the home's blocks it shows (by id, in order), its questions (the home's by
// their id, faq-…; none: no part of them), what its head loads beside the site's own (the editor's: audio's
// elements, which its page runs), and whether its foot holds the acknowledgements (about's:
// "everything there")
const PAGES = {
  util: { path: '/util/', title: 'Free audio tools that run in your browser – audiojs', description: 'Free audio tools in your browser: convert, extract, normalize, denoise, split songs into stems, transcribe, tune, generate tones. Your audio is never uploaded.', blocks: ['tools'], faq: [] },
  lib: { path: '/lib/', title: 'audio, the library – audiojs', description: 'audio: load, edit, measure and save sound in JavaScript, in a terminal or through an agent, and its plugins. How to install it, how it works, what it does, each with its code.', blocks: ['uses'], faq: [], scripts: ['/audio/elements/index.js'] },
  package: { path: '/package/', title: 'Packages – audiojs', description: m => `Every package of audiojs, by what it is for: ${m} packages, from decoding and loudness to filters, time stretching and synthesis, each its own install, each with its dossier.`, blocks: ['modules'], faq: [] },
  lab: { path: '/lab/', title: 'Lab – audiojs', description: 'Articles on how sound is drawn, measured, set and heard: waveforms, spectrograms, words under a waveform, scrubbing. Every figure is live.', blocks: ['lab'], faq: [] },
  editor: { path: '/editor/', title: 'Editor – audiojs', description: 'The audiojs editor, four ways: in the browser at its own address, as a desktop app, in a frame on your own page, and as web components. Open a file or record, edit it step by step, save it; nothing is uploaded.', blocks: ['editor'], faq: [], scripts: ['/audio/app/embed.js', '/audio/elements/index.js'] },
  about: { path: '/about/', title: 'About – audiojs', description: 'What audiojs is for, what backs it, its roadmap and what others have built on it.', blocks: ['about', 'numbers', 'road', 'wild'], faq: ['faq-web-audio', 'faq-ffmpeg', 'faq-speed', 'faq-compare', 'faq-size', 'faq-licence'], thanks: true },
  comparison: { path: '/comparison/', title: 'audio beside FFmpeg, SoX, librosa and other audio tools – audiojs', description: 'audio beside FFmpeg, SoX, librosa, Pedalboard, Audacity, Web Audio and SciPy, tool by tool: platform, install, streaming, undo, the features a conformance suite found in each, speed and licence.', blocks: ['compare'], faq: ['faq-compare', 'faq-speed', 'faq-ffmpeg', 'faq-web-audio'] },
}

const one = (html, re, what) => { const m = html.match(re); if (!m) throw Error(`section-pages: the home has no ${what}`); return m[0] }
// a block of the home's, a part: from its tag to the close at its own depth (the parts are written four spaces in)
const part = (home, id) => one(home, new RegExp(`    <section class="part[^"]*" id="${id}"[\\s\\S]*?\\n    </section>`), `part #${id}`)
// What a block says on its own page: in sight, no way to the page it is on (the modules' the way to audio, the one
// package the block leaves out; the articles' no pages: the lab holds them whole at one address), its ways down the home
// (#faq, #modules…) the ways to those pages
const HOME = { '#editor': '/editor/', '#uses': '/lib/', '#modules': '/package/', '#tools': '/util/', '#lab': '/lab/', '#about': '/about/', '#road': '/about/#road', '#wild': '/about/#wild', '#compare': '/comparison/', '#runtimes': '/about/#runtimes' }
const shown = (html, name, here) => {
  // (a ground chosen on a key, light or dark, is the home's alone: these pages are on the light)
  html = html.replace(/(<section class="part[^"]*"[^>]*?) hidden/, '$1').replace(/ data-block="[^"]*"/, '').replace(/ data-door="[^"]*"/, '').replace(/ data-variants="(?:dark light|light dark)"/, '')
  // (the library's page: each of its ways named in the address, /lib/#cli, the home's menu's ways to them: the id is
  // the page's alone, the home having a part named plugins already)
  if (name === 'lib') html = html.replace(/<div class="scene" data-way="([a-z]+)"/g, '<div class="scene" id="$1" data-way="$1"')
  // (the packages' page: at its head, under its name and its search, its categories, a filter, each with how many
  // packages it holds, and last the plugins, the packages that hold a processor, of whatever category (home/index.js
  // narrows the part in place: ?tag= a category, ?plugins those, both together; the owner, 5 Dec, "Plugins page
  // plugins link makes no sense. Better have filterable categories"; the way to the plugins among them at the
  // head's side from 28 Nov till then, and on that view the way back)
  // (and no key of the part's column forms, the home's block's own: they were set for its rows as the home has them)
  if (name === 'package') html = html.replace(' data-variants="two three names"', '')
  if (name === 'package') { const cats = [...html.matchAll(/<div class="shelf" data-category="([\w-]+)">\s*<div class="words">\s*<h3><a href="[^"]*">([^<]*)<\/a><small>(\d+)/g)]
    const plugins = [...html.matchAll(/<li data-module="[\w-]+" data-category="[\w-]+" data-plugin( data-own)?>([\s\S]*?)<\/li>\n/g)].reduce((n, [, own, rest]) => n + (own ? 1 : 0) + (rest.match(/<a href="\/package\/[\w-]+\/" data-what="[^"]*" data-plugin/g) ?? []).length, 0)
    if (!cats.length || !plugins) throw Error('section-pages: the packages part has no categories, or no plugins, to filter by')
    html = html.replace(/\s*<a class="all" href="\/package\/"><span>All packages<\/span>[\s\S]*?<\/a>/, `\n        <nav class="kinds" aria-label="Packages by category">${cats.map(([, id, word, n]) => `<a href="/package/?tag=${id}" data-tag="${id}">${word}<small>${n}</small></a>`).join('')}<a href="/package/?plugins" data-view="plugin">plugins<small>${plugins}</small></a></nav>`) }
  // (the tools' and the packages' pages: the page's name in the header, where the word audio stands, lowercase as
  // that word is, its line or its search on the content's column; no band of its own (home/index.css #head.titled).
  // The owner, 28 Nov: "definitely good to have title version, but the page title - let's try to lowcase it. Also the
  // search or description should be aligned with content, not follow logo immediately"; on a key with the band as
  // written and the band on the blue for a day before)
  // (a head of its own again, a part's band, its name, its line or its search, its way: the owner, 4 Dec, "we should
  // not cram the header into top nav bar and just have proper header for \"Packages\" with search, filter etc.";
  // and an umbrella's packages folded as written, opened by its chevron: "hide the subpackages by default and
  // uncollapse in the same tree style as current main page dropdown does")
  // (the tools' own page: each tool's device whole, its head line and its readouts with it, where the home's block has
  // it cut small; the owner, 4 Dec: "Currently these tool images are kind of small icon images - but for bigger screens
  // we may want to reveal more details, have a peek into UI")
  if (name === 'util') html = html.replace(/(<a href="\/util\/([\w-]+)\/">)<svg class="pic"[\s\S]*?(<span class="t-name">)/g, (all, a, slug, name) => preview(slug) ? a + thinned(preview(slug)) + name : all)
  // (the lab's page: no pages; in their place at the head's side its articles' kinds, a filter, each with how many it
  // holds (home/index.js narrows the list to one, ?tag=), and each article says its kind by its day: the owner, 4 Dec,
  // "maybe would worth having a tag for articles and having filter by tags in the header?"; no all among them, 5 Dec:
  // "No \"all\" is needed in categories filter": the kind shown, pressed again, shows every article)
  if (name === 'lab') { const kinds = html.match(/<ol[^>]* data-tags="([^"]*)"/)?.[1].split(' ') ?? [], n = k => (html.match(new RegExp(`<li data-tag="${k}"`, 'g')) ?? []).length
    html = html.replace(/\s*<nav class="pager"[\s\S]*?<\/nav>/, kinds.length ? `\n        <nav class="kinds" aria-label="Articles by kind">${kinds.map(k => `<a href="/lab/?tag=${k}" data-tag="${k}">${k}<small>${n(k)}</small></a>`).join('')}</nav>` : '')
      .replace(/<li data-tag="([\w-]+)">([\s\S]*?)<\/time><span>([^<]*)<\/span><\/p>/g, (_, k, before, read) => `<li data-tag="${k}">${before}</time><span>${read}</span><span class="kind">${k}</span></p>`) }
  if (name === 'about') html = html.replace(/\s*<a class="all" href="\/about\/">[\s\S]*?<\/a>/, '')
  // (the comparison's own page: its way to itself the way to the document it is made from, every tool feature by feature)
  // and its features and its timings unfolded, a row a group and a row an operation: the page is for reading them
  if (name === 'comparison') html = html.replace(/<a class="all" href="\/comparison\/"><span>[^<]*<\/span>/, '<a class="all" href="https://github.com/audiojs/audio/blob/HEAD/docs/comparison.md"><span>The document</span>').replace(/<details class="tr fold (feat|speed)"/g, '<details open class="tr fold $1"')
  // (the tools' shelves named in the address, /util/#convert: the overview's ways and a tool's page's lead to them)
  if (name === 'util') html = html.replace(/\s*<a class="all" href="\/util\/">[\s\S]*?<\/a>/, '').replace(/<div class="shelf" data-shelf="([a-z-]+)">/g, '<div class="shelf" id="$1" data-shelf="$1">').replace(/href="\/util\/(#[a-z-]+)"/g, 'href="$1"')
  return html.replace(/href="(#[a-z-]+)"/g, (all, to) => !here.includes(to.slice(1)) && HOME[to] ? `href="${HOME[to]}"` : all)
}
// the page's name: its first block's, an h1 where the home has an h2
const named = html => html.replace(/<h2((?: class="vh")? id="[a-z-]+-title")>([\s\S]*?)<\/h2>/, '<h1$1>$2</h1>')
// the page's questions, set as the home's FAQ is, in two columns; a page with none has no part of them
const asked = (home, ids) => {
  if (!ids.length) return ''
  const qs = ids.map(id => one(home, new RegExp(`<details id="${id}">[\\s\\S]*?</details>`), `question #${id}`))
  const half = Math.ceil(qs.length / 2), col = list => `        <div class="half">\n${list.map(q => `          ${q}`).join('\n')}\n        </div>`
  return `    <section class="part" id="faq" aria-labelledby="faq-title">
      <div class="faq wrap">
      <header class="head">
        <h2 id="faq-title">FAQ</h2>
      </header>
      <div class="qs">
${col(qs.slice(0, half))}
${col(qs.slice(half))}
      </div>
      </div>
    </section>`
}

const v = f => `/${f}?v=${sha(readFileSync(ROOT + f))}`
// the home's sprite of signs and its foot, as every page under it has them (a package's dossier too:
// scripts/modules-page.mjs); the acknowledgements in about's foot alone
export const sprite = home => one(home, /  <svg class="site-sprite" aria-hidden="true"><symbol[\s\S]*?<\/svg>\n/, 'sprite')
export const foot = (home, thanks) => { const foot = one(home, /  <footer class="foot">[\s\S]*?<\/footer>/, 'foot'); return thanks ? foot.replace('<section class="thanks" aria-labelledby="thanks-title" hidden>', '<section class="thanks" aria-labelledby="thanks-title">') : foot.replace(/\s*<!-- acknowledgements[\s\S]*?-->/, '').replace(/\s*<section class="thanks"[\s\S]*?<\/section>/, '') }
export function section(name, home = readFileSync(`${ROOT}index.html`, 'utf8')) {
  const p = PAGES[name], count = home.match(/<b data-modules>(\d+)<\/b>/)?.[1], description = typeof p.description === 'function' ? p.description(count) : p.description
  const blocks = p.blocks.map((id, i) => { const html = shown(part(home, id), name, [...p.blocks, 'faq']); return i ? html : named(html) })
  const text = s => s.replace(/&/g, '&amp;')
  // (a page that loads audio's elements wears its own colours for a script's words, as the home does, data-worn: the
  // editor's own are light greys, for its dark)
  return `<!DOCTYPE html>
<html lang="en"${p.scripts ? ' data-worn' : ''}>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${text(p.title)}</title>
    <meta name="description" content="${description}">
    <meta name="theme-color" content="#1d1d1d">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="${SITE}${p.path}">
    <link rel="icon" href="/favicon.ico" sizes="32x32">
    <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${SITE}${p.path}">
    <meta property="og:title" content="${text(p.title)}">
    <meta property="og:description" content="${description}">
    <meta property="og:site_name" content="audiojs">
    <meta property="og:image" content="${SITE}/icon-512.png">
    <meta name="twitter:card" content="summary">
    <!-- Generated by scripts/section-pages.mjs from the home's own blocks (index.html): do not edit; npm run build -->
${chrome()}  <link rel="preload" href="/fonts/geist-mono.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${v('home/index.css')}">
  <link rel="stylesheet" href="${v('home/pictures/panel.css')}">
  <link rel="stylesheet" href="${v('home/pictures/modules.css')}">
  <script type="module" src="${v('home/index.js')}"></script>
  <script type="module" src="${v('home/variants.js')}"></script>${(p.scripts ?? []).map(src => `\n  <script type="module" src="${src}"></script>`).join('')}
</head>
<body class="under">
  <a class="skip" href="#main">Skip to content</a>
${sprite(home)}  ${bar(p.path)}

  <main id="main">
    <div class="sheet">
${blocks.join('\n\n')}

${asked(home, p.faq)}
    </div>
  </main>

${foot(home, p.thanks)}
</body>
</html>
`
}
export function write(name, home) {
  const f = `${ROOT}${name}/index.html`, html = section(name, home)
  mkdirSync(`${ROOT}${name}`, { recursive: true })
  let was = ''; try { was = readFileSync(f, 'utf8') } catch {}
  if (html !== was) writeFileSync(f, html), console.log('section', `${name}/index.html`)
}

// Every package's dossier carries the home's sprite and foot as npm run modules found them (scripts/modules-page.mjs):
// the build gives them the home's as they are now, as it gives them the header (scripts/bar.mjs). The dossiers' foot
// stood as it was on 1 Dec till 11 Dec, the modules' script not run after the foot changed. (A heading of a README is
// kept from the ids these hold as the modules' script writes it: one the foot gains later waits for that script.)
export const dossiers = () => readdirSync(`${ROOT}package`, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(`${ROOT}package/${d.name}/index.html`)).map(d => `package/${d.name}/index.html`)
const SPRITE = /  <svg class="site-sprite" aria-hidden="true"><symbol[\s\S]*?<\/svg>\n/, FOOT = /  <footer class="foot">[\s\S]*?<\/footer>/
export function refresh(home = readFileSync(`${ROOT}index.html`, 'utf8')) {
  const [s, f] = [sprite(home), foot(home)]
  for (const p of dossiers()) {
    const html = readFileSync(ROOT + p, 'utf8')
    if (!FOOT.test(html) || !SPRITE.test(html)) continue
    const next = html.replace(SPRITE, () => s).replace(FOOT, () => f)
    if (next !== html) writeFileSync(ROOT + p, next), console.log('foot', p)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { for (const name of Object.keys(PAGES)) write(name); refresh() }
