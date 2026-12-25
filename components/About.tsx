import { profile } from '@/lib/content';

/** The story behind the list of jobs, and what the pipeline on the first screen has to do with them. */
export default function About() {
  return (
    <section id="about" data-section aria-labelledby="about-title" className="wrap grid gap-x-8 gap-y-6 pt-16 lg:grid-cols-12 lg:pt-24">
      <h2 id="about-title" className="display text-4xl sm:text-5xl lg:col-span-4">
        About me
      </h2>
      <div className="grid max-w-[60ch] gap-4 text-lg leading-relaxed text-pretty sm:gap-5 sm:text-xl sm:leading-relaxed lg:col-span-8">
        {profile.about.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <p className="noscript:hidden print:hidden">
          <a className="underline decoration-input decoration-2 underline-offset-[0.3em] transition-colors hover:decoration-now" href="#pipeline">
            The pipeline at the top of this page
          </a>{' '}
          is a toy version of that job. Orders come in, the checks catch the bad ones, and the rest get counted. Switch the checks off for a minute and you’ll see why I bother with them.
        </p>
      </div>
    </section>
  );
}
