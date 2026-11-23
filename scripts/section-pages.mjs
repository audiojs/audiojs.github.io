// The pages made of the home's own blocks (the owner, 19 Nov: "All other pages should port the design of current blocks
// that we have: modules, tools, articles", "Other pages should look like the blocks that we have", "about section can
// actually be a separate page - we can have everything there - exactly as the sections now", "Faq section should be on
// each page - and relevant to each page"). The home (index.html) holds every block whole, shown there or not
// (home/blocks.js); a section's page is its block as the home has it, in sight, its name the page's (the head's h2 an
// h1), under the site's header, with the page's own questions under it and the home's foot: /util/ the tools, /package/
// the modules, /lab/ the articles, /about/ about, the roadmap, in the wild and the comparison. So a block has one
// source, the home's, written there by its generator (scripts/util-pages.mjs, scripts/modules-page.mjs,
// scripts/compare-page.mjs) or by hand (the articles, about, the roadmap, in the wild), and each of those calls this
// once the home is written; node scripts/section-pages.mjs writes all four (npm run build runs it).
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { ROOT, sha } from './page-helpers.mjs'
import { bar, chrome } from './bar.mjs'

const SITE = 'https://audio.js.org'
// A question of a page's own, where the home has none to say it: its answer a fact the site or a package states (the
// names: usage's own words on them, index.html #start; the tools' packages: scripts/page-helpers.mjs pkg(), on every
// tool's page; the command: usage's CLI line; the figures: the lab's own description, "Every figure is live")
const OWN = {
  names: ['How are the packages named?', 'A family is a package under <code>@audio</code> on npm, most with each of its parts a package too (<code>@audio/stretch-wsola</code>); a library keeps its own name (<code>web-audio-api</code>). <a href="/package/audio/">audio</a> loads them; each works without it.'],
  free: ['Are the tools free?', 'Yes. Each is a page of this site: no account, nothing to install.'],
  built: ['What do they run on?', 'On audiojs <a href="/package/">packages</a>, in your browser. Each tool’s page names the ones it uses and links to them.'],
  script: ['Can I do the same in a script or the terminal?', 'Yes, with the same packages in Node, Deno and Bun: <code>npx audio voice.wav trim normalize podcast save clean.mp3</code>. <a href="/package/audio/">audio</a> has the rest.'],
  live: ['Are the figures live?', 'Yes. Every figure is drawn in your browser as you read, on your own sound where the article asks for one.'],
  correct: ['Can I correct an article or ask for one?', 'Yes: <a href="https://github.com/audiojs/audiojs.github.io/issues">open an issue</a> on the site’s repository.'],
}
// A page: its address, its head's words, the home's blocks it shows (by id, in order), its questions (the home's by
// their id, faq-…, or one of OWN), and whether its foot holds the acknowledgements (about's: "everything there")
const PAGES = {
  util: { path: '/util/', title: 'Free audio tools that run in your browser – audiojs', description: 'Free audio tools in your browser: convert, extract, normalize, denoise, split songs into stems, transcribe, tune, generate tones. Your audio is never uploaded.', blocks: ['tools'], faq: ['faq-upload', 'free', 'built', 'faq-formats', 'script'] },
  library: { path: '/library/', title: 'audio, the library – audiojs', description: 'audio: load, edit, measure and save sound in JavaScript, in a script, the terminal, the editor or through an agent. How to install it, how it works, examples.', blocks: ['start'], faq: ['faq-web-audio', 'faq-ffmpeg', 'faq-formats', 'faq-speed', 'faq-size', 'faq-types'] },
  package: { path: '/package/', title: 'Packages – audiojs', description: m => `Every package of audiojs, by what it is for: ${m} packages, from decoding and loudness to filters, time stretching and synthesis, each its own install, each with its dossier.`, blocks: ['modules'], faq: ['faq-all', 'names', 'faq-formats', 'faq-size', 'faq-licence', 'faq-types'] },
  lab: { path: '/lab/', title: 'Lab – audiojs', description: 'Articles on how sound is drawn, measured, set and heard: waveforms, spectrograms, words under a waveform, scrubbing. Every figure is live.', blocks: ['lab'], faq: ['live', 'faq-upload', 'correct'] },
  about: { path: '/about/', title: 'About – audiojs', description: 'What audiojs is for, what backs it, its roadmap, what others have built on it and how it compares to other audio tools, feature by feature.', blocks: ['about', 'numbers', 'road', 'wild', 'compare'], faq: ['faq-web-audio', 'faq-ffmpeg', 'faq-speed', 'faq-compare', 'faq-size', 'faq-licence'], thanks: true },
}

