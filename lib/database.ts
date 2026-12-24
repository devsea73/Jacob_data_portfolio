/* A real SQL database in the visitor's browser: SQLite, compiled to WebAssembly by the sql.js project
   (version 1.17.0, MIT license; its two files are in public/sql). It runs in a worker, so a slow question
   cannot freeze the page, and it only loads when the visitor gets near it. */

export type Cell = string | number | null;
export type Table = { name: string; columns: string; rows: Cell[][] };
export type Answer = { columns: string[]; rows: Cell[][]; more?: boolean; ms?: number };

/** As many rows as anybody will read. */
export const MOST = 200;
const PATIENCE = 4000; // ms for one question
const LOADING = 30000; // ms for the database itself, on a slow connection

type Reply = { id: number; results?: { columns: string[]; values: Cell[][] }[]; error?: string };

const value = (cell: Cell) => (cell === null ? 'NULL' : typeof cell === 'number' ? String(cell) : `'${cell.replace(/'/g, "''")}'`);

/** The statements that make the tables. */
const setup = (tables: Table[]) =>
  'PRAGMA automatic_index = OFF;' + // keeps rows in the order they were put in, unless a question sorts them
  tables
    .map(({ name, columns, rows }) => {
      const lines = rows.map((row) => `(${row.map(value).join(', ')})`);
      return `CREATE TABLE ${name} (${columns});` + (lines.length ? `INSERT INTO ${name} VALUES ${lines.join(', ')};` : '');
    })
    .join('\n');

/** One question asks for no more rows than are shown; the database may stop there. */
function limited(sql: string) {
  const one = sql.trim().replace(/;\s*$/, '');
  return /^(select|with|values)\b/i.test(one) && !one.includes(';') ? `SELECT * FROM (${one}\n) LIMIT ${MOST + 1}` : sql;
}

export class Database {
  private worker?: Worker;
  private id = 0;
  private waiting = new Map<number, { done: (r: Reply) => void; fail: (e: Error) => void }>();
  private last: Promise<unknown> = Promise.resolve();

  private stop(why: string) {
    this.worker?.terminate();
    this.worker = undefined;
    this.waiting.forEach(({ fail }) => fail(new Error(why)));
    this.waiting.clear();
  }

  private ask(message: object, patience: number, late: string) {
    if (!this.worker) {
      this.worker = new Worker('/sql/worker.sql-wasm.js');
      this.worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        this.waiting.get(data.id)?.done(data);
        this.waiting.delete(data.id);
      };
      this.worker.onerror = () => this.stop('The database did not load. Check your connection and try again.');
    }
    const { worker } = this;
    return new Promise<Reply>((done, fail) => {
      const id = ++this.id;
      const timer = setTimeout(() => this.stop(late), patience);
      const settle =
        <T>(then: (value: T) => void) =>
        (value: T) => {
          clearTimeout(timer);
          then(value);
        };
      this.waiting.set(id, { done: settle(done), fail: settle(fail) });
      worker.postMessage({ id, ...message });
    });
  }

  /** Answers one question, after the ones before it. */
  run(sql: string, tables: Table[]): Promise<Answer> {
    const answer = this.last.catch(() => {}).then(() => this.answer(sql, tables));
    this.last = answer;
    return answer;
  }

  /** Every question gets fresh tables, whatever the last one did to them. */
  private async answer(sql: string, tables: Table[]): Promise<Answer> {
    const opened = await this.ask({ action: 'open' }, LOADING, 'The database took too long to load. Try again.');
    if (opened.error) {
      this.stop('');
      throw new Error('The database did not load. Check your connection and try again.');
    }
    const made = await this.ask({ action: 'exec', sql: setup(tables) }, LOADING, 'The tables took too long to load. Try again.');
    if (made.error) throw new Error(made.error);

    const start = performance.now();
    const reply = await this.ask({ action: 'exec', sql: limited(sql) }, PATIENCE, 'That took more than 4 seconds, so it was stopped.');
    const ms = performance.now() - start;
    if (reply.error) throw new Error('SQLite says: ' + reply.error);
    const last = reply.results?.at(-1);
    if (!last) return { columns: [], rows: [], ms };
    return { columns: last.columns.map((c) => c.replace(/:\d+$/, '')), rows: last.values.slice(0, MOST), more: last.values.length > MOST, ms };
  }

  /** Gets it ready before the first question. */
  warm() {
    this.last = this.ask({ action: 'open' }, LOADING, '').catch(() => {});
  }

  close() {
    this.stop('');
  }
}
