import { Heart } from 'lucide-react';
import PlaylistItem from './PlaylistItem';

export default function Favorites({
  songs,
  favorites,
  currentId,
  isPlaying,
  isFavorite,
  onSelect,
  onToggleFavorite,
}) {
  const favSongs = favorites
    .map((id) => songs.find((s) => s.id === id))
    .filter(Boolean);

  return (
    <section id="favorites" className="section library-section">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">My Favorites</h2>
          <p className="section__sub">Songs you marked with a heart.</p>
        </div>

        {favSongs.length === 0 ? (
          <div className="library-empty">
            <Heart size={40} />
            <p>No favorites yet. Tap the heart on any song to save it here.</p>
          </div>
        ) : (
          <div className="library-card">
            <ul className="playlist__list">
              {favSongs.map((song, i) => (
                <PlaylistItem
                  key={song.id}
                  song={song}
                  index={i}
                  showCategory
                  isActive={song.id === currentId}
                  isPlaying={isPlaying}
                  isFav={isFavorite(song.id)}
                  onPlay={() => onSelect(song.id)}
                  onToggleFavorite={() => onToggleFavorite(song.id)}
                />
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
