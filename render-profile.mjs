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

// The phone layouts crop and scale the same portrait. Keep the outlines
// and the shoulder and wrist joints in the original desktop coordinates.
function owlLayout(width) {
  const [x, y, sx, sy] = {
    1487: [0, 0, 1, 1],
    1080: [-98.92, 18.03, .882, .88375],
    540: [-49.39, 9.02, .44085, .44183]
  }[width] || []
  if (!sx) throw new Error('Unknown owl layout')
  const pivot = (u, v) => `${(x + sx * u).toFixed(2)} ${(y + sy * v).toFixed(2)}`
  return {
    placement: sx === 1 ? 'scale(1)' : `translate(${x} ${y}) scale(${sx} ${sy})`,
    shoulder: pivot(447, 210),
    wrist: pivot(378, 311),
    bottom: y + sy * 478
  }
}

// Keep the barn owl's dark eyes and pale plumage on light pages.
function owlPortrait(width, height, content) {
  const { placement } = owlLayout(width)
  return `
    <style>
      #lettering { mask: url(#surround) }
      @media (prefers-color-scheme: dark) {
        #lettering { mask: none }
        #portrait { display: none }
      }
    </style>
    <filter id="soft"><feGaussianBlur stdDeviation="2.1"/></filter>
    <path id="owl" filter="url(#soft)" d="M276 478
      Q285 443 310 394 L292 417 L303 383 L290 398
      Q291 357 312 316 L297 328 L304 311 L290 326
      Q309 284 349 245 L331 257 Q355 221 395 198
      Q450 143 474 88 C490 45 527 32 581 48
      C646 65 661 97 665 151 Q669 190 645 239
      C630 298 643 341 600 406 L480 471 Z"/>
    <linearGradient id="plumage" gradientUnits="userSpaceOnUse" x1="427" y1="243" x2="469" y2="428">
      <stop stop-color="white"/>
      <stop offset=".32" stop-color="white" stop-opacity=".88"/>
      <stop offset=".7" stop-color="white" stop-opacity=".32"/>
      <stop offset=".88" stop-color="white" stop-opacity=".07"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    <mask id="surround" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
      <rect width="100%" height="100%" fill="white"/>
      <use xlink:href="#owl" transform="${placement}" fill="black" stroke="black" stroke-width="8"/>
    </mask>
    <mask id="plumes" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
      <use xlink:href="#owl" transform="${placement}" fill="url(#plumage)"/>
    </mask>
    <filter id="shading" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.213 -.715 -.072 1 0"/>
      <feComponentTransfer>
        <feFuncA type="table" tableValues="0 .11 .22 .34 .46 .57 .69 .82 1"/>
      </feComponentTransfer>
    </filter>
    <g id="scene">
    ${content}
    </g>`
}

// Rotate the folded wing at the shoulder. The long primary feathers move
// with it and fan slightly at the wrist, trailing the shoulder on each lift.
function owlWing(width, height, layers) {
  const { placement, shoulder, wrist, bottom } = owlLayout(width)
  function rotate(pivot, times, angles) {
    const values = angles.map(angle => `${angle} ${pivot}`).join(';')
    const easing = angles.slice(1).map(() => '.42 0 .58 1').join(';')
    return `<animateTransform attributeName="transform" type="rotate" dur="8s" repeatCount="indefinite"
        calcMode="spline" keyTimes="${times}" keySplines="${easing}" values="${values}"/>`
  }
  // Temporarily store ink coverage in opaque gray so overlapping feather
  // layers replace the resting wing without doubling the ink. Convert the
  // result back to transparent ink before adding the airborne feathers.
  return `
  <defs>
    <filter id="inkDensity" color-interpolation-filters="sRGB">
      <feColorMatrix values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1"/>
    </filter>
    <filter id="transparent" color-interpolation-filters="sRGB">
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/>
    </filter>
    <filter id="blend"><feGaussianBlur stdDeviation="7"/></filter>
    <mask id="wing">
      <path transform="${placement}" fill="white" filter="url(#blend)" d="M140 112 H350
        Q379 195 447 203 C493 236 520 293 476 368 L405 535 H140 Z"/>
    </mask>
    <mask id="primaries">
      <path transform="${placement}" fill="white" filter="url(#blend)" d="M140 310
        Q296 355 378 311 Q422 286 439 312 L404 535 H140 Z"/>
    </mask>
    <g id="perched">${layers}
    </g>
    <clipPath id="aboveRule"><rect width="${width}" height="${bottom}"/></clipPath>
    <g id="wingTexture" filter="url(#inkDensity)">
      <use xlink:href="#perched" clip-path="url(#aboveRule)"/>
    </g>
  </defs>
  <g filter="url(#transparent)">
    <use xlink:href="#perched" filter="url(#inkDensity)"/>
    <g clip-path="url(#aboveRule)">
      <g>
        ${rotate(shoulder, '0;.13;.29;.39;.54;.68;.79;.86;1', [0, 8, 1, 3, 0, 7, 3, 5, 0])}
        <use xlink:href="#wingTexture" mask="url(#wing)"/>
        <g>
          ${rotate(wrist, '0;.16;.32;.42;.56;.71;.81;.89;1', [0, 4, -.6, 1.5, 0, 3, .5, 2.5, 0])}
          <use xlink:href="#wingTexture" mask="url(#primaries)"/>
        </g>
      </g>
    </g>
  </g>`
}

