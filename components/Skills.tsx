import { skills } from '@/lib/content';
import { logos } from './Logo';
import SkillFinder from './SkillFinder';

export default function Skills() {
  return (
    <section id="skills" data-section aria-labelledby="skills-title">
      <SkillFinder logos={logos(skills.flatMap((g) => g.items))} />
    </section>
  );
}
