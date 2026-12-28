function initCardNav(root) {
  const toggleBtn = root.querySelector('[data-cardnav-toggle]');
  const label = root.querySelector('[data-cardnav-label]');
  const cards = Array.from(root.querySelectorAll('.cardnav-card'));
  const links = root.querySelectorAll('.cardnav-link');
  if (!toggleBtn) return;

  const setOpen = (open) => {
    root.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close' : 'Menu';
    cards.forEach((c, i) => {
      c.style.transitionDelay = open ? `${60 + i * 60}ms` : '0ms';
    });
  };

  toggleBtn.addEventListener('click', () => {
    setOpen(!root.classList.contains('is-open'));
  });

  links.forEach((a) => {
    a.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
    }
  });

  document.addEventListener('click', (e) => {
    if (root.classList.contains('is-open') && !root.contains(e.target)) {
      setOpen(false);
    }
  });
}

document.querySelectorAll('[data-cardnav]').forEach(initCardNav);
