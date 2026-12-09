'use client';

/* The flight card on the experience screen: the move into the selected role, as a flight board
   would show it. Earth.tsx flies the plane and keeps the card's moving parts in step, frame by frame:
   --p (how far along the move is, 0 to 1) and the miles flown, which React leaves alone. The status
   comes in as a prop and decodes as it changes. */
import { memo, type RefObject } from 'react';
import { places, roles, type PlaceId, type Role } from '@/lib/content';
import { Decode } from './Scramble';

export type Status = 'Boarding' | 'Departed' | 'En route' | 'Landing' | 'Arrived' | 'Origin';

export type Move = { from: PlaceId; to: PlaceId; role: Role['id']; year: string; index: number; of: number; miles: number };

export const grouped = (n: number) => Math.round(n).toLocaleString('en-US');
export const milesText = (flown: number, total: number) => `${grouped(flown)} / ${grouped(total)} mi`;

type Props = {
  on: boolean;
  /** the move into the selected role; for the first role, the move that followed it */
  move: Move;
  /** the selected role has no move into it: it is where the route starts */
  origin: boolean;
  role: Role['id'];
  status: Status;
  plane: string;
  /** the badge of the selected role's place, as on the globe */
  badge: string;
  meter: RefObject<HTMLDivElement | null>;
};

function FlightCard({ on, move, origin, role, status, plane, badge, meter }: Props) {
  const r = roles.find((x) => x.id === role)!;
  const [from, to] = [places[move.from], places[move.to]];
  const top = origin ? `Where it started · ${r.when}` : `Move ${move.index} of ${move.of} · ${move.year}`;
  const note = origin ? `${r.title} · ${r.org}` : `Joined ${r.org} · ${r.title}`;
  // the badge by the role's own city: the destination, or for the first role where it all started
  const mark = <i className="flight__badge" dangerouslySetInnerHTML={{ __html: badge }} />;

  return (
    <div className="flight" ref={meter} data-on={on || undefined} data-status={status} data-origin={origin || undefined}>
      <p className="flight__top">
        <Decode text={top} duration={0.8} now />
        <span className="flight__status">
          <i />
          <Decode text={status} duration={0.6} now />
        </span>
      </p>
      <div className="flight__route">
        <b>
          {origin && mark}
          {from.code}
        </b>
        <div className="flight__track">
          <i className="flight__fill" />
          <span className="flight__plane" dangerouslySetInnerHTML={{ __html: plane }} />
        </div>
        <b>
          {!origin && mark}
          {to.code}
        </b>
      </div>
      <div className="flight__places">
        <p>
          <span>{from.name}</span>
          <em>{from.sub}</em>
        </p>
        <p>
          <span>{to.name}</span>
          <em>{origin ? `Next · ${move.year}` : to.sub}</em>
        </p>
      </div>
      <p className="flight__foot">
        <span>{note}</span>
        {/* filled in by Earth.tsx as the plane flies */}
        <span data-miles />
      </p>
    </div>
  );
}

export default memo(FlightCard);
