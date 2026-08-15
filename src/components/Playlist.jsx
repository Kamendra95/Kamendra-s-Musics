import { useEffect, useState } from 'react';
import SearchBar from './SearchBar';
import CategoryFilter from './CategoryFilter';
import PlaylistItem from './PlaylistItem';

const PAGE_SIZE = 50;

export default function Playlist({
  songs,
  filter,
  onFilterChange,
  query,
  onQueryChange,
  currentId,
  isPlaying,
  isFavorite,
  onSelect,
  onToggleFavorite,
}) {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [filter, query]);

  const totalPages = Math.max(1, Math.ceil(songs.length / PAGE_SIZE));
  const current = Math.min(page, totalPages - 1);
  const paged = songs.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);
  const isActive = (id) => id === currentId;

  return (
    <section id="songs" className="section playlist">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">Song Library</h2>
          <p className="section__sub">
            {songs.length} {songs.length === 1 ? 'song' : 'songs'} in your library.
          </p>
        </div>

        <div className="playlist__tools">
          <SearchBar value={query} onChange={onQueryChange} />
          <CategoryFilter value={filter} onChange={onFilterChange} />
        </div>

        <div className="playlist__table">
          <div className="playlist__table-head" aria-hidden="true">
            <span>#</span>
            <span>Title</span>
            <span>Category</span>
            <span>Duration</span>
            <span />
            <span />
          </div>

          {paged.length === 0 ? (
            <p className="playlist__empty">
              No songs found. Try a different search or filter.
            </p>
          ) : (
            <ul className="playlist__list">
              {paged.map((song, i) => (
                <PlaylistItem
                  key={song.id}
                  song={song}
                  index={current * PAGE_SIZE + i}
                  isActive={isActive(song.id)}
                  isPlaying={isPlaying}
                  isFav={isFavorite(song.id)}
                  onPlay={() => onSelect(song.id)}
                  onToggleFavorite={() => onToggleFavorite(song.id)}
                />
              ))}
            </ul>
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </button>
            <span className="pagination__info">
              Page {current + 1} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={current >= totalPages - 1}
              onClick={() => setPage(current + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
