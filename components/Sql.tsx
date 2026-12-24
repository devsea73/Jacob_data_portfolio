import { roles, skills, type Role } from '@/lib/content';
import type { Answer, Table } from '@/lib/database';
import { closes, opens } from '@/lib/dates';
import SqlConsole from './SqlConsole';

const tenth = (n: number) => Math.round(n * 10) / 10;
const years = (role: Role) => tenth(closes(role.to) - opens(role.from));

/** The résumé as tables. (The pipeline's orders are added in the browser.) */
function tables(): Table[] {
  const jobs = roles.filter((r) => r.kind === 'work');
  const schools = roles.filter((r) => r.kind === 'education');
  return [
    { name: 'jobs', columns: 'job_id TEXT, company TEXT, title TEXT, started TEXT, ended TEXT, years REAL', rows: jobs.map((r) => [r.id, r.org, r.title, r.from, r.to ?? null, years(r)]) },
    { name: 'work', columns: 'job_id TEXT, topic TEXT, detail TEXT', rows: jobs.flatMap((r) => r.highlights.map((h) => [r.id, h.lead, h.text])) },
    { name: 'tools', columns: 'job_id TEXT, tool TEXT COLLATE NOCASE', rows: jobs.flatMap((r) => (r.tools ?? []).map((t) => [r.id, t])) },
    { name: 'skills', columns: 'skill TEXT COLLATE NOCASE, area TEXT', rows: skills.flatMap((g) => g.items.map((s) => [s, g.group])) },
    { name: 'education', columns: 'school TEXT, degree TEXT, city TEXT, started TEXT, ended TEXT', rows: schools.map((r) => [r.org, r.title, r.city ?? null, r.from, r.to ?? null]) },
  ];
}

/** The answer to the first question, so that it is there before the database is. */
function longest(): Answer {
  const sum = new Map<string, number>();
  roles.forEach((r) => r.tools?.forEach((t) => sum.set(t, (sum.get(t) ?? 0) + years(r))));
  const rows = [...sum].map(([tool, n]): [string, number] => [tool, tenth(n)]);
  return { columns: ['tool', 'years'], rows: rows.sort((a, b) => b[1] - a[1] || a[0].toLowerCase().localeCompare(b[0].toLowerCase())) };
}

export default function Sql() {
  return (
    <section id="sql" data-section aria-labelledby="sql-title" className="bg-muted noscript:hidden print:hidden">
      <div className="wrap grid gap-x-8 gap-y-8 py-16 lg:grid-cols-12 lg:py-24">
        <SqlConsole tables={tables()} first={longest()} />
      </div>
    </section>
  );
}
