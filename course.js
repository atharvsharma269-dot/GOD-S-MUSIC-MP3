import { COURSES } from './courses-data.js';
import { createAppToolIcon } from './tool-icons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  waveform: ['M2 12h2', 'M6 8v8', 'M10 4v16', 'M14 7v10', 'M18 10v4', 'M22 12h-2'],
  grid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
  disc: ['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z'],
  fader: ['M6 4v16', 'M12 4v16', 'M18 4v16', 'M4 9h4', 'M10 14h4', 'M16 7h4'],
  mic: ['M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z', 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 19v3'],
  keys: ['M2 6h20v12H2z', 'M7 6v7', 'M12 6v7', 'M17 6v7'],
  music: ['M9 18V5l12-2v13', 'M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z', 'M21 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0z'],
  film: ['M2 4h20v16H2z', 'M7 4v16', 'M17 4v16', 'M2 12h20', 'M2 8h5', 'M2 16h5', 'M17 8h5', 'M17 16h5'],
  spark: ['M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z'],
  palette: ['M12 2a10 10 0 1 0 0 20c1.4 0 2.2-1 2.2-2.1 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 22 10.2C22 5.6 17.5 2 12 2z'],
  scissors: ['M6 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6z', 'M6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6z', 'M20 4L8.12 15.88', 'M14.47 14.48L20 20', 'M8.12 8.12L12 12'],
  image: ['M3 3h18v18H3z', 'M8.5 8.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3z', 'M21 15l-5-5L5 21'],
  pen: ['M12 19l7-7 3 3-7 7-3-3z', 'M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z', 'M2 2l7.586 7.586'],
  cube: ['M12 2l8 4.5v11L12 22l-8-4.5v-11z', 'M12 12l8-4.5', 'M12 12v10', 'M12 12L4 7.5'],
  script: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M8 13h8', 'M8 17h6'],
  camera: ['M23 7l-7 5 7 5V7z', 'M1 5h15v14H1z'],
  layers: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
  tv: ['M2 7h20v14H2z', 'M17 2l-5 5-5-5'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
};

function createToolIcon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const paths = ICON_PATHS[name] || ICON_PATHS.spark;
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

const params = new URLSearchParams(window.location.search);
const courseId = params.get('id') || 'music-production';
const course = COURSES.find((c) => c.id === courseId) || COURSES[0];

document.title = `${course.title} – GOD’S MUSIC MP3 Academy`;

const setText = (sel, val) => {
  const el = document.querySelector(sel);
  if (el) el.textContent = val;
};

setText('[data-c-badge]', `✦ ${course.badge} ✦`);
setText('[data-c-title]', course.title);
setText('[data-c-tagline]', course.tagline);
setText('[data-c-duration]', course.duration);
setText('[data-c-cert]', course.certification);
setText('[data-c-project]', course.finalProject);
setText('[data-c-access]', course.studioAccess);

const bgUrl = course.bgImage || course.image;
document.body.style.setProperty('--course-bg-url', `url("${bgUrl}")`);
const bgLayer = document.querySelector('[data-c-bg]');
if (bgLayer) {
  bgLayer.style.backgroundImage = `url("${bgUrl}")`;
}

const imgEl = document.querySelector('[data-c-image]');
if (imgEl) {
  imgEl.src = course.image;
  imgEl.alt = course.imageAlt;
}

document.querySelectorAll('[data-course-enquire]').forEach((link) => {
  link.setAttribute('href', `index.html?course=${encodeURIComponent(course.title)}#admissions`);
});

const toolsEl = document.querySelector('[data-c-tools]');
if (toolsEl) {
  toolsEl.textContent = '';
  for (const t of course.tools) {
    const chip = document.createElement('div');
    chip.className = 'cs-tool-chip cs-tool-chip--rich cs-tool-chip--app';
    const iconWrap = document.createElement('span');
    iconWrap.className = 'cs-tool-app-icon';
    iconWrap.appendChild(createAppToolIcon(t.name, 34));
    const meta = document.createElement('span');
    meta.className = 'cs-tool-meta';
    const label = document.createElement('strong');
    label.textContent = t.name;
    meta.appendChild(label);
    chip.append(iconWrap, meta);
    toolsEl.appendChild(chip);
  }
}

const sectionsEl = document.querySelector('[data-c-sections]');
if (sectionsEl) {
  sectionsEl.textContent = '';
  course.sections.forEach((sec, sIdx) => {
    const block = document.createElement('article');
    block.className = 'course-mod-card';
    block.style.setProperty('--stagger', String(sIdx));

    const left = document.createElement('div');
    left.className = 'course-mod-left';
    const codeBox = document.createElement('span');
    codeBox.className = 'course-mod-code';
    codeBox.appendChild(createToolIcon(course.tools[sIdx % course.tools.length]?.icon || 'spark'));
    const codeTxt = document.createElement('span');
    codeTxt.textContent = sec.code;
    codeBox.appendChild(codeTxt);
    const step = document.createElement('span');
    step.className = 'course-mod-step';
    step.textContent = sec.step;
    const name = document.createElement('h3');
    name.textContent = sec.name;
    const role = document.createElement('p');
    role.className = 'course-mod-role';
    role.textContent = sec.role;
    const summary = document.createElement('p');
    summary.className = 'course-mod-summary';
    summary.textContent = sec.summary;
    left.append(codeBox, step, name, role, summary);

    const right = document.createElement('ul');
    right.className = 'course-topic-list';
    sec.items.forEach((item, i) => {
      const li = document.createElement('li');
      li.className = i === 0 ? 'course-topic-row is-open' : 'course-topic-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'course-topic-btn';
      btn.setAttribute('aria-expanded', String(i === 0));
      const num = document.createElement('span');
      num.className = 'course-topic-num';
      num.textContent = String(i + 1).padStart(2, '0');
      const text = document.createElement('span');
      text.className = 'course-topic-title';
      text.textContent = item;
      const sign = document.createElement('span');
      sign.className = 'course-topic-sign';
      sign.textContent = i === 0 ? '−' : '+';
      btn.append(num, text, sign);
      btn.addEventListener('click', () => {
        const open = li.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        sign.textContent = open ? '−' : '+';
      });
      const detail = document.createElement('div');
      detail.className = 'course-topic-detail';
      const p = document.createElement('p');
      p.textContent = `Hands-on studio practice covering ${item} under certified faculty guidance at GOD’S MUSIC MP3.`;
      detail.appendChild(p);
      li.append(btn, detail);
      right.appendChild(li);
    });

    block.append(left, right);
    sectionsEl.appendChild(block);
  });
}

const othersEl = document.querySelector('[data-c-others]');
if (othersEl) {
  othersEl.textContent = '';
  for (const other of COURSES) {
    if (other.id === course.id) continue;
    const card = document.createElement('a');
    card.className = 'course-other-card';
    card.href = `course.html?id=${encodeURIComponent(other.id)}`;

    const thumb = document.createElement('div');
    thumb.className = 'course-other-thumb';
    const img = document.createElement('img');
    img.src = other.image;
    img.alt = other.imageAlt;
    img.loading = 'lazy';
    thumb.appendChild(img);

    const body = document.createElement('div');
    body.className = 'course-other-body';
    const badge = document.createElement('span');
    badge.className = 'course-meta-label';
    badge.textContent = other.duration;
    const h3 = document.createElement('h3');
    h3.textContent = other.title;
    const p = document.createElement('p');
    p.textContent = other.tagline;
    const arrow = document.createElement('span');
    arrow.className = 'course-other-cta';
    arrow.textContent = 'View course ↗';
    body.append(badge, h3, p, arrow);

    card.append(thumb, body);
    othersEl.appendChild(card);
  }
}

const yearEl = document.querySelector('[data-year]');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
