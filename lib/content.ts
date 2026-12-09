/* Everything personal lives here, taken from Jacob's résumé. Edit this file to update the site. */

export const profile = {
  name: 'Jacob Adams',
  role: 'Senior Data Engineer',
  location: 'Kansas City, MO',
  email: 'jacobsa9521@outlook.com',
  phone: '(912) 212-0857', // leave empty ('') to keep it off the site
  linkedin: 'https://www.linkedin.com/in/jacob-a-205185288',
  linkedinLabel: 'linkedin.com/in/jacob-a-205185288',
  // The phrases that take turns (components/Scramble.tsx): after the location on the first screen,
  // at the end of the headline, and in the contact card's heading.
  tags: ['Senior Data Engineer', 'Lakehouse architect', 'Leading five data engineers'],
  headline: 'Designing and scaling cloud-native data platforms for',
  focus: ['healthcare and SaaS', 'real-time analytics', 'generative AI'],
  talk: ['data', 'lakehouses', 'streaming', 'AI-ready data'],
  summary:
    'Senior Data Engineer with 9+ years of experience. Expertise in Databricks, Snowflake, Python, PySpark, SQL and enterprise lakehouse architecture across cloud platforms, with a strong background in distributed ETL/ELT, real-time data processing, dimensional modeling, data governance and AI/ML data engineering. I modernize legacy platforms, lead engineering teams and deliver reliable data products for analytics and generative AI.',
  stats: [
    { value: '9+', label: 'years building data platforms' },
    { value: '5', label: 'data engineers led at Elevance Health' },
    { value: 'Databricks · Snowflake', label: 'core platform expertise' },
  ],
};

/** Places on the globe. The organizations are pinned at their home cities. lat / lng in degrees;
    code is the city's airport, for the tag on the plane that flies the career route; icon is the
    badge that says what the place was for (an Iconify icon: Phosphor, filled). */
export type PlaceId = 'kc' | 'stl' | 'sf' | 'indy';
export const places: Record<PlaceId, { name: string; sub: string; code: string; icon: string; lat: number; lng: number }> = {
  kc: { name: 'Kansas City', sub: 'Home base', code: 'MCI', icon: 'ph:house-fill', lat: 39.0997, lng: -94.5786 },
  stl: { name: 'St. Louis', sub: 'Fontbonne University', code: 'STL', icon: 'ph:graduation-cap-fill', lat: 38.6432, lng: -90.3112 },
  sf: { name: 'San Francisco', sub: 'Notion HQ', code: 'SFO', icon: 'ph:notebook-fill', lat: 37.7749, lng: -122.4194 },
  indy: { name: 'Indianapolis', sub: 'Elevance Health HQ', code: 'IND', icon: 'ph:heartbeat-fill', lat: 39.7684, lng: -86.1581 },
};

export type Highlight = { lead: string; text: string };
export type Role = {
  id: 'elevance' | 'notion' | 'fontbonne';
  org: string;
  title: string;
  when: string;
  place: PlaceId;
  summary: string;
  highlights: Highlight[];
};

