/**
 * Landscape scenes drawn with SVG shapes. Every scene gets the same helper object:
 *   w, h   size of the picture
 *   p      palette: { sky: [top, middle, bottom], far, mid, near, glow, accent }
 *   r      random number helper, r(min, max). It always gives the same picture for the same title.
 */

const range = (n) => Array.from({ length: n }, (_, i) => i)

export const blur = (id, amount) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${amount}"/></filter>`

function sun({ w, h, p }, x, y, size) {
  return `<circle cx="${w * x}" cy="${h * y}" r="${h * size * 2.4}" fill="${p.glow}" opacity=".35" filter="url(#big)"/>
    <circle cx="${w * x}" cy="${h * y}" r="${h * size}" fill="${p.glow}"/>
    <circle cx="${w * x}" cy="${h * y}" r="${h * size}" fill="#fff" opacity=".35" filter="url(#soft)"/>`
}

function stars({ w, h, r }, count, maxY = 0.6) {
  return range(count).map(() => `<circle cx="${r(0, w)}" cy="${r(0, h * maxY)}" r="${r(0.6, 2.4)}" fill="#fff" opacity="${r(0.25, 0.95)}"/>`).join('')
}

/** A jagged mountain line. Small steps make it look like rock instead of a triangle. */
function ridge({ w, h, r }, base, height, color, opacity = 1, peaks = 4) {
  const steps = 60
  const phase = r(0, 6)
  const points = range(steps + 1).map((i) => {
    const t = i / steps
    const big = Math.abs(Math.sin(t * Math.PI * peaks * 0.5 + phase))
    const detail = Math.abs(Math.sin(t * Math.PI * peaks * 1.7 + phase * 2)) * 0.35
    return `${(t * w).toFixed(1)},${(h * (base - height * (big * 0.8 + detail)) + r(-5, 5)).toFixed(1)}`
  })
  return `<polygon points="0,${h} ${points.join(' ')} ${w},${h}" fill="${color}" opacity="${opacity}"/>`
}

const mist = ({ w, h, p }, y, opacity = 0.35) => `<ellipse cx="${w / 2}" cy="${h * y}" rx="${w * 0.9}" ry="${h * 0.05}" fill="${p.glow}" opacity="${opacity}" filter="url(#big)"/>`

function rays({ w, h, p, r }, x, y, count = 9) {
  return `<g filter="url(#soft)" opacity=".3">${range(count).map((i) => {
    const angle = (i / count) * Math.PI * 2 + r(-0.1, 0.1)
    const spread = 0.07
    const far = w + h
    return `<polygon fill="${p.glow}" points="${w * x},${h * y} ${w * x + Math.cos(angle) * far},${h * y + Math.sin(angle) * far} ${w * x + Math.cos(angle + spread) * far},${h * y + Math.sin(angle + spread) * far}"/>`
  }).join('')}</g>`
}

function sparks({ w, h, p, r }, count, from = 0.2, to = 0.9) {
  return range(count).map(() => `<circle cx="${r(0, w)}" cy="${r(h * from, h * to)}" r="${r(1, 5)}" fill="${p.accent}" opacity="${r(0.3, 1)}" ${r(0, 1) > 0.6 ? 'filter="url(#tiny)"' : ''}/>`).join('')
}

function pine(x, y, size, color) {
  return `<g transform="translate(${x} ${y}) scale(${size})" fill="${color}"><polygon points="0,-100 24,-52 13,-54 32,-18 18,-20 40,20 -40,20 -18,-20 -32,-18 -13,-54 -24,-52"/><rect x="-5" y="18" width="10" height="26"/></g>`
}

/** A person seen from behind with a cloak. `weapon` is an optional extra shape. */
function hero(x, y, size, color, weapon = '') {
  return `<g transform="translate(${x} ${y}) scale(${size})" fill="${color}">
    <path d="M0-96c9 0 15 7 15 16 0 7-3 12-7 15 14 4 22 14 25 32 4 24 9 44 16 60-9 5-19 3-24-1l-3 16h-8l-3-13h-9l-3 13h-8l-3-15c-8 5-20 6-29 0 9-18 13-38 16-60 3-18 11-28 25-32-4-3-7-8-7-15 0-9 6-16 15-16z"/>${weapon}</g>`
}
const sword = '<path d="M30-30l6-3 44 84-7 4z"/><path d="M28-22l18-10 3 5-18 10z"/>'

