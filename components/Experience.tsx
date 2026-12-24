import { roles } from '@/lib/content';
import Draw from './Draw';
import { logos } from './Logo';
import Role from './Role';
import Timeline from './Timeline';

/** The career to scale, then every role, newest first. */
export default function Experience() {
  return (
    <section id="experience" data-section aria-labelledby="experience-title" className="wrap py-16 lg:py-24">
      <h2 id="experience-title" className="display text-4xl sm:text-5xl">
        Experience
      </h2>
      <Draw className="mt-8 lg:mt-10">
        <Timeline />
      </Draw>
      {roles.map((role) => (
        <Role key={role.id} role={role} logos={logos(role.tools ?? [])} />
      ))}
    </section>
  );
}
