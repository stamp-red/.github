// Run with Node.js from any directory. GitHub serves SVGs as standalone
// images, so each one embeds its original artwork rather than linking to it.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const hub = new URL('./profile/hub/', import.meta.url)
const output = new URL('ink/', hub)
mkdirSync(output, { recursive: true })

function dimensions(webp) {
  switch (webp.toString('ascii', 12, 16)) {
    case 'VP8X':
      return [webp.readUIntLE(24, 3) + 1, webp.readUIntLE(27, 3) + 1]
    case 'VP8L': {
      const size = webp.readUInt32LE(21)
      return [(size & 16383) + 1, ((size >>> 14) & 16383) + 1]
    }
    case 'VP8 ':
      return [webp.readUInt16LE(26) & 16383, webp.readUInt16LE(28) & 16383]
    default:
      throw new Error('Unrecognized WebP header')
  }
}

// Map brightness to opacity after the browser composites each animation
// frame. Trim the compression noise near black and bring ivory up to white.
const artwork = '0.225 0.754 0.077 0 -0.024'
// The ribbon's logos have the opposite polarity, printed on white.
const logos = '-0.225 -0.754 -0.077 1.03 0'

function render(name, width, height, content, alpha = artwork) {
  const ribbon = alpha === logos
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    #ink { flood-color: black }
    @media (prefers-color-scheme: dark) { #ink { flood-color: white } }
  </style>
  <defs>
    <filter id="print" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${alpha}" result="coverage"/>
      <feFlood id="ink"/>
      <feComposite in2="coverage" operator="in" result="base"/>${ribbon ? `
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2 -2 0 -0.08 0" result="accent"/>
      <feFlood flood-color="#c52835"/>
      <feComposite in2="accent" operator="in"/>
      <feComposite in2="base" operator="over"/>` : ''}
    </filter>${ribbon ? `
    <linearGradient id="edges">
      <stop stop-color="white" stop-opacity="0"/>
      <stop offset=".05" stop-color="white"/>
      <stop offset=".95" stop-color="white"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
      <rect width="${width}" height="${height}" fill="url(#edges)"/>
    </mask>` : ''}
  </defs>
  <g filter="url(#print)"${ribbon ? ' mask="url(#fade)"' : ''}>
    ${content}
  </g>
</svg>
`
  writeFileSync(new URL(name + '.svg', output), svg)
}

for (const file of readdirSync(hub)) {
  if (!file.endsWith('.webp') || file.startsWith('ribbon')) continue
  const webp = readFileSync(new URL(file, hub))
  const [width, height] = dimensions(webp)
  render(file.slice(0, -5), width, height,
    `<image width="${width}" height="${height}" xlink:href="data:image/webp;base64,${webp.toString('base64')}"/>`)
}

// Keep the original scrolling artwork and timing. For reduced motion,
// include only the logos that are visible at the start of the loop.
for (const suffix of ['', '-phone']) {
  const source = readFileSync(new URL(`ribbon-loop${suffix}.svg`, hub), 'utf8').replaceAll('\r\n', '\n')
  const [, width, height] = source.match(/viewBox="0 0 (\d+) (\d+)"/)
  const images = source.match(/<image [^>]+\/>/g)
  const motion = source.match(/<animateTransform [^>]+\/>/)[0]
  const repeat = source.match(/<use xlink:href="#roll" x="\d+"\/>/)[0]
  const visible = images.filter(tag => Number(tag.match(/ x="([\d.]+)"/)[1]) < Number(width))
  render('ribbon' + suffix, width, height, visible.join('\n    '), logos)
  render('ribbon-loop' + suffix, width, height, `<defs><g id="roll">
      ${images.join('\n      ')}
    </g></defs>
    <g>
      ${motion}
      <use xlink:href="#roll"/>
      ${repeat}
    </g>`, logos)
}
