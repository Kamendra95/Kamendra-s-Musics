import { useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  X,
  Loader2,
} from 'lucide-react';
import Cover from './Cover';
import Equalizer from './Equalizer';
import { formatTime } from '../hooks/usePlayer';

export default function FullPlayer({
  open,
  onClose,
  currentSong,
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
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fullplayer" role="dialog" aria-modal="true" aria-label="Full player">
      <button type="button" className="fullplayer__close" onClick={onClose} aria-label="Close player">
        <X size={26} />
      </button>

      <div className="fullplayer__art">
        <div className="fullplayer__art-frame">
          <Cover src={currentSong?.cover} alt="" className="fullplayer__art-img" />
          {loading && <Loader2 className="fullplayer__spin" size={30} />}
        </div>
      </div>

      {error && (
        <p className="fullplayer__error" role="alert">
          {error}
        </p>
      )}

      <div className="fullplayer__meta">
        <span className="fullplayer__title">
          {currentSong?.title ?? 'No song selected'}
        </span>
        <span className="fullplayer__artist">{currentSong?.artist ?? 'Browse the library'}</span>
        <div className="fullplayer__eq">
          <Equalizer playing={isPlaying && !loading} bars={4} />
          <span>{isPlaying ? 'Now Playing' : 'Paused'}</span>
        </div>
      </div>

      <div className="fullplayer__progress">
        <span className="player__time">{formatTime(currentTime)}</span>
        <input
          type="range"
          className="range range--big"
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

      <div className="fullplayer__controls">
        <button
          type="button"
          className={`icon-btn icon-btn--lg ${shuffle ? 'icon-btn--active' : ''}`}
          onClick={onToggleShuffle}
          aria-label={shuffle ? 'Shuffle on' : 'Shuffle off'}
          aria-pressed={shuffle}
        >
          <Shuffle size={22} />
        </button>
        <button type="button" className="icon-btn icon-btn--lg" onClick={onPrev} aria-label="Previous song">
          <SkipBack size={30} fill="currentColor" />
        </button>
        <button
          type="button"
          className="fullplayer__play"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <Pause size={32} fill="currentColor" />
          ) : (
            <Play size={32} fill="currentColor" className="player__play-offset" />
          )}
        </button>
        <button type="button" className="icon-btn icon-btn--lg" onClick={onNext} aria-label="Next song">
          <SkipForward size={30} fill="currentColor" />
        </button>
        <button
          type="button"
          className={`icon-btn icon-btn--lg ${repeat !== 'off' ? 'icon-btn--active' : ''}`}
          onClick={onCycleRepeat}
          aria-label={`Repeat ${repeat}`}
          aria-pressed={repeat !== 'off'}
        >
          {repeat === 'one' ? <Repeat1 size={22} /> : <Repeat size={22} />}
        </button>
      </div>

      <div className="fullplayer__row">
        <button
          type="button"
          className={`icon-btn icon-btn--lg ${isFavorite(currentSong?.id) ? 'icon-btn--active' : ''}`}
          onClick={() => onToggleFavorite(currentSong?.id)}
          aria-label={isFavorite(currentSong?.id) ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite(currentSong?.id)}
        >
          <Heart size={24} fill={isFavorite(currentSong?.id) ? 'currentColor' : 'none'} />
        </button>

        <div className="fullplayer__volume">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleMute}
            aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
          >
            {muted || volume === 0 ? <VolumeX size={22} /> : <Volume2 size={22} />}
          </button>
          <input
            type="range"
            className="range range--big"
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
  );
}
