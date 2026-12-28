import { COURSES } from './courses-data.js';
import { createAppToolIcon } from './tool-icons.js';

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

function initSpecularButtons() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const buttons = document.querySelectorAll('[data-specular-btn]');
  for (const btn of buttons) {
    btn.addEventListener('pointermove', (event) => {
      const rect = btn.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty('--spec-x', `${x.toFixed(1)}%`);
      btn.style.setProperty('--spec-y', `${y.toFixed(1)}%`);
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.removeProperty('--spec-x');
      btn.style.removeProperty('--spec-y');
    });
  }
}

function initCoursesGrid() {
  const grid = document.querySelector('[data-courses-grid]');
  if (!grid) return;

  const admSelect = document.querySelector('[data-adm-course]');
  const filterBtns = Array.from(document.querySelectorAll('[data-course-filter]'));

  const CATEGORY_MAP = {
    'music-production': 'music',
    'song-writing': 'music',
    'film-making': 'film',
    'ott-production': 'film',
    'video-editing': 'editing',
    'practical-projects': 'projects',
  };

  const pickCourse = (courseTitle) => {
    if (!admSelect) return;
    const match = Array.from(admSelect.options).find((opt) =>
      opt.value.toLowerCase().includes(courseTitle.toLowerCase().split(' ')[0])
    );
    if (match) admSelect.value = match.value;
  };

  grid.textContent = '';

  COURSES.forEach((course, idx) => {
    const card = document.createElement('article');
    card.className = 'cc-card raj-ornate-border';
    card.setAttribute('data-course-cat', CATEGORY_MAP[course.id] || 'music');
    card.style.setProperty('--cc-delay', `${idx * 70}ms`);

    const top = document.createElement('div');
    top.className = 'cc-top cc-top--jharokha';

    const topText = document.createElement('div');
    topText.className = 'cc-top-text';

    const badge = document.createElement('span');
    badge.className = 'cc-badge';
    badge.textContent = `✦ ${course.badge} ✦`;

    const title = document.createElement('h3');
    title.className = 'cc-title';
    title.textContent = course.title;

    const tagline = document.createElement('p');
    tagline.className = 'cc-tagline';
    tagline.textContent = course.tagline;

    topText.append(badge, title, tagline);

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'cc-photo-wrap';

    const img = document.createElement('img');
    img.className = 'cc-photo jharokha-arch';
    img.src = course.image;
    img.alt = course.imageAlt;
    img.loading = 'lazy';
    img.decoding = 'async';
    mediaWrap.appendChild(img);

    top.append(topText, mediaWrap);

    const bottom = document.createElement('div');
    bottom.className = 'cc-bottom';

    const checks = document.createElement('ul');
    checks.className = 'cc-checks';
    for (const h of course.highlights) {
      const li = document.createElement('li');
      const mark = document.createElement('span');
      mark.className = 'cc-check-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✦';
      const txt = document.createElement('span');
      txt.textContent = h;
      li.append(mark, txt);
      checks.appendChild(li);
    }

    const tools = document.createElement('div');
    tools.className = 'cc-tools';
    for (const tool of course.tools.slice(0, 4)) {
      const tile = document.createElement('div');
      tile.className = 'cc-tool cc-tool--icon';
      const iconWrap = document.createElement('span');
      iconWrap.className = 'cc-tool-icon-wrap';
      iconWrap.appendChild(createAppToolIcon(tool.name, 38));
      const name = document.createElement('span');
      name.className = 'cc-tool-name';
      name.textContent = tool.name;
      tile.append(iconWrap, name);
      tools.appendChild(tile);
    }

    const projectRow = document.createElement('div');
    projectRow.className = 'cc-project-row';
    const projLabel = document.createElement('span');
    projLabel.className = 'cc-project-label';
    projLabel.textContent = 'FINAL PROJECT';
    const projVal = document.createElement('span');
    projVal.className = 'cc-project-val';
    projVal.textContent = course.finalProject;
    projectRow.append(projLabel, projVal);

    const actions = document.createElement('div');
    actions.className = 'cc-actions';

    const viewLink = document.createElement('a');
    viewLink.className = 'cc-btn cc-btn--outline';
    viewLink.href = `course.html?id=${encodeURIComponent(course.id)}`;
    viewLink.textContent = 'View course ↗';

    const enquireLink = document.createElement('a');
    enquireLink.className = 'cc-btn cc-btn--beige';
    enquireLink.href = '#admissions';
    enquireLink.textContent = 'Enquire ↗';
    enquireLink.addEventListener('click', () => {
      pickCourse(course.title);
    });

    actions.append(viewLink, enquireLink);
    bottom.append(checks, tools, projectRow, actions);
    card.append(top, bottom);
    grid.appendChild(card);
  });

  if (filterBtns.length) {
    const filterBar = document.querySelector('[data-course-filters]');
    const indicator = document.createElement('span');
    indicator.className = 'pillnav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    if (filterBar) {
      filterBar.classList.add('pillnav-track');
      filterBar.prepend(indicator);
    }

    const moveIndicator = (btn) => {
      if (!filterBar || !btn) return;
      const barRect = filterBar.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      indicator.style.width = `${btnRect.width}px`;
      indicator.style.height = `${btnRect.height}px`;
      indicator.style.transform = `translate3d(${(btnRect.left - barRect.left).toFixed(1)}px, ${(btnRect.top - barRect.top).toFixed(1)}px, 0)`;
    };

    filterBtns.forEach((btn) => {
      const labelText = btn.textContent.trim();
      btn.classList.add('pillnav-item');
      btn.textContent = '';
      const circle = document.createElement('span');
      circle.className = 'pillnav-circle';
      circle.setAttribute('aria-hidden', 'true');
      const stack = document.createElement('span');
      stack.className = 'pillnav-label-stack';
      const primary = document.createElement('span');
      primary.className = 'pillnav-label';
      primary.textContent = labelText;
      const hover = document.createElement('span');
      hover.className = 'pillnav-label pillnav-label--hover';
      hover.setAttribute('aria-hidden', 'true');
      hover.textContent = labelText;
      stack.append(primary, hover);
      btn.append(circle, stack);
    });

    const cards = Array.from(grid.querySelectorAll('.cc-card'));
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-course-filter') || 'all';
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        moveIndicator(btn);
        cards.forEach((card) => {
          const cat = card.getAttribute('data-course-cat');
          const show = filter === 'all' || cat === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });

    const activeBtn = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
    requestAnimationFrame(() => moveIndicator(activeBtn));
    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        const current = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
        moveIndicator(current);
      });
    }, { passive: true });
  }
}

