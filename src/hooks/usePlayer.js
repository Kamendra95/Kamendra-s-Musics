import { useCallback, useEffect, useRef, useState } from 'react';
import { recordPlay, toggleFavoriteApi } from '../services/songService';

const RECENT_KEY = 'kamendra:recent';
const FAV_KEY = 'kamendra:favorites';
const VOL_KEY = 'kamendra:volume';
const SHUFFLE_KEY = 'kamendra:shuffle';
const REPEAT_KEY = 'kamendra:repeat';
const RECENT_LIMIT = 10;

let audioEl = null;
function getAudio() {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'metadata';
  }
  return audioEl;
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function usePlayer(songs) {
  const [currentId, setCurrentId] = useState(songs[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => loadJson(VOL_KEY, 0.8));
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recent, setRecent] = useState(() => loadJson(RECENT_KEY, []));
  const [favorites, setFavorites] = useState(() => loadJson(FAV_KEY, []));
  const [shuffle, setShuffle] = useState(() => loadJson(SHUFFLE_KEY, false));
  const [repeat, setRepeat] = useState(() => loadJson(REPEAT_KEY, 'off'));

  const nextRef = useRef(() => {});
  const loadedSrcRef = useRef('');

  const currentSong = songs.find((s) => s.id === currentId) ?? null;

  useEffect(() => {
    const a = getAudio();
    const onTime = () => setCurrentTime(a.currentTime);
    const onDuration = () => setDuration(Number.isFinite(a.duration) ? a.duration : 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      if (repeatRef.current === 'one') {
        a.currentTime = 0;
        a.play().catch(() => setIsPlaying(false));
      } else {
        nextRef.current();
      }
    };
    const onWaiting = () => setLoading(true);
    const onPlaying = () => setLoading(false);
    const onCanPlay = () => setLoading(false);
    const onStalled = () => setLoading(false);
    const onError = () => {
      setLoading(false);
      setIsPlaying(false);
      setError('Audio file unavailable. Please add a legally owned MP3 and try again.');
    };

    a.addEventListener('timeupdate', onTime);
    a.addEventListener('durationchange', onDuration);
    a.addEventListener('loadedmetadata', onDuration);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('ended', onEnded);
    a.addEventListener('waiting', onWaiting);
    a.addEventListener('playing', onPlaying);
    a.addEventListener('canplay', onCanPlay);
    a.addEventListener('stalled', onStalled);
    a.addEventListener('error', onError);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('durationchange', onDuration);
      a.removeEventListener('loadedmetadata', onDuration);
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('waiting', onWaiting);
      a.removeEventListener('playing', onPlaying);
      a.removeEventListener('canplay', onCanPlay);
      a.removeEventListener('stalled', onStalled);
      a.removeEventListener('error', onError);
    };
  }, []);

  const repeatRef = useRef(repeat);
  useEffect(() => {
    repeatRef.current = repeat;
  }, [repeat]);

  useEffect(() => {
    const a = getAudio();
    a.volume = Math.min(1, Math.max(0, volume));
  }, [volume]);

  useEffect(() => {
    saveJson(VOL_KEY, volume);
  }, [volume]);

  useEffect(() => {
    saveJson(SHUFFLE_KEY, shuffle);
  }, [shuffle]);

  useEffect(() => {
    saveJson(REPEAT_KEY, repeat);
  }, [repeat]);

  const selectSong = useCallback(
    (id) => {
      const song = songs.find((s) => s.id === id);
      if (!song) return;
      const a = getAudio();
      setError(null);
      setCurrentId(id);
      setCurrentTime(0);
      setDuration(0);
      const nextRecent = [id, ...recent.filter((i) => i !== id)].slice(0, RECENT_LIMIT);
      setRecent(nextRecent);
      saveJson(RECENT_KEY, nextRecent);
      if (loadedSrcRef.current !== song.audio) {
        a.src = song.audio;
        loadedSrcRef.current = song.audio;
        a.load();
      }
      a.play().catch(() => setIsPlaying(false));
      recordPlay(id);
    },
    [songs, recent]
  );

  const togglePlay = useCallback(() => {
    const a = getAudio();
    if (!currentSong) return;
    setError(null);
    if (loadedSrcRef.current !== currentSong.audio) {
      a.src = currentSong.audio;
      loadedSrcRef.current = currentSong.audio;
      a.load();
    }
    if (a.paused) {
      a.play().catch(() => setIsPlaying(false));
    } else {
      a.pause();
    }
  }, [currentSong]);

  const next = useCallback(() => {
    const a = getAudio();
    if (shuffle) {
      const idx = songs.findIndex((s) => s.id === currentId);
      if (songs.length > 1) {
        let r = idx;
        while (r === idx) r = Math.floor(Math.random() * songs.length);
        selectSong(songs[r].id);
      }
      return;
    }
    const idx = songs.findIndex((s) => s.id === currentId);
    if (idx === songs.length - 1) {
      if (repeat === 'off') {
        a.currentTime = 0;
        setCurrentTime(0);
        setIsPlaying(false);
        a.pause();
        return;
      }
      selectSong(songs[0].id);
      return;
    }
    selectSong(songs[idx + 1].id);
  }, [songs, currentId, shuffle, repeat, selectSong]);

  const prev = useCallback(() => {
    const a = getAudio();
    if (a.currentTime > 3) {
      a.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const idx = songs.findIndex((s) => s.id === currentId);
    const p = (idx - 1 + songs.length) % songs.length;
    selectSong(songs[p].id);
  }, [songs, currentId, selectSong]);

  useEffect(() => {
    nextRef.current = next;
  }, [next]);

  const seek = useCallback((t) => {
    const a = getAudio();
    const time = Number.isFinite(t) ? t : 0;
    if (Number.isFinite(a.duration)) {
      a.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVol = useCallback((v) => {
    const a = getAudio();
    const val = Math.min(1, Math.max(0, v));
    a.volume = val;
    a.muted = false;
    setVolume(val);
    setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    const a = getAudio();
    const nextMuted = !a.muted;
    a.muted = nextMuted;
    setMuted(nextMuted);
  }, []);

  const toggleFavorite = useCallback((id) => {
    let added = false;
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      added = next.includes(id);
      saveJson(FAV_KEY, next);
      return next;
    });
    toggleFavoriteApi(String(id), added);
  }, []);

  const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);

  const toggleShuffle = useCallback(() => {
    const ns = !shuffle;
    setShuffle(ns);
    if (ns && songs.length > 1) {
      const idx = songs.findIndex((s) => s.id === currentId);
      let r = idx;
      while (r === idx) r = Math.floor(Math.random() * songs.length);
      selectSong(songs[r].id);
    }
  }, [shuffle, currentId, songs, selectSong]);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    currentSong,
    currentId,
    isPlaying,
    loading,
    error,
    currentTime,
    duration,
    volume,
    muted,
    recent,
    favorites,
    shuffle,
    repeat,
    formatTime,
    selectSong,
    togglePlay,
    next,
    prev,
    seek,
    setVol,
    toggleMute,
    toggleFavorite,
    isFavorite,
    toggleShuffle,
    cycleRepeat,
    clearError,
  };
}