// The original loop adds feathers and dust to the still. In both themes
// isolate that difference before applying ink, so the portrait's mask and
// reversed shading never cut through a feather as it leaves the shoulder.
function owlFeathers(width, height, film) {
  // Limit the blend to the moving portion. The compact layout uses a
  // half-size phone still, so resampling can leave specks around the type.
  const [right, bottom] = width === 1487 ? [410, height] : [width / 4, height * .54]
  return `
  <style>
    @media (prefers-color-scheme: dark) {
      #banner { filter: invert(1) }
    }
  </style>
  <filter id="feathers" filterUnits="userSpaceOnUse" x="0" y="0"
          width="${right}" height="${bottom}" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .213 .715 .072 0 0"/>
    <feComponentTransfer>
      <feFuncA type="gamma" exponent=".72"/>
    </feComponentTransfer>
  </filter>
  <g id="flight" filter="url(#feathers)" style="isolation: isolate">
    ${film}
    <use id="rest" xlink:href="#scene" style="mix-blend-mode: difference"/>
  </g>`
}

// The moths move in the film, but the eclipse stays centered. On light
// pages, drift its core over the same eight seconds as the film. Blend the
// rim into the corona before converting the composite to transparent ink.
function eclipse(width, height, content) {
  const rx = width / 144
  const ry = rx * 0.625
  return `<style>
      @media (prefers-color-scheme: dark), (prefers-reduced-motion: reduce) {
        #moon { display: none }
      }
    </style>
    <radialGradient id="corona" gradientUnits="userSpaceOnUse" cx="${width / 2}" cy="${height / 2}" r="${width / 9}">
      <stop offset=".69" stop-color="white"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>
    <mask id="core" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
      <rect width="100%" height="100%" fill="url(#corona)"/>
    </mask>
    <g id="film">
    ${content}
    </g>
    <g id="moon">
      <animateMotion dur="8s" repeatCount="indefinite" path="M -${rx} 0 A ${rx} ${ry} 0 1 1 ${rx} 0 A ${rx} ${ry} 0 1 1 -${rx} 0 Z"/>
      <use xlink:href="#film" mask="url(#core)"/>
    </g>`
}

function render(name, width, height, content, alpha = artwork) {
  const ribbon = alpha === logos
  const owl = name === 'stamp' || name.startsWith('stamp-')
  const still = {
    'stamp-loop': 'stamp.webp',
    'stamp-loop-phone': 'stamp-phone.webp',
    'stamp-compact-phone': 'stamp-phone.webp'
  }[name]
  const portrait = still ? image(readFileSync(new URL(still, hub)), width, height) : content
  if (name === 'sun-loop' || name === 'sun-loop-phone') content = eclipse(width, height, content)
  let layers = owl ? `
  <use id="lettering" xlink:href="#scene" filter="url(#print)"/>
  <use id="portrait" xlink:href="#scene" filter="url(#shading)" mask="url(#plumes)"/>` : `
  <g filter="url(#print)"${ribbon ? ' mask="url(#fade)"' : ''}>
    ${content}
  </g>`
  if (still) layers = `
  <g id="banner">${owlWing(width, height, layers)}${owlFeathers(width, height, content)}
  </g>`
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
    </mask>` : ''}${owl ? owlPortrait(width, height, portrait) : ''}
  </defs>${layers}
</svg>
`
  // Give the articulated owl its own URLs, distinct from the cached feather-only loops.
  const asset = still ? name.replace('stamp-', 'stamp-wing-') : name
  writeFileSync(new URL(asset + '.svg', output), svg)
}

function image(webp, width, height) {
  return `<image width="${width}" height="${height}" xlink:href="data:image/webp;base64,${webp.toString('base64')}"/>`
}

for (const file of readdirSync(hub)) {
  if (!file.endsWith('.webp') || file.startsWith('ribbon')) continue
  const webp = readFileSync(new URL(file, hub))
  const [width, height] = dimensions(webp)
  render(file.slice(0, -5), width, height, image(webp, width, height))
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
