import Cover from './Cover';
import { ARTISTS } from '../data/songs';

export default function ArtistCards({ onSelect }) {
  return (
    <section id="artists" className="section artists">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">Featured Artists</h2>
          <p className="section__sub">
            Tap an artist to browse their collection.
          </p>
        </div>

        <div className="artists__grid">
          {ARTISTS.map((artist) => (
            <button
              type="button"
              key={artist.name}
              className="artist-card"
              onClick={() => onSelect(artist.name)}
              aria-label={`Browse ${artist.name}`}
            >
              <div className="artist-card__media">
                <Cover src={artist.cover} alt={artist.name} className="artist-card__img" />
                <div className="artist-card__overlay">
                  <span className="artist-card__play">
                    <PlayGlyph />
                  </span>
                </div>
              </div>
              <div className="artist-card__body">
                <h3 className="artist-card__name">{artist.name}</h3>
                <p className="artist-card__count">{artist.count} Songs</p>
                <p className="artist-card__label">{artist.label}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function PlayGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l10.9-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14Z" />
    </svg>
  );
}
