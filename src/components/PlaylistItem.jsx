import { memo } from 'react';
import { Play, Pause, Heart } from 'lucide-react';
import Cover from './Cover';
import Equalizer from './Equalizer';

function PlaylistItem({
  song,
  index,
  isActive,
  isPlaying,
  isFav,
  showCategory = true,
  onPlay,
  onToggleFavorite,
}) {
  return (
    <li className={`song ${isActive ? 'song--active' : ''}`}>
      <button
        type="button"
        className="song__main"
        onClick={onPlay}
        aria-label={`Play ${song.title} by ${song.artist}`}
      >
        <span className="song__index">
          {isActive ? (
            <Equalizer playing={isPlaying} bars={3} />
          ) : (
            <span className="song__num">{String(index + 1).padStart(2, '0')}</span>
          )}
        </span>

        <span className="song__art">
          <Cover src={song.cover} alt={`${song.title} cover`} />
        </span>

        <span className="song__meta">
          <span className="song__title">{song.title}</span>
          <span className="song__artist">{song.artist}</span>
        </span>
      </button>

      {showCategory && <span className="song__cat">{song.category}</span>}

      <span className="song__duration">{song.duration}</span>

      <button
        type="button"
        className="icon-btn song__play-btn"
        onClick={onPlay}
        aria-label={isActive && isPlaying ? 'Pause' : 'Play'}
      >
        {isActive && isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>

      <button
        type="button"
        className={`song__fav ${isFav ? 'song__fav--active' : ''}`}
        onClick={onToggleFavorite}
        aria-label={isFav ? `Remove ${song.title} from favorites` : `Add ${song.title} to favorites`}
        aria-pressed={isFav}
      >
        <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
      </button>
    </li>
  );
}

export default memo(PlaylistItem);
