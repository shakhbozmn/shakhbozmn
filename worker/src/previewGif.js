// Imported from gifenc's source files (no package `exports` map, so the
// subpaths resolve in both Node and wrangler's bundler).
import lzwEncode from 'gifenc/src/lzwEncode.js'
import createStream from 'gifenc/src/stream.js'
import { CELL_WIDTH, CELL_HEIGHT, GLYPHS } from './font-atlas.generated.js'
import { textWidth } from './font.js'
import { WHOAMI_LINES, statusHourFor, statusLinesFor } from './status.js'

const PALETTE = {
  light: {
    bg: [246, 248, 250],
    titlebar: [228, 232, 237],
    border: [208, 215, 222],
    fg: [11, 18, 32],
    dim: [87, 96, 106],
    accent: [9, 105, 218],
    green: [26, 127, 55],
    red: [255, 95, 86],
    yellow: [255, 189, 46],
    dotGreen: [39, 201, 63]
  },
  dark: {
    bg: [30, 30, 32],
    titlebar: [42, 42, 46],
    border: [60, 60, 67],
    fg: [220, 220, 224],
    dim: [160, 160, 170],
    accent: [88, 166, 255],
    green: [63, 185, 80],
    red: [255, 95, 86],
    yellow: [255, 189, 46],
    dotGreen: [39, 201, 63]
  }
}

const COMMANDS = [
  { prompt: 'shakhbozms@github', path: ':~$', cmd: 'whoami', output: WHOAMI_LINES },
  {
    prompt: 'shakhbozms@github',
    path: ':~$',
    cmd: 'status',
    outputFn: (now) => statusLinesFor(now)
  }
]

const LINE_GAP = 4
const CELL_W = CELL_WIDTH
const CELL_H = CELL_HEIGHT
const TITLEBAR_H = Math.round(CELL_HEIGHT * 1.4)
const PAD_X = 12
const PAD_TOP = TITLEBAR_H + 10
const FRAME_DELAY_MS = 130
const TYPE_STEP_FRAMES = 2
const READ_STEP_FRAMES = 8
const FREEZE_STEP_FRAMES = 24
const PALETTE_BYTES = 4

// ---------------------------------------------------------------------------
// Why this file looks the way it does
//
// The GIF used to be rendered as ~60 full-size RGBA frames, each one
// colour-quantized and LZW-encoded on every request. That costs ~850 ms of
// CPU, far over the Workers CPU limit, so Cloudflare answered most requests
// with "Error 1102: Worker exceeded resource limits" and GitHub's image proxy
// (camo) showed a broken image on the profile.
//
// Now every pixel is written straight into an indexed canvas with a fixed
// palette that is built from the theme (no quantization), and each animation
// frame only encodes the small rectangle that changed since the previous
// frame (GIF frame offsets + "do not dispose"). The output looks the same and
// renders in a few milliseconds.
// ---------------------------------------------------------------------------

const ALPHA_LEVELS = 16 // anti-aliasing steps per text colour
const ALPHA_SKIP = 0.02 // same cut-off the old renderer used

// Text colour / background pairs that glyphs are drawn with.
const TEXT_PAIRS = [
  ['dim', 'titlebar'],
  ['green', 'bg'],
  ['accent', 'bg'],
  ['fg', 'bg'],
  ['dim', 'bg']
]

const paletteCache = new Map()

function blend(bg, fg, alpha) {
  return [
    Math.round(bg[0] + (fg[0] - bg[0]) * alpha),
    Math.round(bg[1] + (fg[1] - bg[1]) * alpha),
    Math.round(bg[2] + (fg[2] - bg[2]) * alpha)
  ]
}

function paletteFor(themeName, theme) {
  const cached = paletteCache.get(themeName)
  if (cached) return cached

  const colors = []
  const solid = {}
  for (const key of Object.keys(theme)) {
    solid[key] = colors.length
    colors.push(theme[key])
  }
  // ramp[pairKey][level] -> palette index
  const ramps = {}
  for (const [fgKey, bgKey] of TEXT_PAIRS) {
    const ramp = new Uint8Array(ALPHA_LEVELS + 1)
    ramp[0] = solid[bgKey]
    for (let level = 1; level <= ALPHA_LEVELS; level++) {
      ramp[level] = colors.length
      colors.push(blend(theme[bgKey], theme[fgKey], level / ALPHA_LEVELS))
    }
    ramps[fgKey + '/' + bgKey] = ramp
  }
  let size = 2
  while (size < colors.length) size *= 2
  while (colors.length < size) colors.push([0, 0, 0])

  const result = { colors, solid, ramps, bits: Math.log2(size) }
  paletteCache.set(themeName, result)
  return result
}

