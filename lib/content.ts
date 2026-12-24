/* Everything personal lives here, taken from Jacob's résumé. Edit this file to update the site: the
   globe's pins, the flight route, the résumé page and the search-engine data all follow it. */

export const profile = {
  name: 'Jacob Adams',
  role: 'Senior Data Engineer',
  location: 'Kansas City, MO',
  email: 'jacobsa9521@outlook.com',
  phone: '(912) 212-0857', // leave empty ('') to keep it off the site
  linkedin: 'https://www.linkedin.com/in/jacob-a-205185288',
  linkedinLabel: 'linkedin.com/in/jacob-a-205185288',
  headline: 'Designing and scaling cloud-native data platforms for',
  // These take turns (components/Scramble.tsx): at the end of the headline, and in the contact heading.
  focus: ['healthcare', 'real-time analytics', 'generative AI'],
  talk: ['data', 'lakehouses', 'streaming', 'AI-ready data'],
  /** The first screen's paragraph: the summary's essentials. */
  intro:
    '9+ years of experience, with expertise in Databricks, Snowflake, Python, PySpark, SQL and enterprise lakehouse architecture. I modernize legacy platforms, lead engineering teams and deliver reliable data products for analytics and generative AI.',
  /** The whole summary, for the résumé page. */
  summary:
    'Senior Data Engineer with 9+ years of experience. Expertise in Databricks, Snowflake, Python, PySpark, SQL and enterprise lakehouse architecture across cloud platforms, with a strong background in distributed ETL/ELT, real-time data processing, dimensional modeling, data governance and AI/ML data engineering. I modernize legacy platforms, lead engineering teams and deliver reliable data products for analytics and generative AI.',
  stats: [
    { value: '9+', label: 'years building data platforms' },
    { value: '5', label: 'data engineers led at Elevance Health' },
    { value: 'Databricks · Snowflake', label: 'core platform expertise' },
  ],
};

/** Places on the globe. The organizations are pinned at their home cities. lat / lng in degrees;
    code is the city's airport, for the flight card; icon is the badge that says what the place was
    for (an Iconify icon: Phosphor, filled). */
type Place = { name: string; sub: string; code: string; icon: string; lat: number; lng: number };
export const places = {
  kc: { name: 'Kansas City', sub: 'Home base', code: 'MCI', icon: 'ph:house-fill', lat: 39.0997, lng: -94.5786 },
  stl: { name: 'St. Louis', sub: 'Fontbonne University', code: 'STL', icon: 'ph:graduation-cap-fill', lat: 38.6432, lng: -90.3112 },
  cupertino: { name: 'Cupertino', sub: 'Apple HQ', code: 'SJC', icon: 'ph:laptop-fill', lat: 37.3349, lng: -122.009 },
  indy: { name: 'Indianapolis', sub: 'Elevance Health HQ', code: 'IND', icon: 'ph:heartbeat-fill', lat: 39.7684, lng: -86.1581 },
} satisfies Record<string, Place>;
export type PlaceId = keyof typeof places;

/** `key` marks the highlights shown on the experience screen; the résumé page lists them all. */
export type Highlight = { lead: string; text: string; key?: boolean };
export type Role = {
  id: string;
  kind: 'work' | 'education';
  org: string;
  title: string;
  when: string;
  place: PlaceId;
  summary: string;
  highlights: Highlight[];
  /** the platform screen is about this job, so its panel links there */
  platform?: boolean;
};

/** Newest first. The highlights are the résumé's bullets, each under a short heading.
    To add a job: add its city to `places` above, then the job here in date order. Its tab, its pin and
    the flights to and from it are drawn from these two lists. */
