const loginView = document.querySelector('[data-login-view]');
const dashView = document.querySelector('[data-dashboard-view]');
const logoutBtn = document.querySelector('[data-logout]');
const loginForm = document.querySelector('[data-login-form]');
const loginStatus = document.querySelector('[data-login-status]');

const releaseForm = document.querySelector('[data-release-form]');
const formStatus = document.querySelector('[data-form-status]');
const editorHeading = document.querySelector('[data-editor-heading]');
const resetBtn = document.querySelector('[data-reset-form]');
const posterFile = document.querySelector('[data-poster-file]');
const adminList = document.querySelector('[data-admin-list]');

let cachedReleases = [];

function setAuthUI(authed) {
  loginView.hidden = authed;
  dashView.hidden = !authed;
  logoutBtn.hidden = !authed;
}

async function checkSession() {
  const res = await fetch('/api/admin/me', { cache: 'no-store' });
  const data = await res.json();
  setAuthUI(Boolean(data.authenticated));
  if (data.authenticated) {
    await loadReleases();
  }
}

function resetEditor() {
  releaseForm.reset();
  releaseForm.elements.id.value = '';
  releaseForm.elements.published.checked = true;
  editorHeading.textContent = 'New Music Release';
  formStatus.textContent = '';
}

function populateEditor(rel) {
  releaseForm.elements.id.value = rel.id;
  releaseForm.elements.title.value = rel.title || '';
  releaseForm.elements.artist.value = rel.artist || '';
  releaseForm.elements.status.value = rel.status || 'UPCOMING';
  releaseForm.elements.genre.value = rel.genre || 'Hindi';
  releaseForm.elements.releaseDate.value = rel.releaseDate || '';
  releaseForm.elements.duration.value = rel.duration || '';
  releaseForm.elements.youtubeUrl.value = rel.youtubeUrl || '';
  releaseForm.elements.trailerUrl.value = rel.trailerUrl || '';
  releaseForm.elements.posterUrl.value = rel.posterUrl || '';
  releaseForm.elements.description.value = rel.description || '';
  releaseForm.elements.published.checked = Boolean(rel.published);
  editorHeading.textContent = `Edit: ${rel.title}`;
  formStatus.textContent = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderReleaseList(releases) {
  adminList.textContent = '';
  if (!releases.length) {
    const empty = document.createElement('li');
    empty.className = 'admin-empty';
    empty.textContent = 'No releases yet. Add your first announcement on the left.';
    adminList.appendChild(empty);
    return;
  }

  for (const rel of releases) {
    const li = document.createElement('li');
    li.className = 'admin-item';

    const meta = document.createElement('div');
    meta.className = 'admin-item-meta';

    const badge = document.createElement('span');
    badge.className = `release-badge release-badge--${rel.status.toLowerCase().replace(/\s+/g, '-')}`;
    badge.textContent = rel.published ? rel.status : `${rel.status} (Draft)`;

    const title = document.createElement('strong');
    title.textContent = rel.title;

    const sub = document.createElement('small');
    sub.textContent = `${rel.artist}${rel.releaseDate ? ` • ${rel.releaseDate}` : ' • Date TBA'}`;

    meta.append(badge, title, sub);

    const actions = document.createElement('div');
    actions.className = 'admin-item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-secondary btn-xs';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => populateEditor(rel));

    const togglePubBtn = document.createElement('button');
    togglePubBtn.type = 'button';
    togglePubBtn.className = 'btn-secondary btn-xs';
    togglePubBtn.textContent = rel.published ? 'Unpublish' : 'Publish';
    togglePubBtn.addEventListener('click', async () => {
      await fetch(`/api/admin/releases/${encodeURIComponent(rel.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !rel.published }),
      });
      await loadReleases();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-secondary btn-xs btn-danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      await fetch(`/api/admin/releases/${encodeURIComponent(rel.id)}`, { method: 'DELETE' });
      if (releaseForm.elements.id.value === rel.id) resetEditor();
      await loadReleases();
    });

    actions.append(editBtn, togglePubBtn, delBtn);
    li.append(meta, actions);
    adminList.appendChild(li);
  }
}

async function loadReleases() {
  const res = await fetch('/api/admin/releases', { cache: 'no-store' });
  if (res.status === 401) {
    setAuthUI(false);
    return;
  }
  const data = await res.json();
  cachedReleases = data.releases || [];
  renderReleaseList(cachedReleases);
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginStatus.textContent = '';
  const password = loginForm.elements.password.value;
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) {
    loginStatus.textContent = data.error || 'Sign-in failed.';
    return;
  }
  loginForm.reset();
  setAuthUI(true);
  await loadReleases();
});

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  setAuthUI(false);
});

posterFile.addEventListener('change', () => {
  const file = posterFile.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    formStatus.textContent = 'Uploading poster...';
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUri: reader.result }),
    });
    const data = await res.json();
    if (!res.ok) {
      formStatus.textContent = data.error || 'Upload failed.';
      return;
    }
    releaseForm.elements.posterUrl.value = data.posterUrl;
    formStatus.textContent = 'Poster uploaded.';
  };
  reader.readAsDataURL(file);
});

releaseForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formStatus.textContent = '';

  const id = releaseForm.elements.id.value.trim();
  const payload = {
    title: releaseForm.elements.title.value.trim(),
    artist: releaseForm.elements.artist.value.trim(),
    status: releaseForm.elements.status.value,
    genre: releaseForm.elements.genre.value,
    releaseDate: releaseForm.elements.releaseDate.value,
    duration: releaseForm.elements.duration.value.trim(),
    youtubeUrl: releaseForm.elements.youtubeUrl.value.trim(),
    trailerUrl: releaseForm.elements.trailerUrl.value.trim(),
    posterUrl: releaseForm.elements.posterUrl.value.trim(),
    description: releaseForm.elements.description.value.trim(),
    published: releaseForm.elements.published.checked,
  };

  if (!payload.title || !payload.artist) {
    formStatus.textContent = 'Video title and artist name are required.';
    return;
  }

  const endpoint = id ? `/api/admin/releases/${encodeURIComponent(id)}` : '/api/admin/releases';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    formStatus.textContent = data.error || 'Could not save release.';
    return;
  }

  resetEditor();
  formStatus.textContent = 'Release saved and homepage updated.';
  await loadReleases();
});

resetBtn.addEventListener('click', resetEditor);

checkSession();
