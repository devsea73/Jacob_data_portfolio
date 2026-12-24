import type { Role } from './content';

/** Each role's colour, on the timeline and in the experience list: school, the jobs before, the job now. */
export const tone = (role: Pick<Role, 'kind' | 'to'>) => (role.kind === 'education' ? 'bg-school text-white' : role.to ? 'bg-before text-on-now' : 'bg-now text-on-now');