// Decoded glyph coverage, quantized to ALPHA_LEVELS (0 = skip pixel).
const glyphCache = new Map()

function glyphLevels(ch) {
  let levels = glyphCache.get(ch)
  if (levels) return levels
  const packed = GLYPHS[ch] || GLYPHS['?']
  levels = new Uint8Array(CELL_WIDTH * CELL_HEIGHT)
  for (let i = 0; i < levels.length; i++) {
    const alpha = parseInt(packed.substr(i * 2, 2), 16) / 255
    levels[i] = alpha <= ALPHA_SKIP ? 0 : Math.max(1, Math.round(alpha * ALPHA_LEVELS))
  }
  glyphCache.set(ch, levels)
  return levels
}

function makeCanvas(width, height, pal) {
  const pixels = new Uint8Array(width * height)
  return {
    width,
    height,
    pixels,
    pal,
    fillRect(x, y, w, h, colorIndex) {
      const x0 = Math.max(0, Math.floor(x))
      const y0 = Math.max(0, Math.floor(y))
      const x1 = Math.min(width, Math.floor(x + w))
      const y1 = Math.min(height, Math.floor(y + h))
      for (let yy = y0; yy < y1; yy++) {
        pixels.fill(colorIndex, yy * width + x0, yy * width + x1)
      }
    }
  }
}

function drawText(ctx, text, x, y, fgKey, bgKey) {
  const ramp = ctx.pal.ramps[fgKey + '/' + bgKey]
  const { width, pixels } = ctx
  let cursor = x
  for (const ch of text) {
    const levels = glyphLevels(ch)
    for (let row = 0; row < CELL_HEIGHT; row++) {
      const py = y + row
      if (py < 0 || py >= ctx.height) continue
      for (let col = 0; col < CELL_WIDTH; col++) {
        const level = levels[row * CELL_WIDTH + col]
        if (level === 0) continue
        const px = cursor + col
        if (px < 0 || px >= width) continue
        pixels[py * width + px] = ramp[level]
      }
    }
    cursor += CELL_WIDTH
  }
}

function drawDot(ctx, cx, cy, radius, colorIndex) {
  const r2 = radius * radius
  const x0 = Math.max(0, Math.floor(cx - radius - 1))
  const x1 = Math.min(ctx.width, Math.ceil(cx + radius + 1))
  const y0 = Math.max(0, Math.floor(cy - radius - 1))
  const y1 = Math.min(ctx.height, Math.ceil(cy + radius + 1))
  const SAMPLES = 4
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      let hits = 0
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const px = x + (sx + 0.5) / SAMPLES - cx
          const py = y + (sy + 0.5) / SAMPLES - cy
          if (px * px + py * py <= r2) hits++
        }
      }
      if (hits >= SAMPLES / 2) ctx.fillRect(x, y, 1, 1, colorIndex)
    }
  }
}

function drawChrome(ctx) {
  const { solid } = ctx.pal
  ctx.fillRect(0, 0, ctx.width, ctx.height, solid.bg)
  // border
  ctx.fillRect(0, 0, ctx.width - 1, 1, solid.border)
  ctx.fillRect(0, ctx.height - 2, ctx.width - 1, 1, solid.border)
  ctx.fillRect(0, 0, 1, ctx.height - 1, solid.border)
  ctx.fillRect(ctx.width - 2, 0, 1, ctx.height - 1, solid.border)
  // title bar
  ctx.fillRect(0, 0, ctx.width, TITLEBAR_H, solid.titlebar)
  const dotY = Math.floor(TITLEBAR_H / 2)
  const dots = [solid.red, solid.yellow, solid.dotGreen]
  for (let i = 0; i < 3; i++) drawDot(ctx, 12 + i * 16, dotY, 5, dots[i])
  const title = 'shakhbozms@github — zsh — 80x24'
  const titleY = Math.floor((TITLEBAR_H - CELL_HEIGHT) / 2)
  drawText(ctx, title, Math.floor((ctx.width - textWidth(title)) / 2), titleY, 'dim', 'titlebar')
  ctx.fillRect(0, TITLEBAR_H, ctx.width, 1, solid.border)
}

