const $ = selector => document.querySelector(selector)
const recording = $('#recording'), audio = $('.player audio'), play = $('.play'), seek = $('.seek')
const plot = $('.drawing object'), clock = $('.clock'), source = $('.source'), editor = $('.editor')
const issue = $('.issue')
let lines = [], current = null, request, blobURL
const selected = () => recording.selectedOptions[0]
const seconds = () => Number.isFinite(audio.duration) ? audio.duration : Number(selected().dataset.seconds)
const stamp = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')

function draw() {
  const duration = seconds(), time = audio.currentTime
  const position = Math.max(0, Math.min(1, time / duration))
  clock.textContent = stamp(time) + ' / ' + stamp(duration)
  seek.max = duration
  seek.value = time
  seek.setAttribute('aria-valuetext', stamp(time) + ' of ' + stamp(duration))
  seek.style.setProperty('--elapsed', (100 * position) + '%')
  const next = lines[Math.min(lines.length - 1, Math.floor(position * lines.length))]
  if (current !== next) {
    current?.classList.remove('current')
    next?.classList.add('current')
    current = next
  }
}
function readPlot() {
  lines = Array.from(plot.contentDocument?.querySelectorAll('[data-slice]') ?? []).reverse()
  draw()
}
function syncPlay() {
  const playing = !audio.paused && !audio.ended
  play.classList.toggle('playing', playing)
  play.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + selected().text)
}
function credit() {
  const { credit, source: url, editor: link } = selected().dataset
  source.textContent = credit
  source.href = url
  editor.href = link
  audio.setAttribute('aria-label', selected().text)
}
async function loadRecording() {
  request?.abort()
  const controller = new AbortController()
  request = controller
  audio.pause()
  const { value, dataset } = selected()
  audio.removeAttribute('src')
  audio.load()
  if (blobURL) URL.revokeObjectURL(blobURL)
  blobURL = null
  if (plot.getAttribute('data') !== value + '.svg') {
    lines = []
    current = null
    plot.data = value + '.svg'
  }
  issue.textContent = ''
  play.disabled = seek.disabled = true
  credit()
  syncPlay()
  draw()
  try {
    // A complete local blob is seekable even on static servers without byte ranges.
    const response = await fetch(dataset.src, { signal: controller.signal })
    if (!response.ok) throw Error(response.statusText)
    const bytes = await response.blob()
    if (controller.signal.aborted) return
    blobURL = URL.createObjectURL(bytes)
    audio.src = blobURL
    audio.preload = 'auto'
  } catch {
    if (controller.signal.aborted) return
    audio.src = dataset.src
  }
  play.disabled = false
}
recording.addEventListener('change', loadRecording)
play.addEventListener('click', async () => {
  if (!audio.paused && !audio.ended) return audio.pause()
  if (audio.ended) audio.currentTime = 0
  issue.textContent = ''
  try {
    await audio.play()
  } catch (error) {
    if (error.name !== 'AbortError') issue.textContent = 'Playback is unavailable. Open the recording in the editor to try it there.'
  }
})
seek.addEventListener('input', () => {
  audio.currentTime = Number(seek.value)
  draw()
})
for (const event of ['timeupdate', 'durationchange', 'seeked', 'loadedmetadata']) audio.addEventListener(event, draw)
for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, syncPlay)
audio.addEventListener('error', () => { issue.textContent = 'This recording could not be loaded.' })
audio.addEventListener('loadedmetadata', () => { seek.disabled = !blobURL })
plot.addEventListener('load', readPlot)
readPlot()
audio.controls = false
audio.hidden = true
for (const control of [play, $('.pick'), seek, clock]) control.hidden = false
loadRecording()

const copy = $('[data-copy]'), result = $('#copied')
let reset
if (navigator.clipboard?.writeText) copy.hidden = false
copy.addEventListener('click', async () => {
  const icon = copy.querySelector('path')
  const original = 'M7.5 7.5h9v9h-9zM12.5 5V3.5h-9v9H5'
  try {
    await navigator.clipboard.writeText($('.install code').textContent)
    icon.setAttribute('d', 'm3.5 10 4 4 9-9')
    copy.classList.add('copied')
    result.textContent = 'Install command copied.'
    clearTimeout(reset)
    reset = setTimeout(() => {
      icon.setAttribute('d', original)
      copy.classList.remove('copied')
      result.textContent = ''
    }, 1800)
  } catch {
    const range = document.createRange()
    range.selectNodeContents($('.install code'))
    document.getSelection().removeAllRanges()
    document.getSelection().addRange(range)
    result.textContent = 'Command selected. Copy it with your keyboard or device menu.'
  }
})