export const roles: Role[] = [
  {
    id: 'elevance',
    kind: 'work',
    org: 'Elevance Health',
    title: 'Senior Data Engineer',
    when: 'Oct 2020 – Present',
    place: 'indy',
    platform: true,
    summary: 'A healthcare lakehouse on Databricks and Snowflake, and the team of five that builds it.',
    highlights: [
      { key: true, lead: 'Lakehouse', text: 'Architected and modernized an enterprise healthcare lakehouse on Databricks, Delta Lake and cloud object storage, with Medallion Architecture unifying claims, pharmacy, member, provider and clinical data.' },
      { key: true, lead: 'Leadership', text: 'Lead a team of five data engineers: architecture decisions, engineering standards, mentoring, code reviews and Agile delivery with product, analytics and data science.' },
      { lead: 'Ingestion', text: 'Batch, streaming, CDC and REST API pipelines with Kafka, Databricks Auto Loader, Spark Structured Streaming, managed ETL and serverless functions, improving data freshness and reliability.' },
      { lead: 'ETL/ELT at scale', text: 'Optimized Bronze, Silver and Gold pipelines in Python, PySpark and Spark SQL with AQE, Delta MERGE, schema evolution and file compaction to cut processing overhead.' },
      { lead: 'Modeling', text: 'Dimensional models and marts in Databricks SQL, Snowflake and dbt: SCD Type 2, incremental transforms, HL7/FHIR integration and identity resolution for payment integrity and Member 360.' },
      { key: true, lead: 'Governance', text: 'Unity Catalog with role-based access, lineage, metadata, PHI masking, managed-key encryption and automated quality checks supporting HIPAA compliance.' },
      { lead: 'Orchestration & CI/CD', text: 'Databricks Workflows, Airflow, Jenkins, Terraform and Asset Bundles, shipping containerized services on Docker and Kubernetes.' },
      { key: true, lead: 'Data products & AI', text: 'Governed data for Power BI, Tableau and ML; RAG-ready pipelines with MLflow, Databricks Vector Search, LangChain and LangGraph; observability with OpenTelemetry, Grafana and Datadog.' },
    ],
  },
  {
    id: 'apple',
    kind: 'work',
    org: 'Apple',
    title: 'Software Engineer',
    when: 'Aug 2017 – Sep 2020',
    place: 'cupertino',
    summary: 'Software engineering focused on data pipelines.',
    highlights: [], // to add: what was built there
  },
  {
    id: 'fontbonne',
    kind: 'education',
    org: 'Fontbonne University',
    title: 'B.S. Computer Science',
    when: '2013 – 2017',
    place: 'stl',
    summary: 'Bachelor of Science in Computer Science.',
    highlights: [],
  },
];

/** The platform screen: the Elevance Health lakehouse as a diagram, left to right. It says what the
    bullets above say, placed where it happens. A tool's icon is an Iconify name, as in `orbit`. */
export type Tool = { name: string; icon?: string; color?: string };
export const platform = {
  title: 'Inside the healthcare lakehouse',
  intro:
    'The lakehouse I architected and modernized at Elevance Health, simplified: client data, volumes and internal names are left out.',
  sources: ['Claims', 'Pharmacy', 'Member', 'Provider', 'Clinical'],
  ingest: {
    name: 'Ingest',
    text: 'Batch, streaming, CDC and REST API pipelines that improve data freshness and reliability.',
    tools: [
      { name: 'Kafka', icon: 'simple-icons:apachekafka', color: '#E8EEF8' },
      { name: 'Auto Loader', icon: 'logos:databricks-icon' },
      { name: 'Structured Streaming', icon: 'simple-icons:apachespark', color: '#E25A1C' },
    ],
  },
  refine: {
    name: 'Refine',
    text: 'Delta Lake on cloud object storage, tuned with AQE, Delta MERGE, schema evolution and file compaction to cut processing overhead.',
    layers: [
      { id: 'bronze', name: 'Bronze', note: 'Raw' },
      { id: 'silver', name: 'Silver', note: 'Cleaned' },
      { id: 'gold', name: 'Gold', note: 'Business-ready' },
    ],
    tools: [
      { name: 'Python', icon: 'logos:python' },
      { name: 'PySpark', icon: 'simple-icons:apachespark', color: '#E25A1C' },
      { name: 'Spark SQL', icon: 'simple-icons:apachespark', color: '#E25A1C' },
    ],
  },
  model: {
    name: 'Model',
    text: 'Dimensional models and marts with SCD Type 2, HL7/FHIR integration and identity resolution, for payment integrity and Member 360.',
    tools: [
      { name: 'Databricks SQL', icon: 'logos:databricks-icon' },
      { name: 'Snowflake', icon: 'logos:snowflake-icon' },
      { name: 'dbt', icon: 'logos:dbt-icon' },
    ],
  },
  serve: {
    name: 'Serve',
    text: 'Governed data for BI and ML, and RAG-ready pipelines for generative AI.',
    outputs: [
      { name: 'BI', tools: [{ name: 'Power BI', icon: 'simple-icons:powerbi', color: '#F2C811' }, { name: 'Tableau', icon: 'logos:tableau-icon' }] },
      { name: 'Machine learning', tools: [{ name: 'MLflow', icon: 'simple-icons:mlflow', color: '#0194E2' }] },
      { name: 'Generative AI', tools: [{ name: 'Vector Search', icon: 'logos:databricks-icon' }, { name: 'LangChain', icon: 'simple-icons:langchain', color: '#7FC8FF' }, { name: 'LangGraph', icon: 'simple-icons:langgraph', color: '#7FC8FF' }] },
    ],
  },
  /** What runs under every stage. */
  rails: [
    { name: 'Govern', text: 'Unity Catalog: role-based access, lineage, metadata, PHI masking, managed-key encryption and automated quality checks supporting HIPAA compliance.' },
    { name: 'Deliver', text: 'Databricks Workflows, Airflow, Jenkins, Terraform and Asset Bundles, shipping containerized services on Docker and Kubernetes.' },
    { name: 'Observe', text: 'OpenTelemetry, Grafana and Datadog.' },
  ],
} satisfies {
  title: string;
  intro: string;
  sources: string[];
  ingest: { name: string; text: string; tools: Tool[] };
  refine: { name: string; text: string; layers: { id: string; name: string; note: string }[]; tools: Tool[] };
  model: { name: string; text: string; tools: Tool[] };
  serve: { name: string; text: string; outputs: { name: string; tools: Tool[] }[] };
  rails: { name: string; text: string }[];
};

