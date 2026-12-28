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

function initSlotBooking() {
  const modal = document.querySelector('[data-slot-modal]');
  const openBtns = document.querySelectorAll('[data-slot-open]');
  const closeBtn = modal?.querySelector('[data-slot-close]');
  const form = modal?.querySelector('[data-slot-form]');
  const status = modal?.querySelector('[data-slot-status]');
  const dateInput = form?.querySelector('input[name="date"]');
  if (!modal || !form || !status) return;

  if (dateInput) {
    dateInput.min = new Date().toISOString().slice(0, 10);
  }

  openBtns.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      status.textContent = '';
      if (typeof modal.showModal === 'function') modal.showModal();
    });
  });

  closeBtn?.addEventListener('click', () => {
    if (typeof modal.close === 'function') modal.close();
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal && typeof modal.close === 'function') {
      modal.close();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || '').trim();
    const date = String(data.get('date') || '').trim();
    const time = String(data.get('time') || '').trim();

    if (!name || !email || !email.includes('@') || !phone || !service || !date || !time) {
      status.textContent = 'Please fill in your name, valid email, phone number, service, date, and time.';
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    status.textContent = 'Booking slot...';

    try {
      const res = await fetch('/api/book-slot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, service, date, time }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        status.textContent = payload.error || 'Could not submit slot request.';
        return;
      }

      let emailSent = Boolean(payload.emailForwarded);
      if (!emailSent && window.location.protocol === 'https:') {
        try {
          const fsRes = await fetch('https://formsubmit.co/ajax/editornitt07@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: `New Studio Slot Booking: ${name} (${date} ${time})`,
              _replyto: email,
              email,
              Name: name,
              Email: email,
              Phone: phone,
              Service: service,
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
        ? `Slot booked for ${date} at ${time}. Sent directly to editornitt07@gmail.com.`
        : `Slot saved for ${date} at ${time}. Add GMAIL_APP_PASSWORD in .env / Vercel env to auto-send to editornitt07@gmail.com.`;
      form.reset();
    } catch {
      status.textContent = 'Could not reach server. Please try again.';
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

function initAcademyModal() {
  const modal = document.querySelector('[data-raj-modal]');
  const closeBtn = modal?.querySelector('[data-raj-close]');
  const bookBtn = modal?.querySelector('[data-raj-book]');
  const badgeEl = modal?.querySelector('[data-raj-modal-badge]');
  const titleEl = modal?.querySelector('[data-raj-modal-title]');
  const subEl = modal?.querySelector('[data-raj-modal-subtitle]');
  const bodyEl = modal?.querySelector('[data-raj-modal-body]');
  const triggers = document.querySelectorAll('[data-raj-open]');
  if (!modal || !bodyEl || !triggers.length) return;

  const DATA = {
    'music-production': {
      badge: '6 Months Validity · Certified Course · 100% Guaranteed',
      title: 'Music Production Course',
      subtitle: 'Complete studio training with free instrument learning included (Harmonium, Piano, Guitar, Tabla & Flute).',
      groups: [
        {
          heading: 'Module 1 – Introduction to Music Production',
          items: [
            'Introduction to Music Industry',
            'Basics of Sound & Audio Engineering',
            'Music Theory & Musical Instruments (Free Included)',
            'Rhythm, Beats & Tempo',
            'Introduction to Digital Audio Workstations (DAW)',
          ],
        },
        {
          heading: 'Module 2 – Professional Music Software Training',
          items: ['FL Studio', 'Logic Pro', 'Ableton Live', 'Cubase', 'Studio One', 'Pro Tools'],
        },
        {
          heading: 'Module 3 – Beat Making & Music Composition',
          items: [
            'Professional Beat Making',
            'Melody Creation',
            'Chord Progressions',
            'Drum Programming',
            'Bass & Synth Design',
            'Bollywood Music Production',
            'Hip-Hop & Trap Production',
            'Electronic Music Production',
            'Background Music Composition',
          ],
        },
        {
          heading: 'Module 4 – Recording & Sound Engineering',
          items: [
            'Professional Vocal Recording',
            'Microphone Techniques',
            'Audio Interface Setup',
            'Studio Recording Techniques',
            'Instrument Recording',
            'Voice Over Recording',
            'Sound Design',
          ],
        },
        {
          heading: 'Module 5 – Mixing & Mastering',
          items: [
            'Professional Audio Mixing',
            'EQ & Compression',
            'Reverb & Delay',
            'Vocal Processing',
            'Stereo Imaging',
            'Professional Mastering',
            'Industry-Level Audio Export',
          ],
        },
        {
          heading: 'Module 6 – Final Professional Project',
          items: [
            'Complete Original Song Production',
            'Vocal Recording',
            'Arrangement & Composition',
            'Mixing & Mastering',
            'Final Music Release Preparation',
            'Professional Portfolio Development',
          ],
        },
        {
          heading: 'Module 7 – Free Instrument Learning Included',
          items: ['Harmonium', 'Piano', 'Guitar', 'Tabla', 'Flute'],
        },
      ],
    },
    'film-making': {
      badge: 'Certified Course · 15 Modules',
      title: 'Film Making & Direction Course',
      subtitle: 'Complete filmmaking pipeline from script and storyboarding to editing and a final short film project.',
      groups: [
        {
          heading: 'Course Modules',
          items: [
            'Introduction to Film Industry',
            'Film Production Fundamentals',
            'Script Writing & Screenplay',
            'Story Development',
            'Film Direction',
            'Shot Division & Storyboarding',
            'Actor Direction',
            'Cinematography',
            'Production Planning',
            'Location Scouting',
            'Production Management',
            'Film Editing Workflow',
            'Background Music & Sound Design',
            'Film Post Production',
            'Final Short Film Project',
          ],
        },
      ],
    },
    'video-editing': {
      badge: 'Certified Course · 8 Software Tools',
      title: 'Video Editing & Graphic Design Course',
      subtitle: 'Hands-on software training covering editing, VFX, color grading, graphic design, audio, and 3D animation.',
      table: [
        ['Adobe Premiere Pro', 'Professional Video Editing'],
        ['Adobe After Effects', 'VFX & Motion Graphics'],
        ['DaVinci Resolve', 'Color Grading & Editing'],
        ['CapCut', 'Social Media Video Editing'],
        ['Adobe Photoshop', 'Photo Editing & Design'],
        ['Adobe Illustrator', 'Vector Graphics'],
        ['Adobe Audition', 'Audio Editing'],
        ['Blender', '3D Design & Animation'],
      ],
    },
    'ott-production': {
      badge: 'Certified Course · 17 Modules',
      title: 'OTT & Web Series Production',
      subtitle: 'End-to-end training for digital web series, casting, budgeting, shoots, trailers, and OTT delivery.',
      groups: [
        {
          heading: 'Training Modules',
          items: [
            'OTT Industry Introduction',
            'Web Series Concept Development',
            'Story & Screenplay Writing',
            'Episode Planning',
            'Character Development',
            'Casting & Auditions',
            'Production Budgeting',
            'Shooting Schedule',
            'Camera & Cinematography',
            'Direction & Acting Coordination',
            'Video Editing',
            'Sound Design',
            'Background Score',
            'Color Grading',
            'Post Production',
            'Trailer & Promotional Content',
            'OTT Delivery & Distribution Fundamentals',
          ],
        },
      ],
    },
    'song-writing': {
      badge: 'Certified Course · 15 Modules',
      title: 'Song Writing & Music Composition',
      subtitle: 'Craft lyrics, hook lines, melodies, chord progressions, arrangements, and learn publishing basics.',
      groups: [
        {
          heading: 'Training Modules',
          items: [
            'Hindi Songwriting',
            'Bollywood Lyrics Writing',
            'Romantic Song Writing',
            'Sad & Emotional Song Writing',
            'Rap & Hip-Hop Lyrics',
            'Punjabi Songwriting',
            'Hook Line Creation',
            'Melody Writing',
            'Music Composition',
            'Chord Progressions',
            'Song Structure',
            'Vocal Melody Development',
            'Song Arrangement',
            'Background Score Writing',
            'Copyright & Music Publishing Basics',
          ],
        },
      ],
    },
    'practical-projects': {
      badge: 'Hands-On Studio Shoots · 5 Live Projects',
      title: 'Practical Projects',
      subtitle: 'Real production experience with studio cameras, lighting, microphones, and post-production workflow.',
      groups: [
        {
          heading: 'Included Live Shoots',
          items: [
            'Music Video Shooting',
            'Short Film Shooting',
            'Interview & Podcast Shooting',
            'Commercial Advertisement Shooting',
            'Cinematic Documentary Shooting',
          ],
        },
      ],
    },
    'production-services': {
      badge: '100% Guarantee · Certified Capability',
      title: 'Our Production House Services',
      subtitle: 'Complete music production, film production, cinematography, VFX, color grading, and post-production.',
      groups: [
        {
          heading: 'A. Music Production Services',
          items: [
            'Complete Song Production',
            'Music Composition',
            'Music Arrangement',
            'Background Music',
            'Film Background Score',
            'Vocal Recording',
            'Mixing & Mastering',
            'Jingles & Advertising Music',
            'Album & Single Production',
            'Music Video Production',
          ],
        },
        {
          heading: 'B. Film & Video Production Services',
          items: [
            'Feature Film Production',
            'Short Film Production',
            'OTT Web Series Production',
            'Music Video Production',
            'Advertisement Films',
            'Corporate Films',
            'Documentary Films',
            'Camera & Cinematography',
            'Professional Video Editing',
            'VFX & Motion Graphics',
            'Color Grading',
            'Complete Post Production',
          ],
        },
      ],
    },
  };

  const openDetails = (key) => {
    const entry = DATA[key];
    if (!entry) return;
    if (badgeEl) badgeEl.textContent = entry.badge;
    if (titleEl) titleEl.textContent = entry.title;
    if (subEl) subEl.textContent = entry.subtitle;
    bodyEl.textContent = '';

    if (entry.groups) {
      for (const g of entry.groups) {
        const box = document.createElement('div');
        box.className = 'raj-mod-group';
        const h4 = document.createElement('h4');
        h4.textContent = g.heading;
        const ul = document.createElement('ul');
        ul.className = 'raj-mod-list';
        for (const item of g.items) {
          const li = document.createElement('li');
          li.textContent = item;
          ul.appendChild(li);
        }
        box.append(h4, ul);
        bodyEl.appendChild(box);
      }
    }

    if (entry.table) {
      const box = document.createElement('div');
      box.className = 'raj-mod-group';
      const table = document.createElement('table');
      table.className = 'raj-soft-table';
      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      for (const col of ['Software', 'Training']) {
        const th = document.createElement('th');
        th.textContent = col;
        headRow.appendChild(th);
      }
      thead.appendChild(headRow);
      const tbody = document.createElement('tbody');
      for (const [sw, tr] of entry.table) {
        const row = document.createElement('tr');
        const td1 = document.createElement('td');
        td1.textContent = sw;
        const td2 = document.createElement('td');
        td2.textContent = tr;
        row.append(td1, td2);
        tbody.appendChild(row);
      }
      table.append(thead, tbody);
      box.appendChild(table);
      bodyEl.appendChild(box);
    }

    if (typeof modal.showModal === 'function') modal.showModal();
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openDetails(btn.getAttribute('data-raj-open')));
  });
  closeBtn?.addEventListener('click', () => {
    if (typeof modal.close === 'function') modal.close();
  });
  bookBtn?.addEventListener('click', () => {
    if (typeof modal.close === 'function') modal.close();
  });
  modal.addEventListener('click', (event) => {
    if (event.target === modal && typeof modal.close === 'function') modal.close();
  });
}

initSpecularButtons();
initSlotBooking();
initMagnets();
initDynamicReleases();
initServiceAccordion();
initScrollExpand();
initAccordionGallery();
initCircularCarousel();
initAcademyModal();
initFooterYear();
initOverlayMenu();
