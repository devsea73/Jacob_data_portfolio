'use client';

import { PlayIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Database, MOST, type Answer, type Cell, type Table } from '@/lib/database';
import { CATEGORIES, stream, type Order } from '@/lib/orders';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

const QUESTIONS: { ask: string; sql: string; note?: string }[] = [
  {
    ask: 'Which tools has Jacob used the longest?',
    sql: `SELECT tool, ROUND(SUM(years), 1) AS years
FROM tools
JOIN jobs USING (job_id)
GROUP BY tool
ORDER BY years DESC, tool;`,
    note: 'The years are those of the jobs where Jacob used the tool.',
  },
  {
    ask: 'What did Jacob do at Apple?',
    sql: `SELECT topic, detail
FROM work
JOIN jobs USING (job_id)
WHERE company = 'Apple';`,
  },
  {
    ask: 'Where does Kafka come up?',
    sql: `SELECT company, topic, detail
FROM work
JOIN jobs USING (job_id)
WHERE detail LIKE '%Kafka%';`,
    note: 'Put another word in place of Kafka to look for that.',
  },
  {
    ask: 'What sells best in the pipeline above?',
    sql: `SELECT category, COUNT(*) AS orders, ROUND(SUM(price)) AS sales
FROM orders
GROUP BY category
ORDER BY sales DESC;`,
    note: 'Made-up orders from the top of the page, up to this moment. Run it again for the latest.',
  },
  {
    ask: 'Which orders were set aside, and why?',
    sql: `SELECT reason, COUNT(*) AS orders, MAX(price) AS highest_price
FROM set_aside
GROUP BY reason;`,
    note: 'Also from the pipeline at the top of the page.',
  },
];

/** The orders that went through the pipeline so far, as two more tables. */
function live(): Table[] {
  const time = (o: Order) => {
    const at = new Date(Date.now() - (stream.now - o.sent) * 1000);
    return new Date(at.getTime() - at.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace('T', ' ');
  };
  const orders = stream.log.filter((o) => o.counted !== undefined);
  const aside = stream.log.filter((o) => o.aside !== undefined);
  return [
    { name: 'orders', columns: 'order_id INTEGER, category TEXT, price REAL, sent_at TEXT', rows: orders.map((o) => [o.id, CATEGORIES[o.category], o.price, time(o)]) },
    {
      name: 'set_aside',
      columns: 'order_id INTEGER, category TEXT, price REAL, reason TEXT, sent_at TEXT',
      rows: aside.map((o) => [o.id, CATEGORIES[o.category], o.price, o.fault === 'price' ? 'wrong price' : 'duplicate', time(o)]),
    },
  ];
}

const SQL =
  /(--[^\n]*)|('(?:[^']|'')*'?)|\b(select|from|join|left|inner|cross|using|on|where|group|by|having|order|limit|offset|as|and|or|not|like|glob|in|is|null|between|exists|desc|asc|distinct|case|when|then|else|end|with|recursive|union|all|insert|into|values|update|set|delete|create|table|view|drop|over|partition|window|count|sum|avg|min|max|round|total|cast|coalesce|substr|instr|replace|length|lower|upper|trim|date|time|datetime|strftime|julianday|group_concat|row_number|rank|lag|lead)\b|\b(\d+(?:\.\d+)?)\b/gi;

/** SQL with its words in colour. */
function Coloured({ sql }: { sql: string }) {
  const out: React.ReactNode[] = [];
  let from = 0;
  for (const m of sql.matchAll(SQL)) {
    out.push(sql.slice(from, m.index));
    out.push(
      <span key={m.index} className={m[1] ? 'text-field-muted' : m[3] ? 'text-before' : 'text-now'}>
        {m[0]}
      </span>,
    );
    from = m.index + m[0].length;
  }
  out.push(sql.slice(from));
  return out;
}

