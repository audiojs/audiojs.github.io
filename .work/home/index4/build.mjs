// Rebuild the static workshop page with the hero and chrome from the current home.
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateRawSync } from 'node:zlib'
import { chrome, bar } from '../../../scripts/bar.mjs'
import { foot } from '../../../scripts/section-pages.mjs'

const home = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8')
const hero = home.match(/<div class="board">\s*<section class="hero"[\s\S]+?<\/section>\s*<\/div>/)[0]
  .replace(/<!--[^]*?-->\s*/g, '')
  .replaceAll('href="#faq-', 'href="/library/#faq-')
  .replace(/ops="[^"]+"/, 'ops="stretch(1.25)"')
  .replace('<figure class="scope">', `<div class="listening wrap">
          <div class="compare" role="group" aria-label="Compare voice speeds">
            <span class="listen-label">Slow the voice</span>
            <div class="speed-pair" hidden>
              <button type="button" data-speed="original" aria-label="Hear the original reading" aria-pressed="true">Original</button>
              <button type="button" data-speed="slow" aria-label="Hear the reading at 0.8× speed" aria-pressed="false">0.8× speed</button>
            </div>
          </div>
          <a class="to-code" href="#recipes">See the code <i aria-hidden="true">↓</i></a>
        </div>
        <figure class="scope">`)
  .replace('</audio-repl>', `</audio-repl><noscript>
            <figcaption>The Gettysburg Address, read by John Greenman, LibriVox. Public domain.</figcaption>
            <audio controls preload="none" src="/samples/speech/gettysburg-address.mp3" aria-label="Original reading"></audio>
          </noscript>`)

const recipes = [
  { id: 'voice', name: 'Slow a voice', title: 'Slow speech without changing pitch.',
    detail: 'The reading lasts 15 seconds. Stretch it to 18.75 seconds and each word takes a little longer.',
    file: '<a class="sample" download="speech.mp3" href="/samples/speech/gettysburg-address.mp3">Download speech.mp3 ↓</a>',
    js: "await audio('speech.mp3')\n  .stretch(1.25)\n  .save('slower.wav')", sh: 'npx audio speech.mp3 stretch 1.25 save slower.wav' },
  { id: 'podcast', name: 'Prepare a podcast take', title: 'Prepare a podcast take.',
    detail: 'Trim silence from both ends, set the loudness for a podcast, and export the episode.',
    js: "await audio('voice.wav')\n  .trim().normalize('podcast')\n  .save('episode.mp3')", sh: 'npx audio voice.wav trim normalize podcast save episode.mp3' },
  { id: 'master', name: 'Master to a reference', title: 'Master to a reference.',
    detail: 'Use a reference track to match the tone, stereo width, and loudness of a mix.',
    js: "await audio('mix.wav')\n  .master(await audio('reference.wav'))\n  .save('master.wav')", sh: 'npx audio mix.wav master reference.wav save master.wav' },
]

const script = hero.match(/<audio-repl\b[^>]*>\s*<pre><code>([\s\S]*?)<\/code>/)[1]
const editor = '/audio/playground/#code=' + deflateRawSync(script + '.stretch(1.25)').toString('base64url')
const doors = [
  ['Library', '/library/', [['JavaScript API', '/package/audio/#api'], ['Command line', '/library/#use-sh'], ['MCP', '/library/#use-mcp']]],
  ['Editor', '/audio/playground/', [['Edit the slowed reading', editor], ['Embed it on a page', '/library/#use-html']]],
  ['Plugins', '/package/?plugins', [['Reverb', '/package/reverb/'], ['Time stretch', '/package/stretch/'], ['EQ', '/package/eq/']]],
  ['Articles', '/lab/', [['Drawing a waveform', '/lab/waveform/'], ['Seeing sound', '/lab/spectrogram/']]],
  ['Browser tools', '/util/', [['Find a key', '/util/key-bpm/'], ['Measure loudness', '/util/loudness/'], ['Remove noise', '/util/denoise/']]],
  ['Packages', '/package/', [['Decode audio', '/package/decode/'], ['Detect pitch', '/package/pitch/'], ['Compute a spectrum', '/package/stft/']]],
]

// Mark the method the example is demonstrating; copied code stays plain text.
const code = s => s.replace(/\.(stretch|trim|normalize|master)(?=\()/g, '.<b>$1</b>')
const sample = r => `<article class="example" data-case="${r.id}" aria-label="${r.name}">
          <div class="intent"><h2>${r.title}</h2><p>${r.detail}</p>${r.file ?? ''}</div>
          <div class="source">
            <pre class="js"><code>import audio from 'audio'

${code(r.js)}</code></pre>
            <pre class="sh"><code>${r.sh.replace(' save ', ' \\\n  save ')}</code></pre>
          </div>
        </article>`
const options = recipes.map((r, i) => `<label><input type="radio" name="example" value="${r.id}"${i === 0 ? ' checked' : ''}><span>${r.name}</span></label>`).join('\n            ')
const row = ([name, href, entries]) => `<li><a class="door-name" href="${href}">${name} <i aria-hidden="true">↗</i></a><ul>${entries.map(([t,h])=>`<li><a href="${h}">${t}</a></li>`).join('')}</ul></li>`

writeFileSync(new URL('./index.html', import.meta.url), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="description" content="Hear a time stretch, see the JavaScript that makes it, and explore the audiojs ecosystem.">
  <title>Audio for JavaScript — hear the edit</title>
  <link rel="icon" href="/favicon.ico">
${chrome()}  <link rel="stylesheet" href="/home/index.css">
  <link rel="stylesheet" href="index4.css">
  <script type="module" src="/audio/playground/embed.js"></script>
  <script type="module" src="/home/index.js"></script>
  <script type="module" src="index4.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
${bar('/').replace(' aria-current="page"', '')}
  <main id="main">
    ${hero}
    <section id="recipes" class="sheet examples" aria-label="Library examples">
      <div class="wrap">
        <div class="recipe-head">
          <a class="library-link" href="/library/">Library ↗</a>
          <fieldset class="language"><legend class="vh">Code language</legend>
            <label><input type="radio" name="language" value="js" checked><span>JavaScript</span></label>
            <label><input type="radio" name="language" value="sh"><span>Terminal</span></label>
          </fieldset>
        </div>
        ${recipes.map(sample).join('\n        ')}
        <div class="next">
          <fieldset class="cases"><legend class="vh">Choose a library example</legend>
            ${options}
          </fieldset>
          <a href="#ecosystem">Explore the ecosystem <i aria-hidden="true">↓</i></a>
        </div>
      </div>
    </section>
    <nav id="ecosystem" class="ecosystem wrap" aria-labelledby="ecosystem-title">
      <h2 id="ecosystem-title">Explore audiojs</h2>
      <ul class="doors">${doors.map(row).join('\n        ')}</ul>
    </nav>
  </main>
${foot(home, false)}
</body>
</html>
`)
