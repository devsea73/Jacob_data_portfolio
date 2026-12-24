import { profile } from '@/lib/content';
import { ArrowDown, LinkedIn, Mail, Page } from './Icons';
import { Rotator } from './Scramble';

/** Screen 1: who Jacob is and how to get in touch. The globe sits beside it, Kansas City lit, the stack in
    orbit. The text is there from the first paint: nothing here waits for a script. */
export default function Profile() {
  const [first] = profile.name.split(' ');
  return (
    <section className="page page--profile" id="profile" data-page aria-labelledby="profile-title">
      <div className="page__inner">
        <div className="profile">
          <h1 id="profile-title" className="profile__name">
            {profile.name}
          </h1>
          <p className="profile__role">
            {profile.role} <span>in {profile.location}</span>
          </p>
          <p className="profile__headline">
            {profile.headline} <Rotator className="rotator--caret profile__focus" words={profile.focus} />
          </p>
          <p className="profile__intro">{profile.intro}</p>
          <div className="actions">
            <a className="btn btn--primary" href={'mailto:' + profile.email}>
              <Mail size={18} /> Email {first}
            </a>
            <a className="btn" href="/resume">
              <Page size={18} /> Résumé
            </a>
            <a className="btn btn--round" href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${first} on LinkedIn (opens in a new tab)`}>
              <LinkedIn size={18} />
            </a>
          </div>
          <dl className="stats">
            {profile.stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <a className="cue" href="#experience" aria-label="Next: experience">
        <ArrowDown size={16} />
      </a>
    </section>
  );
}
