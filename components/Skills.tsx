import { skills } from '@/lib/content';
import { Row, Rows } from './Rows';
import Tools from './Tools';

/** The whole toolkit, group by group. */
export default function Skills() {
  return (
    <section id="skills" data-section aria-labelledby="skills-title" className="bg-muted">
      <div className="wrap grid gap-x-8 gap-y-10 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-4">
          <h2 id="skills-title" className="display text-4xl sm:text-5xl lg:sticky lg:top-24">
            Skills
          </h2>
        </div>
        <Rows className="lg:col-span-8">
          {skills.map(({ group, items }) => (
            <Row key={group} label={group}>
              <Tools items={items} />
            </Row>
          ))}
        </Rows>
      </div>
    </section>
  );
}