const one = (html, re, what) => { const m = html.match(re); if (!m) throw Error(`section-pages: the home has no ${what}`); return m[0] }
// a block of the home's, a part: from its tag to the close at its own depth (the parts are written four spaces in)
const part = (home, id) => one(home, new RegExp(`    <section class="part[^"]*" id="${id}"[\\s\\S]*?\\n    </section>`), `part #${id}`)
// What a block says on its own page: in sight, no way to the page it is on (the modules' the way to audio, the one
// package the block leaves out; the articles' no pages: the lab holds them whole at one address), its ways down the home
// (#faq, #modules…) the ways to those pages
const HOME = { '#start': '/library/', '#modules': '/package/', '#tools': '/util/', '#lab': '/lab/', '#about': '/about/', '#road': '/about/#road', '#wild': '/about/#wild', '#compare': '/about/#compare', '#runtimes': '/about/#runtimes' }
const shown = (html, name, here) => {
  // (a ground chosen on a key, light or dark, is the home's alone: these pages are on the light)
  html = html.replace(/(<section class="part[^"]*"[^>]*?) hidden/, '$1').replace(/ data-block="[^"]*"/, '').replace(/ data-variants="(?:dark light|light dark)"/, '')
  // (the library's page is named for what it is, not for the home's part: its name a screen reader's and the outline's)
  if (name === 'library') html = html.replace(/(<h2 class="vh" id="start-title">)[^<]*(<\/h2>)/, '$1Library$2')
  if (name === 'package') html = html.replace(/<a class="all" href="\/package\/"><span>All packages<\/span>/, '<a class="all" href="/library/"><span>audio, the library</span>')
  if (name === 'lab') html = html.replace(/\s*<nav class="pager"[\s\S]*?<\/nav>/, '')
  if (name === 'about') html = html.replace(/\s*<a class="all" href="\/about\/">[\s\S]*?<\/a>/, '')
  // (the tools' shelves named in the address, /util/#convert: the overview's ways and a tool's page's lead to them)
  if (name === 'util') html = html.replace(/\s*<a class="all" href="\/util\/">[\s\S]*?<\/a>/, '').replace(/<div class="shelf" data-shelf="([a-z-]+)">/g, '<div class="shelf" id="$1" data-shelf="$1">').replace(/href="\/util\/(#[a-z-]+)"/g, 'href="$1"')
  return html.replace(/href="(#[a-z-]+)"/g, (all, to) => !here.includes(to.slice(1)) && HOME[to] ? `href="${HOME[to]}"` : all)
}
// the page's name: its first block's, an h1 where the home has an h2
const named = html => html.replace(/<h2((?: class="vh")? id="[a-z-]+-title")>([\s\S]*?)<\/h2>/, '<h1$1>$2</h1>')
// the page's questions, set as the home's FAQ is, in two columns
const asked = (home, ids) => {
  const qs = ids.map(id => OWN[id] ? `<details id="faq-${id}"><summary><span>${OWN[id][0]}</span><i class="sign" aria-hidden="true"></i></summary><p>${OWN[id][1]}</p></details>` : one(home, new RegExp(`<details id="${id}">[\\s\\S]*?</details>`), `question #${id}`))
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
  return `<!DOCTYPE html>
<html lang="en">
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
  <script type="module" src="${v('home/variants.js')}"></script>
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

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const name of Object.keys(PAGES)) write(name)