const plain = (name: string) => /(^|_)(id|year)$/i.test(name); // numbers that are names: no commas, no bars
const show = (cell: Cell, name: string) =>
  cell === null ? <span className="text-muted-foreground">none</span> : typeof cell === 'number' && !plain(name) ? cell.toLocaleString('en-US', { maximumFractionDigits: 2 }) : String(cell);

/** The answer as a table. The last column of numbers is drawn as well. */
function Result({ answer: { columns, rows } }: { answer: Answer }) {
  const numeric = columns.map((_, i) => rows.some((r) => typeof r[i] === 'number') && rows.every((r) => r[i] === null || typeof r[i] === 'number'));
  const wordy = columns.map((_, i) => rows.some((r) => typeof r[i] === 'string' && r[i].length > 40));
  const last = numeric.lastIndexOf(true);
  const most = last < 0 ? 0 : Math.max(...rows.map((r) => Number(r[last] ?? 0)));
  const drawn = last >= 0 && !plain(columns[last]) && rows.length > 1 && most > 0 && rows.every((r) => Number(r[last] ?? 0) >= 0) ? last : -1;
  const stack = wordy.some(Boolean); // long texts stand under each other on a phone

  return (
    <div className="overflow-x-auto" role="region" aria-label="Answer" tabIndex={0}>
      <table role="table" className={cn('w-full text-left', stack && 'max-sm:block')}>
        <thead className={cn('text-[0.9375rem] text-muted-foreground', stack && 'max-sm:sr-only')}>
          <tr role="row">
            {columns.map((name, i) => (
              <th key={i} role="columnheader" scope="col" className="border-b px-3 py-2.5 font-normal whitespace-nowrap first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn(stack && 'max-sm:block')}>
          {rows.map((row, r) => (
            <tr key={r} role="row" className={cn('border-b last:border-0', stack && 'max-sm:block max-sm:px-5 max-sm:py-3.5')}>
              {row.map((cell, i) => (
                <td
                  key={i}
                  role="cell"
                  className={cn(
                    'px-3 py-2.5 align-top first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
                    wordy[i] ? 'min-w-64 text-muted-foreground' : 'whitespace-nowrap',
                    numeric[i] && 'tabular-nums',
                    drawn === i && 'w-3/5',
                    stack && 'max-sm:block max-sm:min-w-0 max-sm:p-0 max-sm:first:pl-0 max-sm:last:pr-0',
                    stack && !wordy[i] && 'font-semibold',
                  )}
                >
                  {drawn === i ? (
                    <span className="grid grid-cols-[4.5rem_minmax(3rem,1fr)] items-center gap-3">
                      {show(cell, columns[i])}
                      <span aria-hidden="true" className="h-4 rounded-[2px] bg-school transition-[width] duration-500 dark:bg-before" style={{ width: (Number(cell ?? 0) / most) * 100 + '%' }} />
                    </span>
                  ) : (
                    show(cell, columns[i])
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const pick = 'w-full cursor-pointer rounded-sm bg-background px-4 py-3 text-left leading-snug transition-colors hover:bg-accent aria-pressed:bg-now aria-pressed:font-semibold aria-pressed:text-on-now';

/** Questions to pick from, a place to write one's own, and the answer. */
export default function SqlConsole({ tables, first }: { tables: Table[]; first: Answer }) {
  const [picked, setPicked] = useState(0);
  const [sql, setSql] = useState(QUESTIONS[0].sql);
  const [answer, setAnswer] = useState(first);
  const [note, setNote] = useState(QUESTIONS[0].note);
  const [trouble, setTrouble] = useState('');
  const [busy, setBusy] = useState(false);
  const db = useRef<Database>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const turn = useRef(0);

  // the database loads when the visitor gets near it
  useEffect(() => {
    const base = new Database();
    db.current = base;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        base.warm();
      },
      { rootMargin: '400px' },
    );
    if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) near.observe(box.current!);
    return () => {
      near.disconnect();
      base.close();
    };
  }, []);

  const run = async (text: string, about?: string) => {
    const mine = ++turn.current;
    setBusy(true);
    try {
      const result = await db.current!.run(text, [...tables, ...live()]);
      if (mine !== turn.current) return;
      setAnswer(result);
      setNote(about);
      setTrouble('');
    } catch (e) {
      if (mine === turn.current) setTrouble((e as Error).message);
    }
    if (mine === turn.current) setBusy(false);
  };
  const choose = (i: number) => {
    setPicked(i);
    setSql(QUESTIONS[i].sql);
    run(QUESTIONS[i].sql, QUESTIONS[i].note);
  };
  const open = (table: string) => {
    const text = `SELECT *\nFROM ${table}\nLIMIT 20;`;
    setPicked(-1);
    setSql(text);
    run(text);
  };
  const ask = () => run(sql, picked < 0 ? undefined : QUESTIONS[picked].note);

  const { rows, more, ms } = answer;
  const took = ms === undefined ? '' : ` in ${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`;
  const found = !answer.columns.length ? `Done${took}, with nothing to show` : (more ? `The first ${MOST} rows` : `${rows.length} ${rows.length === 1 ? 'row' : 'rows'}`) + took;

  return (
    <>
      <div className="lg:col-span-4">
        <h2 id="sql-title" className="display text-4xl sm:text-5xl">
          Ask in SQL
        </h2>
        <p className="mt-4 max-w-[44ch] text-pretty text-muted-foreground">Jacob’s career is in a real database, running in this page. Pick a question, or write your own.</p>
        <ul className="mt-6 grid gap-2">
          {QUESTIONS.map((q, i) => (
            <li key={q.ask}>
              <button type="button" className={pick} aria-pressed={picked === i} onClick={() => choose(i)}>
                {q.ask}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <p className="text-muted-foreground">Or open a table:</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {[...tables.map((t) => t.name), 'orders', 'set_aside'].map((name) => (
              <li key={name}>
                <button type="button" className="h-9 cursor-pointer rounded-sm bg-background px-3 text-[0.9375rem] transition-colors hover:bg-accent" onClick={() => open(name)}>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div ref={box} className="min-w-0 lg:col-span-8">
        <form
          className="overflow-hidden rounded-t-lg bg-field text-field-foreground"
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
        >
          <div className="relative font-mono text-base leading-7">
            <pre aria-hidden="true" className="min-h-46 px-5 pt-5 pb-3 font-[inherit] break-words whitespace-pre-wrap sm:px-6">
              <Coloured sql={sql} />{' '}
            </pre>
            <textarea
              aria-label="Your question in SQL"
              className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent px-5 pt-5 pb-3 break-words whitespace-pre-wrap text-transparent caret-now -outline-offset-2 sm:px-6"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              value={sql}
              onChange={(e) => {
                setSql(e.target.value);
                if (picked >= 0 && e.target.value !== QUESTIONS[picked].sql) setPicked(-1);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  ask();
                }
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 pb-5 sm:px-6">
            <Button type="submit" variant="now">
              <PlayIcon /> Run
            </Button>
            <span className="text-[0.9375rem] text-field-muted pointer-coarse:hidden">or press Ctrl + Enter</span>
          </div>
        </form>
        <div className="rounded-b-lg bg-background pb-2">
          <p role="status" className={cn('flex min-h-12 flex-wrap items-center gap-x-5 px-5 py-3 text-[0.9375rem] sm:px-6', trouble ? 'text-destructive' : 'text-muted-foreground')}>
            {busy ? 'Asking the database…' : trouble || found}
          </p>
          {!trouble && rows.length > 0 && <Result answer={answer} />}
          {!trouble && note && <p className="px-5 py-3 text-[0.9375rem] text-muted-foreground sm:px-6">{note}</p>}
        </div>
      </div>
    </>
  );
}
