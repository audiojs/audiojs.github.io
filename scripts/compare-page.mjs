// Renders what audio is compared with, from what is measured and written elsewhere, so the site never says a second
// thing: the conformance suite's results (@audio/test, in its checkout among the @audio families: TEST; its report is
// served at /test/) and audiojs/audio's own document (docs/comparison.md, in its checkout beside this repo: AUDIO).
// On the home, a block of why, between its markers, a chart: every tool the suite runs a column, audio's first, then
// those the document's matrix has a column for, then the rest, each in the order a reader asks about them (SHOWN), the
// row scrolled sideways. A column says its tool's platform, what it is made for, how it is installed, whether it streams, edits non-destructively and undoes, and its licence (the document's cells, a dash
// where it has none); how many of the suite's features it passes, folded one bar, unfolded a row a group; how much
// faster or slower than audio it ran what the document timed for both, folded the median, unfolded a row an operation.
// A tool's name, a link to its site, says what it is in its title; the tools the suite does not run are the
// document's, which the chart's foot and the page's head link to. The chart's page is /comparison/, the block on a
// page of its own (scripts/section-pages.mjs). Nothing here is written by hand but which tools come first. Run after
// either changes: npm run compare
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join, resolve } from 'path'
import { homedir } from 'os'
import { Marked } from 'marked'
import { ROOT, esc, between } from './page-helpers.mjs'
import { write as section } from './section-pages.mjs'
import { STILL } from './bar.mjs'
import { AUDIO } from './serve.mjs'

const source = join(AUDIO, 'docs/comparison.md'), TEST = join(resolve(process.env.AUDIO_ROOT || join(homedir(), 'projects/@audio')), 'test')
if (!existsSync(source)) throw Error(`compare: needs the checkout of audiojs/audio (${AUDIO}) with docs/comparison.md`)
if (!existsSync(join(TEST, 'results/latest.json'))) throw Error(`compare: needs the checkout of audiojs/test (${TEST}, or AUDIO_ROOT) with its results`)
const text = readFileSync(source, 'utf8'), REPO = 'https://github.com/audiojs/audio'
const json = f => JSON.parse(readFileSync(join(TEST, f), 'utf8'))
// the suite's tools first in the home's row, in this order of interest: audio, the tools files are edited with
// elsewhere, then the browsers' own and SciPy; its others after them, in the suite's order (those the document's matrix
// has a column for before those it has none for: row, below)
const SHOWN = ['audio', 'ffmpeg', 'sox', 'librosa', 'pedalboard', 'audacity', 'webaudio', 'scipy']

