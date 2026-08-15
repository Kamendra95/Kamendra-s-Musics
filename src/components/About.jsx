import { Music2, Heart, Search, HardDrive } from 'lucide-react';
import { ABOUT_TITLE, ABOUT_DESCRIPTION, ABOUT_FEATURES } from '../data/songs';

const ICONS = [Music2, Heart, Search, HardDrive];

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">{ABOUT_TITLE}</h2>
          <p className="section__sub">{ABOUT_DESCRIPTION}</p>
        </div>

        <div className="about__grid">
          {ABOUT_FEATURES.map(({ title, desc }, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <article className="card about__card" key={title}>
                <div className="about__icon">
                  <Icon size={26} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