function linesFor(now) {
  return COMMANDS.map((cmd) => ({ cmd, output: cmd.outputFn ? cmd.outputFn(now) : cmd.output }))
}

function heightFor(blocks) {
  const lineCount = blocks.reduce((acc, b) => acc + 1 + b.output.length, 0)
  return PAD_TOP + lineCount * (CELL_H + LINE_GAP) + 8
}

function promptWidth(cmd) {
  return textWidth(cmd.prompt) + textWidth(cmd.path) + CELL_W
}

// Small GIF writer: global palette, one full first frame, then frames that
// only cover the rectangle that changed.
function createGifWriter(width, height, pal) {
  const stream = createStream(64 * 1024)
  const accum = new Uint8Array(256)
  const htab = new Int32Array(5003)
  const codetab = new Int32Array(5003)
  const u16 = (n) => {
    stream.writeByte(n & 0xff)
    stream.writeByte((n >> 8) & 0xff)
  }

  for (const c of 'GIF89a') stream.writeByte(c.charCodeAt(0))
  u16(width)
  u16(height)
  stream.writeByte(0x80 | ((pal.bits - 1) << 4) | (pal.bits - 1))
  stream.writeByte(0)
  stream.writeByte(0)
  for (const [r, g, b] of pal.colors) {
    stream.writeByte(r)
    stream.writeByte(g)
    stream.writeByte(b)
  }
  // loop forever
  stream.writeByte(0x21)
  stream.writeByte(0xff)
  stream.writeByte(11)
  for (const c of 'NETSCAPE2.0') stream.writeByte(c.charCodeAt(0))
  stream.writeByte(3)
  stream.writeByte(1)
  u16(0)
  stream.writeByte(0)

  const delay = Math.round(FRAME_DELAY_MS / 10)
  let pending = null // { x0, y0, w, h, sub, frames }

  function copyRect(canvas, x0, y0, x1, y1) {
    const w = x1 - x0
    const h = y1 - y0
    const sub = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) {
      const start = (y0 + y) * canvas.width + x0
      sub.set(canvas.pixels.subarray(start, start + w), y * w)
    }
    return { x0, y0, w, h, sub, frames: 1 }
  }

  function writeRect({ x0, y0, w, h, sub, frames }) {
    // graphic control extension: disposal 1 (leave in place), delay
    stream.writeByte(0x21)
    stream.writeByte(0xf9)
    stream.writeByte(4)
    stream.writeByte(1 << 2)
    u16(delay * frames)
    stream.writeByte(0)
    stream.writeByte(0)
    // image descriptor with offset
    stream.writeByte(0x2c)
    u16(x0)
    u16(y0)
    u16(w)
    u16(h)
    stream.writeByte(0)
    lzwEncode(w, h, sub, Math.max(2, pal.bits), stream, accum, htab, codetab)
  }

  return {
    frame(canvas, rect) {
      const [x0, y0, x1, y1] = rect
        ? [
            Math.max(0, rect[0]),
            Math.max(0, rect[1]),
            Math.min(canvas.width, rect[2]),
            Math.min(canvas.height, rect[3])
          ]
        : [0, 0, canvas.width, canvas.height]
      if (x1 <= x0 || y1 <= y0) {
        // nothing changed: just hold the previous frame longer
        if (pending) pending.frames++
        return
      }
      if (pending) writeRect(pending)
      // copy the region now, because the canvas keeps changing
      pending = copyRect(canvas, x0, y0, x1, y1)
    },
    finish() {
      if (pending) writeRect(pending)
      stream.writeByte(0x3b)
      return stream.bytesView()
    }
  }
}

