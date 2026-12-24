import { FileTextIcon, MailIcon } from 'lucide-react';
import Link from 'next/link';
import { profile } from '@/lib/content';
import { LinkedIn } from './Marks';
import Pipeline from './Pipeline';
import { Button } from './ui/button';

/** The first screen: who Jacob is, how to get in touch, and a data pipeline at work. */
export default function Hero() {
  const [first] = profile.name.split(' ');
  return (
    <section id="top" aria-labelledby="name" className="overflow-hidden bg-field pb-8 text-field-foreground">
      <div className="wrap grid gap-x-8 gap-y-6 pt-10 lg:grid-cols-12 lg:items-end lg:pt-8">
        <div className="lg:col-span-7">
          <h1 id="name" className="display text-[clamp(2.75rem,1.5rem+5.4vw,5.75rem)]">
            {profile.name}
          </h1>
          <p className="mt-3 text-xl font-semibold sm:text-2xl">
            {profile.role} <span className="font-normal whitespace-nowrap text-field-muted">in {profile.location}</span>
          </p>
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-[44ch] text-lg leading-snug text-pretty sm:text-xl sm:leading-snug">{profile.headline}</p>
          <p className="mt-2 text-field-muted">{profile.intro}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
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
      </div>
      <Pipeline />
    </section>
  );
}
