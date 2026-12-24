import { ArrowLeftIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { profile, roles, skills, type Role } from '@/lib/content';
import { period } from '@/lib/dates';
import SaveButton from './SaveButton';
import styles from './resume.module.css';

export const metadata: Metadata = {
  title: 'Résumé',
  description: `${profile.name}'s résumé: ${profile.role.toLowerCase()} in ${profile.location}.`,
};

function Entry({ role }: { role: Role }) {
  return (
    <article className={styles.entry}>
      <h3>
        {role.title}, {role.org}
      </h3>
      <p className={styles.when}>{period(role)}</p>
      {role.kind === 'work' && role.highlights.length === 0 && <p className={styles.about}>{role.summary}</p>}
      {role.highlights.length > 0 && (
        <ul>
          {role.highlights.map((h) => (
            <li key={h.lead}>
              <strong>{h.lead}:</strong> {h.text}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** The résumé, from the same content as the site: plain text in one column, which applicant tracking
    systems read well, and laid out to print or save as a PDF. */
export default function Resume() {
  const work = roles.filter((r) => r.kind === 'work');
  const education = roles.filter((r) => r.kind === 'education');
  return (
    <div className={styles.desk}>
      <nav className={styles.bar} aria-label="Résumé">
        <Link href="/">
          <ArrowLeftIcon /> Portfolio
        </Link>
        <SaveButton />
      </nav>
      <main className={styles.sheet}>
        <header>
          <h1>{profile.name}</h1>
          <p className={styles.role}>{profile.role}</p>
          <ul className={styles.contact}>
            <li>{profile.location}</li>
            <li>
              <a href={'mailto:' + profile.email}>{profile.email}</a>
            </li>
            {profile.phone && (
              <li>
                <a href={'tel:+1' + profile.phone.replace(/\D/g, '')}>{profile.phone}</a>
              </li>
            )}
            <li>
              <a href={profile.linkedin}>{profile.linkedinLabel}</a>
            </li>
          </ul>
        </header>

        <section>
          <h2>Summary</h2>
          <p>{profile.summary}</p>
        </section>
        <section>
          <h2>Experience</h2>
          {work.map((r) => (
            <Entry key={r.id} role={r} />
          ))}
        </section>
        <section>
          <h2>Skills</h2>
          <dl className={styles.skills}>
            {skills.map(({ group, items }) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2>Education</h2>
          {education.map((r) => (
            <Entry key={r.id} role={r} />
          ))}
        </section>
      </main>
    </div>
  );
}
