// The presets' pictures, "recipe": the opening's row of presets, each a sound and the edits that show what audiojs
// does to it (index.html .recipes). An icon each, drawn as the utilities' icons are (scripts/util-icons.mjs): one
// drawing on a 32 unit square, line only, the stroke the page gives them (home/index.css .recipes .icon), a dot filled
// where the drawing needs one; no word, figure or letter in any. Each says what its preset does to its sound. Written
// in by npm run build wherever the block asks for one by its key (scripts/util-previews.mjs draw)
const box = svg => ({ viewBox: '0 0 32 32', svg })

export default {
  name: 'recipe',
  pictures: {
    // a voice brought up to its level: a microphone, its level's marks rising beside it
    voice: box('<rect x="7" y="4.5" width="8" height="13.5" rx="4"/><path d="M3 15a8 8 0 0 0 16 0M11 23v4.5M7 27.5h8"/><path d="M23 22v5.5M26.5 16v11.5M30 9.5v18"/>'),
    // a noisy trace made clean
    noise: box('<path d="M3.5 16l2-5.5 2.2 11 2.2-9 2 6 1.6-2.5"/><path d="M13.5 16c2 0 2.6-7 4.4-7s2.4 14 4.4 14 2.6-7 4.4-7h2"/>'),
    // a meter's scale, its needle near the top: a song brought up to its level
    meter: box('<path d="M4.5 22.5a11.5 11.5 0 0 1 23 0"/><path d="M8.2 14.8l1.5 1.3M16 11v2M23.8 14.8l-1.5 1.3"/><path d="M16 22.5l6.5-6.5"/><circle cx="16" cy="22.5" r="1.5" fill="currentColor" stroke="none"/><path d="M4.5 27h23"/>'),
    // a wax cylinder, its grooves round it
    cylinder: box('<ellipse cx="16" cy="7" rx="9" ry="3"/><path d="M7 7v18c0 1.7 4 3 9 3s9-1.3 9-3V7"/><path d="M7 13c0 1.7 4 3 9 3s9-1.3 9-3M7 19c0 1.7 4 3 9 3s9-1.3 9-3"/>'),
    // a filter's curve: what is under its corner kept, what is over it falling away
    lowpass: box('<path d="M3.5 11H15c4 0 6 3 8 7s3 6.5 5.5 7.5"/><path d="M3.5 28h25"/>')
  }
}