/** The résumé's technical skills, by group. */
export const skills: { group: string; items: string }[] = [
  { group: 'Languages', items: 'Python, Scala, PySpark, SQL' },
  { group: 'Platforms & databases', items: 'Databricks, Delta Lake, Unity Catalog, Snowflake, PostgreSQL' },
  { group: 'Data engineering', items: 'Spark, Spark SQL, Kafka, dbt, Fivetran, Auto Loader, Structured Streaming, REST APIs, CDC, ETL/ELT' },
  { group: 'Architecture & modeling', items: 'Lakehouse, Medallion, dimensional modeling, star schema, SCD Type 2, fact & dimension tables, data marts' },
  { group: 'Orchestration & governance', items: 'Airflow, Databricks Workflows, Unity Catalog, lineage, RBAC, data quality, PHI protection' },
  { group: 'AI/ML & generative AI', items: 'MLflow, RAG, Databricks Vector Search, LangChain, LangGraph' },
  { group: 'Cloud', items: 'Cloud-agnostic platforms: object storage, managed ETL, serverless functions, managed Airflow, Kubernetes, IAM, key management' },
  { group: 'DevOps & observability', items: 'Git, Jenkins, Terraform, Docker, Kubernetes, Asset Bundles, OpenTelemetry, Grafana, Datadog' },
  { group: 'BI & analytics', items: 'Power BI, Tableau, Amplitude, Mode, Census' },
  { group: 'Domains', items: 'Healthcare, HL7/FHIR, HIPAA, MDM, identity resolution' },
  { group: 'Leadership', items: 'System design, architecture reviews, code reviews, mentorship, Agile/Scrum' },
];

/** The core stack, circling the globe, each with its logo: an Iconify icon name (set:icon), from the
    full-colour "logos" set, or from "simple-icons" in the brand colour where "logos" has none that
    reads at badge size. */
export const orbit: { name: string; icon: string; color?: string }[] = [
  { name: 'Databricks', icon: 'logos:databricks-icon' },
  { name: 'Kubernetes', icon: 'logos:kubernetes' },
  { name: 'PySpark', icon: 'simple-icons:apachespark', color: '#E25A1C' },
  { name: 'Kafka', icon: 'logos:kafka-icon' },
  { name: 'Snowflake', icon: 'logos:snowflake-icon' },
  { name: 'dbt', icon: 'logos:dbt-icon' },
  { name: 'Airflow', icon: 'logos:airflow-icon' },
  { name: 'Python', icon: 'logos:python' },
  { name: 'MLflow', icon: 'simple-icons:mlflow', color: '#0194E2' },
  { name: 'Terraform', icon: 'logos:terraform-icon' },
];
