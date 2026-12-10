# The home's menu as an accordion, 30 Nov to 5 Dec 2026

A row of the home's menu unfolded its part under itself, on the dark: the library's cases by mode, the editor's four
ways, the tools by shelf, the research as a slider, the packages by category in four columns with their trees. A
category was a filter, the row alone shut it, a chevron stood at the row's end.

Taken out on 5 Dec. The owner, 4 Dec: "Overall I am getting unsure about dropdowns thing. Maybe we should lead to
dedicated pages right away and better focus on poilishing page by page specifics"; 5 Dec: "go on with the editor
page and home rows leading to pages". A row now leads to its part's page (/lib/, /editor/, /util/, /lab/,
/package/), each category or tab to its place there.

Here, as they stood:

- `accordion.js`: home/accordion.js whole.
- `accordion.css`: home/index.css's rules for it, in the file's order: the chevron, the open row, each part under
  its row, the shades under the hand.
- `index-parts.js`: what home/index.js held for it: the research's slider, the packages' part under its row (counts,
  a row's press, the kept columns, two trees by measure), the unfolded lists' ends, the accordion's start.
- `home-test-block.mjs`: scripts/home-test.mjs's checks of it. They ran inside that test's frame; kept to read.

What else it took, to bring back with it:

- index.html: `data-door="over-…"` on each part a row unfolded (#uses, #editor with `data-tabs`, #plugins, #tools,
  #lab, #modules), none of them `hidden`; `<i class="chev" aria-hidden="true"></i>` the last child of each row; the
  editor's row's tabs with `data-mode`, their addresses the ways' own (the editor, the app's source, the documents);
  in #editor a `fieldset.lang` of four radios, `name="way"`, one way in sight by `.ways:has(#way-…:checked)`, each
  way's `h3` a screen reader's.
- scripts/util-pages.mjs wrote the tools' part's tag with its `data-door`.
- home/index.js imported the accordion and started it on `#over`.
- A device's `--lead` (home/pictures/panel.js, written on the picture by scripts/util-previews.mjs) was read by one
  rule here, the bare devices' (`#tools[data-door] .tiles .pic`); nothing reads it now.

An earlier form, five rows with a label and a chevron at each row's end, is the folder over this one.
