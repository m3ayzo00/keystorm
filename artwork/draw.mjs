/**
 * Draws all covers (600 x 900) and banners (1600 x 640) and saves them as WebP files
 * in backend/public/media. Run it with: npm install && npm run draw [part of a slug]
 */
import { readFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { banners, covers } from './covers.mjs'
import { blur, scenes } from './scenes.mjs'

const output = path.resolve(import.meta.dirname, '../backend/public/media')
const only = process.argv[2]

const fonts = [
  ['Press Start 2P', 'press-start-2p', 400], ['Orbitron', 'orbitron', 900], ['Cinzel', 'cinzel', 800], ['Anton', 'anton', 400],
  ['Uncial Antiqua', 'uncial-antiqua', 400], ['Fredoka', 'fredoka', 700], ['Oswald', 'oswald', 700], ['Bangers', 'bangers', 400],
  ['Russo One', 'russo-one', 400], ['Audiowide', 'audiowide', 400], ['Black Ops One', 'black-ops-one', 400],
  ['Metropolis', 'metropolis', 700], ['Metropolis', 'metropolis', 800], ['Metropolis', 'metropolis', 900],
]
const fontCss = fonts.flatMap(([family, name, weight]) => ['latin', 'latin-ext'].map((subset) => {
  try {
    const file = readFileSync(path.resolve(import.meta.dirname, `node_modules/@fontsource/${name}/files/${name}-${subset}-${weight}-normal.woff2`))
    const unicode = subset === 'latin' ? 'U+0000-00FF, U+2000-206F, U+20AC' : 'U+0100-02AF'
    return `@font-face{font-family:"${family}";font-weight:${weight};unicode-range:${unicode};src:url(data:font/woff2;base64,${file.toString('base64')})}`
  } catch { return '' }
})).join('')

/** Random numbers that depend only on the slug, so the same cover comes out every time. */
function randomFor(slug) {
  let state = [...slug].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261) >>> 0
  return (min, max) => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min)
  }
}

function picture({ slug, scene, palette: p, value = '' }, w, h, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>${blur('tiny', 4)}${blur('soft', 14)}${blur('big', 46)}
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".38" stop-color="${p.sky[1]}"/><stop offset=".66" stop-color="${p.sky[2]}"/></linearGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".52" stop-color="#07040f" stop-opacity="0"/><stop offset=".86" stop-color="#07040f" stop-opacity=".82"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#sky)"/>${scenes[scene]({ w, h, p, r: randomFor(slug), value })}${extra}</svg>`
}

/** Splits the last third into title lines and makes every line as wide as the cover allows. */
function title({ lines, font, palette: p }) {
  return `<rect width="600" height="900" fill="url(#shade)"/>
    <g id="title" font-family="'${font}'" font-weight="${{ Orbitron: 900, Cinzel: 800, Fredoka: 700, Oswald: 700, Metropolis: 900 }[font] ?? 400}" text-anchor="middle" fill="#fff" data-accent="${p.accent}">
    ${lines.map((line) => `<text x="300">${line}</text>`).join('')}</g>`
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })

async function draw(folder, item, w, h, withTitle) {
  mkdirSync(path.join(output, folder), { recursive: true })
  await page.setContent(`<style>${fontCss}*{margin:0}svg{display:block}</style>${picture(item, w, h, withTitle ? title(item) : '')}`)
  await page.evaluate(async () => {
    await Promise.all([...document.fonts].map((font) => font.load().catch(() => {})))
    const group = document.querySelector('#title')
    if (!group) return
    const texts = [...group.children]
    const sizes = texts.map((text) => {
      text.setAttribute('font-size', 100)
      return Math.min(112, (100 * 470) / text.getComputedTextLength())
    })
    // Lines of similar length look better in one size.
    const smallest = Math.min(...sizes)
    let y = 800
    for (let i = texts.length - 1; i >= 0; i--) {
      const size = Math.min(sizes[i], smallest * 1.45)
      texts[i].setAttribute('font-size', size)
      texts[i].setAttribute('y', y)
      if (i === texts.length - 1 && texts.length > 1) texts[i].setAttribute('fill', group.dataset.accent)
      texts[i].style.cssText = 'paint-order:stroke;stroke:rgba(7,4,15,.55);stroke-width:10px;stroke-linejoin:round'
      y -= size * 1.02 + 4
    }
  })
  const png = await page.locator('svg').first().screenshot()
  await sharp(png).webp({ quality: 80 }).toFile(path.join(output, folder, `${item.slug}.webp`))
}

for (const cover of covers.filter((c) => !only || c.slug.includes(only))) await draw('covers', cover, 600, 900, true)
for (const banner of banners.filter((b) => !only || b.slug.includes(only))) await draw('banners', banner, 1600, 640, false)
await browser.close()
console.log(`Saved to ${output}`)
