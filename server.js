const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const tls = require('tls');

const PORT = Number(process.env.PORT) || 4173;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');

// Load .env into process.env without overwriting existing shell vars
const ENV_FILE = path.join(ROOT, '.env');
if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const YT_CACHE_TTL_MS = 30 * 60 * 1000;
let ytCache = { fetchedAt: 0, items: [] };
const UPLOADS_DIR = path.join(ROOT, 'uploads');
const RELEASES_FILE = path.join(DATA_DIR, 'releases.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const STUDIO_BOOKING_EMAIL = 'editornitt07@gmail.com';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const VALID_STATUSES = new Set(['UPCOMING', 'ANNOUNCED', 'OUT NOW']);
const VALID_GENRES = new Set(['Hindi', 'Punjabi', 'Devotional', 'Teasers']);
const API_DIR = path.join(ROOT, 'api');
const TEST_DIR = path.join(ROOT, 'testsprite_tests');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://i.ytimg.com data:; frame-src https://www.youtube-nocookie.com https://www.youtube.com; connect-src 'self' https://formsubmit.co; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};

const rateStore = new Map();
function checkRateLimit(key, maxHits, windowMs) {
  const now = Date.now();
  const hits = (rateStore.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= maxHits) {
    rateStore.set(key, hits);
    return false;
  }
  hits.push(now);
  rateStore.set(key, hits);
  return true;
}

function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function verifySameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const o = new URL(origin);
    const host = String(req.headers.host || '').split(':')[0];
    return o.hostname === host;
  } catch {
    return false;
  }
}

function stripCrLf(str) {
  return String(str || '').replace(/[\r\n\0]/g, ' ').trim();
}

function sanitizePosterUrl(raw) {
  const s = stripCrLf(raw).slice(0, 300);
  if (!s) return '';
  if (/^(\/)?(images|uploads)\/[a-zA-Z0-9._/-]+$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '';
  }
  return '';
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(RELEASES_FILE)) {
  fs.writeFileSync(RELEASES_FILE, '[]', 'utf8');
}

function getOrCreateAdminConfig() {
  if (fs.existsSync(ADMIN_FILE)) {
    return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8'));
  }
  const initialPassword = process.env.STUDIO_ADMIN_PASSWORD || crypto.randomBytes(24).toString('base64url');
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(initialPassword, salt, 64).toString('hex');
  const secret = crypto.randomBytes(32).toString('hex');
  const config = { salt, hash, secret };
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(config, null, 2), 'utf8');
  return config;
}

const adminConfig = getOrCreateAdminConfig();

function verifyPassword(password) {
  if (typeof password !== 'string' || !password) return false;
  const derived = crypto.scryptSync(password, adminConfig.salt, 64);
  const expected = Buffer.from(adminConfig.hash, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', adminConfig.secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', adminConfig.secret).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function isAuthenticated(req) {
  const cookies = parseCookies(req);
  return Boolean(verifyToken(cookies.studio_session));
}

function extractYouTubeId(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = u.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com') {
      if (u.searchParams.get('v')) {
        const id = u.searchParams.get('v');
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
      }
      const parts = u.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts') && /^[a-zA-Z0-9_-]{11}$/.test(parts[1] || '')) {
        return parts[1];
      }
    }
  } catch {
    return '';
  }
  return '';
}