/** Newest first. The highlights are the résumé's bullets, each under a short heading. */
export const roles: Role[] = [
  {
    id: 'elevance',
    org: 'Elevance Health',
    title: 'Senior Data Engineer',
    when: 'Oct 2020 – Present',
    place: 'indy',
    summary: 'An enterprise healthcare lakehouse on Databricks and Snowflake, and the team of five that builds it.',
    highlights: [
      { lead: 'Lakehouse', text: 'Architected and modernized an enterprise healthcare lakehouse on Databricks, Delta Lake and cloud object storage, with Medallion Architecture unifying claims, pharmacy, member, provider and clinical data.' },
      { lead: 'Ingestion', text: 'Batch, streaming, CDC and REST API pipelines with Kafka, Databricks Auto Loader, Spark Structured Streaming, managed ETL and serverless functions, improving data freshness and reliability.' },
      { lead: 'ETL/ELT at scale', text: 'Optimized Bronze, Silver and Gold pipelines in Python, PySpark and Spark SQL with AQE, Delta MERGE, schema evolution and file compaction to cut processing overhead.' },
      { lead: 'Modeling', text: 'Dimensional models and marts in Databricks SQL, Snowflake and dbt: SCD Type 2, incremental transforms, HL7/FHIR integration and identity resolution for payment integrity and Member 360.' },
      { lead: 'Governance', text: 'Unity Catalog with role-based access, lineage, metadata, PHI masking, managed-key encryption and automated quality checks supporting HIPAA compliance.' },
      { lead: 'Orchestration & CI/CD', text: 'Databricks Workflows, Airflow, Jenkins, Terraform and Asset Bundles, shipping containerized services on Docker and Kubernetes.' },
      { lead: 'Data products & AI', text: 'Governed data for Power BI, Tableau and ML; RAG-ready pipelines with MLflow, Databricks Vector Search, LangChain and LangGraph; observability with OpenTelemetry, Grafana and Datadog.' },
      { lead: 'Leadership', text: 'Lead a team of five data engineers: architecture decisions, engineering standards, mentoring, code reviews and Agile delivery with product, analytics and data science.' },
    ],
  },
  {
    id: 'notion',
    org: 'Notion',
    title: 'Data Engineer',
    when: 'Aug 2017 – Sep 2020',
    place: 'sf',
    summary: 'Analytics pipelines and models for product engagement, retention, subscription and revenue.',
    highlights: [
      { lead: 'Ingestion', text: 'Batch and incremental pipelines with Python, SQL, Fivetran and PostgreSQL for product events, workspace activity, customer and subscription data.' },
      { lead: 'ETL/ELT', text: 'Scalable pipelines in Python, SQL, dbt and Snowflake with cleansing, deduplication, normalization and enrichment for business-ready datasets.' },
      { lead: 'Modeling', text: 'Fact and dimension tables and marts in Snowflake and dbt, for insight into engagement, feature adoption, retention, subscription and revenue.' },
      { lead: 'Performance', text: 'Tuned PostgreSQL and Snowflake with indexing, clustering, query tuning and incremental processing, reducing query latency and compute.' },
      { lead: 'Data quality', text: 'Automated quality checks, schema validation, source-to-target reconciliation and pipeline monitoring with Python, SQL and dbt.' },
      { lead: 'Growth analytics', text: 'Curated datasets and reverse ETL with Amplitude, Mode and Census for segmentation, product optimization and growth, with product, data science and growth teams.' },
    ],
  },
  {
    id: 'fontbonne',
    org: 'Fontbonne University',
    title: 'B.S. Computer Science',
    when: '2013 – 2017',
    place: 'stl',
    summary: 'Bachelor of Science in Computer Science.',
    highlights: [],
  },
];

/** The résumé's technical skills, by group. */
export const skills: { group: string; items: string }[] = [
  { group: 'Languages', items: 'Python, Scala, PySpark, SQL' },
  { group: 'Cloud', items: 'Cloud-agnostic platforms: object storage, managed ETL, serverless functions, managed Airflow, Kubernetes, IAM, key management' },
  { group: 'Platforms & databases', items: 'Databricks, Delta Lake, Unity Catalog, Snowflake, PostgreSQL' },
  { group: 'Data engineering', items: 'Spark, Spark SQL, Kafka, dbt, Fivetran, Auto Loader, Structured Streaming, REST APIs, CDC, ETL/ELT' },
  { group: 'Architecture & modeling', items: 'Lakehouse, Medallion, dimensional modeling, star schema, SCD Type 2, fact & dimension tables, data marts' },
  { group: 'Orchestration & governance', items: 'Airflow, Databricks Workflows, Unity Catalog, lineage, RBAC, data quality, PHI protection' },
  { group: 'AI/ML & generative AI', items: 'MLflow, RAG, Databricks Vector Search, LangChain, LangGraph' },
  { group: 'DevOps & observability', items: 'Git, Jenkins, Terraform, Docker, Kubernetes, Asset Bundles, OpenTelemetry, Grafana, Datadog' },
  { group: 'BI & analytics', items: 'Power BI, Tableau, Amplitude, Mode, Census' },
  { group: 'Domains', items: 'Healthcare, SaaS, HL7/FHIR, HIPAA, MDM, identity resolution' },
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