export function buildPreviewGif(themeName = 'dark', now = new Date()) {
  const name = PALETTE[themeName] ? themeName : 'dark'
  const pal = paletteFor(name, PALETTE[name])
  const width = 920
  const blocks = linesFor(now)
  const height = heightFor(blocks)
  const ctx = makeCanvas(width, height, pal)
  const gif = createGifWriter(width, height, pal)

  // Lay out every line, same as before.
  const yLines = []
  for (const { cmd, output } of blocks) {
    yLines.push({ type: 'command-prompt', cmd })
    for (const line of output) yLines.push({ type: 'response', text: line })
  }
  let cursorY = PAD_TOP
  for (const ln of yLines) {
    ln.y = cursorY
    cursorY += CELL_H + LINE_GAP
  }

  drawChrome(ctx)

  let frameNo = 0
  let cursor = null // { x, y } of the cursor currently on the canvas
  const rectOf = (x, y) => [x, y, x + 2, y + CELL_H]
  const union = (a, b) =>
    !a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]

  // Emit one animation frame. `dirty` is the area drawn for this frame;
  // the cursor (2px bar that blinks on even frames) is handled here.
  function emit(dirty, cursorX, cursorLineY) {
    let rect = dirty
    if (cursor) {
      ctx.fillRect(cursor.x, cursor.y, 2, CELL_H, pal.solid.bg)
      rect = union(rect, rectOf(cursor.x, cursor.y))
      cursor = null
      if (dirty) redrawDirty(dirty) // text under the old cursor
    }
    if (frameNo % 2 === 0) {
      ctx.fillRect(cursorX, cursorLineY, 2, CELL_H, pal.solid.fg)
      cursor = { x: cursorX, y: cursorLineY }
      rect = union(rect, rectOf(cursorX, cursorLineY))
    }
    gif.frame(ctx, frameNo === 0 ? null : rect || [0, 0, 0, 0])
    frameNo++
  }
  let redrawDirty = () => {}

  function drawCommandLine(cmd, typed, y) {
    const promptEndX = PAD_X + textWidth(cmd.prompt)
    drawText(ctx, cmd.prompt, PAD_X, y, 'green', 'bg')
    drawText(ctx, cmd.path, promptEndX, y, 'accent', 'bg')
    const cmdStartX = promptEndX + textWidth(cmd.path) + CELL_W
    drawText(ctx, typed, cmdStartX, y, 'fg', 'bg')
    return cmdStartX + textWidth(typed)
  }

  for (let i = 0; i < yLines.length; i++) {
    const line = yLines[i]
    if (line.type === 'command-prompt') {
      const cmd = line.cmd
      const startX = PAD_X + promptWidth(cmd)
      for (let typed = 0; typed <= cmd.cmd.length; typed++) {
        for (let s = 0; s < TYPE_STEP_FRAMES; s++) {
          let dirty = null
          if (s === 0) {
            // prompt (first time) and the newly typed character
            const x = drawCommandLine(cmd, cmd.cmd.substring(0, typed), line.y)
            dirty = typed === 0 ? [PAD_X, line.y, x + CELL_W, line.y + CELL_H] : [x - CELL_W, line.y, x, line.y + CELL_H]
            redrawDirty = () => drawCommandLine(cmd, cmd.cmd.substring(0, typed), line.y)
          }
          emit(dirty, startX + textWidth(cmd.cmd.substring(0, typed)), line.y)
        }
      }
      const endX = startX + textWidth(cmd.cmd)
      for (let r = 0; r < READ_STEP_FRAMES; r++) emit(null, endX, line.y)
    } else {
      drawText(ctx, line.text, PAD_X, line.y, 'dim', 'bg')
      redrawDirty = () => drawText(ctx, line.text, PAD_X, line.y, 'dim', 'bg')
      emit([PAD_X, line.y, PAD_X + textWidth(line.text), line.y + CELL_H], PAD_X + textWidth(line.text) + 1, line.y)
    }
  }

  // Freeze: everything on screen, cursor blinking at the end of the last line.
  const last = yLines[yLines.length - 1]
  const lastX = PAD_X + textWidth(last.text || '') + 1
  redrawDirty = () => {}
  for (let i = 0; i < FREEZE_STEP_FRAMES; i++) {
    // keep the old blink pattern (on for even i)
    frameNo = i % 2 === 0 ? 0 : 1
    if (i === 0 && cursor) {
      ctx.fillRect(cursor.x, cursor.y, 2, CELL_H, pal.solid.bg)
      const old = rectOf(cursor.x, cursor.y)
      cursor = null
      ctx.fillRect(lastX, last.y, 2, CELL_H, pal.solid.fg)
      cursor = { x: lastX, y: last.y }
      gif.frame(ctx, union(old, rectOf(lastX, last.y)))
      continue
    }
    if (frameNo === 0) {
      ctx.fillRect(lastX, last.y, 2, CELL_H, pal.solid.fg)
      cursor = { x: lastX, y: last.y }
    } else {
      ctx.fillRect(lastX, last.y, 2, CELL_H, pal.solid.bg)
      cursor = null
    }
    gif.frame(ctx, rectOf(lastX, last.y))
  }

  return gif.finish()
}
