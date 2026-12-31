// Derives everything the 3D stage renders from the configurator's selection.
// Pure data: the scene components only read the returned spec.

const STOCK_RIM_SIZE = 17
const STOCK_RIM = { spokes: 5, rimHex: '#8d97a5' }
const STOCK_CALIPER = '#9aa1a9'

// Rim finish / spoke count per wheel SKU. Unmatched wheels keep the stock rim.
const RIM_STYLES = [
  { match: /te37|volk/i, spokes: 6, rimHex: '#c9903f' }, // bronze
  { match: /rpf1|enkei/i, spokes: 6, rimHex: '#c6ccd4' }, // silver
  { match: /meister|work/i, spokes: 5, rimHex: '#d9c26a' }, // gold
  { match: /watanabe|8-spoke/i, spokes: 8, rimHex: '#ccd2da' },
  { match: /bbs\s*lm/i, spokes: 12, rimHex: '#b3bcc8' },
  { match: /fi-r|advan/i, spokes: 10, rimHex: '#242a33' }, // matte black
]

const CALIPER_COLOURS = [
  { match: /brembo/i, hex: '#d81f26' },
  { match: /gold/i, hex: '#e0b64a' },
  { match: /lime|acid/i, hex: '#c6ff2e' },
]

const AERO = /wing|spoiler|aero|splitter|skirt|body kit/i
const EXHAUST = /exhaust/i
const SUSPENSION = /coilover|suspension|spring|damper|lowering/i
const BRAKES = /brake|caliper/i

const latest = (parts, test) => [...parts].reverse().find(test)

export function getStageSpec(parts = [], vehicle = null, paintHex = null) {
  const list = parts.filter(Boolean)

  const paint = latest(list, (part) => part.paintHex || part.swatch)
  const wheels = latest(list, (part) => part.categoryId === 104)
  const aero = list.find((part) => AERO.test(part.name ?? ''))
  const exhaust = list.find((part) => EXHAUST.test(part.name ?? ''))
  const suspension = list.find((part) => SUSPENSION.test(part.name ?? ''))
  const brakes = list.find((part) => BRAKES.test(part.name ?? ''))

  const wheelName = wheels?.name ?? ''
  const rimStyle = RIM_STYLES.find((style) => style.match.test(wheelName)) ?? STOCK_RIM
  const rimSize = Number(wheelName.match(/(\d{2})[- ]inch/i)?.[1] ?? STOCK_RIM_SIZE)
  const caliper = CALIPER_COLOURS.find((style) => style.match.test(brakes?.name ?? ''))

  return {
    // Paint upgrade first, then the chassis' factory colour.
    bodyHex: paintHex || paint?.paintHex || paint?.swatch || vehicle?.defaultPaintHex || '#00f0ff',
    paintName: paint?.name ?? null,
    aero: Boolean(aero),
    exhaust: exhaust ? 'titanium' : 'stock',
    slammed: Boolean(suspension),
    rideHeight: suspension ? 0.085 : 0,
    wheel: { spokes: rimStyle.spokes, rimHex: rimStyle.rimHex, rimSize },
    caliperHex: caliper?.hex ?? STOCK_CALIPER,
    wheelName: wheels?.name ?? null,
  }
}
