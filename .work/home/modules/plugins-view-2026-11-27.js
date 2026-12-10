// The plugins as a view of their own on the packages' page (/package/?plugins), from 27 Nov to 5 Dec 2026: one list
// in two columns, no categories, each plugin's kinds open under it. home/index.js's own, cut from it whole, with the
// load-time cut of a category's two lists that it used; its rules are plugins-view-2026-11-27.css beside this.

// The plugins, a view of the packages' own page (/package/?plugins; the owner, 27 Nov: "it feels like plugins are just
// a subset of packages"): the packages whose manifest holds a processor (data-plugin, scripts/modules-page.mjs), the
// others taken out before anything reads the list, so the search, the folds and the counts are theirs; the page says
// so at its head and in its title, the menu's packages still the section it is in
if (field && document.body.matches('.under') && new URLSearchParams(location.search).has('plugins')) {
  for (const li of field.querySelectorAll('li[data-module]:not([data-plugin])')) li.remove()
  for (const a of field.querySelectorAll('.kin a:not([data-plugin])')) a.closest('li').remove()
  for (const fold of field.querySelectorAll('.fold')) if (!fold.querySelector('.kin li')) fold.remove()
  // (a view of their own, the owner, 27 Nov: "we don't need plugins categories at all, we need different view. I think
  // 2-cols, and we don't need uncollapsers": no categories, the plugins one list in two columns, what is put on a sound
  // first, each with its kinds in sight under it, its fold open and its chevron gone (home/index.css body.plugins);
  // the columns cut where the two come nearest as tall, a plugin as tall as its line and its kinds' lines)
  // (one category of them where the address names it, ?plugins&tag=effects: the way a category of the home's
  // plugins row leads with no script)
  const ORDER = ['effects', 'repair', 'time-pitch', 'synthesis', 'neural', 'analysis'], only = new URLSearchParams(location.search).get('tag')
  const mods = ORDER.filter(c => !ORDER.includes(only) || c === only).flatMap(c => [...field.querySelectorAll(`:scope > .shelf[data-category="${c}"] li[data-module]`)])
  const all = mods.reduce((n, li) => n + (li.hasAttribute('data-own') ? 1 : 0) + kinds(li), 0)
  for (const fold of field.querySelectorAll('.fold')) fold.open = true
  const list = () => Object.assign(document.createElement('ul'), { className: 'list' })
  const flat = Object.assign(document.createElement('div'), { className: 'shelf flat' }), cols = Object.assign(document.createElement('div'), { className: 'cols' })
  cols.append(list(), list())
  cols.firstChild.append(...mods)
  flat.append(cols)
  for (const shelf of field.querySelectorAll(':scope > .shelf')) shelf.remove()
  field.prepend(flat)
  document.body.classList.add('plugins')
  // (each plugin's kinds in sight under it there: its fold open, as the view was written for)
  for (const fold of field.querySelectorAll('.fold')) fold.open = true
  // (the page's questions are the packages': none on this view)
  $('#faq')?.remove()
  const title = $('#modules-title')
  if (title) title.firstChild.textContent = 'Plugins', title.querySelector('[data-modules]').textContent = all
  document.title = 'Plugins – audiojs'
  if (search) search.placeholder = 'Search the plugins', search.form.append(Object.assign(document.createElement('input'), { type: 'hidden', name: 'plugins' }))
  // (the way at the head's side, the plugins on the packages' page, is here the way back to all of them)
  const way = $('#modules .head > .all[href="/package/?plugins"]')
  if (way) way.href = '/package/', way.querySelector('span').textContent = 'All packages'
}
// On the packages' own page an umbrella's packages are in sight under it (home/index.css, body.under), so a row is as
// tall as its packages' lines: a shelf's two lists, cut by how many modules each holds, are cut again where the two
// come nearest as tall, a module as tall as its line and its packages' lines (the plugins' one shelf the same)
const unfolded = field && document.body.matches('.under')

// ────
// (on the packages' own page an umbrella is folded too, 4 Dec: its count at its chevron, what it counts its tooltip)
if (unfolded) for (const li of field.querySelectorAll('li[data-module]')) { const n = kinds(li), fold = li.querySelector(':scope > .fold > summary')
  if (!n || !fold) continue
  fold.dataset.n = n, fold.title = `${n} subpackage${n === 1 ? '' : 's'}`
  // (opened, two trees side by side where there are four packages or more: the list's rows, where its first tree ends
  // and its second begins; the owner, 5 Dec, "opened trees must be 2-col")
  const kin = li.querySelector('.kin'), rows = Math.ceil(n / 2)
  if (n >= 4) kin.dataset.two = '', kin.style.setProperty('--rows', rows), kin.children[rows - 1].dataset.end = '', kin.children[rows].dataset.top = '' }
if (unfolded) for (const cols of field.querySelectorAll('.cols')) {
  const lists = [...cols.querySelectorAll(':scope > .list')], mods = lists.flatMap(l => [...l.children])
  if (lists.length !== 2) continue
  // (a module as tall as its line, its plugin line where it has one, and its packages' lines)
  const tall = li => 3 + (li.querySelector(':scope > .plug') ? 1 : 0) + (li.querySelector(':scope > .fold[open]') ? Math.ceil(kinds(li) / 5) : 0), whole = mods.reduce((n, li) => n + tall(li), 0)
  let run = 0, cut = mods.length
  // (where the two halves are as tall either way, the first takes the one in the middle: the owner, 30 Nov, of a
  // category of five, two in its first list and three in its second, "can we place last item in the first col, not
  // in the last col?")
  for (const [i, li] of mods.entries()) { if (run + tall(li) / 2 > whole / 2) { cut = i; break } run += tall(li) }
  lists[0].append(...mods.slice(0, Math.max(1, cut))); lists[1].append(...mods.slice(Math.max(1, cut)))
}
