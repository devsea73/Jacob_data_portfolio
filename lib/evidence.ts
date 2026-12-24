import { roles } from './content';

/* Which of the résumé's lines name which skill. The experience list marks them, the skills list quotes
   them, and the job ad check looks for the same words. */

/** What else a skill goes by. The others are looked for as lib/content.ts writes them. */
const ALSO: Record<string, string> = {
  'Agile/Scrum': 'Agile|Scrum',
  Airflow: '(?:Apache )?Airflow',
  'Architecture reviews': 'architecture (?:reviews?|decisions)',
  'Auto Loader': 'Auto ?Loader',
  CDC: 'CDC|change data capture',
  'Cloud-agnostic platforms': 'cloud[- ]agnostic|multi-?cloud',
  'Code reviews': 'code reviews?',
  'Data marts': '(?:data )?marts?',
  'Data quality': 'data quality|quality checks',
  'Databricks Vector Search': '(?:Databricks )?Vector Search|vector databases?',
  'Dimensional modeling': 'dimensional model\\w*',
  'ETL/ELT': 'ETL|ELT',
  'Fact & dimension tables': 'fact (?:and|&) dimension tables?',
  Hadoop: '(?:Apache )?Hadoop',
  Healthcare: 'health ?care',
  'HL7/FHIR': 'HL7(?:/FHIR)?|FHIR',
  Kafka: '(?:Apache )?Kafka',
  'Key management': 'key management|managed-key encryption',
  Kubernetes: 'Kubernetes|K8s',
  Medallion: 'Medallion(?: Architecture)?',
  Mentorship: 'mentor\\w*',
  MDM: 'MDM|master data management',
  'PHI protection': 'PHI(?: masking| protection)?',
  PostgreSQL: 'PostgreSQL|Postgres',
  'Power BI': 'Power ?BI',
  RAG: 'RAG|retrieval[- ]augmented(?: generation)?',
  RBAC: 'RBAC|role-based access(?: control)?',
  'REST APIs': 'REST(?:ful)? APIs?',
  'SCD Type 2': 'SCD(?: Type 2)?',
  'Serverless functions': 'serverless(?: functions?)?',
  Spark: '(?:Apache )?Spark',
  'Star schema': 'star schemas?',
  'Structured Streaming': 'Structured Streaming|streaming|real[- ]time',
  'System design': 'system designs?',
};

/** Names that are also plain words, or parts of them, unless written just so. */
const EXACT = new Set(['Amplitude', 'CDC', 'Census', 'ETL/ELT', 'Git', 'IAM', 'MDM', 'Mode', 'PHI protection', 'RAG', 'Scala']);

/** The parts of a text, in order: those that name the skill, and what is between them. */
export function parts(text: string, skill: string, words = ALSO[skill] ?? skill.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')) {
  const found: { text: string; hit: boolean }[] = [];
  const name = new RegExp(`(^|[^\\w])(${words})(?!\\w)`, EXACT.has(skill) ? 'g' : 'gi');
  let from = 0;
  for (const match of text.matchAll(name)) {
    const start = match.index + match[1].length;
    if (start > from) found.push({ text: text.slice(from, start), hit: false });
    found.push({ text: match[2], hit: true });
    from = start + match[2].length;
  }
  if (from < text.length) found.push({ text: text.slice(from), hit: false });
  return found;
}

export const names = (text: string, skill: string, words?: string) => parts(text, skill, words).some((p) => p.hit);

/** Every line that names the skill, newest role first. */
export const lines = (skill: string) =>
  roles.flatMap((role) => role.highlights.filter((h) => names(h.lead, skill) || names(h.text, skill)).map((h) => ({ role, ...h })));