function readReleases() {
  try {
    const list = JSON.parse(fs.readFileSync(RELEASES_FILE, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeReleases(list) {
  fs.writeFileSync(RELEASES_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function sanitizeReleaseInput(body, existing = null) {
  const title = String(body.title ?? existing?.title ?? '').trim().slice(0, 140);
  const artist = String(body.artist ?? existing?.artist ?? '').trim().slice(0, 140);
  const rawGenre = String(body.genre ?? existing?.genre ?? 'Hindi').trim();
  const genre = VALID_GENRES.has(rawGenre) ? rawGenre : 'Hindi';
  const duration = String(body.duration ?? existing?.duration ?? '').trim().slice(0, 20);
  const description = String(body.description ?? existing?.description ?? '').trim().slice(0, 500);
  const rawDate = String(body.releaseDate ?? existing?.releaseDate ?? '').trim();
  const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
  const rawStatus = String(body.status ?? existing?.status ?? 'ANNOUNCED').toUpperCase();
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : 'ANNOUNCED';
  const youtubeUrl = String(body.youtubeUrl ?? existing?.youtubeUrl ?? '').trim().slice(0, 300);
  const youtubeId = extractYouTubeId(youtubeUrl);
  const trailerUrl = String(body.trailerUrl ?? existing?.trailerUrl ?? '').trim().slice(0, 300);
  const trailerId = extractYouTubeId(trailerUrl);
  const posterUrl = sanitizePosterUrl(body.posterUrl ?? existing?.posterUrl ?? '');
  const published = typeof body.published === 'boolean' ? body.published : Boolean(existing?.published);

  return {
    title,
    artist,
    genre,
    duration,
    description,
    releaseDate,
    status,
    youtubeUrl,
    youtubeId,
    trailerUrl,
    trailerId,
    posterUrl,
    published,
  };
}

function buildPublicReleasePayload(releases) {
  const published = releases
    .filter((r) => r.published)
    .map((r) => ({
      ...r,
      genre: VALID_GENRES.has(r.genre) ? r.genre : 'Hindi',
      youtubeId: extractYouTubeId(r.youtubeUrl),
      trailerId: extractYouTubeId(r.trailerUrl),
    }))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

  // Priority:
  // 1-2. Latest UPCOMING or ANNOUNCED release (with its trailer if present)
  // 3-4. Otherwise latest OUT NOW release (using its trailer/teaser if present)
  // 5. Never duplicate the same video in the featured area
  const upcoming = published.find((r) => r.status === 'UPCOMING' || r.status === 'ANNOUNCED');
  const latestReleased = published.find((r) => r.status === 'OUT NOW' && r.genre !== 'Teasers') || published.find((r) => r.status === 'OUT NOW');
  const featuredBase = upcoming || latestReleased || published[0] || null;

  let featured = null;
  if (featuredBase) {
    const previewVideoId = featuredBase.trailerId || featuredBase.youtubeId || '';
    const isTrailerPreview = Boolean(featuredBase.trailerId);
    featured = {
      ...featuredBase,
      previewVideoId,
      isTrailerPreview,
      ctaLabel: isTrailerPreview ? 'Watch Trailer' : 'Watch Now',
    };
  }

  // Released videos exclude teasers and exclude the featured item if it's already an OUT NOW video without a separate trailer
  const releasedVideos = published.filter((r) => {
    if (r.status !== 'OUT NOW' || r.genre === 'Teasers') return false;
    if (featured && r.id === featured.id && !featured.isTrailerPreview) return false;
    return true;
  });

  // Separate Released Trailers & Teasers list (deduplicated by videoId, never duplicating the featured preview)
  const seenTeaserIds = new Set();
  const releasedTeasers = published
    .filter((r) => {
      if (r.status !== 'OUT NOW') return false;
      if (featured && r.id === featured.id && !r.trailerId) return false;
      return r.genre === 'Teasers' || Boolean(r.trailerId);
    })
    .map((r) => ({
      id: r.id,
      title: r.genre === 'Teasers' ? r.title : `${r.title} (Teaser)`,
      artist: r.artist,
      releaseDate: r.releaseDate,
      videoId: r.trailerId || r.youtubeId,
      posterUrl: r.trailerId ? `https://i.ytimg.com/vi/${r.trailerId}/hqdefault.jpg` : r.posterUrl,
      label: r.genre === 'Teasers' ? 'Watch Teaser' : 'Watch Trailer',
    }))
    .filter((t) => {
      if (!t.videoId || (featured && t.videoId === featured.previewVideoId)) return false;
      if (seenTeaserIds.has(t.videoId)) return false;
      seenTeaserIds.add(t.videoId);
      return true;
    });

  return { featured, releasedVideos, releasedTeasers, count: published.length };
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function savePosterDataUri(dataUri) {
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUri || '');
  if (!match) return '';
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 4 * 1024 * 1024) return '';
  const filename = `poster-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buf);
  return `uploads/${filename}`;
}

function classifyYouTubeGenre(title, description) {
  const text = `${title} ${description}`;
  if (/\b(teaser|trailer|promo|promotional|glimpse|motion\s*poster)\b/i.test(text)) {
    return 'Teasers';
  }
  if (/\b(punjabi|jatt|yaar|pind|jann)\b/i.test(text)) {
    return 'Punjabi';
  }
  return 'Hindi';
}

function parseYouTubeArtist(title, ownerTitle) {
  const dashSplit = title.split(/\s[-–|]\s/);
  if (dashSplit.length >= 2) {
    return dashSplit[1].trim().slice(0, 120) || ownerTitle || 'GOD’S MUSIC MP3';
  }
  return ownerTitle || 'GOD’S MUSIC MP3';
}

async function fetchYouTubeUploads() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const playlistId = process.env.YOUTUBE_UPLOADS_PLAYLIST_ID;
  if (!apiKey || !playlistId) return ytCache.items;

  if (ytCache.items.length && Date.now() - ytCache.fetchedAt < YT_CACHE_TTL_MS) {
    return ytCache.items;
  }

  try {
    const url =
      `https://www.googleapis.com/youtube/v3/playlistItems` +
      `?part=snippet&maxResults=8&playlistId=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return ytCache.items;

    const json = await res.json();
    const mapped = (Array.isArray(json.items) ? json.items : [])
      .map((entry) => {
        const s = entry?.snippet;
        const videoId = s?.resourceId?.videoId;
        if (!videoId || s?.title === 'Private video' || s?.title === 'Deleted video') return null;
        const title = String(s.title || '').trim();
        const description = String(s.description || '').trim();
        const posterUrl =
          s.thumbnails?.high?.url ||
          s.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
        const publishedAt = s.publishedAt || new Date().toISOString();
        return {
          id: `yt-${videoId}`,
          title,
          artist: parseYouTubeArtist(title, s.videoOwnerChannelTitle),
          genre: classifyYouTubeGenre(title, description),
          duration: '',
          description: description.split('\n')[0].slice(0, 180) || 'Official release from GOD’S MUSIC MP3.',
          releaseDate: publishedAt.slice(0, 10),
          status: 'OUT NOW',
          youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
          trailerUrl: '',
          posterUrl,
          published: true,
          createdAt: publishedAt,
          updatedAt: publishedAt,
        };
      })
      .filter(Boolean);

    if (mapped.length) {
      ytCache = { fetchedAt: Date.now(), items: mapped };
    }
    return ytCache.items;
  } catch {
    return ytCache.items;
  }
}

function mergeReleasesWithYouTube(manualReleases, ytUploads) {
  const seenIds = new Set();
  for (const r of manualReleases) {
    const yId = extractYouTubeId(r.youtubeUrl);
    const tId = extractYouTubeId(r.trailerUrl);
    if (yId) seenIds.add(yId);
    if (tId) seenIds.add(tId);
  }
  const extraUploads = ytUploads.filter((u) => {
    const yId = extractYouTubeId(u.youtubeUrl);
    return yId && !seenIds.has(yId);
  });
  return [...manualReleases, ...extraUploads];
}

function sendViaGmailSmtp({ name, email, phone, service, date, time }) {
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!pass) return Promise.resolve(false);
  const user = STUDIO_BOOKING_EMAIL;

  return new Promise((resolve) => {
    const socket = tls.connect(465, 'smtp.gmail.com', { servername: 'smtp.gmail.com' });
    let buf = '';
    let step = 0;
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(5000, () => done(false));
    socket.on('error', () => done(false));

    const sendLine = (line) => socket.write(`${line}\r\n`);
    socket.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      if (!buf.includes('\r\n')) return;
      const lines = buf.split('\r\n');
      buf = lines.pop() || '';
      const last = lines.filter(Boolean).pop() || '';
      if (!/^\d{3}\s/.test(last)) return;
      const code = Number(last.slice(0, 3));
      if (code >= 400) return done(false);

      if (step === 0) { step = 1; sendLine('EHLO localhost'); }
      else if (step === 1) { step = 2; sendLine('AUTH LOGIN'); }
      else if (step === 2) { step = 3; sendLine(Buffer.from(user).toString('base64')); }
      else if (step === 3) { step = 4; sendLine(Buffer.from(pass).toString('base64')); }
      else if (step === 4) { step = 5; sendLine(`MAIL FROM:<${user}>`); }
      else if (step === 5) { step = 6; sendLine(`RCPT TO:<${user}>`); }
      else if (step === 6) { step = 7; sendLine('DATA'); }
      else if (step === 7) {
        step = 8;
        const msg = [
          `From: "GOD'S MUSIC MP3" <${user}>`,
          `To: <${user}>`,
          `Reply-To: <${email}>`,
          `Subject: New Studio Slot Booking: ${name} (${date} ${time})`,
          'Content-Type: text/plain; charset=utf-8',
          '',
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Service: ${service}`,
          `Date: ${date}`,
          `Time: ${time}`,
          '.',
        ].join('\r\n');
        sendLine(msg);
      } else if (step === 8) { step = 9; sendLine('QUIT'); done(true); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const clientIp = getClientIp(req);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, { ...SECURITY_HEADERS });
    return res.end();
  }

  if (['POST', 'PUT', 'DELETE'].includes(req.method) && !verifySameOrigin(req)) {
    return sendJson(res, 403, { error: 'Forbidden origin' });
  }

  if (urlPath.startsWith('/api/') && !checkRateLimit(`api:${clientIp}`, 120, 60 * 1000)) {
    return sendJson(res, 429, { error: 'Too many requests. Please slow down.' }, { 'Retry-After': '60' });
  }

  // Public Releases API (merges manual releases + 30-min cached YouTube uploads)
  if (req.method === 'GET' && urlPath === '/api/releases') {
    const manual = readReleases();
    const ytUploads = await fetchYouTubeUploads();
    const merged = mergeReleasesWithYouTube(manual, ytUploads);
    return sendJson(res, 200, buildPublicReleasePayload(merged));
  }

  // Public Slot Booking API -> forwards to editornitt07@gmail.com & saves locally
  if (req.method === 'POST' && urlPath === '/api/book-slot') {
    if (!checkRateLimit(`slot:${clientIp}`, 10, 15 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many booking attempts. Please wait a few minutes.' }, { 'Retry-After': '900' });
    }
    try {
      const body = await readJsonBody(req, 32 * 1024);
      const name = stripCrLf(body.name).slice(0, 120);
      const email = stripCrLf(body.email).slice(0, 160);
      const phone = stripCrLf(body.phone).slice(0, 24);
      const service = stripCrLf(body.service).slice(0, 160);
      const date = stripCrLf(body.date).slice(0, 20);
      const time = stripCrLf(body.time).slice(0, 20);

      if (
        !name ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^[+\d\s()-]{7,24}$/.test(phone) ||
        !service ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !/^\d{2}:\d{2}$/.test(time)
      ) {
        return sendJson(res, 400, { error: 'Please provide valid name, email, phone, service, date, and time.' });
      }

      const booking = {
        id: `slot-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        name,
        email,
        phone,
        service,
        date,
        time,
        to: STUDIO_BOOKING_EMAIL,
        createdAt: new Date().toISOString(),
      };

      const existing = fs.existsSync(BOOKINGS_FILE)
        ? JSON.parse(fs.readFileSync(BOOKINGS_FILE, 'utf8').replace(/^\uFEFF/, '') || '[]')
        : [];
      existing.unshift(booking);
      fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(existing, null, 2), 'utf8');

      const emailForwarded = await sendViaGmailSmtp({ name, email, phone, service, date, time });
      return sendJson(res, 201, { ok: true, booking, emailForwarded });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Auth endpoints
  if (req.method === 'GET' && urlPath === '/api/admin/me') {
    return sendJson(res, 200, { authenticated: isAuthenticated(req) });
  }

  if (req.method === 'POST' && urlPath === '/api/admin/login') {
    if (!checkRateLimit(`login:${clientIp}`, 5, 15 * 60 * 1000)) {
      return sendJson(
        res,
        429,
        { error: 'Too many failed login attempts. Try again in 15 minutes.' },
        { 'Retry-After': '900', 'X-Robots-Tag': 'noindex, nofollow' }
      );
    }
    try {
      const body = await readJsonBody(req, 16 * 1024);
      if (!verifyPassword(body.password)) {
        return sendJson(res, 401, { error: 'Invalid password' }, { 'X-Robots-Tag': 'noindex, nofollow' });
      }
      const token = signToken({ role: 'admin', exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
      const isHttps = req.headers['x-forwarded-proto'] === 'https';
      const cookieFlags = `HttpOnly; Path=/; SameSite=Strict; Max-Age=604800${isHttps ? '; Secure' : ''}`;
      return sendJson(
        res,
        200,
        { authenticated: true },
        {
          'Set-Cookie': `studio_session=${encodeURIComponent(token)}; ${cookieFlags}`,
          'X-Robots-Tag': 'noindex, nofollow',
        }
      );
    } catch {
      return sendJson(res, 400, { error: 'Invalid request' }, { 'X-Robots-Tag': 'noindex, nofollow' });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/admin/logout') {
    return sendJson(
      res,
      200,
      { authenticated: false },
      { 'Set-Cookie': 'studio_session=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0' }
    );
  }

  // Protected Admin Releases API
  if (urlPath.startsWith('/api/admin/')) {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }

    if (req.method === 'GET' && urlPath === '/api/admin/releases') {
      const releases = readReleases().map((r) => ({ ...r, youtubeId: extractYouTubeId(r.youtubeUrl) }));
      return sendJson(res, 200, { releases });
    }

    if (req.method === 'POST' && urlPath === '/api/admin/upload') {
      try {
        const body = await readJsonBody(req);
        const savedPath = savePosterDataUri(body.dataUri);
        if (!savedPath) return sendJson(res, 400, { error: 'Invalid image (PNG/JPG/WEBP under 4MB required)' });
        return sendJson(res, 201, { posterUrl: savedPath });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && urlPath === '/api/admin/releases') {
      try {
        const body = await readJsonBody(req);
        const clean = sanitizeReleaseInput(body);
        if (!clean.title || !clean.artist) {
          return sendJson(res, 400, { error: 'Title and artist are required.' });
        }
        if (clean.youtubeUrl && !clean.youtubeId) {
          return sendJson(res, 400, { error: 'Invalid YouTube URL.' });
        }
        if (clean.trailerUrl && !clean.trailerId) {
          return sendJson(res, 400, { error: 'Invalid Trailer YouTube URL.' });
        }
        const now = new Date().toISOString();
        const item = {
          id: `rel-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          ...clean,
          createdAt: now,
          updatedAt: now,
        };
        const releases = readReleases();
        releases.unshift(item);
        writeReleases(releases);
        return sendJson(res, 201, { release: item });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    const idMatch = /^\/api\/admin\/releases\/([a-zA-Z0-9_-]+)$/.exec(urlPath);
    if (idMatch) {
      const id = idMatch[1];
      const releases = readReleases();
      const idx = releases.findIndex((r) => r.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Release not found' });

      if (req.method === 'PUT') {
        try {
          const body = await readJsonBody(req);
          const clean = sanitizeReleaseInput(body, releases[idx]);
          if (!clean.title || !clean.artist) {
            return sendJson(res, 400, { error: 'Title and artist are required.' });
          }
          if (clean.youtubeUrl && !clean.youtubeId) {
            return sendJson(res, 400, { error: 'Invalid YouTube URL.' });
          }
          if (clean.trailerUrl && !clean.trailerId) {
            return sendJson(res, 400, { error: 'Invalid Trailer YouTube URL.' });
          }
          releases[idx] = {
            ...releases[idx],
            ...clean,
            updatedAt: new Date().toISOString(),
          };
          writeReleases(releases);
          return sendJson(res, 200, { release: releases[idx] });
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }
      }

      if (req.method === 'DELETE') {
        releases.splice(idx, 1);
        writeReleases(releases);
        return sendJson(res, 200, { deleted: id });
      }
    }

    return sendJson(res, 404, { error: 'Not found' });
  }

  // Static files
  let relPath = urlPath === '/' ? '/index.html' : urlPath;
  if (relPath === '/robots.txt') relPath = '/public/robots.txt';
  if (relPath === '/sitemap.xml') relPath = '/public/sitemap.xml';
  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, safePath);
  const relSegments = safePath.split(/[/\\]/).filter(Boolean);
  const hasHiddenSegment = relSegments.some((seg) => seg.startsWith('.'));
  const blockedFiles = new Set(['server.js', 'vercel.json', 'package.json', 'package-lock.json']);

  if (
    !filePath.startsWith(ROOT) ||
    filePath.startsWith(DATA_DIR) ||
    filePath.startsWith(API_DIR) ||
    filePath.startsWith(TEST_DIR) ||
    hasHiddenSegment ||
    blockedFiles.has(relSegments[0])
  ) {
    res.writeHead(403, SECURITY_HEADERS);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, SECURITY_HEADERS);
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    const extra = relSegments[0] === 'admin.html' || relSegments[0] === 'admin.js'
      ? { 'X-Robots-Tag': 'noindex, nofollow' }
      : {};
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      ...extra,
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
