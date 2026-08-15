import { SITE_NAME, SITE_TAGLINE } from '../data/songs';

export default function Footer({ settings }) {
  const siteName = settings?.siteName || SITE_NAME;
  const tagline = settings?.heroSubtitle || SITE_TAGLINE;
  const logo = settings?.logo || '/images/logo.svg';
  const footerText = settings?.footerText || `© 2026 ${siteName}. All rights reserved.`;

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <img src={logo} alt={`${siteName} logo`} className="footer__logo" />
          <span className="footer__name">{siteName}</span>
          <span className="footer__tagline">{tagline}</span>
        </div>
        <p className="footer__copy">{footerText}</p>
        <a href="/admin/login" className="footer__admin">Admin Login</a>
        <p className="footer__note">
          Personal playlist project. Add your own legally owned MP3 files to
          /public/audio to make the library playable.
        </p>
      </div>
    </footer>
  );
}
