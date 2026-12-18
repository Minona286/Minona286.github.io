const MusicAPI = (() => {
  let currentSource = localStorage.getItem('zaycev_src') || 'AUTO';

  const EP = {
    itunes: ['https://', 'https://apple.com', '/search'].join(''),
    proxy1: ['https://', 'api.allorigins.win', '/raw?url='].join(''),
    proxy2: ['https://', 'corsproxy.io', '/?'].join(''),
    jamendo: ['https://', 'https://jamendo.com', '/v3.0/tracks/'].join(''),
    archiveMeta: ['https://', 'archive.org', '/advancedsearch.php'].join(''),
    archiveDl: ['https://', 'archive.org', '/download/'].join('')
  };

  function setSource(src) {
    currentSource = src;
    localStorage.setItem('zaycev_src', src);
  }

  function getSource() { return currentSource; }

  function formatDuration(sec) {
    if (!sec || isNaN(sec)) return '03:00';
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }

  function estimateSize(sec, kbps = 320) {
    return `${Math.max(1, Math.round(((sec || 180) * kbps) / 8 / 1024))} MB`;
  }

  async function fetchTimeout(url, ms = 4000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(id);
      return res;
    } catch (e) {
      clearTimeout(id);
      throw e;
    }
  }

  async function fetchItunes(query, limit = 25) {
    const q = encodeURIComponent(query);
    const rawUrl = `${EP.itunes}?term=${q}&media=music&entity=song&limit=${limit}&country=US`;
    const urls = [rawUrl, `${EP.proxy1}${encodeURIComponent(rawUrl)}`, `${EP.proxy2}${encodeURIComponent(rawUrl)}`];

    for (const url of urls) {
      try {
        const res = await fetchTimeout(url, 3500);
        if (!res.ok) continue;
        const data = await res.json();
        if (data?.results?.length) {
          return data.results.filter(i => i.previewUrl).map(i => {
            const sec = Math.round((i.trackTimeMillis || 30000) / 1000);
            return {
              id: 'it_' + i.trackId, artist: i.artistName || 'Unknown', title: i.trackName || 'Untitled',
              duration: formatDuration(sec), size: estimateSize(sec, 256), kbps: '256 Kb',
              url: i.previewUrl, source: 'iTunes'
            };
          });
        }
      } catch (e) {}
    }
    return [];
  }

  async function fetchJamendo(query, limit = 20) {
    const url = `${EP.jamendo}?client_id=56d30c95&format=json&limit=${limit}&search=${encodeURIComponent(query)}&audioformat=mp32`;
    try {
      const res = await fetchTimeout(url, 4000);
      if (!res.ok) return [];
      const data = await res.json();
      return (data?.results || []).filter(t => t.audio).map(t => ({
        id: 'jm_' + t.id, artist: t.artist_name || 'Jamendo', title: t.name || 'Track',
        duration: formatDuration(t.duration), size: estimateSize(t.duration, 320), kbps: '320 Kb',
        url: t.audio, source: 'Jamendo'
      }));
    } catch (e) { return []; }
  }

  async function fetchArchive(query, limit = 15) {
    const q = encodeURIComponent(`(${query}) AND mediatype:(audio)`);
    const url = `${EP.archiveMeta}?q=${q}&fl[]=identifier,title,creator&rows=${limit}&page=1&output=json`;
    try {
      const res = await fetchTimeout(url, 4000);
      if (!res.ok) return [];
      const data = await res.json();
      return (data?.response?.docs || []).map(d => ({
        id: 'ar_' + d.identifier,
        artist: Array.isArray(d.creator) ? d.creator[0] : (d.creator || 'Archive'),
        title: d.title || d.identifier, duration: '03:45', size: '8 MB', kbps: '320 Kb',
        url: `${EP.archiveDl}${d.identifier}/${d.identifier}.mp3`, source: 'Archive'
      }));
    } catch (e) { return []; }
  }

  async function searchTracks(query) {
    if (currentSource === 'ITUNES') return await fetchItunes(query, 30);
    if (currentSource === 'JAMENDO') return await fetchJamendo(query, 25);
    if (currentSource === 'ARCHIVE') return await fetchArchive(query, 20);

    const [itList, jmList, arList] = await Promise.all([
      fetchItunes(query, 20),
      fetchJamendo(query, 12),
      fetchArchive(query, 8)
    ]);
    return [...itList, ...jmList, ...arList];
  }

  return { searchTracks, setSource, getSource };
})();
