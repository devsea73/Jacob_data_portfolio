import { FileTextIcon, MailIcon } from 'lucide-react';
import Link from 'next/link';
import { profile } from '@/lib/content';
import { LinkedIn } from './Marks';
import Timeline from './Timeline';
import Tools from './Tools';
import { Button } from './ui/button';

/** The first screen: who Jacob is, how to get in touch, the facts at a glance and the career to scale. */
export default function Hero() {
  const [first] = profile.name.split(' ');
  return (
    <section id="top" aria-labelledby="name" className="bg-field text-field-foreground">
      <div className="wrap pt-10 pb-8 sm:pt-14 lg:pt-16 lg:pb-10">
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 id="name" className="display text-[clamp(2.75rem,1.5rem+5.4vw,5.75rem)]">
              {profile.name}
            </h1>
            <p className="mt-4 text-xl font-semibold sm:text-2xl">
              {profile.role} <span className="font-normal whitespace-nowrap text-field-muted">in {profile.location}</span>
            </p>
            <p className="mt-6 max-w-[34ch] text-xl leading-snug text-pretty sm:text-2xl sm:leading-snug">{profile.headline}</p>
            <p className="mt-3 max-w-[52ch] text-field-muted">{profile.intro}</p>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <Button asChild variant="now" className="col-span-2">
                <a href={'mailto:' + profile.email}>
                  <MailIcon /> Email {first}
                </a>
              </Button>
              <Button asChild variant="field">
                <Link href="/resume" prefetch={false}>
                  <FileTextIcon /> Résumé
                </Link>
              </Button>
              <Button asChild variant="field">
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  <LinkedIn className="size-4" /> LinkedIn
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            </div>
          </div>

          <dl className="divide-y divide-field-line self-end border-y border-field-line lg:col-span-5">
            {profile.facts.map(({ label, items }) => (
              <div key={label} className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-3 py-3">
                <dt className="text-field-muted">{label}</dt>
                <dd>{items.length > 1 ? <Tools items={items} className="gap-x-4 gap-y-1" /> : items[0]}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-12 lg:mt-14">
          <Timeline />
        </div>
      </div>
    </section>
  );
}