function initAdmissionsForm() {
  const form = document.querySelector('[data-adm-form]');
  const status = document.querySelector('[data-adm-status]');
  const tabs = Array.from(document.querySelectorAll('[data-adm-tab]'));
  const tabLinks = document.querySelectorAll('[data-admission-tab-link]');
  const typeInput = form?.querySelector('input[name="inquiryType"]');
  const dateInput = form?.querySelector('input[name="date"]');
  const courseSelect = form?.querySelector('[data-adm-course]');
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (!form || !status) return;

  if (dateInput) {
    dateInput.min = new Date().toISOString().slice(0, 10);
  }

  const TAB_LABELS = {
    admission: { value: 'Admission', btn: 'Submit Admission Request ↗' },
    batch: { value: 'Batch Availability', btn: 'Check Batch Availability ↗' },
    demo: { value: 'Free Demo Class', btn: 'Request Free Demo ↗' },
  };

  const activateTab = (key) => {
    const meta = TAB_LABELS[key] || TAB_LABELS.admission;
    tabs.forEach((tab) => {
      const active = tab.getAttribute('data-adm-tab') === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    if (typeInput) typeInput.value = meta.value;
    if (submitBtn) submitBtn.textContent = meta.btn;
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activateTab(tab.getAttribute('data-adm-tab') || 'admission');
    });
  });

  tabLinks.forEach((link) => {
    link.addEventListener('click', () => {
      activateTab(link.getAttribute('data-admission-tab-link') || 'admission');
    });
  });

  const params = new URLSearchParams(window.location.search);
  const preselectedCourse = params.get('course');
  if (preselectedCourse && courseSelect) {
    const target = preselectedCourse.toLowerCase();
    const match = Array.from(courseSelect.options).find((opt) =>
      opt.value.toLowerCase().includes(target.split('-')[0])
    );
    if (match) courseSelect.value = match.value;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const inquiryType = String(data.get('inquiryType') || 'Admission').trim();
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || '').trim();
    const date = String(data.get('date') || '').trim();
    const time = String(data.get('time') || '').trim();

    if (!name || !email || !email.includes('@') || !phone || !service || !date || !time) {
      status.textContent = 'Please fill in your name, course, mobile number, valid email, preferred date, and time.';
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    status.textContent = 'Submitting request...';

    const taggedService = `[${inquiryType}] ${service}`;

    try {
      const res = await fetch('/api/book-slot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, service: taggedService, date, time }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        status.textContent = payload.error || 'Could not submit admission request.';
        return;
      }

      let emailSent = Boolean(payload.emailForwarded);
      if (!emailSent && window.location.protocol === 'https:') {
        try {
          const fsRes = await fetch('https://formsubmit.co/ajax/editornitt07@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: `New ${inquiryType}: ${name} (${service})`,
              _replyto: email,
              email,
              Type: inquiryType,
              Name: name,
              Email: email,
              Phone: phone,
              Course: service,
              Date: date,
              Time: time,
            }),
          });
          const fsJson = await fsRes.json().catch(() => null);
          emailSent = Boolean(fsRes.ok && (fsJson?.success === 'true' || fsJson?.success === true));
        } catch {
          emailSent = false;
        }
      }

      status.textContent = emailSent
        ? `${inquiryType} request received for ${service}. Sent directly to our admissions desk.`
        : `${inquiryType} request saved for ${date} at ${time}. Our team will contact you shortly.`;
      form.reset();
      activateTab('admission');
    } catch {
      status.textContent = 'Could not reach server. Please call +91 1572-470225 or try again.';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function initFooterYear() {
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initOverlayMenu() {
  const menu = document.getElementById('studio-menu');
  if (!menu) return;

  menu.querySelectorAll('[data-overlay-link]').forEach((link) => {
    link.addEventListener('click', () => {
      if (typeof menu.hidePopover === 'function' && menu.matches(':popover-open')) {
        menu.hidePopover();
      }
    });
  });
}

function initMagnets() {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(hover: hover)').matches
  ) {
    return;
  }

  const targets = Array.from(document.querySelectorAll('[data-magnet]'));
  if (!targets.length) return;

  for (const el of targets) {
    const maxOffset = Number(el.getAttribute('data-magnet')) || 6;
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const apply = () => {
      rafId = 0;
      el.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
    };

    el.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)));

      targetX = nx * maxOffset;
      targetY = ny * maxOffset;
      el.classList.add('is-magnet-active');
      if (!rafId) rafId = window.requestAnimationFrame(apply);
    });

    el.addEventListener('pointerleave', () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      el.classList.remove('is-magnet-active');
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  }
}

