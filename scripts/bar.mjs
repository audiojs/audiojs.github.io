// The site's chrome: one header for every page (the name, its mark drawn live, the sections, GitHub; its section marked
// current) and the head lines that bring it (Geist, the design system's tokens, bar.css, bar.js). node scripts/bar.mjs
// refreshes both in the home, the hand-written pages and those rendered only when a package changes (the modules page,
// the dossiers, the comparison); util-pages.mjs, run with it (npm run build), renders them in its own.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { ROOT, sha, hash, forwards } from './page-helpers.mjs'

// the mark's shapes, the playground's own still (audiojs/audio repl/index.html): a sine's two lobes through a cosine
// window, flat, as its live mark draws them (logo/mark.js, bar.js); in a sprite every still mark draws
// (<svg viewBox="0 0 96 101" …><use href="#mark">, STILL), so one drawn live in its place takes none of them with it
const MARK = `<g id="mark"><path d="M0 50.4159C5.08842 50.4159 8.70378 49.9251 17.0681 24.9808C27.8621 -7.20948 35.9058 -10.5986 47.7771 50.4159H0Z"/><path d="M95.5543 50.416C90.4658 50.416 86.8505 50.9067 78.4862 75.8511C67.6922 108.041 59.6484 111.43 47.7771 50.416H95.5543Z"/></g>`
export const STILL = `<svg viewBox="0 0 96 101" fill="currentColor" stroke="currentColor" stroke-width="4.5"><use href="#mark"/></svg>`
const GH = `<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C12.1381 15.0539 13.5182 14.0332 14.4958 12.6716C15.4735 11.3101 15.9996 9.6762 16 8C16 3.58 12.42 0 8 0Z"/></svg>`
// the home's sections (index.html), by the names the site calls them: the articles are the lab's (at /lab/ still:
// indexed), the editor is audiojs/audio's own Pages, its repl, served under /audio/ (its old address forwards)
// (the main ones alone, the overview's first rows by their names: the owner, 19 Nov, "The top menu should have only
// main links - lib, editor, plugins, utils"; the articles, the packages by name and about are a row of the home's
// overview away), and the packages last (the owner, 20 Nov: "Maybe packages should be the last item in the menu? It's a
// bit confusing now - we have Packages page that has `/modules` path opened from `Plugins` link"). The library has a
// page of its own, /library/ ("Library page should have a dedicated page, not link to package dossier"); the plugins
// none yet: theirs is the packages' narrowed to those that are processors, /package/?plugins, which says so at its
// head (home/index.js); the packages' own, /package/, as npm names a package's page
// (in the order of the home's doors: the owner, 21 Nov, "library, plugins (since relate to library), editor ...")
// (the plugins no section of their own: the owner, 27 Nov, "it feels like plugins are just a subset of packages ... For the
// lib we could just have plugins as a landing page section, instead of having plugins as top-level citizen": they are
// a tab of the library's page and a view of the packages', /package/?plugins)
// (the library named whole, its address short: the owner, 27 Nov, "Rename lib to library, and the domain to just lib -
// keep domains short, titles proper"; /library/ from 20 Nov till then, never pushed, so nothing forwards from it)
const LINKS = [['/lib/', 'library'], ['/audio/playground/', 'editor'], ['/util/', 'utils'], ['/package/', 'packages']]
// on the home the menu leads to the sections' pages as on every page: the parts of those names there are not shown
// now (home/blocks.js; while they were, a name led to its part: '/modules/': '#modules', '/util/': '#tools', '/lab/':
// '#lab'), and the overview's rows lead on to the same pages
const HERE = {}
// (every page's header lies on the dark now, bar.css .on-dark: the home's poster and the logo's stage did from the
// first; the owner, 19 Nov, "for the static pages I think maybe it's time to make the header dark")
// the pages that say the name themselves, large, in their title: their header's name the mark alone, the word out of
// sight, its room kept, so nothing of the header moves from one page to the next (bar.css .wordless): the home (the
// owner, 17 Nov: "main page can hide the audio from the logo, and keep the title starting from Audio")
const WORDLESS = ['/']
// The header. path: the page's own path, e.g. '/util/loudness/'; the longest link it starts with is its section,
// marked in the menu. Along its top edge the page's loading and its work (.site-load, bar.js: ticks, then a darker
// border); the name, then the menu: the sections and GitHub (bar.css lays them the same on every page)
export const bar = (path) => {
  const cur = LINKS.map(([h]) => h).filter(h => path.startsWith(h)).sort((a, b) => b.length - a.length)[0]
  const at = h => h !== cur ? '' : h === path ? ' aria-current="page"' : ' aria-current="true"'
  return `<header class="site-bar on-dark${WORDLESS.includes(path) ? ' wordless' : ''}">
    <div class="site-load" aria-hidden="true"></div>
    <div class="site-top">
      <a class="site-brand" href="/" aria-label="audiojs home"${path === '/' ? ' aria-current="page"' : ''} draggable="false"><span class="logo" aria-hidden="true">${STILL}<canvas hidden></canvas></span><span class="word">audio</span></a>
      <div class="site-menu">
        <nav aria-label="Sections">${LINKS.map(([h, t]) => `<a class="ticked" href="${path === '/' ? HERE[h] ?? h : h}"${at(h)}>${t}</a>`).join('')}</nav>
        <a class="site-gh" href="https://github.com/audiojs" aria-label="audiojs on GitHub">${GH}</a>
      </div>
    </div>
    <svg class="site-sprite" aria-hidden="true">${MARK}</svg>
  </header>`
}

