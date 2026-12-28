import { COURSES } from './courses-data.js';

const params = new URLSearchParams(window.location.search);
const courseId = params.get('id') || 'music-production';
const course = COURSES.find((c) => c.id === courseId) || COURSES[0];

document.title = `${course.title} – GOD’S MUSIC MP3 Academy`;

const setText = (sel, val) => {
  const el = document.querySelector(sel);
  if (el) el.textContent = val;
};

setText('[data-c-badge]', course.badge);
setText('[data-c-title]', course.title);
setText('[data-c-tagline]', course.tagline);
setText('[data-c-duration]', course.duration);
setText('[data-c-cert]', course.certification);
setText('[data-c-project]', course.finalProject);
setText('[data-c-access]', course.studioAccess);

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
    chip.className = 'cs-tool-chip';
    const abbr = document.createElement('span');
    abbr.className = 'cs-tool-abbr';
    abbr.textContent = t.abbr;
    const label = document.createElement('small');
    label.textContent = t.name;
    chip.append(abbr, label);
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
    codeBox.textContent = sec.code;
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
    card.append(badge, h3, p, arrow);
    othersEl.appendChild(card);
  }
}

const yearEl = document.querySelector('[data-year]');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
