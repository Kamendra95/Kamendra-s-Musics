import { History } from 'lucide-react';
import PlaylistItem from './PlaylistItem';

export default function RecentlyPlayed({
  songs,
  recent,
  currentId,
  isPlaying,
  isFavorite,
  onSelect,
  onToggleFavorite,
}) {
  const recentSongs = recent
    .map((id) => songs.find((s) => s.id === id))
    .filter(Boolean)
    .slice(0, 10);

  return (
    <section id="recent" className="section library-section">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">Recently Played</h2>
          <p className="section__sub">Your latest 10 songs.</p>
        </div>

        {recentSongs.length === 0 ? (
          <div className="library-empty">
            <History size={40} />
            <p>Nothing played yet. Press play on any song and it shows up here.</p>
          </div>
        ) : (
          <div className="library-card">
            <ul className="playlist__list">
              {recentSongs.map((song, i) => (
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