function initScrollExpand() {
  const roots = Array.from(document.querySelectorAll('[data-scroll-expand]'));
  if (!roots.length) return;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const config = {
    startWidth: 42,
    startHeight: 58,
    startRadius: 24,
    endRadius: 0,
    mediaZoom: 1.28,
    scrollDistance: 0.45,
    holdDistance: 0.12,
    smoothing: 0.1,
    overlayScrim: 0.85,
  };

  const instances = roots
    .map((root) => {
      const track = root.querySelector('.scroll-expand__track');
      const stage = root.querySelector('.scroll-expand__stage');
      const frame = root.querySelector('.scroll-expand__frame');
      const media = root.querySelector('.scroll-expand__media');
      const scrim = root.querySelector('.scroll-expand__scrim');
      const overlay = root.querySelector('.scroll-expand__overlay');
      const title = root.querySelector('.scroll-expand__title');
      if (!track || !stage || !frame || !media) return null;

      return { root, track, stage, frame, media, scrim, overlay, title, stageH: 0, headerH: 72, current: 0, target: 0, visible: false };
    })
    .filter(Boolean);

  if (!instances.length) return;

  const applyProgress = (inst, p) => {
    const e = smoothstep(0, 1, p);
    const isMobile = window.innerWidth < 680;
    const startW = isMobile ? 84 : config.startWidth;
    const startH = isMobile ? 46 : config.startHeight;
    const w = startW + (100 - startW) * e;
    const h = startH + (100 - startH) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r = config.startRadius + (config.endRadius - config.startRadius) * e;

    inst.frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;
    inst.media.style.transform = `scale(${(config.mediaZoom + (1 - config.mediaZoom) * e).toFixed(4)})`;

    if (inst.scrim) inst.scrim.style.opacity = String((config.overlayScrim * e).toFixed(3));

    if (inst.title) {
      const out = smoothstep(0.35, 0.82, p);
      inst.title.style.opacity = String((1 - out).toFixed(3));
      inst.title.style.transform = `translate3d(0, ${(-28 * out).toFixed(1)}px, 0) scale(${(1 + 0.06 * out).toFixed(4)})`;
    }

    if (inst.overlay) {
      const inn = smoothstep(0.62, 0.98, p);
      inst.overlay.style.opacity = String(inn.toFixed(3));
      inst.overlay.style.transform = `translate3d(0, ${(18 * (1 - inn)).toFixed(1)}px, 0)`;
    }
  };

  const measure = () => {
    const header = document.querySelector('.site-header');
    const headerH = header ? header.getBoundingClientRect().height : 72;
    const stageH = Math.max(420, window.innerHeight - headerH);
    for (const inst of instances) {
      inst.headerH = headerH;
      inst.stageH = stageH;
      inst.stage.style.height = `${stageH}px`;
      inst.track.style.height = `${stageH * (1 + config.scrollDistance + config.holdDistance)}px`;
      const w = inst.root.clientWidth || stageH;
      inst.stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 24, 84)}px`);
    }
  };

  const readProgress = (inst) => {
    if (reduceMotion) return 1;
    const span = inst.stageH * Math.max(0.01, config.scrollDistance);
    const top = inst.track.getBoundingClientRect().top - inst.headerH;
    return clamp(-top / span, 0, 1);
  };

  let raf = 0;
  let running = false;

  const tick = () => {
    const k = 1 - Math.exp(-1 / (60 * config.smoothing));
    let anyActive = false;

    for (const inst of instances) {
      if (!inst.visible && inst.current === inst.target) continue;
      inst.current += (inst.target - inst.current) * k;
      if (Math.abs(inst.target - inst.current) < 0.0005) {
        inst.current = inst.target;
      } else {
        anyActive = true;
      }
      applyProgress(inst, inst.current);
    }

    if (anyActive) {
      raf = window.requestAnimationFrame(tick);
    } else {
      running = false;
      raf = 0;
    }
  };

  const onScroll = () => {
    for (const inst of instances) {
      if (!inst.visible) continue;
      inst.target = readProgress(inst);
      if (reduceMotion) {
        inst.current = inst.target;
        applyProgress(inst, inst.current);
      }
    }
    if (!reduceMotion && !running) {
      running = true;
      if (!raf) raf = window.requestAnimationFrame(tick);
    }
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        let becameVisible = false;
        for (const entry of entries) {
          const inst = instances.find((i) => i.root === entry.target);
          if (inst) {
            inst.visible = entry.isIntersecting;
            if (entry.isIntersecting) becameVisible = true;
          }
        }
        if (becameVisible) onScroll();
      },
      { rootMargin: '120px 0px' }
    );
    instances.forEach((inst) => io.observe(inst.root));
  } else {
    instances.forEach((inst) => { inst.visible = true; });
  }

  const onResize = () => {
    measure();
    for (const inst of instances) {
      inst.target = readProgress(inst);
      inst.current = inst.target;
      applyProgress(inst, inst.current);
    }
  };

  onResize();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
}

function initServiceAccordion() {
  const container = document.querySelector('[data-service-accordion]');
  if (!container) return;

  const canHover = window.matchMedia('(hover: hover)').matches;
  const items = Array.from(container.querySelectorAll('.service-acc-item'));

  for (const item of items) {
    const trigger = item.querySelector('.service-acc-trigger');
    const chips = item.querySelectorAll('.service-chips li');
    chips.forEach((chip, idx) => chip.style.setProperty('--i', String(idx)));

    if (!trigger) continue;

    const setOpen = (open) => {
      item.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    };

    if (canHover) {
      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'touch') setOpen(true);
      });
      item.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'touch') setOpen(false);
      });
    }

    trigger.addEventListener('click', () => {
      setOpen(!item.classList.contains('is-open'));
    });
  }
}

function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initMedallionIntro() {
  const stage = document.querySelector('.medallion-stage');
  const medallion = document.querySelector('.medallion-3d');
  const frontImg = document.querySelector('.medallion-front img');
  const heroBg = document.querySelector('.hero-bg');
  const heroScrim = document.querySelector('.hero-scrim');
  const heroCopy = document.querySelector('.hero-copy');
  const header = document.querySelector('.site-header');
  const themeBtn = document.querySelector('.theme-toggle');
  if (!stage || !medallion) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'medallion-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.appendChild(backdrop);

  document.body.classList.add('is-medallion-intro');
  medallion.style.animation = 'none';

  const run = async () => {
    try {
      if (frontImg && typeof frontImg.decode === 'function') {
        await frontImg.decode().catch(() => {});
      }

      const rect = stage.getBoundingClientRect();
      const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
      const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

      const introAnim = stage.animate(
        [
          {
            opacity: 0,
            transform: `translate3d(${dx.toFixed(1)}px, ${(dy + 14).toFixed(1)}px, 0) scale(1.22)`,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          },
          {
            opacity: 1,
            transform: `translate3d(${dx.toFixed(1)}px, ${(dy - 6).toFixed(1)}px, 0) scale(1.28)`,
            offset: 0.28,
            easing: 'ease-in-out',
          },
          {
            opacity: 1,
            transform: `translate3d(${dx.toFixed(1)}px, ${(dy + 3).toFixed(1)}px, 0) scale(1.25)`,
            offset: 0.52,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          },
          {
            opacity: 1,
            transform: 'translate3d(0, 0, 0) scale(1)',
            offset: 1,
          },
        ],
        {
          duration: 1650,
          fill: 'forwards',
        }
      );

      backdrop.animate(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.5, easing: 'ease-in-out' },
          { opacity: 0, offset: 1 },
        ],
        {
          duration: 1700,
          fill: 'forwards',
        }
      );

      const fadeTargets = [heroBg, heroScrim, heroCopy, header, themeBtn].filter(Boolean);
      for (const el of fadeTargets) {
        el.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.5, easing: 'ease-in-out' },
            { opacity: 1, offset: 1 },
          ],
          {
            duration: 1700,
            fill: 'forwards',
          }
        );
      }

      await introAnim.finished;
      introAnim.cancel();
      for (const el of fadeTargets) {
        el.getAnimations().forEach((a) => a.cancel());
      }
    } finally {
      medallion.style.animation = '';
      document.body.classList.remove('is-medallion-intro');
      backdrop.remove();
    }
  };

  window.requestAnimationFrame(() => {
    run();
  });
}

initMedallionIntro();
initHeaderScroll();
function initDynamicReleases() {
  const spotlight = document.querySelector('[data-featured-release]');
  if (!spotlight) return;

  const mediaEl = spotlight.querySelector('[data-featured-media]');
  const statusEl = spotlight.querySelector('[data-featured-status]');
  const dateEl = spotlight.querySelector('[data-featured-date]');
  const titleEl = spotlight.querySelector('[data-featured-title]');
  const artistEl = spotlight.querySelector('[data-featured-artist]');
  const descEl = spotlight.querySelector('[data-featured-desc]');
  const countdownEl = spotlight.querySelector('[data-featured-countdown]');
  const actionsEl = spotlight.querySelector('[data-featured-actions]');

  const carouselEl = document.querySelector('[data-released-carousel]');
  const wheelRoot = document.querySelector('[data-option-wheel]');
  const wheelViewport = wheelRoot?.querySelector('.option-wheel-viewport');
  const wheelItems = Array.from(document.querySelectorAll('.option-wheel-item'));
  const wheelPrev = document.querySelector('[data-wheel-prev]');
  const wheelNext = document.querySelector('[data-wheel-next]');
  const viewAllBtn = document.querySelector('[data-view-all]');

  const modal = document.querySelector('[data-video-modal]');
  const modalTitle = modal?.querySelector('[data-modal-title]');
  const modalIframe = modal?.querySelector('[data-modal-iframe]');
  const modalClose = modal?.querySelector('[data-modal-close]');

  let countdownTimer = 0;
  let allReleased = [];
  let allTeasers = [];
  let activeGenre = 'All';
  let activeWheelIdx = 0;
  let showAll = false;
  let isLoading = true;

  const openVideoModal = (videoId, title) => {
    if (!videoId || !modal || !modalIframe) return;
    if (modalTitle) modalTitle.textContent = title || 'Studio Video';
    modalIframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
    if (typeof modal.showModal === 'function') modal.showModal();
  };

  if (modal && modalClose && modalIframe) {
    const closeModal = () => {
      modalIframe.src = '';
      if (modal.open) modal.close();
    };
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    modal.addEventListener('cancel', () => {
      modalIframe.src = '';
    });
  }

  const formatDate = (iso) => {
    if (!iso) return 'Release Date TBA';
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return 'Release Date TBA';
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const startCountdown = (iso) => {
    if (countdownTimer) clearInterval(countdownTimer);
    if (!iso || !countdownEl) {
      if (countdownEl) countdownEl.hidden = true;
      return;
    }
    const targetMs = new Date(`${iso}T00:00:00`).getTime();
    if (Number.isNaN(targetMs) || targetMs <= Date.now()) {
      countdownEl.hidden = true;
      return;
    }
    const update = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        countdownEl.hidden = true;
        clearInterval(countdownTimer);
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      countdownEl.hidden = false;
      countdownEl.textContent = `${days}d : ${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s`;
    };
    update();
    countdownTimer = window.setInterval(update, 1000);
  };

  const renderFeaturedMedia = (rel) => {
    mediaEl.textContent = '';
    const embedId = rel.previewVideoId || '';
    if (rel.posterUrl) {
      const img = document.createElement('img');
      img.src = rel.posterUrl;
      img.alt = `${rel.title} poster`;
      img.addEventListener('error', () => {
        img.remove();
        const fb = document.createElement('div');
        fb.className = 'release-poster-fallback';
        fb.textContent = rel.title;
        mediaEl.prepend(fb);
      });
      mediaEl.appendChild(img);
    } else {
      const fb = document.createElement('div');
      fb.className = 'release-poster-fallback';
      fb.textContent = rel.title || 'GOD’S MUSIC MP3';
      mediaEl.appendChild(fb);
    }

    const buildPlayIcon = (size) => {
      const span = document.createElement('span');
      span.className = 'play-overlay-icon';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'currentColor');
      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      poly.setAttribute('points', '8,5 19,12 8,19');
      svg.appendChild(poly);
      span.appendChild(svg);
      return span;
    };

    if (embedId && (rel.status === 'OUT NOW' || rel.isTrailerPreview)) {
      const playTrigger = document.createElement('button');
      playTrigger.type = 'button';
      playTrigger.className = 'featured-play-trigger';
      playTrigger.setAttribute('aria-label', `Play ${rel.title}`);
      playTrigger.appendChild(buildPlayIcon(20));
      playTrigger.addEventListener('click', () => openVideoModal(embedId, rel.title));

      const ytBadge = document.createElement('a');
      ytBadge.className = 'featured-yt-badge';
      ytBadge.href = `https://www.youtube.com/watch?v=${encodeURIComponent(embedId)}`;
      ytBadge.target = '_blank';
      ytBadge.rel = 'noopener noreferrer';

      const watchSpan = document.createElement('span');
      watchSpan.textContent = 'Watch on';
      const ytSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ytSvg.setAttribute('width', '20');
      ytSvg.setAttribute('height', '14');
      ytSvg.setAttribute('viewBox', '0 0 24 17');
      ytSvg.setAttribute('aria-hidden', 'true');
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', '0.5');
      rect.setAttribute('y', '0.5');
      rect.setAttribute('width', '23');
      rect.setAttribute('height', '16');
      rect.setAttribute('rx', '4');
      rect.setAttribute('fill', '#ff0000');
      const tri = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      tri.setAttribute('points', '9.5,5 16.5,8.5 9.5,12');
      tri.setAttribute('fill', '#ffffff');
      ytSvg.append(rect, tri);
      const ytStrong = document.createElement('strong');
      ytStrong.textContent = 'YouTube';

      ytBadge.append(watchSpan, ytSvg, ytStrong);
      mediaEl.append(playTrigger, ytBadge);
    }
  };

  const renderFeatured = (rel) => {
    if (!rel) {
      spotlight.hidden = true;
      return;
    }
    spotlight.hidden = false;
    statusEl.textContent = rel.status;
    statusEl.className = `release-badge release-badge--${rel.status.toLowerCase().replace(/\s+/g, '-')}`;
    dateEl.textContent = formatDate(rel.releaseDate);
    titleEl.textContent = rel.title;
    artistEl.textContent = rel.artist;
    descEl.textContent = rel.description || '';

    renderFeaturedMedia(rel);
    if (rel.status === 'UPCOMING') {
      startCountdown(rel.releaseDate);
    } else {
      if (countdownTimer) clearInterval(countdownTimer);
      countdownEl.hidden = true;
    }

    actionsEl.textContent = '';
    if (rel.previewVideoId) {
      const primaryBtn = document.createElement('button');
      primaryBtn.type = 'button';
      primaryBtn.className = 'btn-primary';
      primaryBtn.textContent = rel.ctaLabel || (rel.isTrailerPreview ? 'Watch Trailer' : 'Watch Now');
      primaryBtn.addEventListener('click', () => openVideoModal(rel.previewVideoId, rel.title));
      actionsEl.appendChild(primaryBtn);
    }
  };

  const shortDate = (iso) => {
    if (!iso) return 'TBA';
    const parts = iso.split('-');
    if (parts.length !== 3) return 'TBA';
    return `${Number(parts[2])}.${Number(parts[1])}.`;
  };

  const createPlayOverlay = () => {
    const overlay = document.createElement('div');
    overlay.className = 'play-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    const span = document.createElement('span');
    span.className = 'play-overlay-icon';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.setAttribute('points', '8,5 19,12 8,19');
    svg.appendChild(poly);
    span.appendChild(svg);
    overlay.appendChild(span);
    return overlay;
  };

  const renderCarousel = () => {
    if (!carouselEl) return;
    carouselEl.textContent = '';
    const filtered = activeGenre === 'All'
      ? allReleased
      : activeGenre === 'Trailer'
        ? allTeasers.map((t) => ({
            ...t,
            youtubeId: t.videoId,
            genre: t.label === 'Watch Trailer' ? 'Trailer' : 'Teaser',
          }))
        : activeGenre === 'Hindi'
          ? allReleased.filter((r) => r.genre === 'Hindi' || r.genre === 'Devotional')
          : allReleased.filter((r) => r.genre === activeGenre);

    const visibleItems = showAll ? filtered : filtered.slice(0, 4);
    if (viewAllBtn) {
      viewAllBtn.textContent = showAll ? 'Show Less' : 'View All';
      viewAllBtn.hidden = filtered.length <= 4 && !showAll;
    }

    if (!visibleItems.length) {
      const empty = document.createElement('p');
      empty.className = 'measure';
      empty.textContent = isLoading
        ? 'Loading latest releases...'
        : 'No released videos in this genre yet.';
      carouselEl.appendChild(empty);
      return;
    }

    for (const rel of visibleItems) {
      const card = document.createElement('article');
      card.className = 'released-card';

      const thumb = document.createElement('div');
      thumb.className = 'released-thumb';
      if (rel.youtubeId) {
        thumb.addEventListener('click', () => openVideoModal(rel.youtubeId, rel.title));
      }
      if (rel.posterUrl) {
        const img = document.createElement('img');
        img.src = rel.posterUrl;
        img.alt = `${rel.title} thumbnail`;
        img.loading = 'lazy';
        thumb.appendChild(img);
      }
      thumb.appendChild(createPlayOverlay());

      const pills = document.createElement('div');
      pills.className = 'cover-pills';
      const pLeft = document.createElement('span');
      pLeft.className = 'cover-pill';
      pLeft.textContent = rel.genre || 'Music';
      const pRight = document.createElement('span');
      pRight.className = 'cover-pill';
      pRight.textContent = rel.duration || shortDate(rel.releaseDate);
      pills.append(pLeft, pRight);
      thumb.appendChild(pills);

      const body = document.createElement('div');
      body.className = 'released-card-body';

      const title = document.createElement('h4');
      title.textContent = rel.title;

      const artist = document.createElement('p');
      artist.className = 'released-card-artist';
      artist.textContent = rel.artist;

      const date = document.createElement('p');
      date.className = 'released-card-date';
      date.textContent = formatDate(rel.releaseDate);

      const actions = document.createElement('div');
      actions.className = 'released-card-actions';

      if (rel.youtubeId) {
        const watchBtn = document.createElement('button');
        watchBtn.type = 'button';
        watchBtn.className = 'btn-watch';
        watchBtn.textContent = 'Watch Now';
        watchBtn.addEventListener('click', () => openVideoModal(rel.youtubeId, rel.title));
        actions.appendChild(watchBtn);
      }

      if (rel.trailerId) {
        const trailerBtn = document.createElement('button');
        trailerBtn.type = 'button';
        trailerBtn.className = 'btn-trailer';
        trailerBtn.textContent = 'Watch Teaser';
        trailerBtn.addEventListener('click', () => openVideoModal(rel.trailerId, `${rel.title} (Teaser)`));
        actions.appendChild(trailerBtn);
      }

      body.append(title, artist, date, actions);
      card.append(thumb, body);
      carouselEl.appendChild(card);
    }
  };

  const updateWheel = (idx) => {
    if (!wheelItems.length) return;
    const total = wheelItems.length;
    activeWheelIdx = ((idx % total) + total) % total;

    wheelItems.forEach((item, i) => {
      let delta = i - activeWheelIdx;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;

      const abs = Math.abs(delta);
      const x = delta * 102;
      const z = -abs * 18;
      const rotY = delta * -22;
      const scale = Math.max(0.76, 1 - abs * 0.14);
      const opacity = abs > 1 ? 0 : 1 - abs * 0.45;

      item.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${rotY}deg) scale(${scale})`;
      item.style.opacity = String(opacity);
      const isActive = delta === 0;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-checked', String(isActive));
      if (isActive) activeGenre = item.getAttribute('data-genre') || 'All';
    });

    renderCarousel();
  };

  wheelItems.forEach((item, i) => {
    item.addEventListener('click', () => updateWheel(i));
  });

  wheelPrev?.addEventListener('click', () => updateWheel(activeWheelIdx - 1));
  wheelNext?.addEventListener('click', () => updateWheel(activeWheelIdx + 1));

  wheelViewport?.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const dir = event.deltaY + event.deltaX > 0 ? 1 : -1;
      updateWheel(activeWheelIdx + dir);
    },
    { passive: false }
  );

  wheelRoot?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      updateWheel(activeWheelIdx + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      updateWheel(activeWheelIdx - 1);
    }
  });

  updateWheel(0);

  viewAllBtn?.addEventListener('click', () => {
    showAll = !showAll;
    renderCarousel();
  });

  const refresh = async () => {
    try {
      const res = await fetch('/api/releases', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      renderFeatured(data.featured);
      allReleased = data.releasedVideos || [];
      allTeasers = data.releasedTeasers || [];
    } catch {
      // Graceful fallback: keep existing state if server/API unreachable
    } finally {
      isLoading = false;
      renderCarousel();
    }
  };

  refresh();
}

function initCircularCarousel() {
  const root = document.querySelector('[data-circular-carousel]');
  const stage = document.querySelector('[data-circular-stage]');
  const slides = Array.from(document.querySelectorAll('.circular-slide'));
  const prevBtn = document.querySelector('[data-circular-prev]');
  const nextBtn = document.querySelector('[data-circular-next]');
  const counterEl = document.querySelector('[data-circular-counter]');
  const captionEl = document.querySelector('[data-circular-caption]');
  if (!root || !stage || !slides.length) return;

  const ring = document.createElement('div');
  ring.className = 'circular-ring';
  for (const slide of slides) ring.appendChild(slide);
  stage.appendChild(ring);

  const total = slides.length;
  const stepDeg = 360 / total;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentAngle = 0;
  let targetAngle = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let dragMoved = false;
  let lastReportedIdx = -1;
  let lastTime = performance.now();
  let rafId = 0;

  const getRadius = () => (window.innerWidth < 680 ? 235 : 350);

  const placeSlides = () => {
    const r = getRadius();
    slides.forEach((slide, i) => {
      const theta = i * stepDeg;
      slide.style.transform = `translate(-50%, -50%) rotateY(${theta}deg) translateZ(${r}px)`;
      const glow = slide.getAttribute('data-glow');
      if (glow) slide.style.setProperty('--slide-glow', glow);
    });
  };

  const render = () => {
    ring.style.transform = `rotateX(-8deg) rotateY(${currentAngle.toFixed(2)}deg)`;

    let bestIdx = 0;
    let bestCos = -2;

    slides.forEach((slide, i) => {
      const worldDeg = i * stepDeg + currentAngle;
      const rad = (worldDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      if (cos > bestCos) {
        bestCos = cos;
        bestIdx = i;
      }
      const frontness = (cos + 1) / 2;
      const brightness = 0.35 + frontness * 0.65;
      const opacity = 0.38 + frontness * 0.62;
      const glowAlpha = 0.03 + frontness * frontness * 0.24;
      const glowSize = 10 + frontness * 22;
      slide.style.opacity = opacity.toFixed(3);
      slide.style.filter = `brightness(${brightness.toFixed(3)})`;
      slide.style.setProperty('--glow-alpha', glowAlpha.toFixed(3));
      slide.style.setProperty('--glow-size', `${glowSize.toFixed(1)}px`);
      slide.classList.toggle('is-active', cos > 0.92);
    });

    if (bestIdx !== lastReportedIdx) {
      lastReportedIdx = bestIdx;
      if (counterEl) {
        counterEl.textContent = `${String(bestIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
      if (captionEl) {
        captionEl.textContent = slides[bestIdx]?.getAttribute('data-caption') || '';
      }
    }
  };

  const tick = (now = performance.now()) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    if (!dragging) {
      if (Math.abs(velocity) > 0.02) {
        targetAngle += velocity;
        velocity *= 0.92;
      } else {
        velocity = 0;
        if (!reduceMotion) targetAngle -= dt * 10;
      }
    }
    const diff = targetAngle - currentAngle;
    currentAngle += reduceMotion ? diff : diff * 0.14;
    render();

    if (!reduceMotion || dragging || Math.abs(diff) > 0.05 || Math.abs(velocity) > 0.02) {
      rafId = requestAnimationFrame(tick);
    } else {
      currentAngle = targetAngle;
      render();
      rafId = 0;
    }
  };

  const kick = () => {
    lastTime = performance.now();
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  const stepBy = (dir) => {
    velocity = 0;
    targetAngle -= dir * stepDeg;
    kick();
  };

  prevBtn?.addEventListener('click', () => stepBy(-1));
  nextBtn?.addEventListener('click', () => stepBy(1));

  slides.forEach((slide, i) => {
    slide.addEventListener('click', () => {
      if (dragMoved) return;
      velocity = 0;
      const desired = -i * stepDeg;
      let delta = ((desired - targetAngle + 180) % 360 + 360) % 360 - 180;
      targetAngle += delta;
      kick();
    });
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepBy(-1);
    }
  });

  stage.addEventListener('pointerdown', (event) => {
    dragging = true;
    dragMoved = false;
    velocity = 0;
    lastX = event.clientX;
    stage.setPointerCapture?.(event.pointerId);
    kick();
  });

  stage.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    if (Math.abs(dx) > 1.5) dragMoved = true;
    const deltaDeg = dx * 0.32;
    targetAngle += deltaDeg;
    velocity = deltaDeg * 0.85;
  });

  const endDrag = () => {
    dragging = false;
    kick();
  };

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  window.addEventListener(
    'resize',
    () => {
      placeSlides();
      render();
    },
    { passive: true }
  );

  placeSlides();
  render();
  if (!reduceMotion) kick();
}

