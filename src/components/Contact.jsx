import { MapPin, Phone, Clock, PhoneCall, Navigation } from 'lucide-react';
import { CONTACT_INFO } from '../data/songs';

export default function Contact() {
  return (
    <section id="contact" className="section contact">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">Visit Delux Saloon</h2>
          <p className="section__sub">Come for the style, stay for the music.</p>
        </div>

        <div className="contact__grid">
          <div className="contact__card">
            <ul className="contact__list">
              <li>
                <span className="contact__icon">
                  <MapPin size={20} />
                </span>
                <div>
                  <span className="contact__label">Address</span>
                  <span className="contact__value">{CONTACT_INFO.address}</span>
                </div>
              </li>
              <li>
                <span className="contact__icon">
                  <Phone size={20} />
                </span>
                <div>
                  <span className="contact__label">Phone</span>
                  <a className="contact__value contact__value--link" href={CONTACT_INFO.phoneLink}>
                    {CONTACT_INFO.phone}
                  </a>
                </div>
              </li>
              <li>
                <span className="contact__icon">
                  <Clock size={20} />
                </span>
                <div>
                  <span className="contact__label">Opening Hours</span>
                  <span className="contact__value">{CONTACT_INFO.hours}</span>
                </div>
              </li>
            </ul>

            <div className="contact__actions">
              <a href={CONTACT_INFO.phoneLink} className="btn btn--primary">
                <PhoneCall size={18} />
                Call Now
              </a>
              <a
                href={CONTACT_INFO.directionsLink}
                target="_blank"
                rel="noreferrer"
                className="btn btn--ghost"
              >
                <Navigation size={18} />
                Get Directions
              </a>
            </div>
          </div>

          <div className="contact__visual" aria-hidden="true">
            <div className="contact__visual-inner">
              <span className="contact__visual-big">DELUX</span>
              <span className="contact__visual-mid">SALOON</span>
              <span className="contact__visual-small">Style • Music • Vibes</span>
              <div className="contact__visual-note">♪</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