const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// A tool's mark, before its name: its own, the favicon or the logo's mark its site shows, kept here by the slug of its
// name (home/tools/<slug>.svg or .png; whose each is and where it was taken from, home/tools/README.md), so the page
// asks no other site for it; audio's the site's own still (#mark, in every page's header); none where there is no file,
// and nothing in its place
const TOOLS = 'home/tools/'
const kept = name => ['svg', 'png'].map(x => `${TOOLS}${slug(name)}.${x}`).find(f => existsSync(ROOT + f))
const logo = name => name === 'audio' ? STILL.replace('<svg ', '<svg class="logo" aria-hidden="true" ') : kept(name) ? `<img class="logo" src="/${kept(name)}" alt="">` : ''
// a link out of the document: one to a file of the repo, to that file there
const out = href => /^(https?:|mailto:|#)/.test(href) ? href : `${REPO}/blob/HEAD/${href.replace(/^(\.\.\/)+/, '')}`
const md = new Marked({ renderer: {
  heading({ tokens, depth }) { const html = this.parser.parseInline(tokens); return `<h${depth} id="${slug(html)}">${html}</h${depth}>\n` },
  link({ href, tokens }) { return `<a href="${esc(out(href))}">${this.parser.parseInline(tokens)}</a>` }
} })
const inline = s => md.parseInline(s)
// a part of the document: its lines from a heading to the next as deep; its tables, each its rows' cells (a | in a
// cell's code written \|)
const part = (name, depth = 2) => { const lines = text.split('\n'), at = lines.findIndex(l => l.startsWith(`${'#'.repeat(depth)} ${name}`)), end = lines.findIndex((l, i) => i > at && new RegExp(`^#{1,${depth}} `).test(l)); if (at < 0) throw Error(`compare: no part "${name}" in docs/comparison.md`); return lines.slice(at + 1, end < 0 ? undefined : end) }
const cells = line => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'))
const tables = lines => lines.reduce((ts, l) => (l.startsWith('|') ? (ts.at(-1).push(cells(l))) : ts.at(-1).length && ts.push([]), ts), [[]]).filter(t => t.length).map(([head, , ...rows]) => ({ head, rows }))
const bare = s => s.replace(/\*\*|`/g, '').trim()
const link = s => s.match(/<?(https?:\/\/[^\s>]+)>?/)?.[1]

// The matrix: its tools, and each feature's cell for each, under its group
const matrix = tables(part('Comparison matrix'))[0], tools = matrix.head.slice(1).map(bare), features = []
{ let group = ''; for (const [name, ...row] of matrix.rows) row.every(c => !c) ? group = bare(name) : features.push({ group, name: bare(name), of: Object.fromEntries(tools.map((t, i) => [t, row[i] ?? ''])) }) }
const fact = (tool, name) => features.find(f => f.name === name)?.of[tool] ?? ''
// a feature a tool has not: its cell a dash, no, n/a, or left to the reader's own code (manual, custom)
const lacks = cell => /^(—|-|no\b|n\/a|manual|custom)/i.test(bare(cell)) || !cell
// The tools of another kind (Adjacent), and the rest by their place (Other notable tools)
const adjacent = tables(part('Adjacent'))[0].rows.map(([tool, scope, why, url]) => ({ name: bare(tool), scope, why, url: link(url) }))
const others = part('Other notable tools').reduce((gs, l) => (l.startsWith('### ') ? gs.push([l.slice(4).trim(), []]) : l.startsWith('|') && gs.length && gs.at(-1)[1].push(cells(l)), gs), [])
  .map(([name, rows]) => [name, rows.slice(2).map(([tool, scope, url]) => ({ name: bare(tool), scope, url: link(url ?? '') }))])
// What was measured: an operation's time for audio and for each tool timed, the operations in the document's order
const speed = tables(part('Performance'))[0], timed = speed.head.slice(2).map(bare), timedOn = part('Performance').find(l => /^Measured/.test(l))?.match(/^Measured ([\d-]+)/)?.[1]
const ops = speed.rows.map(([op]) => bare(op))

// What the suite measured: for each tool it runs (a contender: its name, its kind, where it is), its conformance cases
// by the group of the feature each tests (a case's feature, execution.identity, is of the group execution) and by the
// feature: how many pass, fail, or have no equivalent in the tool (skipped)
const suite = json('results/latest.json'), contenders = new Map(json('spec/contenders.json').contenders.map(c => [c.id, c]))
const runs = new Map(suite.runs.map(run => {
  const cases = run.cases.filter(c => c.level === 'conformance'), by = key => cases.reduce((m, c) => { const k = key(c), t = m.get(k) ?? m.set(k, { pass: 0, fail: 0, none: 0 }).get(k); t[c.status === 'pass' ? 'pass' : c.status === 'skip' ? 'none' : 'fail']++; return m }, new Map)
  return [run.adapter, { ...contenders.get(run.adapter), version: run.version?.match(/\d+(\.\d+)+/)?.[0] ?? '', groups: by(c => c.feature.split('.')[0]), features: by(c => c.feature), pass: cases.filter(c => c.status === 'pass').length, ran: cases.filter(c => c.status !== 'skip').length, all: cases.length }]
}))
for (const id of SHOWN) if (!runs.has(id)) throw Error(`compare: the suite's results hold no run of ${id}`)
const own = runs.get('audio'), groupNames = [...own.groups.keys()], featureIds = [...own.features.keys()], when = suite.generatedAt.slice(0, 10)
// A tool of the suite where the document names it: by its name (the suite's name for one engine of a thing, Web Audio
// · Chromium, by the thing's: Web Audio), or as the document names a part of it or the whole (scipy.signal, Web Audio
// API), or by its address
const at = url => url?.replace(/^https?:\/\/(www\.)?/, '').replace(/[/#]+$/, '').toLowerCase()
const same = (run, t) => { const n = t.name.toLowerCase(), b = run.name.split(' · ')[0].toLowerCase(); return n === b || n.startsWith(`${b} `) || n.startsWith(`${b}.`) || (!!t.url && at(t.url) === at(run.url)) }
const listed = [...adjacent, ...others.flatMap(([, ts]) => ts)]

// A feature's name: its id's last part, its hyphens spaces (edit.reverse-range: reverse range). As a tool has it, as the
// suite found it: passing (a case of it passes, none fails), failing (a case of it fails), or with no equivalent in the
// tool (none of its cases ran, or its run holds none of them). The features are the suite's, as audio's run lists them:
// a group as long in every column
const short = f => f.split('.').slice(1).join(' ').replace(/-/g, ' ')
const state = t => t?.fail ? 'fail' : t?.pass ? 'pass' : 'none'
const ms = t => { const [, n, unit] = bare(t).match(/^([\d.]+)\s*(ms|s)$/) ?? []; return n ? n * (unit === 's' ? 1000 : 1) : null }
const median = rs => { const s = [...rs].sort((a, b) => a - b); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 }
// How a tool edits, the matrix' three rows that set audio apart; each cell as a plain answer: yes where it says so or
// names the way (the matrix names a method where a tool has one), no where it says no, a dash, or eager (the whole
// read at once), partial, n/a as it says; none where the document has no cell
const EDITS = ['Streaming', 'Non-destructive', 'Undo']
const answer = cell => { const b = bare(cell); return !b ? '' : /^yes\b/i.test(b) ? 'yes' : /^partial\b/i.test(b) ? 'partial' : /^n\/a\b/i.test(b) ? 'n/a' : /^(no\b|—|-|eager\b)/i.test(b) ? 'no' : 'yes' }

// A contender, all the site says of it: who it is (the suite's word: its name, kind, version, address and its own
// tests); what the document's matrix says of it (its link, made for, language, where it runs, how it is installed, its
// licence, its API, its command line, how it edits; its link and made for, where it is not in the matrix, as the
// document's other lists say them); what the suite found of each of its features and how many of its cases pass; how
// fast it ran each operation the document timed for it and for audio (its time, how many times faster than audio, and
// their median). The home's column and its name's title are drawn from this alone, as a page of the tool's own would be
const contender = run => {
  const named = tools.find(t => same(run, { name: t, url: link(fact(t, 'Link')) })), cell = name => named ? fact(named, name) : '', entry = named ? null : listed.find(t => same(run, t))
  const found = featureIds.map(id => {
    const t = run.features.get(id) ?? { pass: 0, fail: 0, none: 0 }, n = t.pass + t.fail + t.none, s = state(t)
    return { id, group: id.split('.')[0], name: short(id), state: s, said: s === 'none' ? 'no equivalent' : `${s === 'pass' ? 'passes' : 'fails'} ${t[s]} of ${n} case${n === 1 ? '' : 's'}` }
  })
  // (an operation counts where the document gives both times, each in ms or s, its cell no dash)
  const times = new Map(speed.rows.flatMap(([op, mine, ...rest]) => {
    const t = run === own ? mine : timed.includes(run.name) ? rest[timed.indexOf(run.name)] : ''
    return t && !lacks(t) && ms(t) && ms(mine) ? [[bare(op), { time: bare(t), times: ms(mine) / ms(t) }]] : []
  }))
  return { ...run, own: run === own, matrix: !!named, site: named ? link(cell('Link')) : entry?.url, scope: named ? cell('Scope') : entry?.scope ?? '', language: cell('Language'), where: cell('Platform'), packaging: cell('Packaging'), licence: cell('License'), api: cell('API style'), cli: cell('CLI'), edits: EDITS.map(row => [row, cell(row), answer(cell(row))]), found, count: s => found.filter(f => f.state === s).length, times, median: run === own ? 1 : times.size ? median([...times.values()].map(t => t.times)) : null }
}
// the row: audio, then the tools the document's matrix has a column for, then those it has none for (so what is read
// first is filled), each part in SHOWN's order, then the suite's. A thing the suite runs in several engines (Web
// Audio · Chromium, · Firefox, · WebKit) has one column, the first of them: named by the thing, the engine in its title
const thing = run => run.name.split(' · ')[0]
const row = [...SHOWN, ...[...runs.keys()].filter(id => !SHOWN.includes(id))].map(id => runs.get(id)).filter((run, i, all) => all.findIndex(other => thing(other) === thing(run)) === i)
  .map(contender).sort((a, b) => b.own - a.own || b.matrix - a.matrix)

// The home's chart, a block of why: a column a tool, every column as wide, audio's first, told apart by a faint ground
// and its lamp, the rest scrolled sideways under the axis and audio's column. Its rows, named at the axis: the tool's
// name, its mark before it, a link to its site where the document has one, what it is in its title (the suite's kind and version, the
// document's language, API and command line, the suite's cases it ran); its platform (PLATFORMS: the suite's word for
// what it is, in a word, and under it where the document says it runs, where that says more than the word); what it is
// made for (two lines at most); how it is installed; streaming, non-destructive and undo, a mark each; its features,
// folded how many of the suite's pass and a bar of them all, unfolded a row a group, a mark a feature; how much faster
// or slower than audio it ran what the document timed for both, folded the median, unfolded a row an operation; its
// licence. Where the document has no cell, a dash. One mark for all that marks (MARKS): has or passes, fails, partial,
// has not or no equivalent, not applicable; said under the chart, with where the facts come from. A figure, a mark or
// a cell cut short says what it is in its title, a tooltip (popoff: home/index.js): the first line its name, the lines
// after what it holds
// a tool's platform, read off the suite's word for what it is (native CLI, Python library, browser engine, native library
// / Python binding): a word each it holds
const PLATFORMS = [['JavaScript', /javascript/i], ['native', /native|^C(\+\+)? /i], ['Python', /python/i], ['browser', /browser/i], ['desktop', /desktop/i]]
const platform = c => PLATFORMS.filter(([, re]) => re.test(c.kind)).map(([word]) => word)
const MARKS = [['pass', 'has, passes'], ['fail', 'fails'], ['part', 'partial'], ['none', 'has not, no equivalent'], ['na', 'not applicable']]
// a title of several lines, as an attribute
const tip = lines => esc(lines.filter(Boolean).join('\n')).replace(/\n/g, '&#10;')
const cap = s => s[0].toUpperCase() + s.slice(1)
const failing = n => n && `${n} fail${n === 1 ? 's' : ''}`
const x = f => `${f >= 9.95 ? Math.round(f) : f.toFixed(1).replace(/\.0$/, '')}×`
// how a time compares with audio's, in words that read one way only: 2.5× faster, 1.9× slower, as fast
const pace = f => x(f >= 1 ? f : 1 / f) === '1×' ? 'as fast' : `${x(f >= 1 ? f : 1 / f)} ${f >= 1 ? 'faster' : 'slower'}`
const list = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join('')
const share = (k, n) => +(k / n).toFixed(3)
// a cell: words (cut short to its line, its whole in the title), a mark, or a dash where the document has no cell
const words = (html, title) => `<span class="c tx"${title ? ` title="${tip([title])}"` : ''}>${html}</span>`
const mark = (m, lines, at = '') => `<i class="m" data-m="${m}" role="img"${at} title="${tip(lines)}"></i>`
const dash = (title = 'No cell for it in docs/comparison.md') => `<span class="c tx"><span class="nd" title="${tip([title])}">–</span></span>`
const tally = fs => { const n = s => fs.filter(f => f.state === s).length; return `${n('pass')} of ${fs.length} pass${n('fail') ? `, ${failing(n('fail'))}` : ''}` }
const cell = {
  name: c => { const lines = [c.name, `${c.kind}${c.version ? `, ${c.version}` : ''}`, c.language && `Language: ${bare(c.language)}`, c.api && `API: ${bare(c.api)}`, c.cli && `Command line: ${/^(—|-)$/.test(c.cli) ? 'no' : bare(c.cli)}`, `The suite: ${c.ran} of its ${c.all} cases ran, ${c.pass} pass`], name = logo(thing(c)) + esc(thing(c))
    return `<span class="c tx nm${c.own ? ' own' : ''}">${c.site ? `<a href="${esc(c.site)}" title="${tip(lines)}">${name}</a>` : `<span title="${tip(lines)}">${name}</span>`}</span>` },
  made: c => c.scope ? words(inline(c.scope), bare(c.scope)) : dash(),
  // its platform: the word, then where the document says it runs, on a line of its own where that says more than the
  // word (Node, Deno, Bun, browser; not Python 3 under Python), the two in its title
  on: c => { const word = platform(c).join(', ') || c.kind, more = c.where && !new RegExp(`^${platform(c)[0] ?? c.kind}\\b`, 'i').test(bare(c.where)); return words(`${word}${more ? `<span class="runs">${inline(c.where)}</span>` : ''}`, [`Platform: ${word}`, c.where && `Runs in: ${bare(c.where)}`].filter(Boolean).join('\n')) },
  inst: c => c.packaging ? words(inline(c.packaging.replace(/\s*\([^)]*\)$/, '')), bare(c.packaging)) : dash(),
  // how it edits: the answer's mark, the document's cell in its title (what it adds to yes or no)
  edit: k => c => { const [name, said, word] = c.edits[k], more = bare(said).replace(/^(yes|no|partial|n\/a)\b\s*/i, '').replace(/^\((.*)\)$/, '$1'); return word ? `<span class="c">${mark({ yes: 'pass', no: 'none', partial: 'part', 'n/a': 'na' }[word], [`${name}: ${word}`, !/^(—|-)?$/.test(more) && more])}</span>` : dash() },
  // its features folded: how many pass (a line a group in its title), then one bar of them all: ink the share that
  // passes, red what fails, pale the rest
  feat: c => {
    const [pass, fail, no] = ['pass', 'fail', 'none'].map(c.count), all = featureIds.length
    return `<span class="c"><span class="sum" title="${tip([`${pass} of ${all} features pass`, [failing(fail), no && `${no} with no equivalent`].filter(Boolean).join(', '), ...groupNames.map(g => `${cap(g)}: ${tally(c.found.filter(f => f.group === g))}`)])}"><b>${pass}</b> / ${all}</span><i class="bar" style="--p: ${share(pass, all)}; --f: ${share(fail, all)}" aria-hidden="true"></i></span>`
  },
  // a group's features unfolded, a mark each: the first of audio's the one the keys stop at (home/index.js moves them on)
  group: g => c => `<span class="c">${c.found.filter(f => f.group === g).map(f => mark(f.state, [`${f.group}: ${f.name}`, f.said], c.own && f.id === featureIds[0] ? ' tabindex="0"' : '')).join('')}</span>`,
  speed: c => c.own ? words('baseline', `The baseline\nThe others' times set against audio's, ${c.times.size} operations`)
    : !c.median ? dash(`Not timed\nThe document times ${list(timed)} beside audio`)
    : words(pace(c.median), `${pace(c.median)} ${pace(c.median) === 'as fast' ? 'as' : 'than'} audio\nThe median of the ${c.times.size} operations timed for both:\n${[...c.times].map(([op, t]) => `${op}: ${t.time}, audio ${row[0].times.get(op).time}`).join('\n')}`),
  // an operation timed for both: audio's its own time, the others' how much faster or slower
  op: op => c => { const t = c.times.get(op); return !t ? dash(c.median ? `${op}\nNot timed` : `Not timed\nThe document times ${list(timed)} beside audio`) : c.own ? words(t.time, `${op}\n${t.time}, the baseline`) : words(pace(t.times), `${op}\n${t.time}, audio ${row[0].times.get(op).time}`) },
  licence: c => c.licence ? words(inline(c.licence), bare(c.licence)) : dash()
}
const home = () => {
  // a row of the chart: its name at the axis, then a cell a tool (each row its place written here: the fade at the
  // chart's edge stands over all of them); a row that folds: a cell a tool, unfolded a row a part of it, its name at
  // the axis. A group of more than nine features unfolded lies in two lines as long, so every group fits a column
  const tr = (key, label, draw, style = '') => `<div class="tr ${key}"${style}><span class="ax">${label}</span>${row.map(draw).join('')}</div>`
  const fold = (key, label, draw, parts) => `<details class="tr fold ${key}"><summary aria-label="${label}: a row each"><span class="ax">${label}<i class="sign" aria-hidden="true"></i></span>${row.map(draw).join('')}</summary>${parts.map(([name, part, n]) => `
          ${tr('sub', esc(name), part, n ? ` style="--per: ${n > 9 ? Math.ceil(n / 2) : n}"` : '')}`).join('')}
        </details>`
  const rows = [tr('names', '', cell.name), tr('on', 'Platform', cell.on), tr('made', 'Made for', cell.made), tr('inst', 'Install', cell.inst), ...EDITS.map((name, k) => tr(`edit e${k}`, name, cell.edit(k))),
    fold('feat', 'Features', cell.feat, groupNames.map(g => [cap(g), cell.group(g), row[0].found.filter(f => f.group === g).length])), fold('speed', 'Speed', cell.speed, ops.map(op => [op, cell.op(op)])), tr('lic', 'Licence', cell.licence)]
  const chart = `
      <div class="chart" role="region" aria-label="audio beside ${row.length - 1} tools the suite measured, a column each" tabindex="0" style="--n: ${row.length}; --rows: ${rows.length}">
        <i class="fade" aria-hidden="true"></i>${rows.map((r, i) => `
        ${r.replace(/^<(div|details) class="tr ([^"]+)"/, `<$1 class="tr $2" style="grid-row: ${i + 1}"`)}`).join('')}
      </div>`
  // (the marks, said once under the chart, and where the facts come from, when measured; the tools' names and marks
  // their owners')
  const key = `
      <p class="key">${MARKS.map(([m, said]) => `<span><i class="m" data-m="${m}" aria-hidden="true"></i>${said}</span>`).join('')}<span><b class="nd" aria-hidden="true">–</b>no data</span></p>
      <p class="from">From <a href="${REPO}/blob/HEAD/docs/comparison.md">docs/comparison.md</a>${timedOn ? `, timed ${timedOn}` : ''}, and <a href="/test/">the conformance suite</a>, run ${when}; not a certification. Names and marks are their owners'.</p>`
  return difference() + chart + key + wider()
}
// The wider matrix (the owner, 27 Nov: "We need wider tool matrix"): every tool the document's matrix has a column
// for, the suite's or not (pydub, aubio, Essentia, MATLAB among them), by what the document says each offers, not by
// what was measured: its name, what it is made for, its language and its licence, then what it offers, folded how
// many of the document's features it has and a bar of them, unfolded a row a group of the matrix (I/O, editing, time
// and pitch… the matrix' own, its Identity and Misc left out: words about the tool, said in the rows over it), a mark
// a feature: has, where the cell names a way (the names in the mark's title), partial or not applicable as the cell
// says, has not where it is a dash, a no, or left to the reader's own code. Under it, what it is
const wider = () => {
  const groups = [...new Set(features.map(f => f.group))].filter(g => !['Identity', 'Misc'].includes(g)), all = features.filter(f => groups.includes(f.group))
  const state = cell => /^partial\b/i.test(bare(cell)) ? 'part' : /^n\/a\b/i.test(bare(cell)) ? 'na' : lacks(cell) ? 'none' : 'pass'
  const said = { pass: 'has', part: 'partial', na: 'not applicable', none: 'has not' }
  const tr = (key, label, draw, style = '') => `<div class="tr ${key}"${style}><span class="ax">${label}</span>${tools.map(draw).join('')}</div>`
  const name = t => { const site = link(fact(t, 'Link')), lines = [t, bare(fact(t, 'Scope')), `Language: ${bare(fact(t, 'Language'))}`, `Runs in: ${bare(fact(t, 'Platform'))}`, `API: ${bare(fact(t, 'API style'))}`], shown = logo(t) + esc(t)
    return `<span class="c tx nm${t === tools[0] ? ' own' : ''}">${site ? `<a href="${esc(site)}" title="${tip(lines)}">${shown}</a>` : `<span title="${tip(lines)}">${shown}</span>`}</span>` }
  const text = row => t => fact(t, row) ? words(inline(fact(t, row).replace(/\s*\([^)]*\)$/, '')), bare(fact(t, row))) : dash()
  const count = t => all.filter(f => state(f.of[t]) === 'pass').length, part = t => all.filter(f => state(f.of[t]) === 'part').length
  const offers = t => `<span class="c"><span class="sum" title="${tip([`${count(t)} of ${all.length} features, as the document lists them`, part(t) && `${part(t)} partial`, ...groups.map(g => { const fs = all.filter(f => f.group === g); return `${g}: ${fs.filter(f => state(f.of[t]) === 'pass').length} of ${fs.length}` })])}"><b>${count(t)}</b> / ${all.length}</span><i class="bar" style="--p: ${share(count(t), all.length)}; --f: 0" aria-hidden="true"></i></span>`
  const group = g => t => `<span class="c">${all.filter(f => f.group === g).map(f => mark(state(f.of[t]), [`${g}: ${f.name}`, state(f.of[t]) === 'none' ? said.none : bare(f.of[t])])).join('')}</span>`
  const rows = [tr('names', '', name), tr('made', 'Made for', text('Scope')), tr('lang', 'Language', text('Language')), tr('lic', 'Licence', text('License')),
    `<details class="tr fold feat" open><summary aria-label="Offers: a row each"><span class="ax">Offers<i class="sign" aria-hidden="true"></i></span>${tools.map(offers).join('')}</summary>${groups.map(g => { const n = all.filter(f => f.group === g).length; return `
          ${tr('sub', esc(g), group(g), ` style="--per: ${n > 9 ? Math.ceil(n / 2) : n}"`)}` }).join('')}
        </details>`]
  return `
      <h3 class="wider" id="matrix">By its own documentation</h3>
      <div class="chart" role="region" aria-label="audio beside ${tools.length - 1} tools, by what the document says each offers, a column each" tabindex="0" style="--n: ${tools.length}; --rows: ${rows.length}">
        <i class="fade" aria-hidden="true"></i>${rows.map((r, i) => `
        ${r.replace(/^<(div|details) class="tr ([^"]+)"/, `<$1 class="tr $2" style="grid-row: ${i + 1}"`)}`).join('')}
      </div>
      <p class="from">What each tool offers, as <a href="${REPO}/blob/HEAD/docs/comparison.md#comparison-matrix">docs/comparison.md</a> lists it from the tools' own documentation: ${all.length} features in ${groups.length} groups, a mark's tooltip the names it goes by there. Not measured: the chart above is.</p>`
}

// The difference, the page's first thing (the owner, 28 Nov: "The how does it compare page is strange - it doesn't
// explain the difference, like what other item gives audiojs doesn't", then "go on with comparison doc, what each tool
// gives, with sources"): a row a tool of the document's matrix: what it is made for; what it has that audio has not;
// what audio has that it has not. All of it the document's. What a tool gives: the document's own part of that name,
// a fact a row, each from the tool's own documentation, with what audio has in its place and the source's address:
// here a line a fact, audio's side under it, quieter, the source a link after it; then the features of the matrix the
// tool has and audio has not, where it ran faster than audio in the document's timings and by how much, and what it
// works with (the matrix' Integrations). What audio has that it has not: the matrix' features, a count with its bar,
// a soft tag a group, its names the tag's tooltip. The matrix lists audio's own features, so it alone shows little of
// what a tool does beyond audio: that is what the part of what each gives is for, and the page says it is not all
const GIVEN = 'What each gives that audio does not'
const given = tables(part(GIVEN))[0].rows.map(([tool, gives, ours, source]) => ({ tool: bare(tool), gives, ours, source: link(source ?? '') }))
{ const strange = given.filter(g => !tools.includes(g.tool)), bare = given.filter(g => !g.gives || !g.ours || !g.source)
  if (strange.length) throw Error(`compare: "${GIVEN}" names a tool the matrix has no column for: ${strange.map(g => g.tool).join(', ')}`)
  if (bare.length) throw Error(`compare: "${GIVEN}": a fact without what audio has in its place or without its source: ${bare.map(g => `${g.tool}: ${g.gives.slice(0, 40)}`).join('; ')}`) }
const difference = () => {
  const groups = [...new Set(features.map(f => f.group))].filter(g => !['Identity', 'Misc'].includes(g)), all = features.filter(f => groups.includes(f.group)), mine = tools[0]
  const has = cell => !lacks(cell) && !/^n\/a\b/i.test(bare(cell))
  const tags = fs => groups.map(g => [g, fs.filter(f => f.group === g)]).filter(([, of]) => of.length).map(([g, of]) => `<span class="grp" title="${tip([g, ...of.map(f => f.name)])}">${esc(g)} <b>${of.length}</b></span>`).join('')
  const host = url => new URL(url).hostname.replace(/^www\./, '')
  const rows = tools.slice(1).map(t => {
    const theirs = all.filter(f => has(f.of[t]) && !has(f.of[mine])), ours = all.filter(f => has(f.of[mine]) && !has(f.of[t])), site = link(fact(t, 'Link'))
    const faster = timed.includes(t) ? speed.rows.flatMap(([op, own, ...rest]) => { const time = rest[timed.indexOf(t)]; return time && !lacks(time) && ms(time) && ms(own) && ms(own) / ms(time) >= 1.05 ? [[bare(op), ms(own) / ms(time), bare(time), bare(own)]] : [] }) : []
    const timedFor = timed.includes(t) ? speed.rows.filter(([, own, ...rest]) => { const time = rest[timed.indexOf(t)]; return time && !lacks(time) && ms(time) && ms(own) }).length : 0
    const world = fact(t, 'Integrations'), lines = [
      ...given.filter(g => g.tool === t).map(g => `<div class="gives"><p>${inline(g.gives)} <a class="src" href="${esc(g.source)}" title="${tip(['Its source', g.source])}">${esc(host(g.source))}</a></p><p class="has"><span class="k">audio</span>${inline(g.ours)}</p></div>`),
      theirs.length ? `<p><span class="k">Features</span>${theirs.map(f => `<span title="${tip([`${f.group}: ${f.name}`, bare(f.of[t])])}">${esc(f.name)}</span>`).join(', ')}</p>` : '',
      faster.length ? `<p><span class="k">Faster</span>${faster.map(([op, f, time, own]) => `<span title="${tip([op, `${time}, audio ${own}`])}">${esc(op)} ${x(f)}</span>`).join(', ')} <small>of ${timedFor} timed</small></p>` : timedFor ? `<p class="none"><span class="k">Faster</span>in none of the ${timedFor} timed</p>` : '',
      has(world) ? `<p><span class="k">Works with</span>${inline(world)}</p>` : '']
    return `
          <tr><th scope="row">${site ? `<a href="${esc(site)}">${logo(t)}${esc(t)}</a>` : `${logo(t)}${esc(t)}`}<small>${inline(fact(t, 'Scope'))}</small><small>${[bare(fact(t, 'Language')), bare(fact(t, 'License'))].filter(Boolean).map(esc).join(', ')}</small></th><td class="theirs">${lines.join('')}</td><td class="ours"><p><b>${ours.length}</b> of ${all.length}<i class="bar" style="--p: ${share(ours.length, all.length)}"></i></p><p class="grps">${tags(ours)}</p></td></tr>` })
  return `
      <table class="diff" id="difference">
        <thead><tr><th scope="col">Tool, made for</th><th scope="col">It has, audio has not</th><th scope="col">audio has, it has not</th></tr></thead>
        <tbody>${rows.join('')}
        </tbody>
      </table>
      <p class="from">Read off <a href="${REPO}/blob/HEAD/docs/comparison.md#${slug(GIVEN)}">docs/comparison.md</a>: what each tool gives, ${given.length} facts from the tools' own documentation, each with its source and what audio has in its place, not all there is; then its matrix of ${all.length} features, its timings${timedOn ? ` of ${timedOn}` : ''} and what it says each tool works with. The matrix lists what audio does, so the right column counts audio's own list.</p>`
}

// The home: its chart between its markers
{
  const f = `${ROOT}index.html`
  writeFileSync(f, between(readFileSync(f, 'utf8'), 'compared', home() + '\n      '))
  // (and the page that shows it, /comparison/: the home's own block on a page, scripts/section-pages.mjs; the whole
  // document set as a dossier stood there till 27 Nov: "now it's just rendered markdown - verbose, hard to make sense")
  section('comparison')
  console.log(`compare: the home's chart, audio beside ${row.length - 1} tools measured by the suite ${when}`)
  // (what the document leaves unsaid of a tool the suite measured: a dash in its column, to be written there)
  const gaps = row.map(c => [c.name, [!c.scope && 'Scope', !c.where && 'Platform', !c.packaging && 'Packaging', ...c.edits.filter(([, , w]) => !w).map(([n]) => n), !c.licence && 'License', !c.own && !c.median && 'Performance'].filter(Boolean)]).filter(([, g]) => g.length)
  if (gaps.length) console.log(`compare: docs/comparison.md has no cell for\n${gaps.map(([n, g]) => `  ${n}: ${g.join(', ')}`).join('\n')}`)
  // (the tools with no mark of their own kept: their names alone)
  const unmarked = row.map(thing).filter(name => !logo(name))
  if (unmarked.length) console.log(`compare: no mark in ${TOOLS} for ${unmarked.join(', ')}`)
}
