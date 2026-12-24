'use client';

import { useEffect, useState } from 'react';
import { profile, skills } from '@/lib/content';
import { Check, Copy, LinkedIn, Mail, Phone, Pin } from './Icons';
import { Rotator } from './Scramble';

const tel = 'tel:+1' + profile.phone.replace(/\D/g, '');

/** Copies the address, for those whose browser opens no mail app. */
function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const done = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(done);
  }, [copied]);
  const copy = () => navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => {});
  return (
    <button type="button" className="btn" onClick={copy}>
      {copied ? <Check size={17} /> : <Copy size={17} />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
    </button>
  );
}

/** Screen 4: the full toolkit and how to get in touch, over the Earth's horizon. */
export default function Contact() {
  return (
    <section className="page page--contact" id="contact" data-page aria-labelledby="skills-title">
      <div className="page__inner contact">
        <div className="skills">
          <h2 id="skills-title" className="title reveal">
            Skills
          </h2>
          <dl className="skills__list reveal">
            {skills.map(({ group, items }) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="reach reveal" aria-labelledby="reach-title" data-glass>
          <h2 id="reach-title">
            Let’s talk
            <br />
            <Rotator className="rotator--caret reach__topic" words={profile.talk} />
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
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                {profile.linkedinLabel}
              </a>
            </li>
            <li>
              <Pin />
              <span>{profile.location}</span>
            </li>
          </ul>
          <div className="actions">
            <a className="btn btn--primary" href={'mailto:' + profile.email}>
              <Mail size={17} /> Email {profile.name.split(' ')[0]}
            </a>
            <CopyEmail />
          </div>
        </aside>
      </div>
      <footer className="foot">
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Earth: NASA Black Marble</span>
      </footer>
    </section>
  );
}
