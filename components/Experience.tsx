import { roles } from '@/lib/content';
import { period } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { Row, Rows } from './Rows';
import { tone } from './Timeline';
import Tools from './Tools';

/** Every role, newest first: where and when in the first column, what was done in the others. */
export default function Experience() {
  return (
    <section id="experience" data-section aria-labelledby="experience-title" className="wrap py-16 lg:py-24">
      <h2 id="experience-title" className="display text-4xl sm:text-5xl">
        Experience
      </h2>
      {roles.map((role) => (
        <article key={role.id} id={role.id} aria-labelledby={role.id + '-title'} className="grid gap-x-8 gap-y-6 pt-12 lg:grid-cols-12 lg:pt-16 low:pt-8">
          <header className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 low:static">
              <div aria-hidden="true" className={cn('mb-4 h-1.5 w-12 rounded-[2px] print-color-adjust-exact', tone(role))} />
              <h3 id={role.id + '-title'} className="display text-2xl sm:text-[1.75rem]">
                {role.org}
              </h3>
              <p className="mt-2 text-lg font-semibold">{role.title}</p>
              <p className="text-muted-foreground">
                {period(role)}
                {role.city && <>, {role.city}</>}
              </p>
              {role.tools && <Tools items={role.tools} className="mt-6 grid max-w-80 grid-cols-2 text-muted-foreground" />}
            </div>
          </header>
          <div className="lg:col-span-8">
            {role.highlights.length > 0 ? (
              <>
                <p className="max-w-[44ch] text-xl leading-snug text-pretty sm:text-2xl sm:leading-snug">{role.summary}</p>
                <Rows className="mt-8">
                  {role.highlights.map((h) => (
                    <Row key={h.lead} label={h.lead}>
                      {h.text}
                    </Row>
                  ))}
                </Rows>
              </>
            ) : (
              <Rows className="lg:pt-[1.375rem]">
                <Row label={role.kind === 'work' ? 'Focus' : 'Degree'}>{role.summary}</Row>
              </Rows>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
