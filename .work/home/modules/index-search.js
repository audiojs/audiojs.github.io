// The modules narrowed in place as the search in their head is typed into (each key, no page loaded; what is out
// hidden, home/index.css): a module kept whose name or what it does (its floater's words) holds every word typed;
// else whose packages do, a package's name and what it does (its link's data-what) with its module's name, its tree
// narrowed to those alone; a category with one kept opened, a category with none out of sight, and where nothing is
// kept a line says so. Cleared, every module and every package back, each category opened or shut as it was left.
// Enter, or the search's press, still goes to the catalogue at
// /modules/?q= (the form's own, which is all there is with no script), the home's address left as it is. In the form
// without categories (home/variants/modules-flat.css) every category stays open, its row out of sight, and a press on
// one of the filters over the columns (.tags) keeps that category's modules alone, the search narrowing within it;
// back in the written form, the filter let go and each category opened or shut as it was before
const search = $('#modules .head .find input'), nothing = $('#modules .nothing'), part = $('#modules'), tags = $('#modules .tags')
if (search && field) {
  const modules = [...field.querySelectorAll('li[data-module]')].map(li => ({ li, says: `${li.querySelector('.name').textContent} ${li.querySelector('.floater p:not([class])')?.textContent ?? ''}`.toLowerCase(),
    kin: [...li.querySelectorAll('.kin li')].map(k => ({ k, says: `${k.textContent} ${k.querySelector('a').dataset.what} ${li.dataset.module}`.toLowerCase() })) }))
  const categories = [...field.querySelectorAll('.category')].map(c => ({ c, fold: c.querySelector(':scope > .fold') }))
  const flat = () => part.dataset.variant === 'flat', press = value => { for (const t of tags?.querySelectorAll('button') ?? []) t.ariaPressed = String(t.value === value) }
  let was = null, tag = '', before = null
  const narrow = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean), holds = s => words.every(w => s.includes(w))
    if (words.length) was ??= categories.map(k => k.fold.open)
    for (const m of modules) {
      const own = !words.length || holds(m.says), found = own ? [] : m.kin.filter(k => holds(k.says))
      m.li.hidden = !!tag && m.li.dataset.category !== tag || !own && !found.length
      for (const k of m.kin) k.k.hidden = !own && !found.includes(k)
    }
    for (const [i, { c, fold }] of categories.entries()) {
      c.hidden = !c.querySelector('li[data-module]:not([hidden])')
      settle(fold)
      fold.open = flat() || (words.length ? !c.hidden : was?.[i] ?? fold.open)
    }
    nothing.hidden = !words.length || modules.some(m => !m.li.hidden)
    if (!words.length) was = null
  }
  search.addEventListener('input', narrow)
  tags?.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; tag = t.value; press(tag); narrow() })
  new MutationObserver(() => {
    if (flat()) before ??= categories.map(k => k.fold.open)
    else if (before) { for (const [i, { fold }] of categories.entries()) settle(fold), fold.open = before[i]; before = null; tag = ''; press('') }
    narrow()
  }).observe(part, { attributes: true, attributeFilter: ['data-variant'] })
}
