import { profile } from '@/lib/content';
import { ArrowDown, ArrowRight } from './Icons';
import { DIGITS, Decode, NOISE, Rotator } from './Scramble';

/** Screen 1: who Jacob is. The globe sits to the right, Kansas City lit, the stack in orbit. */
export default function Profile() {
  return (
    <section className="page page--profile" id="profile" data-page aria-labelledby="profile-title">
      <div className="page__inner">
        <div className="profile">
          <p className="hud reveal">
            <span className="hud__dot" aria-hidden="true" />
            <span>
              {profile.location} · <Rotator words={profile.tags} hold={3.4} />
            </span>
          </p>
          <h1 id="profile-title" className="profile__name reveal">
            <Decode text={profile.name} duration={1.5} every={[9, 15]} />
          </h1>
          <p className="profile__headline reveal">
            {profile.headline}
            <br />
            <Rotator className="rotator--caret profile__focus" words={profile.focus} />
          </p>
          <p className="profile__summary reveal">{profile.summary}</p>
          <div className="actions reveal">
            <a className="btn btn--primary" href="#experience">
              View experience <ArrowRight size={16} />
            </a>
          </div>
          <dl className="stats reveal">
            {profile.stats.map(({ value, label }, i) => (
              <div key={label}>
                <dt>
                  <Decode text={value} chars={/^[\d+]+$/.test(value) ? DIGITS : NOISE} delay={0.3 + i * 0.15} />
                </dt>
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
