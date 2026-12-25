import { profile } from '@/lib/content';
import CopyEmail from './CopyEmail';

const link = 'underline decoration-field-line decoration-2 underline-offset-[0.3em] transition-colors hover:decoration-now';

/** How to reach Jacob. */
export default function Contact() {
  const [account, domain] = profile.email.split('@'); // where it is too long for the line, it breaks after the @
  const ways = [
    {
      label: 'Email',
      value: (
        <span className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <a className={link + ' wrap-anywhere'} href={'mailto:' + profile.email}>
            {account}@<wbr />
            {domain}
          </a>
          <CopyEmail />
        </span>
      ),
    },
    ...(profile.phone
      ? [
          {
            label: 'Phone',
            value: (
              <a className={link} href={'tel:+1' + profile.phone.replace(/\D/g, '')}>
                {profile.phone}
              </a>
            ),
          },
        ]
      : []),
    {
      label: 'LinkedIn',
      value: (
        <a className={link + ' break-words'} href={profile.linkedin} target="_blank" rel="noopener noreferrer">
          {profile.linkedinLabel}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    },
    { label: 'Location', value: profile.location },
  ];

  return (
    <section id="contact" data-section aria-labelledby="contact-title" className="bg-field text-field-foreground">
      <div className="wrap grid gap-x-8 gap-y-10 pt-16 pb-14 lg:grid-cols-12 lg:pt-24 lg:pb-20">
        <div className="lg:col-span-4">
          <h2 id="contact-title" className="display text-4xl sm:text-5xl">
            Let’s talk data
          </h2>
          <p className="mt-4 max-w-[34ch] text-pretty text-field-muted">Hiring, or curious about something on this page? Write to me.</p>
        </div>
        <dl className="divide-y divide-field-line lg:col-span-8">
          {ways.map(({ label, value }) => (
            <div key={label} className="grid gap-x-8 gap-y-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[11.5rem_minmax(0,1fr)] sm:items-baseline xl:grid-cols-[15rem_minmax(0,1fr)]">
              <dt className="text-field-muted">{label}</dt>
              <dd className="text-xl sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <footer className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 pb-8 text-[0.9375rem] text-field-muted">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a className="hover:text-field-foreground" href="#top">
          Back to top
        </a>
      </footer>
    </section>
  );
}
