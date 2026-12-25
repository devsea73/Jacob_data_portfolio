import About from '@/components/About';
import Contact from '@/components/Contact';
import Experience from '@/components/Experience';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Skills from '@/components/Skills';
import Sql from '@/components/Sql';
import { profile, roles, stack } from '@/lib/content';

export const revalidate = 86400; // once a day, for the length of the current job and the footer's year

/** The page's facts for search engines (schema.org, as Google's profile page markup). They repeat
    what the page itself says. */
function facts() {
  const [city, state] = profile.location.split(', ');
  const job = roles.find((r) => r.kind === 'work' && !r.to);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: profile.name,
      jobTitle: profile.role,
      description: `${profile.headline} ${profile.intro}`,
      email: 'mailto:' + profile.email,
      address: { '@type': 'PostalAddress', addressLocality: city, addressRegion: state, addressCountry: 'US' },
      sameAs: [profile.linkedin],
      ...(job && { worksFor: { '@type': 'Organization', name: job.org } }),
      alumniOf: roles.filter((r) => r.kind === 'education').map((r) => ({ '@type': 'CollegeOrUniversity', name: r.org })),
      knowsAbout: stack,
    },
  };
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(facts()).replace(/</g, '\\u003c') }} />
      <a href="#main" className="fixed top-2 left-2 z-50 -translate-y-20 rounded-md bg-now px-4 py-2 font-semibold text-on-now focus:translate-y-0 print:hidden">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Sql />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
