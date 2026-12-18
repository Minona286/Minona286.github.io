const MusicAPI = (() => {
  let currentSource = localStorage.getItem('zaycev_src') || 'AUTO';

  // Собираем базовые адреса по частям для защиты от обрезания строк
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

  function getSource() {
    return currentSource;
  }

  function formatDuration(sec) {
    if (!sec || isNaN(sec)) return '03:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function estimateSize(sec, kbps = 320) {
    const mb = Math.max(1, Math.round(((sec || 180) * kbps) / 8 / 1024));
    return `${mb} MB`;
  }

  // Запрос к iTunes с автоматическим резервным прокси при блокировках
  async function fetchItunes(query, limit = 25) {
    const q = encodeURIComponent(query);
    const rawUrl = `${EP.itunes}?term=${q}&media=music&entity=song&limit=${limit}&country=US`;
    const urls = [
      rawUrl,
      `${EP.proxy1}${encodeURIComponent(rawUrl)}`,
      `${EP.proxy2}${encodeURIComponent(rawUrl)}`
    ];

    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        if (data && Array.isArray(data.results) && data.results.length) {
          return data.results
            .filter(item => item.previewUrl)
            .map(item => {
              const sec = Math.round((item.trackTimeMillis || 30000) / 1000);
              return {
                id: 'it_' + item.trackId,
                artist: item.artistName || 'Unknown',
                title: item.trackName || 'Untitled',
                duration: formatDuration(sec),
                size: estimateSize(sec, 256),
                kbps: '256 Kb',
                url: item.previewUrl,
                source: 'iTunes'
              };
            });
        }
      } catch (e) {
        // Пробуем следующий канал
      }
    }
    return [];
  }

  // Запрос полных треков с Jamendo (публичный тестовый client_id)
  async function fetchJamendo(query, limit = 20) {
    const q = encodeURIComponent(query);
    const url = `${EP.jamendo}?client_id=56d30c95&format=json&limit=${limit}&search=${q}&audioformat=mp32`;
    try {
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      if (!data || !Array.isArray(data.results)) return [];
      return data.results
        .filter(t => t.audio)
        .map(t => ({
          id: 'jm_' + t.id,
          artist: t.artist_name || 'Jamendo Artist',
          title: t.name || 'Track',
          duration: formatDuration(t.duration),
          size: estimateSize(t.duration, 320),
          kbps: '320 Kb',
          url: t.audio,
          source: 'Jamendo'
        }));
    } catch (e) {
      return [];
    }
  }

  // Запрос полных аудиозаписей из Internet Archive
  async function fetchArchive(query, limit = 15) {
    const q = encodeURIComponent(`(${query}) AND mediatype:(audio)`);
    const url = `${EP.archiveMeta}?q=${q}&fl[]=identifier,title,creator&rows=${limit}&page=1&output=json`;
    try {
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      const docs = data?.response?.docs || [];
      return docs.map(d => ({
        id: 'ar_' + d.identifier,
        artist: Array.isArray(d.creator) ? d.creator[0] : (d.creator || 'Archive Audio'),
        title: d.title || d.identifier,
        duration: '03:45',
        size: '8 MB',
        kbps: '320 Kb',
        url: `${EP.archiveDl}${d.identifier}/${d.identifier}.mp3`,
        archiveId: d.identifier,
        source: 'Archive'
      }));
    } catch (e) {
      return [];
    }
  }

  // Объединённый умный поиск по выбранному режиму
  async function searchTracks(query) {
    if (currentSource === 'ITUNES') return await fetchItunes(query, 30);
    if (currentSource === 'JAMENDO') return await fetchJamendo(query, 25);
    if (currentSource === 'ARCHIVE') return await fetchArchive(query, 20);

    // Режим AUTO: параллельно опрашиваем iTunes и Jamendo
    const [itList, jmList] = await Promise.all([
      fetchItunes(query, 20),
      fetchJamendo(query, 10)
    ]);
    const combined = [...itList, ...jmList];
    if (combined.length > 0) return combined;
    return await fetchArchive(query, 15);
  }

  return { searchTracks, setSource, getSource };
})();
    
