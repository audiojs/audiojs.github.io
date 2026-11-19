# The frame's size, the workshop it was chosen in

The owner, 18 Nov: "let's make a workshop with chosing border size. I think we can enlarge the side border a bit". Then, the same day, chosen: "Ok border - on bigger screens (mbp 16) it can become 22, in smaller screens (when less than 1728 for content) - it can become a scrollbar width". Written into `bar.css` (`--edge`, `--edge-wide`, `--wide-window`); these are the forms it was chosen from, taken out of the page.

- `border-20.css`, `border-24.css`, `border-32.css`: the home's forms (`?border=20` …), the frame's three sides that thick where a scrollbar takes room, each by `--edge-want` (bar.css then took the frame as `max(--bar, --edge-want)`, none where `--bar` was 0).
- `border-sides.css`: `?border=sides`, the sides at 24 and the top bar the scrollbar's (`--edge-top`).
- `key.css`: the page's own key, `body > .pick` in `home/index.css`: along the window's foot in the middle of the sheet, clear of the frame, its name (BORDER 24) and its keys, 1 to 5, on one line.
- `variants-root.js`: what `home/variants.js` had for a form of the root: `again()`, which made an embedded playground's frame again after a form changed the page's lengths (it read them once, as its frame was made), and the key put in the body. The root carried `id="border" data-variants="scrollbar 20 24 32 sides"` in `index.html`.
- `tests.mjs`: the checks of `scripts/home-test.mjs` that held each form at 1440 × 900 and 1920 × 1080, the key pressed, and no frame on a phone.
