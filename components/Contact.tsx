import { profile, skills } from '@/lib/content';
import { LinkedIn, Mail, Phone, Pin } from './Icons';
import { Decode, Rotator } from './Scramble';

const tel = 'tel:+1' + profile.phone.replace(/\D/g, '');

/** Screen 3: the full toolkit and how to get in touch, over the Earth's horizon. */
export default function Contact() {
  return (
    <section className="page page--contact" id="contact" data-page aria-labelledby="skills-title">
      <div className="page__inner contact">
        <div className="skills">
          <p className="hud reveal">
            <span className="hud__dot" aria-hidden="true" />
            <Decode text="The stack in orbit, in full" />
          </p>
          <h2 id="skills-title" className="title reveal">
            <Decode text="Skills" every={[11, 18]} />
          </h2>
          <dl className="skills__grid">
            {skills.map(({ group, items }, i) => (
              <div className="reveal" key={group}>
                <dt>
                  <Decode text={group} duration={0.9} delay={(i % 3) * 0.08} />
                </dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="reach reveal" aria-labelledby="reach-title" data-glass>
          <p className="hud">
            <span className="hud__dot" aria-hidden="true" />
            <Decode text="Contact" />
          </p>
          <h2 id="reach-title">
            Let’s talk
            <br />
            <Rotator className="rotator--caret reach__topic" words={profile.talk} hold={2.4} />
          </h2>
          <ul className="reach__list">
            <li>
              <Mail />
              <a href={'mailto:' + profile.email}>{profile.email}</a>
            </li>
            {profile.phone && (
              <li>
                <Phone />
                <a href={tel}>{profile.phone}</a>
              </li>
            )}
            <li>
              <LinkedIn />
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">{profile.linkedinLabel}</a>
            </li>
            <li>
              <Pin />
              <span>{profile.location}</span>
            </li>
          </ul>
          <div className="actions">
            <a className="btn btn--primary" href={'mailto:' + profile.email}>
              <Mail size={16} /> Email Jacob
            </a>
          </div>
        </aside>
      </div>
      <footer className="foot">
        <span suppressHydrationWarning>© {new Date().getFullYear()} {profile.name}</span>
        <span>Earth: NASA Black Marble</span>
      </footer>
    </section>
  );
}
