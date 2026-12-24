/* The pipeline on the first screen: it makes up shop orders, checks them and adds them up by category.
   Nothing here draws, so the same code gives the server the first numbers, runs in the browser and can
   be tested. All times are seconds on the stream's own clock, which stands still while it is paused. */

export const CATEGORIES = ['Books', 'Garden', 'Kitchen', 'Sports', 'Toys'] as const;
/** The chart shows the sales of the last 30 seconds. */
export const WINDOW = 30;
/** How long an order takes to leave the chart when its time is up. */
export const LEAVING = 0.5;

const SHARE = [0.26, 0.15, 0.22, 0.16, 0.21]; // of the orders, by category
const RATE = 4; // orders a second
const TRAVEL = 4; // seconds from the shop to the checks
const SOONER = 0.55; // of that, for what a visitor sends
const RUSH = { times: 4, lasts: 8 };
const BATCH = 10; // faulty orders sent at the press of a button
const KEPT = 1000; // orders remembered for the database (components/SqlConsole.tsx)

/** What can be wrong with an order: its price in cents was read as dollars, or it was sent before. Both
    are extra copies of an order that also comes in as it should, so the true sales are those without. */
export type Fault = 'price' | 'twice';

export type Order = {
  id: number;
  category: number;
  price: number;
  fault?: Fault;
  sent: number;
  /** when it reaches the checks */
  due: number;
  /** when it went into the chart, or was set aside */
  counted?: number;
  aside?: number;
  /** how it drifts on the way in: its height, 0 to 1, and its tilt, -1 to 1 */
  lane: number;
  tilt: number;
  /** what its price tag says */
  tag?: string;
  /** where a faulty one was last drawn, and whether as a banknote: it leaves from there */
  last?: { x: number; y: number; note?: boolean };
};

/** Random numbers that are the same on every run, so that the server and the browser start alike. */
function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export class OrderStream {
  now = 0;
  checks = true;
  /** on their way to the checks */
  coming: Order[] = [];
  /** counted, by category, oldest first */
  chart: Order[][] = CATEGORIES.map(() => []);
  /** just set aside */
  leaving: Order[] = [];
  caught: Record<Fault, number> = { price: 0, twice: 0 };
  /** the latest orders that reached the checks */
  log: Order[] = [];

  private random: () => number;
  private id = 1000;
  private next = 0;
  private rushUntil = 0;
  private made = 0;
  private lane = 0;

  constructor(seed = 7) {
    this.random = dice(seed);
    this.step(WINDOW + TRAVEL * 2); // under way from the first moment, with a full chart
  }

  step(seconds: number) {
    for (let left = seconds; left > 1e-6; left -= 0.05) this.tick(Math.min(left, 0.05));
  }

  private tick(dt: number) {
    this.now += dt;
    while (this.next <= this.now) {
      this.make(this.next);
      this.next += (0.4 + 1.2 * this.random()) / (RATE * (this.next < this.rushUntil ? RUSH.times : 1));
    }

    const arrived = this.coming.filter((o) => o.due <= this.now).sort((a, b) => a.due - b.due);
    if (arrived.length) this.coming = this.coming.filter((o) => o.due > this.now);
    for (const order of arrived) {
      if (order.fault && this.checks) this.setAside(order);
      else {
        order.counted = this.now;
        this.chart[order.category].push(order);
      }
      this.log.push(order);
    }
    if (this.log.length > KEPT) this.log.splice(0, this.log.length - KEPT);

    this.chart.forEach((row) => {
      while (row.length && row[0].counted! + WINDOW + LEAVING < this.now) row.shift();
    });
    this.leaving = this.leaving.filter((o) => o.aside! + 1 > this.now);
  }

  private make(at: number) {
    const { random } = this;
    let category = 0;
    for (let p = random() - SHARE[0]; p > 0 && category < SHARE.length - 1; p -= SHARE[category]) category++;
    const price = Math.floor(7 + 115 * random() ** 2) + [0, 0.5, 0.99][Math.floor(random() * 3)];
    this.coming.push({ id: ++this.id, category, price, ...this.trip(at) });
    if (++this.made % 24 === 0) this.copy(this.made % 48 ? 'twice' : 'price', 1, at); // now and then, one goes wrong by itself
  }

  private trip(sent: number, time = 1) {
    this.lane = (this.lane + 0.618) % 1; // each far from the last one
    return { sent, due: sent + TRAVEL * time * (0.8 + 0.4 * this.random()), lane: this.lane, tilt: this.random() * 2 - 1 };
  }

  /** Sends faulty copies of the latest good orders. */
  private copy(fault: Fault, count: number, at: number, time?: number) {
    const good = this.log.filter((o) => !o.fault).slice(-count);
    good.forEach(({ id, category, price }, i) => {
      this.coming.push({ id, category, price: fault === 'price' ? Math.round(price * 100) : price, fault, ...this.trip(at + i * 0.12, time) });
    });
  }

  private setAside(order: Order) {
    order.counted = undefined;
    order.aside = this.now;
    this.leaving.push(order);
    this.caught[order.fault!]++;
  }

  send(fault: Fault) {
    this.copy(fault, BATCH, this.now, SOONER);
  }

  rush() {
    this.rushUntil = this.now + RUSH.lasts;
    this.next = Math.min(this.next, this.now);
  }

  /** Switching the checks back on also takes out what got in without them. */
  setChecks(on: boolean) {
    this.checks = on;
    if (!on) return;
    this.chart = this.chart.map((row) => {
      row.filter((o) => o.fault).forEach((o) => this.setAside(o));
      return row.filter((o) => !o.fault);
    });
  }

  private live = (o: Order) => o.counted! + WINDOW >= this.now;

  /** Sales by category, their sum, and how far that is from the true one. */
  sums() {
    const add = (orders: Order[]) => orders.reduce((sum, o) => sum + o.price, 0);
    const rows = this.chart.map((row) => row.filter(this.live));
    const sales = rows.map(add);
    const wrong = add(rows.flat().filter((o) => o.fault));
    return { sales, total: sales.reduce((a, b) => a + b, 0), wrong, caught: { ...this.caught } };
  }
}

/** The one on the page, shared by the first screen and the database. */
export const stream = new OrderStream();
