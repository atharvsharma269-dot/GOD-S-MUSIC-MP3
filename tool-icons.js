const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function makeBase(size = 38) {
  return el('svg', {
    viewBox: '0 0 40 40',
    width: size,
    height: size,
    class: 'app-tool-svg',
    'aria-hidden': 'true',
  });
}

function adobeBadge(bg, border, fg, text, size) {
  const svg = makeBase(size);
  svg.append(
    el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 8, fill: bg, stroke: border, 'stroke-width': 2 })
  );
  const t = el('text', {
    x: 20,
    y: 26,
    'text-anchor': 'middle',
    fill: fg,
    'font-family': 'Arial, Helvetica, sans-serif',
    'font-size': '16',
    'font-weight': '800',
    'letter-spacing': '-0.5',
  });
  t.textContent = text;
  svg.appendChild(t);
  return svg;
}

function symbolBadge(bg, border, fg, paths, size) {
  const svg = makeBase(size);
  svg.append(
    el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: bg, stroke: border, 'stroke-width': 1.5 })
  );
  const g = el('g', {
    transform: 'translate(8, 8)',
    fill: 'none',
    stroke: fg,
    'stroke-width': 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  for (const d of paths) g.appendChild(el('path', { d }));
  svg.appendChild(g);
  return svg;
}

function imgBadge(src, size, rounded = true) {
  const wrap = document.createElement('span');
  wrap.className = 'app-tool-img-wrap';
  wrap.style.width = `${size}px`;
  wrap.style.height = `${size}px`;
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  img.className = rounded ? 'app-tool-img app-tool-img--cover' : 'app-tool-img app-tool-img--contain';
  img.loading = 'lazy';
  wrap.appendChild(img);
  return wrap;
}

export function createAppToolIcon(name, size = 36) {
  const key = String(name || '').toLowerCase().trim();

  // Official-style DAW & Creative Software App Icons
  if (key.includes('premiere')) {
    return adobeBadge('#00005B', '#9999FF', '#9999FF', 'Pr', size);
  }
  if (key.includes('after effects')) {
    return adobeBadge('#00005B', '#9999FF', '#D291FF', 'Ae', size);
  }
  if (key.includes('photoshop')) {
    return adobeBadge('#001E36', '#31A8FF', '#31A8FF', 'Ps', size);
  }
  if (key.includes('illustrator')) {
    return adobeBadge('#330000', '#FF9A00', '#FF9A00', 'Ai', size);
  }
  if (key.includes('audition')) {
    return adobeBadge('#00005B', '#9999FF', '#9999FF', 'Au', size);
  }
  if (key.includes('fl studio')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#221509', stroke: '#FF8A1E', 'stroke-width': 1.6 }),
      el('path', { d: 'M22 10c-1 2.2-3 3.2-5 3.6', fill: 'none', stroke: '#5CC23B', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
      el('path', { d: 'M20 13.5c5.5 0 9 4 8 10.5-.9 5.5-5.2 9.2-8.2 9.2-3.2 0-7.2-3.6-8-9.2-.8-6.4 2.8-10.5 8.2-10.5Z', fill: '#FF7A18' }),
      el('path', { d: 'M15.5 18c-.4 2.8.5 6.8 3.2 9.8', fill: 'none', stroke: '#FFC65C', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.85 })
    );
    return svg;
  }
  if (key.includes('logic pro')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#2C313A', stroke: '#9BA3B0', 'stroke-width': 1.5 }),
      el('circle', { cx: 20, cy: 20, r: 12, fill: '#15181E', stroke: '#D4DBE6', 'stroke-width': 2.2 }),
      el('circle', { cx: 20, cy: 20, r: 7.5, fill: 'none', stroke: '#8C96A6', 'stroke-width': 1.6 }),
      el('circle', { cx: 20, cy: 20, r: 3.2, fill: '#E8EDF5' })
    );
    return svg;
  }
  if (key.includes('ableton')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#181818', stroke: '#D8D8D8', 'stroke-width': 1.5 }),
      // Vertical bars
      el('rect', { x: 8, y: 11, width: 2.2, height: 18, fill: '#F5F5F5' }),
      el('rect', { x: 11.8, y: 11, width: 2.2, height: 18, fill: '#F5F5F5' }),
      el('rect', { x: 15.6, y: 11, width: 2.2, height: 18, fill: '#F5F5F5' }),
      el('rect', { x: 19.4, y: 11, width: 2.2, height: 18, fill: '#F5F5F5' }),
      // Horizontal bars
      el('rect', { x: 23.5, y: 11, width: 8.5, height: 2.2, fill: '#F5F5F5' }),
      el('rect', { x: 23.5, y: 15.6, width: 8.5, height: 2.2, fill: '#F5F5F5' }),
      el('rect', { x: 23.5, y: 20.2, width: 8.5, height: 2.2, fill: '#F5F5F5' }),
      el('rect', { x: 23.5, y: 24.8, width: 8.5, height: 2.2, fill: '#F5F5F5' })
    );
    return svg;
  }
  if (key.includes('cubase')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#2B0D12', stroke: '#E0324B', 'stroke-width': 1.6 }),
      el('polygon', { points: '20,8 31,14.5 31,25.5 20,32 9,25.5 9,14.5', fill: '#E0324B' }),
      el('polygon', { points: '20,13 26.5,17 20,21 13.5,17', fill: '#FF7D90', opacity: 0.9 }),
      el('polygon', { points: '20,21 26.5,17 26.5,24 20,28', fill: '#99182B' })
    );
    return svg;
  }
  if (key.includes('studio one')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#0F2544', stroke: '#3B9EFF', 'stroke-width': 1.6 }),
      el('circle', { cx: 20, cy: 20, r: 9.5, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3 }),
      el('path', { d: 'M16.5 20c1.4-2.5 3.1-2.5 4.2 0s2.8 2.5 4.3 0', fill: 'none', stroke: '#3B9EFF', 'stroke-width': 2.2, 'stroke-linecap': 'round' })
    );
    return svg;
  }
  if (key.includes('pro tools')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#24143F', stroke: '#9B6DFF', 'stroke-width': 1.6 }),
      el('circle', { cx: 20, cy: 20, r: 10.5, fill: '#6C3CE9' }),
      el('path', { d: 'M13 20h2l1.8-5 2.4 10 2.5-8 1.8 3H27', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    );
    return svg;
  }
  if (key.includes('davinci')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#121820', stroke: '#4E5D73', 'stroke-width': 1.5 }),
      el('circle', { cx: 20, cy: 13.8, r: 5.8, fill: '#FF3B30', opacity: 0.92 }),
      el('circle', { cx: 14.2, cy: 24.2, r: 5.8, fill: '#34C759', opacity: 0.92 }),
      el('circle', { cx: 25.8, cy: 24.2, r: 5.8, fill: '#0A84FF', opacity: 0.92 }),
      el('circle', { cx: 20, cy: 20.8, r: 3.1, fill: '#121820' })
    );
    return svg;
  }
  if (key.includes('capcut')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#FFFFFF', stroke: '#D0D0D0', 'stroke-width': 1.5 }),
      el('path', { d: 'M10 13.5l20 13M10 26.5l20-13', stroke: '#0E0E0E', 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
      el('path', { d: 'M10 13.5h6l14 9v4h-6', fill: 'none', stroke: '#0E0E0E', 'stroke-width': 2.2, 'stroke-linejoin': 'round' })
    );
    return svg;
  }
  if (key.includes('blender')) {
    const svg = makeBase(size);
    svg.append(
      el('rect', { x: 2, y: 2, width: 36, height: 36, rx: 9, fill: '#1E1A16', stroke: '#EA7600', 'stroke-width': 1.6 }),
      el('path', { d: 'M12 15h8.5l7.5 6.2M9.5 23l6.5-5.5', stroke: '#EA7600', 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
      el('circle', { cx: 21.5, cy: 22.5, r: 6.5, fill: '#FFFFFF', stroke: '#EA7600', 'stroke-width': 3 }),
      el('circle', { cx: 21.5, cy: 22.5, r: 2.9, fill: '#265787' })
    );
    return svg;
  }

  // Authentic extracted image icons for Indian instruments & cinema tools
  if (key.includes('harmonium')) {
    return imgBadge('images/decor/icon-harmonium.png', size, false);
  }
  if (key.includes('tabla')) {
    return imgBadge('images/decor/icon-tabla.png', size, false);
  }
  if (key.includes('cinema') || key.includes('short film') || key.includes('ad shoot')) {
    return imgBadge('images/decor/icon-clapper.jpg', size, true);
  }
  if (key.includes('piano') || key.includes('chord')) {
    return symbolBadge('#2E1E0B', '#E2BF55', '#F5C156', ['M2 5h20v14H2z', 'M7 5v8', 'M12 5v8', 'M17 5v8'], size);
  }
  if (key.includes('guitar')) {
    return symbolBadge('#2D190C', '#D98A16', '#F5C156', ['M19 3l2 2-6 6', 'M11 10a5 5 0 1 0 3 3', 'M8 16l.01 0'], size);
  }
  if (key.includes('tabla')) {
    return symbolBadge('#2B160C', '#C97B2B', '#F5C156', ['M4 8c0-2 3.5-3.5 8-3.5s8 1.5 8 3.5-3.5 3.5-8 3.5-8-1.5-8-3.5z', 'M4 8l2 10c0 1.6 2.7 2.8 6 2.8s6-1.2 6-2.8l2-10'], size);
  }
  if (key.includes('flute')) {
    return symbolBadge('#241A0B', '#E2BF55', '#F5C156', ['M3 17L19 5l2 2L5 19z', 'M9 12.5l.01 0', 'M12 10.2l.01 0', 'M15 8l.01 0'], size);
  }
  if (key.includes('screenplay') || key.includes('budget')) {
    return symbolBadge('#1E1B16', '#C6A56B', '#F5C156', ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M8 13h8', 'M8 17h6'], size);
  }
  if (key.includes('cinema') || key.includes('short film')) {
    return symbolBadge('#1B1D24', '#5CA0FF', '#8AC0FF', ['M23 7l-7 5 7 5V7z', 'M1 5h15v14H1z'], size);
  }
  if (key.includes('edit')) {
    return symbolBadge('#231826', '#D291FF', '#E5BCFF', ['M6 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6z', 'M6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6z', 'M20 4L8.12 15.88', 'M14.47 14.48L20 20'], size);
  }
  if (key.includes('sound')) {
    return symbolBadge('#142426', '#2EC4B6', '#72E6DC', ['M2 12h2', 'M6 8v8', 'M10 4v16', 'M14 7v10', 'M18 10v4', 'M22 12h-2'], size);
  }
  if (key.includes('episode')) {
    return symbolBadge('#1F1D2B', '#A78BFA', '#C4B5FD', ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'], size);
  }
  if (key.includes('trailer') || key.includes('ad shoot')) {
    return symbolBadge('#2A1515', '#F06449', '#FF9B85', ['M2 4h20v16H2z', 'M7 4v16', 'M17 4v16', 'M10 9l5 3-5 3V9z'], size);
  }
  if (key.includes('ott')) {
    return symbolBadge('#142130', '#38BDF8', '#7DD3FC', ['M2 7h20v14H2z', 'M17 2l-5 5-5-5'], size);
  }
  if (key.includes('lyric')) {
    return symbolBadge('#261C10', '#E2BF55', '#F5C156', ['M12 19l7-7 3 3-7 7-3-3z', 'M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z'], size);
  }
  if (key.includes('hook') || key.includes('music')) {
    return symbolBadge('#261812', '#F59E0B', '#FCD34D', ['M9 18V5l12-2v13', 'M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z', 'M21 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0z'], size);
  }
  if (key.includes('copyright')) {
    return symbolBadge('#14261C', '#34D399', '#6EE7B7', ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'], size);
  }
  if (key.includes('vfx')) {
    return symbolBadge('#27182B', '#E879F9', '#F0ABFC', ['M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z'], size);
  }

  return symbolBadge('#241607', '#F0A929', '#F5C156', ['M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z'], size);
}
