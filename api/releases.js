const fs = require('fs');
const path = require('path');

const VALID_GENRES = new Set(['Hindi', 'Punjabi', 'Devotional', 'Teasers']);
const YT_CACHE_TTL_MS = 30 * 60 * 1000;
let ytCache = { fetchedAt: 0, items: [] };

function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /^[A-Za-z0-9_-]{11}$/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1] || m[0];
  }
  return '';
}

function classifyYouTubeGenre(title, description) {
  const text = `${title} ${description}`;
  if (/\b(teaser|trailer|promo|promotional|glimpse|motion\s*poster)\b/i.test(text)) return 'Teasers';
  if (/\b(punjabi|jatt|yaar|pind|jann)\b/i.test(text)) return 'Punjabi';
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
    const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return ytCache.items;
    const json = await r.json();
    const mapped = (Array.isArray(json.items) ? json.items : [])
      .map((entry) => {
        const s = entry?.snippet;
        const videoId = s?.resourceId?.videoId;
        if (!videoId || s?.title === 'Private video' || s?.title === 'Deleted video') return null;
        const title = String(s.title || '').trim();
        const description = String(s.description || '').trim();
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
          posterUrl:
            s.thumbnails?.high?.url ||
            s.thumbnails?.medium?.url ||
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          published: true,
          createdAt: publishedAt,
          updatedAt: publishedAt,
        };
      })
      .filter(Boolean);
    if (mapped.length) ytCache = { fetchedAt: Date.now(), items: mapped };
    return ytCache.items;
  } catch {
    return ytCache.items;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let manual = [];
  try {
    const file = path.join(process.cwd(), 'data', 'releases.json');
    manual = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    manual = [];
  }

  const ytUploads = await fetchYouTubeUploads();
  const seenIds = new Set();
  for (const r of manual) {
    const yId = extractYouTubeId(r.youtubeUrl);
    const tId = extractYouTubeId(r.trailerUrl);
    if (yId) seenIds.add(yId);
    if (tId) seenIds.add(tId);
  }
  const merged = [
    ...manual,
    ...ytUploads.filter((u) => {
      const yId = extractYouTubeId(u.youtubeUrl);
      return yId && !seenIds.has(yId);
    }),
  ];

  const published = merged
    .filter((r) => r.published)
    .map((r) => ({
      ...r,
      genre: VALID_GENRES.has(r.genre) ? r.genre : 'Hindi',
      youtubeId: extractYouTubeId(r.youtubeUrl),
      trailerId: extractYouTubeId(r.trailerUrl),
    }))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

  const upcoming = published.find((r) => r.status === 'UPCOMING' || r.status === 'ANNOUNCED');
  const latestReleased = published.find((r) => r.status === 'OUT NOW' && r.genre !== 'Teasers') || published.find((r) => r.status === 'OUT NOW');
  const featuredBase = upcoming || latestReleased || published[0] || null;
  const featured = featuredBase
    ? {
        ...featuredBase,
        previewVideoId: featuredBase.trailerId || featuredBase.youtubeId || '',
        isTrailerPreview: Boolean(featuredBase.trailerId),
        ctaLabel: featuredBase.trailerId ? 'Watch Trailer' : 'Watch Now',
      }
    : null;

  const releasedVideos = published.filter((r) => {
    if (r.status !== 'OUT NOW' || r.genre === 'Teasers') return false;
    if (featured && r.id === featured.id && !featured.isTrailerPreview) return false;
    return true;
  });

  const seenTeaserIds = new Set();
  const releasedTeasers = published
    .filter((r) => {
      if (r.status !== 'OUT NOW') return false;
      if (featured && r.id === featured.id && !featured.trailerId) return false;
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

  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=300');
  return res.status(200).json({ featured, releasedVideos, releasedTeasers, count: published.length });
};
