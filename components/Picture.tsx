import type { Art } from '@/lib/goods';

/** One of the pictures from the pipeline, for next to its name. */
export default function Picture({ art, className }: { art: Art; className?: string }) {
  return (
    <svg viewBox={`0 0 ${art.width} ${art.height}`} className={className} aria-hidden="true">
      {art.layers.map(([path, colour, line]) =>
        line ? <path key={path} d={path} fill="none" stroke={colour} strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" /> : <path key={path} d={path} fill={colour} />,
      )}
    </svg>
  );
}