// its stylesheet and script, versioned by content so browsers and CDNs drop the old ones the moment they change
const version = f => `/${f}?v=${sha(readFileSync(ROOT + f))}`
export const css = () => version('bar.css')
// The head lines: Geist (bar.css declares it), the tokens, the chrome's style, the line that reads how wide the
// window's scrollbar is (--bar, for the frame of the dark bar.css lays at the page's sides and top, --edge, at least
// as thick: read here, before anything is drawn, so the page does not move when it is; bar.js reads it again where
// the window changes), and
// the chrome's script. The scrollbar's width is read off a box that keeps a scrollbar's room as the page does
// (scrollbar-gutter: stable; its own width less its content's), never off the window: a phone's window is wider
// than its page wherever a thing on the page runs past it, and a bar as wide as that difference pushed the page
// wider still, each read more. It stands first, over the stylesheets: it needs nothing of them (the box's own inline
// style), and a script written in the page after a stylesheet waits for that stylesheet before it runs, the parser
// with it: where the stylesheets were long in coming, or never came (Playwright's Firefox, 1538, under a page's
// isolating service worker: read 18 Nov, the stylesheets never loaded and the page stood with no body), nothing of
// the page was read past this line
// (and the sheet's ground where the address asks for one, ?theme=light or ?theme=dark, before anything is drawn: the
// home's sheet is the dark's as written and a page's under it the light's, home/index.css .sheet.night; the owner, 20
// Nov, "I think we can enable light/dark style for the UI"; 22 Nov, "maybe we need to make dark and light website style
// ... Can we try adding light mode": the address says it, else the choice a visitor made, kept in the browser
// (audiojs-theme: the switch on the home's key writes it, home/blocks.js), else the page as written)
export const READS ="(root => { let theme = new URLSearchParams(location.search).get('theme'); try { theme ??= localStorage.getItem('audiojs-theme') } catch {} if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; const box = root.appendChild(document.createElement('div')); box.style.cssText = 'position:absolute;visibility:hidden;width:99px;height:99px;overflow:auto;scrollbar-gutter:stable'; root.style.setProperty('--bar', box.offsetWidth - box.clientWidth + 'px'); box.remove() })(document.documentElement)"
export const chrome = () => `  <script>${READS}</script>
  <link rel="preload" href="/audio/assets/geist.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/audio/assets/tokens.css">
  <link rel="stylesheet" href="${css()}">
  <script type="module" src="${version('bar.js')}"></script>
`
// what chrome() replaces in a page's head, the lines it once had too: the site's fonts from Google, a stylesheet of the
// chrome's, the line that reads the window's scrollbar in any form it had (a page's own font from Google, a figure's, stays)
const OLD = /^  (<link (rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"( crossorigin)?|href="https:\/\/fonts\.googleapis\.com\/css2\?family=(Manrope|Geist)[^"]*" rel="stylesheet"|rel="preload" href="\/audio\/assets\/geist\.woff2"[^>]*|rel="stylesheet" href="\/(audio\/assets\/tokens|bar)\.css[^"]*"|rel="modulepreload" href="\/util\/util\.js[^"]*")>|<script type="module" src="\/bar\.js[^"]*"><\/script>|<script>[^\n]*(?:\.classList\.toggle\('barred'|setProperty\('--bar')[^\n]*<\/script>)\n/gm

// the home and the hand-written pages, and the modules page, every package's dossier and the comparison between
// their renders (scripts/modules-page.mjs, scripts/compare-page.mjs: run when a package changes, not when the chrome
// does), with their paths: a section's own page and the page of each folder under it (the logo's lab, logo/, a page
// with no section; lab/logo/, which only forwards its address of a while there, none)
const under = dir => [`${dir}/index.html`, ...existsSync(ROOT + dir) ? readdirSync(ROOT + dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => `${dir}/${d.name}/index.html`) : []].filter(f => existsSync(ROOT + f) && !forwards(f))
export const pages = () => ['index.html', ...['lab', 'logo', 'package', 'lib', 'comparison', 'about', 'editor'].flatMap(under)].map(f => [f, '/' + f.replace(/index\.html$/, '')])

// A page with the chrome as it is now: the head's lines where the first of them was, the header in the old one's place,
// whichever way that one was laid (on the dark or not). A page with neither is not one of the site's: an error, not
// a page left as it was. Refreshed again, the same
const BAR = /<header class="site-bar[^"]*">[\s\S]*?<\/header>/
export function refresh(html, path, f = path) {
  if (!BAR.test(html)) throw Error(`${f}: no site bar`)
  const first = html.search(OLD)
  if (first < 0) throw Error(`${f}: no head lines of the chrome`)
  return (html.slice(0, first) + chrome() + html.slice(first).replace(OLD, '')).replace(BAR, bar(path))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [f, path] of pages()) {
  const html = readFileSync(ROOT + f, 'utf8'), next = refresh(html, path, f)
  if (next !== html) writeFileSync(ROOT + f, next), console.log('bar', f)
}
