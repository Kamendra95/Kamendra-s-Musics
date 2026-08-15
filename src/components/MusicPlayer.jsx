import { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Volume2,
  VolumeX,
  ListMusic,
  Shuffle,
  Repeat,
  Repeat1,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import Cover from './Cover';
import Equalizer from './Equalizer';
import { formatTime } from '../hooks/usePlayer';

export default function MusicPlayer({
  songs,
  currentSong,
  currentId,
  isPlaying,
  loading,
  error,
  currentTime,
  duration,
  volume,
  muted,
  shuffle,
  repeat,
  isFavorite,
  onToggleFavorite,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolume,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onSelect,
  onDismissError,
  onExpand,
}) {
  const [miniOpen, setMiniOpen] = useState(false);
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={`player ${miniOpen ? 'player--mini-open' : ''}`}>
      {error && (
        <div className="player__error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={onDismissError}>
            Dismiss
          </button>
        </div>
      )}

      {miniOpen && (
        <div className="player__mini">
          <div className="container">
            <ul className="player__mini-list">
              {songs.map((song) => (
                <li key={song.id}>
                  <button
                    type="button"
                    className={`mini-item ${song.id === currentId ? 'mini-item--active' : ''}`}
                    onClick={() => {
                      onSelect(song.id);
                      setMiniOpen(false);
                    }}
                  >
                    <Cover src={song.cover} alt="" />
                    <span className="mini-item__meta">
                      <span className="mini-item__title">{song.title}</span>
                      <span className="mini-item__artist">{song.artist}</span>
                    </span>
                    {song.id === currentId && <Equalizer playing={isPlaying} bars={3} />}
                    <span className="mini-item__dur">{song.duration}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="player__bar">
        <div className="container player__inner">
          <button
            type="button"
            className="player__track"
            onClick={onExpand}
            aria-label="Open full player"
          >
            <div className="player__art">
              <Cover src={currentSong?.cover} alt="" className="player__art-img" />
              {loading && <Loader2 className="player__spin" size={18} />}
            </div>
            <div className="player__meta">
              <span className="player__title">
                <Equalizer playing={isPlaying && !loading} bars={3} />
                {currentSong?.title ?? 'No song selected'}
              </span>
              <span className="player__artist">{currentSong?.artist ?? 'Browse the library'}</span>
            </div>
          </button>

          <div className="player__track-actions">
            <button
              type="button"
              className={`icon-btn ${isFavorite(currentId) ? 'icon-btn--active' : ''}`}
              onClick={() => onToggleFavorite(currentId)}
              aria-label={isFavorite(currentId) ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorite(currentId)}
            >
              <Heart size={19} fill={isFavorite(currentId) ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className={`icon-btn ${miniOpen ? 'icon-btn--active' : ''}`}
              onClick={() => setMiniOpen((o) => !o)}
              aria-label="Toggle playlist"
              aria-expanded={miniOpen}
            >
              <ListMusic size={20} />
            </button>
            <button
              type="button"
              className="icon-btn player__expand"
              onClick={onExpand}
              aria-label="Open full player"
            >
              <ChevronUp size={22} />
            </button>
          </div>

          <div className="player__center">
            <div className="player__controls">
              <button
                type="button"
                className={`icon-btn ${shuffle ? 'icon-btn--active' : ''}`}
                onClick={onToggleShuffle}
                aria-label={shuffle ? 'Shuffle on' : 'Shuffle off'}
                aria-pressed={shuffle}
              >
                <Shuffle size={19} />
              </button>
              <button type="button" className="icon-btn" onClick={onPrev} aria-label="Previous song">
                <SkipBack size={22} fill="currentColor" />
              </button>
              <button
                type="button"
                className="player__play"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause size={24} fill="currentColor" />
                ) : (
                  <Play size={24} fill="currentColor" className="player__play-offset" />
                )}
              </button>
              <button type="button" className="icon-btn" onClick={onNext} aria-label="Next song">
                <SkipForward size={22} fill="currentColor" />
              </button>
              <button
                type="button"
                className={`icon-btn ${repeat !== 'off' ? 'icon-btn--active' : ''}`}
                onClick={onCycleRepeat}
                aria-label={`Repeat ${repeat}`}
                aria-pressed={repeat !== 'off'}
              >
                {repeat === 'one' ? <Repeat1 size={19} /> : <Repeat size={19} />}
              </button>
            </div>

            <div className="player__progress">
              <span className="player__time">{formatTime(currentTime)}</span>
              <input
                type="range"
                className="range"
                min="0"
                max={duration || 100}
                step="0.1"
                value={duration ? currentTime : 0}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek"
                style={{ '--pct': `${pct}%` }}
              />
              <span className="player__time">{formatTime(duration)}</span>
            </div>
          </div>

          <div className="player__side">
            <div className="player__volume">
              <button
                type="button"
                className="icon-btn"
                onClick={onToggleMute}
                aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
              >
                {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                className="range range--vol"
                min="0"
                max="1"
                step="0.01"
                value={muted ? 0 : volume}
                onChange={(e) => onVolume(Number(e.target.value))}
                aria-label="Volume"
                style={{ '--pct': `${(muted ? 0 : volume) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