export const scenes = {
  city(c) {
    const { w, h, p, r } = c
    const layer = (base, min, max, color, windows) => {
      let x = -20
      let out = ''
      while (x < w) {
        const bw = r(w * 0.05, w * 0.12) * (w > h ? 0.6 : 1)
        const bh = r(h * min, h * max)
        out += `<rect x="${x}" y="${h * base - bh}" width="${bw}" height="${h}" fill="${color}"/>`
        if (r(0, 1) > 0.55) out += `<rect x="${x + bw / 2 - 2}" y="${h * base - bh - 46}" width="4" height="50" fill="${color}"/>`
        if (windows) for (let wy = h * base - bh + 14; wy < h * 0.9; wy += 17) for (let wx = x + 8; wx < x + bw - 10; wx += 14) if (r(0, 1) > 0.62) out += `<rect x="${wx}" y="${wy}" width="7" height="8" fill="${r(0, 1) > 0.5 ? p.accent : p.glow}" opacity="${r(0.3, 0.95)}"/>`
        x += bw + r(-6, 10)
      }
      return out
    }
    const signs = range(6).map(() => `<rect x="${r(0, w * 0.92)}" y="${r(h * 0.42, h * 0.66)}" width="${r(10, 20)}" height="${r(50, 120)}" rx="3" fill="${r(0, 1) > 0.5 ? p.accent : p.glow}" filter="url(#tiny)" opacity=".9"/>`).join('')
    return stars(c, 50, 0.35) + sun(c, 0.5, 0.36, 0.14) + range(9).map((i) => `<rect x="0" y="${h * (0.33 + i * 0.022)}" width="${w}" height="${2 + i}" fill="${p.sky[1]}" opacity=".75"/>`).join('') +
      layer(0.62, 0.12, 0.34, p.far, false) + mist(c, 0.58) + layer(0.72, 0.12, 0.34, p.mid, true) + signs + layer(0.88, 0.08, 0.28, p.near, true)
  },

  mountains(c) {
    const { w, h, p } = c
    return stars(c, 90) + rays(c, 0.62, 0.24) + sun(c, 0.62, 0.24, 0.085) + ridge(c, 0.58, 0.22, p.far, 0.85, 5) + mist(c, 0.52) + ridge(c, 0.68, 0.17, p.mid, 1, 6) + mist(c, 0.66, 0.25) +
      ridge(c, 0.82, 0.12, p.near, 1, 3) + hero(w * 0.36, h * 0.66, h / 900 * 1.15, '#07040f', sword) + `<path d="M0 ${h * 0.72}Q${w * 0.36} ${h * 0.67} ${w * 0.6} ${h * 0.78}T${w} ${h * 0.8}V${h}H0z" fill="#07040f"/>` + sparks(c, 26)
  },

  castle(c) {
    const { w, h, p } = c
    const s = h / 900
    const tower = (x, y, tw, th) => `<rect x="${x - tw / 2}" y="${y - th}" width="${tw}" height="${th + 200}"/><polygon points="${x - tw * 0.72},${y - th} ${x},${y - th - tw * 1.7} ${x + tw * 0.72},${y - th}"/>`
    const light = (x, y) => `<rect x="${x - 4}" y="${y}" width="8" height="15" rx="4" fill="${p.accent}" filter="url(#tiny)"/><rect x="${x - 3}" y="${y}" width="6" height="13" rx="3" fill="#fff4c9"/>`
    const towers = [[-150, 120, 34], [-95, 200, 44], [-40, 150, 36], [10, 310, 58], [70, 190, 40], [120, 240, 46], [172, 110, 34]]
    return stars(c, 90) + sun(c, 0.3, 0.2, 0.07) + ridge(c, 0.56, 0.18, p.far, 0.8, 5) + mist(c, 0.55, 0.5) +
      `<g transform="translate(${w * 0.55} ${h * 0.63}) scale(${s})"><g fill="${p.near}">${towers.map(([x, th, tw]) => tower(x, 0, tw, th)).join('')}<rect x="-170" y="-60" width="362" height="260"/></g>${towers.map(([x, th]) => light(x, -th + 26) + light(x, -th + 70)).join('')}</g>` +
      ridge(c, 0.78, 0.1, p.mid, 1, 3) + mist(c, 0.72, 0.25) + ridge(c, 0.9, 0.1, '#07040f', 1, 4) + sparks(c, 22, 0.1, 0.7)
  },

  space(c) {
    const { w, h, p, r } = c
    const R = h * 0.21
    return `<ellipse cx="${w * 0.2}" cy="${h * 0.2}" rx="${w * 0.6}" ry="${h * 0.16}" fill="${p.mid}" opacity=".7" filter="url(#big)"/><ellipse cx="${w * 0.8}" cy="${h * 0.55}" rx="${w * 0.5}" ry="${h * 0.12}" fill="${p.accent}" opacity=".3" filter="url(#big)"/>` + stars(c, 220, 0.95) +
      `<circle cx="${w * 0.6}" cy="${h * 0.34}" r="${R * 1.3}" fill="${p.glow}" opacity=".3" filter="url(#big)"/>
      <defs><radialGradient id="planet" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="${p.glow}"/><stop offset=".45" stop-color="${p.far}"/><stop offset="1" stop-color="#05030d"/></radialGradient><clipPath id="disc"><circle cx="${w * 0.6}" cy="${h * 0.34}" r="${R}"/></clipPath></defs>
      <circle cx="${w * 0.6}" cy="${h * 0.34}" r="${R}" fill="url(#planet)"/><g clip-path="url(#disc)" opacity=".28">${range(7).map((i) => `<ellipse cx="${w * 0.6 + r(-40, 40)}" cy="${h * 0.34 - R + (i + 0.5) * R * 0.3}" rx="${R * 1.2}" ry="${r(4, 15)}" fill="${i % 2 ? p.accent : '#fff'}" transform="rotate(-18 ${w * 0.6} ${h * 0.34})"/>`).join('')}</g>
      <path d="M${w * 0.6 - R * 1.9} ${h * 0.34 + R * 0.62}A${R * 2} ${R * 0.42} -18 0 0 ${w * 0.6 + R * 1.9} ${h * 0.34 - R * 0.62}" fill="none" stroke="${p.accent}" stroke-width="${h * 0.012}" opacity=".85"/><path d="M${w * 0.6 - R * 1.75} ${h * 0.34 + R * 0.57}A${R * 1.85} ${R * 0.36} -18 0 0 ${w * 0.6 + R * 1.75} ${h * 0.34 - R * 0.57}" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>` +
      `<circle cx="${w * 0.16}" cy="${h * 0.15}" r="${h * 0.028}" fill="${p.accent}"/>` + ridge(c, 0.76, 0.1, p.mid, 1, 5) + ridge(c, 0.88, 0.1, '#07040f', 1, 3) + hero(w * 0.27, h * 0.745, h / 900 * 0.75, '#07040f')
  },

  blocks(c) {
    const { w, h, r } = c
    const s = Math.min(w, h) * 0.085
    const cube = (gx, gy, gz, top, left, right) => {
      const x = w * 0.5 + (gx - gy) * s
      const y = h * 0.5 + (gx + gy) * s * 0.5 - gz * s
      const speck = range(3).map(() => { const a = r(0.2, 0.8), b = r(0.2, 0.8); return `<rect x="${x + (a - b) * s}" y="${y + (a + b) * s * 0.5}" width="${s * 0.16}" height="${s * 0.09}" fill="#fff" opacity=".18"/>` }).join('')
      return `<polygon points="${x},${y} ${x + s},${y + s / 2} ${x},${y + s} ${x - s},${y + s / 2}" fill="${top}"/><polygon points="${x - s},${y + s / 2} ${x},${y + s} ${x},${y + s * 2} ${x - s},${y + s * 1.5}" fill="${left}"/><polygon points="${x + s},${y + s / 2} ${x},${y + s} ${x},${y + s * 2} ${x + s},${y + s * 1.5}" fill="${right}"/>${speck}`
    }
    const grass = ['#7ccf4a', '#7a5230', '#5c3c22'], stone = ['#a9afbd', '#747a8a', '#5a5f6e'], leaf = ['#4fa83a', '#3b832b', '#2c6620'], trunk = ['#a4753f', '#7a5227', '#5e3e1c'], water = ['#5cb7ff', '#2f7fd6', '#2566b3'], gem = ['#7ff5ff', '#37c3d9', '#2496ad']
    let out = `<rect x="${w * 0.7}" y="${h * 0.08}" width="${s * 1.5}" height="${s * 1.5}" fill="#fff3b0"/><rect x="${w * 0.7}" y="${h * 0.08}" width="${s * 1.5}" height="${s * 1.5}" fill="#fff3b0" filter="url(#big)" opacity=".8"/>` +
      range(7).map(() => `<rect x="${r(-40, w)}" y="${r(h * 0.06, h * 0.28)}" width="${r(70, 170)}" height="22" fill="#fff" opacity=".55"/>`).join('')
    const n = w > h ? 13 : 6
    for (let gx = -n; gx <= n; gx++) for (let gy = -n; gy <= n; gy++) {
      const hill = Math.max(0, Math.round(2.6 - Math.hypot(gx + 3, gy + 3) * 0.7))
      const isWater = gx - gy > 3 && gx + gy > 0 && gx < 6
      for (let gz = isWater ? -1 : 0; gz <= (isWater ? -1 : hill); gz++) out += cube(gx, gy, gz, ...(isWater ? water : gz >= 2 ? stone : grass))
      if (gx === 1 && gy === -1) { for (let t = 1; t <= 3; t++) out += cube(gx, gy, t, ...trunk); out += cube(gx - 1, gy, 4, ...leaf) + cube(gx, gy - 1, 4, ...leaf) + cube(gx, gy, 4, ...leaf) + cube(gx + 1, gy, 4, ...leaf) + cube(gx, gy + 1, 4, ...leaf) + cube(gx, gy, 5, ...leaf) }
      if ((gx === -2 && gy === 3) || (gx === 3 && gy === 3)) out += cube(gx, gy, 1, ...gem)
    }
    return out
  },

  road(c) {
    const { w, h, p, r } = c
    const y = h * 0.52
    const s = h / 900
    const car = `<g transform="translate(${w * 0.5} ${h * 0.63}) scale(${s * (w > h ? 1.5 : 1.1)})"><ellipse cx="0" cy="58" rx="150" ry="16" fill="#000" opacity=".6" filter="url(#tiny)"/><path d="M-120 45c-10-30-8-52 12-62l26-8c10-30 24-50 40-54 24-5 60-5 84 0 16 4 30 24 40 54l26 8c20 10 22 32 12 62z" fill="${p.accent}"/><path d="M-66-28c8-24 18-38 30-41 22-4 50-4 72 0 12 3 22 17 30 41z" fill="#0b0716"/><path d="M-120 20h240l-6 28h-228z" fill="#0b0716"/><path d="M-116 0h54l8 14h-66zM116 0H62l-8 14h66z" fill="#ff3b4e"/><path d="M-116 0h54l8 14h-66zM116 0H62l-8 14h66z" fill="#ff3b4e" filter="url(#soft)"/><path d="M-100-86h200l8 10h-216z" fill="#0b0716"/><rect x="-112" y="44" width="38" height="24" rx="6" fill="#05030a"/><rect x="74" y="44" width="38" height="24" rx="6" fill="#05030a"/></g>`
    return stars(c, 30, 0.25) + rays(c, 0.5, 0.42, 13) + sun(c, 0.5, 0.42, 0.12) + ridge(c, 0.53, 0.13, p.far, 0.9, 6) + ridge(c, 0.55, 0.06, p.mid, 1, 9) +
      `<rect x="0" y="${y}" width="${w}" height="${h}" fill="${p.near}"/><polygon points="${w * 0.48},${y} ${w * 0.52},${y} ${w * 1.25},${h} ${w * -0.25},${h}" fill="#17131f"/><polygon points="${w * 0.476},${y} ${w * 0.482},${y} ${w * -0.17},${h} ${w * -0.3},${h}" fill="${p.glow}" opacity=".85"/><polygon points="${w * 0.518},${y} ${w * 0.524},${y} ${w * 1.3},${h} ${w * 1.17},${h}" fill="${p.glow}" opacity=".85"/>` +
      range(7).map((i) => { const t = (i + 0.2) / 7, a = y + (h - y) * t ** 2, b = y + (h - y) * (t + 0.06) ** 2; return `<polygon points="${w * 0.5 - 2 - 14 * t ** 2},${a} ${w * 0.5 + 2 + 14 * t ** 2},${a} ${w * 0.5 + 3 + 20 * t ** 2},${b} ${w * 0.5 - 3 - 20 * t ** 2},${b}" fill="#fff" opacity=".8"/>` }).join('') +
      range(26).map(() => { const side = r(0, 1) > 0.5 ? 1 : -1, len = r(50, 200), yy = r(y, h * 0.92), x = w * 0.5 + side * r(w * 0.2, w * 0.6); return `<rect x="${x}" y="${yy}" width="${len}" height="2" fill="${p.accent}" opacity=".5" transform="rotate(${side * 35} ${x} ${yy})"/>` }).join('') + car
  },

  stadium(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const lights = [0.14, 0.86].map((x) => `<g>${range(3).map((i) => `<polygon points="${w * x},${h * 0.16} ${w * (0.5 + (x - 0.5) * -0.6 + i * 0.12 - 0.12)},${h * 0.8} ${w * (0.5 + (x - 0.5) * -0.6 + i * 0.12)},${h * 0.8}" fill="#fff" opacity=".12" filter="url(#soft)"/>`).join('')}<rect x="${w * x - 4}" y="${h * 0.16}" width="8" height="${h * 0.36}" fill="#0a0818"/>${range(12).map((i) => `<circle cx="${w * x - 30 + (i % 4) * 20}" cy="${h * 0.12 + Math.floor(i / 4) * 20}" r="8" fill="#fff"/><circle cx="${w * x - 30 + (i % 4) * 20}" cy="${h * 0.12 + Math.floor(i / 4) * 20}" r="16" fill="${p.glow}" opacity=".5" filter="url(#tiny)"/>`).join('')}</g>`).join('')
    const crowd = range(900).map(() => `<circle cx="${r(0, w)}" cy="${r(h * 0.37, h * 0.55)}" r="${r(2, 4)}" fill="${r(0, 1) > 0.7 ? p.accent : r(0, 1) > 0.5 ? '#fff' : p.mid}" opacity="${r(0.2, 0.8)}"/>`).join('')
    return `<path d="M0 ${h * 0.4}Q${w / 2} ${h * 0.29} ${w} ${h * 0.4}V${h}H0z" fill="${p.near}"/>${crowd}<rect x="0" y="${h * 0.55}" width="${w}" height="${h}" fill="${p.far}"/>${range(8).map((i) => `<polygon points="${w * (i / 8)},${h * 0.55} ${w * ((i + 0.5) / 8)},${h * 0.55} ${w * ((i + 0.5) / 8 * 2 - 0.5)},${h} ${w * (i / 8 * 2 - 0.5)},${h}" fill="#fff" opacity=".07"/>`).join('')}
      <ellipse cx="${w / 2}" cy="${h * 0.72}" rx="${w * 0.36}" ry="${h * 0.055}" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/><rect x="0" y="${h * 0.717}" width="${w}" height="5" fill="#fff" opacity=".5"/>${lights}
      <g transform="translate(${w * 0.5} ${h * 0.47}) scale(${s})"><circle r="112" fill="${p.accent}" opacity=".6" filter="url(#big)"/><path d="M-250 170Q-120 60 0 0" stroke="${p.accent}" stroke-width="60" opacity=".35" fill="none" filter="url(#soft)"/><circle r="84" fill="#f6f7ff"/><g fill="#15102b"><polygon points="0,-30 29,-9 18,25 -18,25 -29,-9"/><path d="M0-84a84 84 0 0 1 34 7L20-56h-40l-14-21A84 84 0 0 1 0-84zM80-26a84 84 0 0 1-6 66L55 24l-6-30zM-80-26a84 84 0 0 0 6 66l19-16 6-30zM45 71a84 84 0 0 1-62 11l5-23 31-9zM-45 71l-3-2 12-10z"/></g><circle r="84" fill="url(#ball)"/></g><defs><radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#120a33" stop-opacity=".75"/></radialGradient></defs>` + sparks(c, 40, 0.1, 0.8)
  },

  forest(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const row = (y, size, color, gap) => { let out = ''; for (let x = -20; x < w + 30; x += gap * r(0.7, 1.3)) out += pine(x, h * y + r(-12, 12), size * s * r(0.8, 1.25), color); return out }
    return stars(c, 60, 0.4) + rays(c, 0.5, 0.2) + sun(c, 0.5, 0.26, 0.1) + row(0.48, 1.3, p.far, 48 * s) + mist(c, 0.5, 0.55) + row(0.58, 1.9, p.mid, 70 * s) + mist(c, 0.6, 0.35) +
      `<path d="M0 ${h * 0.66}Q${w * 0.5} ${h * 0.6} ${w} ${h * 0.68}V${h}H0z" fill="${p.near}"/><path d="M${w * 0.5} ${h * 0.635}C${w * 0.42} ${h * 0.7} ${w * 0.66} ${h * 0.74} ${w * 0.4} ${h}H${w * 0.8}C${w * 0.86} ${h * 0.76} ${w * 0.56} ${h * 0.7} ${w * 0.52} ${h * 0.635}z" fill="${p.glow}" opacity=".4"/>` +
      hero(w * 0.5, h * 0.66, s * 0.62, '#07040f') + pine(w * 0.02, h * 0.8, s * 4, '#07040f') + pine(w * 0.99, h * 0.84, s * 4.4, '#07040f') + sparks(c, 55, 0.3, 0.8)
  },

  farm(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const rows = range(12).map((i) => `<polygon points="${w * (0.5 + (i - 6) * 0.03)},${h * 0.62} ${w * (0.5 + (i - 5.5) * 0.03)},${h * 0.62} ${w * (0.5 + (i - 5.4) * 0.34)},${h} ${w * (0.5 + (i - 6) * 0.34)},${h}" fill="${i % 2 ? '#6b3f22' : '#7d4c29'}"/>`).join('')
    const plants = range(70).map(() => { const t = r(0.05, 1), x = w * (0.5 + (Math.round(r(-6, 6)) + 0.25) * (0.03 + 0.31 * t)), y = h * (0.62 + 0.38 * t), k = 5 + 24 * t; return `<g transform="translate(${x} ${y})"><path d="M0 0q${-k} ${-k * 0.7} ${-k * 0.9} ${-k * 1.5}q${k * 0.8} 0 ${k * 0.9} ${k * 1.5}q0 ${-k} ${k * 0.9} ${-k * 1.5}q0 ${k * 0.9} ${-k * 0.9} ${k * 1.5}" fill="#6fce4e"/><circle cy="${-k * 0.2}" r="${k * 0.33}" fill="${p.accent}"/></g>` }).join('')
    return sun(c, 0.24, 0.24, 0.07) + range(5).map(() => { const x = r(0, w), y = r(h * 0.1, h * 0.32); return `<g fill="#fff" opacity=".8"><ellipse cx="${x}" cy="${y}" rx="70" ry="18"/><circle cx="${x - 18}" cy="${y - 13}" r="24"/><circle cx="${x + 20}" cy="${y - 10}" r="19"/></g>` }).join('') +
      `<path d="M0 ${h * 0.55}Q${w * 0.25} ${h * 0.42} ${w * 0.55} ${h * 0.53}T${w} ${h * 0.48}V${h}H0z" fill="${p.far}"/><path d="M0 ${h * 0.6}Q${w * 0.6} ${h * 0.52} ${w} ${h * 0.6}V${h}H0z" fill="${p.mid}"/>` + rows + plants +
      `<g transform="translate(${w * 0.7} ${h * 0.58}) scale(${s * 1.3})"><rect x="-56" y="-60" width="112" height="70" fill="#c8453d"/><polygon points="-68,-58 0,-116 68,-58" fill="#7c2b2f"/><rect x="-18" y="-40" width="36" height="50" fill="#f7e2b8"/><path d="M-18-40l36 50M18-40l-36 50" stroke="#7c2b2f" stroke-width="4"/><circle cy="-74" r="10" fill="#ffe28a"/></g>`
  },

  sea(c) {
    const { w, h, p } = c
    const s = h / 900
    const wave = (y, amp, color, phase) => `<path d="M0 ${h * y}${range(13).map((i) => `Q${(w / 12) * (i + 0.5)} ${h * y + (i % 2 ? amp : -amp) * phase} ${(w / 12) * (i + 1)} ${h * y}`).join('')}V${h}H0z" fill="${color}"/>`
    const ship = `<g transform="translate(${w * 0.46} ${h * 0.58}) scale(${s * 1.35})" fill="#0b0716"><path d="M-130 0c20 44 40 62 70 62H70c36 0 56-26 74-72-22 8-46 10-74 10z"/><rect x="-6" y="-210" width="8" height="215"/><rect x="-74" y="-160" width="7" height="165"/><rect x="66" y="-150" width="7" height="155"/><path d="M144-10l60-46" stroke="#0b0716" stroke-width="6"/><g fill="${p.accent}"><path d="M-52-196q46 14 92 0q14 44 0 84q-46-14-92 0q-14-40 0-84z"/><path d="M-52-104q46 14 92 0q16 40 0 74q-46-12-92 0q-14-34 0-74z"/><path d="M-116-146q30 10 76 0q8 36 0 66q-40-10-76 0q-8-30 0-66z" opacity=".8"/><path d="M46-138q28 10 58 0q10 34 0 62q-30-8-58 0q-8-28 0-62z" opacity=".8"/></g><path d="M-2-210l44 10-44 12z"/></g>`
    return stars(c, 70, 0.4) + rays(c, 0.66, 0.32, 12) + sun(c, 0.66, 0.32, 0.1) + ridge(c, 0.56, 0.07, p.far, 0.7, 4) + `<rect x="0" y="${h * 0.55}" width="${w}" height="${h}" fill="${p.mid}"/><polygon points="${w * 0.6},${h * 0.55} ${w * 0.72},${h * 0.55} ${w * 0.95},${h} ${w * 0.38},${h}" fill="${p.glow}" opacity=".35" filter="url(#soft)"/>` + ship + wave(0.645, 14, p.mid, 1) + wave(0.7, 20, p.near, -1) + wave(0.79, 26, '#07040f', 1) + sparks(c, 18, 0.1, 0.6)
  },

  inferno(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const flames = (y, size, color, o) => range(Math.ceil(w / (46 * s))).map((i) => { const x = i * 46 * s, k = size * r(0.6, 1.4) * h; return `<path d="M${x - 44 * s} ${h * y}C${x - 34 * s} ${h * y - k * 0.5} ${x + r(-24, 4) * s} ${h * y - k * 0.6} ${x + r(-10, 26) * s} ${h * y - k}C${x + 24 * s} ${h * y - k * 0.5} ${x + 50 * s} ${h * y - k * 0.4} ${x + 48 * s} ${h * y}z" fill="${color}" opacity="${o}"/>` }).join('')
    const column = (x, k) => `<g transform="translate(${w * x} ${h * 0.75}) scale(${s * k})" fill="${p.near}"><rect x="-34" y="-560" width="68" height="600"/><path d="M-54-590h108l-14 40h-80zM-54 40h108l-14-34h-80z"/>${[-18, 0, 18].map((d) => `<rect x="${d - 3}" y="-545" width="6" height="545" fill="${p.accent}" opacity=".22"/>`).join('')}</g>`
    return rays(c, 0.5, 0.36, 14) + sun(c, 0.5, 0.36, 0.13) + `<circle cx="${w * 0.5}" cy="${h * 0.36}" r="${h * 0.12}" fill="${p.near}"/>` + ridge(c, 0.6, 0.14, p.far, 0.9, 6) + column(0.1, 0.95) + column(0.9, 0.95) + (w > h ? column(0.28, 0.75) + column(0.72, 0.75) : '') +
      `<g filter="url(#tiny)">${flames(0.76, 0.16, p.glow, 0.55)}</g>` + `<path d="M0 ${h * 0.77}Q${w * 0.5} ${h * 0.7} ${w} ${h * 0.77}V${h}H0z" fill="#07040f"/>` + hero(w * 0.5, h * 0.7, s * 1.45, '#07040f', sword + '<path d="M-10-94l-20-34 26 22zM10-94l20-34-26 22z"/>') + flames(0.86, 0.09, p.accent, 0.8) + sparks(c, 80, 0.15, 0.85)
  },

  battlefield(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const heli = (x, y, k) => `<g transform="translate(${w * x} ${h * y}) scale(${s * k})" fill="#0b0716"><path d="M-60 0c0-24 26-34 56-34 26 0 44 14 48 26l84-6v-22h12v46l-98 2c-10 14-30 18-52 18-34 0-50-10-50-30z"/><rect x="-110" y="-50" width="220" height="5"/><rect x="-4" y="-50" width="7" height="20"/><path d="M-50 40h80v5h-80z"/></g>`
    const smoke = range(9).map(() => `<circle cx="${r(0, w)}" cy="${r(h * 0.38, h * 0.62)}" r="${r(50, 130) * s}" fill="${r(0, 1) > 0.5 ? p.far : p.mid}" opacity=".6" filter="url(#soft)"/>`).join('')
    const ruins = range(9).map((i) => { const x = (i / 8) * w, bh = r(h * 0.08, h * 0.2), bw = r(50, 100) * s; return `<polygon points="${x - bw},${h * 0.74} ${x - bw},${h * 0.7 - bh} ${x - bw * 0.4},${h * 0.7 - bh * r(0.6, 1)} ${x},${h * 0.7 - bh * r(0.4, 0.9)} ${x + bw * 0.5},${h * 0.7 - bh * r(0.3, 0.8)} ${x + bw * 0.6},${h * 0.74}" fill="${p.near}"/>` }).join('')
    const soldier = (x, k) => `<g transform="translate(${w * x} ${h * 0.69}) scale(${s * k})" fill="#07040f"><path d="M0-128c12 0 19 8 19 19 0 4-1 8-3 11 14 5 22 16 24 32l2 22-10 2-2-12-3 24 8 34 6 52H20L10-2 0 26l-10 30h-24l12-54-2-36-6 20-10-4 6-32c3-18 10-27 22-32-4-4-6-9-6-15 0-15 8-31 18-31z"/><path d="M-40-62l92-14 2 8-30 6 2 14-10 2-4-14-50 8z"/></g>`
    return rays(c, 0.7, 0.44, 12) + sun(c, 0.7, 0.44, 0.08) + smoke + heli(0.28, 0.2, 1) + heli(0.76, 0.13, 0.6) + ruins + mist(c, 0.7, 0.3) + `<path d="M0 ${h * 0.71}Q${w * 0.4} ${h * 0.67} ${w} ${h * 0.72}V${h}H0z" fill="#07040f"/>` + soldier(0.48, 1.5) + soldier(0.24, 1.05) + soldier(0.75, 1.1) + sparks(c, 60, 0.2, 0.8)
  },

  japan(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const petals = range(60).map(() => { const x = r(0, w), y = r(0, h * 0.9); return `<ellipse cx="${x}" cy="${y}" rx="${r(4, 9)}" ry="${r(2, 5)}" fill="${p.accent}" opacity="${r(0.5, 1)}" transform="rotate(${r(0, 180)} ${x} ${y})"/>` }).join('')
    const branch = `<g transform="scale(${s})"><path d="M-20 150C120 150 210 90 330 120M150 118C190 60 230 50 280 40" stroke="#150a1c" stroke-width="13" fill="none" stroke-linecap="round"/>${range(46).map(() => `<circle cx="${r(0, 340)}" cy="${r(20, 175)}" r="${r(9, 25)}" fill="${p.accent}" opacity="${r(0.55, 0.95)}"/>`).join('')}</g>`
    return sun(c, 0.58, 0.31, 0.15) + `<path d="M${w * 0.5 - h * 0.42} ${h * 0.6}L${w * 0.5 - h * 0.075} ${h * 0.32}L${w * 0.5 - h * 0.03} ${h * 0.33}L${w * 0.5 + h * 0.03} ${h * 0.318}L${w * 0.5 + h * 0.075} ${h * 0.33}L${w * 0.5 + h * 0.42} ${h * 0.6}z" fill="${p.far}"/><path d="M${w * 0.5 - h * 0.075} ${h * 0.32}L${w * 0.5 - h * 0.03} ${h * 0.33}L${w * 0.5 + h * 0.03} ${h * 0.318}L${w * 0.5 + h * 0.075} ${h * 0.33}L${w * 0.5 + h * 0.15} ${h * 0.39}L${w * 0.5 + h * 0.08} ${h * 0.378}L${w * 0.5 + h * 0.02} ${h * 0.41}L${w * 0.5 - h * 0.05} ${h * 0.38}L${w * 0.5 - h * 0.14} ${h * 0.385}z" fill="#fff" opacity=".85"/>` + mist(c, 0.57, 0.6) + ridge(c, 0.66, 0.08, p.mid, 1, 6) +
      `<g transform="translate(${w * 0.5} ${h * 0.77}) scale(${s * 1.3})" fill="#c22f3d"><path d="M-170-236q170 32 340 0l-6 34q-164 26-328 0z"/><rect x="-142" y="-168" width="284" height="18"/><path d="M-116-206h26l-8 210h-26zM116-206H90l8 210h26z"/><rect x="-14" y="-200" width="28" height="36"/><path d="M-170-236q170 32 340 0v-9q-170 30-340 0z" fill="#1b0c18"/></g><path d="M0 ${h * 0.77}Q${w * 0.5} ${h * 0.73} ${w} ${h * 0.77}V${h}H0z" fill="#0b0614"/>` + hero(w * 0.5, h * 0.745, s * 0.95, '#0b0614', '<path d="M-34-50l70 66-4 5-70-66z"/><path d="M-44-88q44-26 88 0z"/>') + branch + petals
  },

  island(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const palm = (x, y, k, lean) => `<g transform="translate(${x} ${y}) scale(${s * k})"><path d="M0 0Q${lean * 0.3}-150 ${lean}-270l13 3Q${lean * 0.3 + 26}-140 26 0z" fill="#3a1f2a"/><g transform="translate(${lean + 6} -270)" fill="${p.near}">${[-170, -140, -100, -60, -25, 10].map((a) => `<path transform="rotate(${a})" d="M0 0Q70-46 150 10Q74-10 0 10z"/>`).join('')}</g></g>`
    return rays(c, 0.6, 0.34, 14) + sun(c, 0.6, 0.34, 0.1) + ridge(c, 0.56, 0.1, p.far, 0.8, 4) + `<rect x="0" y="${h * 0.55}" width="${w}" height="${h}" fill="${p.mid}"/>${range(26).map(() => `<rect x="${r(0, w)}" y="${r(h * 0.56, h * 0.68)}" width="${r(20, 110)}" height="3" rx="2" fill="#fff" opacity=".45"/>`).join('')}<path d="M0 ${h * 0.7}Q${w * 0.35} ${h * 0.64} ${w} ${h * 0.72}V${h}H0z" fill="#f3d08b"/><path d="M0 ${h * 0.7}Q${w * 0.35} ${h * 0.64} ${w} ${h * 0.72}v12Q${w * 0.35} ${h * 0.655} 0 ${h * 0.715}z" fill="#fff" opacity=".7"/><path d="M0 ${h * 0.84}Q${w * 0.5} ${h * 0.76} ${w} ${h * 0.86}V${h}H0z" fill="${p.near}"/>` + palm(w * 0.13, h * 0.76, 1.35, 60) + palm(w * 0.93, h * 0.8, 1.5, -80) + (w > h ? palm(w * 0.8, h * 0.76, 1, -30) : '') + sparks(c, 14, 0.05, 0.4)
  },

  rome(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const temple = (x, y, k) => `<g transform="translate(${w * x} ${h * y}) scale(${s * k})"><polygon points="-170,-150 0,-222 170,-150" fill="#fff1d6"/><polygon points="-120,-156 0,-206 120,-156" fill="${p.accent}"/><rect x="-170" y="-150" width="340" height="20" fill="#e9d0a5"/>${range(6).map((i) => `<rect x="${-152 + i * 57}" y="-130" width="22" height="130" fill="${i % 2 ? '#fff1d6' : '#f1dcb6'}"/>`).join('')}<rect x="-180" y="0" width="360" height="16" fill="#e9d0a5"/><rect x="-196" y="16" width="392" height="18" fill="#c9a876"/></g>`
    const houses = range(22).map(() => { const x = r(0, w), y = r(h * 0.68, h * 0.8), k = r(26, 52) * s; return `<g transform="translate(${x} ${y})"><rect x="${-k}" y="${-k}" width="${k * 2}" height="${k * 1.6}" fill="#f1dcb6"/><polygon points="${-k * 1.2},${-k} 0,${-k * 1.7} ${k * 1.2},${-k}" fill="#c65a3a"/><rect x="${-k * 0.2}" y="${-k * 0.3}" width="${k * 0.4}" height="${k * 0.9}" fill="#6b3b2a"/></g>` })
    return rays(c, 0.3, 0.2, 12) + sun(c, 0.3, 0.22, 0.08) + ridge(c, 0.56, 0.14, p.far, 0.8, 5) + mist(c, 0.55, 0.5) + `<path d="M0 ${h * 0.62}Q${w * 0.5} ${h * 0.52} ${w} ${h * 0.6}V${h}H0z" fill="${p.mid}"/>` + temple(0.55, 0.61, 1.15) + houses.join('') + `<path d="M0 ${h * 0.84}Q${w * 0.5} ${h * 0.78} ${w} ${h * 0.85}V${h}H0z" fill="${p.near}"/>`
  },

  toys(c) {
    const { w, h, p, r } = c
    const s = h / 900
    const planets = range(6).map((i) => `<circle cx="${r(0, w)}" cy="${r(h * 0.05, h * 0.6)}" r="${r(18, 64) * s}" fill="${[p.accent, p.glow, p.far][i % 3]}" opacity=".9"/>`).join('')
    return stars(c, 120, 0.8) + planets + `<circle cx="${w * 0.5}" cy="${h * 1.02}" r="${h * 0.36}" fill="${p.mid}"/><circle cx="${w * 0.5}" cy="${h * 1.02}" r="${h * 0.36}" fill="none" stroke="#fff" stroke-width="10" opacity=".3"/>
      <circle cx="${w * 0.5}" cy="${h * 0.45}" r="${h * 0.2}" fill="${p.glow}" opacity=".5" filter="url(#big)"/>
      <g transform="translate(${w * 0.5} ${h * 0.5}) scale(${s * 1.25})"><path d="M-92-36c-34 6-52 34-48 66 14 6 30 2 40-10zM92-36c34 6 52 34 48 66-14 6-30 2-40-10z" fill="#dfe6ff"/><rect x="-88" y="-60" width="176" height="150" rx="66" fill="#fff"/><path d="M-60 80h44v44c0 10-44 10-44 0zM16 80h44v44c0 10-44 10-44 0z" fill="#dfe6ff"/><rect x="-106" y="-190" width="212" height="152" rx="70" fill="#fff"/><rect x="-82" y="-166" width="164" height="104" rx="50" fill="#120a33"/><ellipse cx="-32" cy="-114" rx="13" ry="20" fill="${p.accent}"/><ellipse cx="32" cy="-114" rx="13" ry="20" fill="${p.accent}"/><rect x="-4" y="-222" width="8" height="34" fill="#dfe6ff"/><circle cy="-228" r="13" fill="${p.accent}"/><path d="M-26 8h52v14h-52z" fill="${p.accent}"/></g>` + sparks(c, 24, 0.1, 0.8)
  },

  /** Gift cards: `value` is the amount, taken from the title. */
  card(c) {
    const { w, h, p, r, value } = c
    const s = h / 900
    return `<circle cx="${w * 0.15}" cy="${h * 0.12}" r="${h * 0.28}" fill="${p.accent}" opacity=".4" filter="url(#big)"/><circle cx="${w * 0.95}" cy="${h * 0.6}" r="${h * 0.26}" fill="${p.glow}" opacity=".4" filter="url(#big)"/>` +
      range(14).map((i) => `<circle cx="${w * 0.5}" cy="${h * 0.4}" r="${(70 + i * 46) * s}" fill="none" stroke="#fff" stroke-width="1.5" opacity="${0.16 - i * 0.009}"/>`).join('') +
      `<g transform="translate(${w * 0.5} ${h * 0.39}) scale(${s})"><g transform="rotate(9) translate(16 34)"><rect x="-200" y="-128" width="400" height="256" rx="26" fill="${p.mid}"/></g><g transform="rotate(-7)"><rect x="-206" y="-132" width="412" height="264" rx="26" fill="#000" opacity=".5" filter="url(#soft)" transform="translate(0 22)"/><defs><linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.glow}"/><stop offset=".55" stop-color="${p.accent}"/><stop offset="1" stop-color="${p.far}"/></linearGradient><clipPath id="cardclip"><rect x="-206" y="-132" width="412" height="264" rx="26"/></clipPath></defs><rect x="-206" y="-132" width="412" height="264" rx="26" fill="url(#card)"/><g clip-path="url(#cardclip)"><circle cx="160" cy="-120" r="150" fill="#fff" opacity=".16"/><circle cx="-190" cy="140" r="130" fill="#000" opacity=".14"/><path d="M-260 60L120-190l60 0L-200 200z" fill="#fff" opacity=".12"/></g><text x="-172" y="38" font-family="Metropolis" font-weight="900" font-size="${value.length > 4 ? 88 : 112}" fill="#fff" letter-spacing="-3">${value}</text><text x="-168" y="92" font-family="Metropolis" font-weight="700" font-size="23" fill="#fff" opacity=".9">DIGITAL GIFT CARD</text><g transform="translate(140 -76)" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><rect x="-34" y="-8" width="68" height="44" rx="6"/><path d="M-40-8h80M0-8v44M0-8c-34 0-34-34-14-32 12 1 14 20 14 32zm0 0c34 0 34-34 14-32-12 1-14 20-14 32z"/></g></g></g>` + sparks(c, 26, 0.05, 0.75)
  },

  /** Subscriptions: `value` is the number of months. */
  pass(c) {
    const { w, h, p, value } = c
    const s = h / 900
    const button = (x, y, shape) => `<g transform="translate(${x} ${y})"><circle r="36" fill="#fff" opacity=".12"/><g fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${shape}</g></g>`
    return range(11).map((i) => `<path d="M${-w * 0.2} ${h * (0.1 + i * 0.075)}C${w * 0.3} ${h * (-0.02 + i * 0.075)} ${w * 0.6} ${h * (0.28 + i * 0.07)} ${w * 1.2} ${h * (0.06 + i * 0.075)}" stroke="${i % 2 ? p.accent : p.glow}" stroke-width="${3 + i * 2.4}" fill="none" opacity="${0.12 + i * 0.03}"/>`).join('') +
      `<circle cx="${w * 0.5}" cy="${h * 0.38}" r="${h * 0.26}" fill="${p.glow}" opacity=".45" filter="url(#big)"/><g transform="translate(${w * 0.5} ${h * 0.38}) scale(${s})"><circle r="178" fill="${p.near}" opacity=".85"/><circle r="178" fill="none" stroke="${p.accent}" stroke-width="12"/><circle r="152" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 12" opacity=".7"/><text y="38" text-anchor="middle" font-family="Metropolis" font-weight="900" font-size="180" fill="#fff" letter-spacing="-8">${value}</text><text y="92" text-anchor="middle" font-family="Metropolis" font-weight="800" font-size="34" fill="${p.accent}" letter-spacing="8">MONTHS</text>${button(-190, -190, '<path d="M0-15v30M-15 0h30"/>')}${button(190, -170, '<path d="M4-17l-14 20h12l-6 15 14-20H-2z"/>')}${button(-200, 170, '<path d="M0-16l15 16-15 16-15-16z"/>')}${button(196, 180, '<path d="M-15 4l10 11 20-26"/>')}</g>` + sparks(c, 26, 0.05, 0.8)
  },
}
