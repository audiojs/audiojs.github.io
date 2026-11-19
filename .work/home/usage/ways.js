// The ways' signs, "way": small marks of what each of usage's ways goes with (the owner, 17 Nov: "each of items can have
// like favicon-size associates"), drawn as the utilities' and the recipes' icons are (scripts/util-icons.mjs,
// .work/home/presets/recipes.js, the opening's presets' that were): one drawing on a 32 unit square, line only, round caps, the stroke the page gives them
// (home/index.css .uses .with), no word, figure or letter in any. The library's are the runtimes' own marks
// (home/runtimes/, img files, as about's cross-runtime feature has them), not drawn here. Written in by npm run build
// wherever the block asks for one by its key (scripts/util-previews.mjs draw)
const box = svg => ({ viewBox: '0 0 32 32', svg })

export default {
  name: 'way',
  pictures: {
    // the CLI: a terminal, its prompt and its cursor
    terminal: box('<rect x="4" y="6" width="24" height="20" rx="3"/><path d="M10 13l4 3-4 3M17 19h5"/>'),
    // the modules: units, each one job, put together: three blocks, two side by side and one on them
    blocks: box('<rect x="4.5" y="17" width="10.5" height="10.5" rx="1.5"/><rect x="17" y="17" width="10.5" height="10.5" rx="1.5"/><rect x="10.75" y="4.5" width="10.5" height="10.5" rx="1.5"/>'),
    // (the modules, the other drawing: a package, a box seen from its corner)
    package: box('<path d="M16 4l11 6v12l-11 6-11-6V10z"/><path d="M5 10l11 6 11-6M16 16v12"/>'),
    // the repl: the web, a browser's window with a sound in it
    web: box('<rect x="4" y="6" width="24" height="20" rx="3"/><path d="M4 11.5h24"/><path d="M8.5 19.5h2l1.5-3.5 2.5 7 2.5-9 2.5 7 1.5-1.5h3"/>'),
    // the MCP server: an agent, a spark as the agents' own tools mark one (drawn, not their marks: of the agents audio's
    // README names, Anthropic's terms allow Claude Code's only approved beforehand and never recoloured, Google's
    // Gemini's only on a permission request, Zed's only in black, white or its blue and never so as to suggest a tie;
    // OpenAI's could not be read, 17 Nov 2026; Cursor's states none, and one vendor's mark alone would misstate the list)
    agent: box('<path d="M16 4.5c.9 6.4 4.2 9.7 10.5 10.5-6.3.8-9.6 4.1-10.5 10.5-.9-6.4-4.2-9.7-10.5-10.5 6.3-.8 9.6-4.1 10.5-10.5z"/><path d="M25.5 4.5v4M23.5 6.5h4"/>'),
    // the Mac app: a desktop device, a laptop
    laptop: box('<rect x="7" y="7.5" width="18" height="12.5" rx="1.5"/><path d="M3.5 24.5h25"/>')
  }
}
