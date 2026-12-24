import { parts } from '@/lib/evidence';

/** A text in which a skill, if one is picked, is marked wherever it comes up. */
export default function Marked({ text, skill }: { text: string; skill?: string }) {
  if (!skill) return text;
  return parts(text, skill).map((part, i) =>
    part.hit ? (
      <mark key={i} className="rounded-[2px] bg-now px-0.5 text-on-now">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}
