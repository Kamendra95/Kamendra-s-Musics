import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchSongs } from '../services/songService';
import staticSongs from '../data/songs';

// Fetches the live library from the backend. Falls back to the bundled
// static song list when the backend is unreachable (offline / dev only).
export default function useSongs() {
  const [songs, setSongs] = useState(staticSongs);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  const loadedRef = useRef(false);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const all = [];
      const pageSize = 200;
      let page = 1;
      let pages = 1;
      do {
        const data = await fetchSongs({ page, limit: pageSize, sort: 'newest' });
        all.push(...data.songs);
        pages = data.pagination?.pages ?? 1;
        page += 1;
      } while (page <= pages);

      const list = all.map((s) => ({
        ...s,
        id: s.id,
        duration: s.durationLabel || s.duration || '',
      }));
      if (list.length > 0) {
        setSongs(list);
        setBackendOnline(true);
      } else {
        setSongs(staticSongs);
        setBackendOnline(false);
      }
    } catch {
      setSongs(staticSongs);
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    refresh();
  }, [refresh]);

  return { songs, setSongs, loading, backendOnline, refresh };
}