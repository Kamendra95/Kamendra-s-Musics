import { Play, ListMusic } from 'lucide-react';
import {
  SITE_NAME,
  SITE_TAGLINE,
  HERO_TITLE,
  HERO_SUBTITLE,
  HERO_DESCRIPTION,
} from '../data/songs';

export default function Hero({ onStart, onExplore, settings }) {
  const tagline = settings?.heroSubtitle || SITE_TAGLINE;
  const title = settings?.heroTitle || HERO_TITLE;
  const subtitle = settings?.heroSubtitle || HERO_SUBTITLE;
  const desc = settings?.heroText || HERO_DESCRIPTION;
  const name = settings?.siteName || SITE_NAME;

  return (
    <section id="home" className="hero">
      <div className="hero__media" aria-hidden="true">
        <img src="/images/hero.svg" alt="" className="hero__bg" />
        <div className="hero__overlay" />
      </div>

      <div className="container hero__content">
        <div className="hero__badge">
          <span className="hero__dot" />
          {tagline}
        </div>

        <h1 className="hero__title">{title}</h1>
        <p className="hero__subtitle">{subtitle}</p>
        <p className="hero__desc">{desc}</p>

        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={onStart}>
            <Play size={20} fill="currentColor" />
            Start Listening
          </button>
          <button type="button" className="btn btn--ghost" onClick={onExplore}>
            <ListMusic size={20} />
            Explore Playlist
          </button>
        </div>

        <p className="hero__hint">200 songs • Bhojpuri • Bollywood • Romantic</p>
      </div>
    </section>
  );
}
