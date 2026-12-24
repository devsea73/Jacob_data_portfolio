import Platform from '@/components/Platform';
import Portfolio from '@/components/Portfolio';
import { orbit, profile, roles } from '@/lib/content';
import { glyphs } from '@/lib/icons';

/** The page's facts for search engines (schema.org, as Google's profile page markup). They repeat
    what the page itself says. */
function facts() {
  const [city, state] = profile.location.split(', ');
  const job = roles.find((r) => r.kind === 'work' && /present/i.test(r.when));
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: profile.name,
      jobTitle: profile.role,
      description: profile.summary,
      email: 'mailto:' + profile.email,
      address: { '@type': 'PostalAddress', addressLocality: city, addressRegion: state, addressCountry: 'US' },
      sameAs: [profile.linkedin],
      ...(job && { worksFor: { '@type': 'Organization', name: job.org } }),
      alumniOf: roles.filter((r) => r.kind === 'education').map((r) => ({ '@type': 'CollegeOrUniversity', name: r.org })),
      knowsAbout: orbit.map((tech) => tech.name),
    },
  };
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(facts()).replace(/</g, '\\u003c') }} />
      <Portfolio glyphs={glyphs()} platform={<Platform />} />
    </>
  );
}
