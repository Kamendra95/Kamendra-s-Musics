import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useSongs from './hooks/useSongs';
import useSiteSettings from './hooks/useSiteSettings';
import usePlayer from './hooks/usePlayer';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ArtistCards from './components/ArtistCards';
import Playlist from './components/Playlist';
import MusicPlayer from './components/MusicPlayer';
import FullPlayer from './components/FullPlayer';
import Favorites from './components/Favorites';
import RecentlyPlayed from './components/RecentlyPlayed';
import About from './components/About';
import Footer from './components/Footer';

const MemoNavbar = memo(Navbar);
const MemoHero = memo(Hero);
const MemoArtists = memo(ArtistCards);
const MemoAbout = memo(About);
const MemoFooter = memo(Footer);

export default function App() {
  const { songs } = useSongs();
  const settings = useSiteSettings();
  const player = usePlayer(songs);
  const playerRef = useRef(player);
  playerRef.current = player;

  useEffect(() => {
    if (!settings) return;
    if (settings.siteName) {
      document.title = `${settings.siteName} — Your Music • Your Vibe • Your Playlist`;
    }
    if (settings.themeColor) {
      document.documentElement.style.setProperty('--red', settings.themeColor);
    }
  }, [settings]);

  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [fullOpen, setFullOpen] = useState(false);

  useEffect(() => {
    const isTyping = (target) => {
      const tag = target?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable;
    };

    const onKeyDown = (e) => {
      if (isTyping(e.target)) return;
      switch (e.key) {
        case ' ':
          e.preventDefault();
          playerRef.current.togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          playerRef.current.next();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          playerRef.current.prev();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToSongs = useCallback(() => {
    document.getElementById('songs')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSelectArtist = useCallback(
    (name) => {
      setFilter(name);
      setQuery('');
      scrollToSongs();
    },
    [scrollToSongs]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      if (filter !== 'all') {
        const isArtist = song.artist === filter;
        const isLanguage = song.language === filter;
        const isCategory = song.category === `${filter} Hits`;
        if (!isArtist && !isLanguage && !isCategory) return false;
      }
      if (q && !`${song.title} ${song.artist} ${song.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [songs, filter, query]);

  return (
    <div className="app">
      <MemoNavbar settings={settings} />
      <main>
        <MemoHero onStart={player.togglePlay} onExplore={scrollToSongs} settings={settings} />
        <MemoArtists onSelect={handleSelectArtist} />
        <Playlist
          songs={visible}
          filter={filter}
          onFilterChange={setFilter}
          query={query}
          onQueryChange={setQuery}
          currentId={player.currentId}
          isPlaying={player.isPlaying}
          isFavorite={player.isFavorite}
          onSelect={player.selectSong}
          onToggleFavorite={player.toggleFavorite}
        />
        <Favorites
          songs={songs}
          favorites={player.favorites}
          currentId={player.currentId}
          isPlaying={player.isPlaying}
          isFavorite={player.isFavorite}
          onSelect={player.selectSong}
          onToggleFavorite={player.toggleFavorite}
        />
        <RecentlyPlayed
          songs={songs}
          recent={player.recent}
          currentId={player.currentId}
          isPlaying={player.isPlaying}
          isFavorite={player.isFavorite}
          onSelect={player.selectSong}
          onToggleFavorite={player.toggleFavorite}
        />
        <MemoAbout />
      </main>
      <MemoFooter settings={settings} />

      <MusicPlayer
        songs={visible}
        currentSong={player.currentSong}
        currentId={player.currentId}
        isPlaying={player.isPlaying}
        loading={player.loading}
        error={player.error}
        currentTime={player.currentTime}
        duration={player.duration}
        volume={player.volume}
        muted={player.muted}
        shuffle={player.shuffle}
        repeat={player.repeat}
        isFavorite={player.isFavorite}
        onToggleFavorite={player.toggleFavorite}
        onTogglePlay={player.togglePlay}
        onNext={player.next}
        onPrev={player.prev}
        onSeek={player.seek}
        onVolume={player.setVol}
        onToggleMute={player.toggleMute}
        onToggleShuffle={player.toggleShuffle}
        onCycleRepeat={player.cycleRepeat}
        onSelect={player.selectSong}
        onDismissError={player.clearError}
        onExpand={() => setFullOpen(true)}
      />

      <FullPlayer
        open={fullOpen}
        onClose={() => setFullOpen(false)}
        currentSong={player.currentSong}
        isPlaying={player.isPlaying}
        loading={player.loading}
        error={player.error}
        currentTime={player.currentTime}
        duration={player.duration}
        volume={player.volume}
        muted={player.muted}
        shuffle={player.shuffle}
        repeat={player.repeat}
        isFavorite={player.isFavorite}
        onToggleFavorite={player.toggleFavorite}
        onTogglePlay={player.togglePlay}
        onNext={player.next}
        onPrev={player.prev}
        onSeek={player.seek}
        onVolume={player.setVol}
        onToggleMute={player.toggleMute}
        onToggleShuffle={player.toggleShuffle}
        onCycleRepeat={player.cycleRepeat}
      />
    </div>
  );
}
