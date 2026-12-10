# The library's page before it was one page of sections, 9 Dec 2026

What `/lib/` was made of till then, taken out on the owner's words of that day: "The library tabs are bad, make them at
least dark bg. CLI icons are meaningless, these are regular terminal icons. The audio logo in plugins makes no sennse.
Afer cli must come mcp. sdk makes no sense anymore, it's called what, elements? It seems to belong to editor page... I
feel like single-page would work better".

- `usage-tabs.html`: the home's block `#start` (`data-block="usage"`), usage's five tabs (/api, /cli, /plugins, /mcp,
  /sdk), each with its marks, over the parts of the way chosen (install, how it works, examples as cards, links).
- `usage-tabs.css`: its rules in `home/index.css` (what other parts share stayed there: `.install`, `.mark`, the
  shelves' rules, the lattice's lists, which named `.uses` among the others).
- `usage-tabs.js`: its part of `home/index.js` (the letters of a panel's longest line, the numbers of a file's code, a
  tab brought into sight where the row is scrolled; and in `named()` the tab chosen that the address names).
- `cases-by-case.html`: the home's block `#uses` as it was, fifteen cases, each said three ways (a script, a terminal's
  lines, a request to an agent) by one switch over them.
- `cases-by-case.css`: the rules of that form (the switch, the pane by the case's id).
- `home-test-block.mjs`: the checks `scripts/home-test.mjs` had of both.

Also then: `scripts/home-menu.mjs` read the menu's library row off `#start`'s radios (`LEFT`, `ORDER`, `MARKS` by
`js`, `sh`, `mcp`), the row's ways led to `/lib/#use-js`, `#use-mcp`, `#use-sh`, and `scripts/section-pages.mjs` made
`/lib/` of the two blocks, `start` and `uses`.