function initAccordionGallery() {
  const gallery = document.querySelector('[data-accordion-gallery]');
  if (!gallery) return;
  const items = Array.from(gallery.querySelectorAll('.acc-gallery-item'));
  if (!items.length) return;

  const activate = (idx) => {
    items.forEach((item, i) => {
      const active = i === idx;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
  };

  items.forEach((item, i) => {
    item.addEventListener('click', () => activate(i));
    item.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover)').matches) activate(i);
    });
  });

  gallery.addEventListener('keydown', (event) => {
    const current = items.findIndex((el) => el.classList.contains('is-active'));
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      activate((current + 1) % items.length);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      activate((current - 1 + items.length) % items.length);
    }
  });
}

function initMagicBento() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;
  const targets = document.querySelectorAll(
    '#academy .cc-card, #academy .courses-head, #batches .batch-pane, #admissions .admissions-form-pane, #admissions .admissions-desk-pane'
  );
  const buttons = document.querySelectorAll(
    '#academy .cc-btn, #academy .raj-chip, #batches .batch-btn, #admissions .adm-tab, #admissions .adm-submit-btn, #admissions .desk-btn'
  );
  if (!targets.length) return;

  targets.forEach((card, idx) => {
    card.classList.add('magic-bento-card');
    card.style.setProperty('--mb-delay', `${(idx % 6) * 55}ms`);

    if (reduceMotion) {
      card.classList.add('is-revealed');
      return;
    }

    let rafId = 0;
    let lastEvent = null;

    const flushCard = () => {
      rafId = 0;
      if (!lastEvent) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = lastEvent.clientX - rect.left;
      const y = lastEvent.clientY - rect.top;
      const xp = (x / rect.width) * 100;
      const yp = (y / rect.height) * 100;
      card.style.setProperty('--glow-x', `${xp.toFixed(1)}%`);
      card.style.setProperty('--glow-y', `${yp.toFixed(1)}%`);
      card.style.setProperty('--glow-intensity', '1');

      if (canHover) {
        const tiltX = ((y / rect.height) - 0.5) * -3.5;
        const tiltY = ((x / rect.width) - 0.5) * 3.5;
        card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
      }
    };

    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      lastEvent = event;
      if (!rafId) rafId = requestAnimationFrame(flushCard);
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastEvent = null;
      card.style.setProperty('--glow-intensity', '0');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    }, { passive: true });

    card.addEventListener('click', (event) => {
      if (event.target.closest('input, select, textarea')) return;
      const rect = card.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.15;
      const ripple = document.createElement('span');
      ripple.className = 'magic-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      card.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    targets.forEach((card) => io.observe(card));
  } else {
    targets.forEach((card) => card.classList.add('is-revealed'));
  }

  buttons.forEach((btn, idx) => {
    btn.classList.add('magic-btn');
    btn.style.setProperty('--btn-delay', `${(idx % 6) * 45}ms`);

    if (reduceMotion || !canHover) return;

    let rafId = 0;
    let lastEvent = null;

    const flushBtn = () => {
      rafId = 0;
      if (!lastEvent) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((lastEvent.clientX - rect.left) / rect.width - 0.5) * 8;
      const dy = ((lastEvent.clientY - rect.top) / rect.height - 0.5) * 6;
      btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
      btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      btn.style.setProperty('--btn-glow-x', `${(((lastEvent.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      btn.style.setProperty('--btn-glow-y', `${(((lastEvent.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    };

    btn.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      lastEvent = event;
      if (!rafId) rafId = requestAnimationFrame(flushBtn);
    }, { passive: true });

    btn.addEventListener('pointerleave', () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastEvent = null;
      btn.style.setProperty('--mag-x', '0px');
      btn.style.setProperty('--mag-y', '0px');
    }, { passive: true });
  });
}

initSpecularButtons();
initMagnets();
initDynamicReleases();
initServiceAccordion();
initScrollExpand();
initAccordionGallery();
initCircularCarousel();
initCoursesGrid();
initAdmissionsForm();
initMagicBento();
initFooterYear();
initOverlayMenu();
