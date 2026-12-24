/* Everything personal lives here, taken from Jacob's résumé. Edit this file to update the site: the
   timeline, the résumé page and the search-engine data all follow it. */

export const profile = {
  name: 'Jacob Adams',
  role: 'Senior Data Engineer',
  location: 'Kansas City, MO',
  email: 'jacobsa9521@outlook.com',
  phone: '(912) 212-0857', // leave empty ('') to keep it off the site
  linkedin: 'https://www.linkedin.com/in/jacob-a-205185288',
  linkedinLabel: 'linkedin.com/in/jacob-a-205185288',
  headline: 'I design and scale cloud-native data platforms for healthcare, real-time analytics and generative AI.',
  intro: '9+ years: Elevance Health since 2020, Apple before that.',
  /** The whole summary, for the résumé page. */
  summary:
    'Senior Data Engineer with 9+ years of experience. Expertise in Databricks, Snowflake, Python, PySpark, SQL and enterprise lakehouse architecture across cloud platforms, with a strong background in distributed ETL/ELT, real-time data processing, dimensional modeling, data governance and AI/ML data engineering. I modernize legacy platforms, lead engineering teams and deliver reliable data products for analytics and generative AI.',
};

export type Highlight = { lead: string; text: string };
export type Role = {
  id: string;
  kind: 'work' | 'education';
  org: string;
  title: string;
  /** '2020-10', or the year alone, as schools give it. No `to` while it lasts. */
  from: string;
  to?: string;
  city?: string;
  summary: string;
  /** the main tools, shown under the dates: each should come up in the highlights, where it gets marked */
  tools?: string[];
  highlights: Highlight[];
};

/** Newest first. The highlights are the résumé's bullets, each under a short heading. A new job added
    here, in date order, appears on the timeline, in the experience list and on the résumé page. */
export const roles: Role[] = [
  {
    id: 'elevance',
    kind: 'work',
    org: 'Elevance Health',
    title: 'Senior Data Engineer',
    from: '2020-10',
    summary: 'A healthcare lakehouse on Databricks and Snowflake, and the team of five that builds it.',
    tools: ['Python', 'SQL', 'Databricks', 'Snowflake', 'Spark', 'Kafka', 'dbt', 'Airflow', 'Terraform', 'Kubernetes', 'MLflow', 'Power BI'],
    highlights: [
      { lead: 'Lakehouse', text: 'Architected and modernized an enterprise healthcare lakehouse on Databricks, Delta Lake and cloud object storage, with Medallion Architecture unifying claims, pharmacy, member, provider and clinical data.' },
      { lead: 'Leadership', text: 'Lead a team of five data engineers: architecture decisions, engineering standards, mentoring, code reviews and Agile delivery with product, analytics and data science.' },
      { lead: 'Ingestion', text: 'Batch, streaming, CDC and REST API pipelines with Kafka, Databricks Auto Loader, Spark Structured Streaming, managed ETL and serverless functions, improving data freshness and reliability.' },
      { lead: 'ETL/ELT at scale', text: 'Optimized Bronze, Silver and Gold pipelines in Python, PySpark and Spark SQL with AQE, Delta MERGE, schema evolution and file compaction to cut processing overhead.' },
      { lead: 'Modeling', text: 'Dimensional models and marts in Databricks SQL, Snowflake and dbt: SCD Type 2, incremental transforms, HL7/FHIR integration and identity resolution for payment integrity and Member 360.' },
      { lead: 'Governance', text: 'Unity Catalog with role-based access, lineage, metadata, PHI masking, managed-key encryption and automated quality checks supporting HIPAA compliance.' },
      { lead: 'Orchestration & CI/CD', text: 'Databricks Workflows, Airflow, Jenkins, Terraform and Asset Bundles, shipping containerized services on Docker and Kubernetes.' },
      { lead: 'Data products & AI', text: 'Governed data for Power BI, Tableau and ML; RAG-ready pipelines with MLflow, Databricks Vector Search, LangChain and LangGraph; observability with OpenTelemetry, Grafana and Datadog.' },
    ],
  },
  {
    id: 'apple',
    kind: 'work',
    org: 'Apple',
    title: 'Software Engineer',
    from: '2017-08',
    to: '2020-09',
    summary: 'Data engineering on Apple’s business data, the kind that sales, retail and finance run on.',
    tools: ['Python', 'SQL', 'Spark', 'Hadoop', 'Kafka', 'Airflow'],
    highlights: [
      { lead: 'Pipelines', text: 'The focus of the role: data pipelines in Python and SQL, with Spark and Hadoop to process large data sets, Kafka to carry events and Airflow to schedule the runs.' },
      { lead: 'Warehouse & models', text: 'Designed the data warehouse tables and data models that analysts and reports work from.' },
      { lead: 'Data quality', text: 'Tested the data, set up alerts and dashboards, and found and fixed failures.' },
      { lead: 'Data tools', text: 'Built APIs, services and self-serve tools that other teams used to get data.' },
    ],
  },
  {
    id: 'fontbonne',
    kind: 'education',
    org: 'Fontbonne University',
    title: 'B.S. Computer Science',
    from: '2013',
    to: '2017',
    city: 'St. Louis, MO',
    summary: 'Bachelor of Science in Computer Science.',
    highlights: [],
  },
];

/** The résumé's technical skills, by group. A name that has a logo (lib/icons.ts) is shown with it. */
export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'Scala', 'PySpark', 'SQL'] },
  { group: 'Platforms & databases', items: ['Databricks', 'Delta Lake', 'Unity Catalog', 'Snowflake', 'PostgreSQL'] },
  { group: 'Data engineering', items: ['Spark', 'Spark SQL', 'Hadoop', 'Kafka', 'dbt', 'Fivetran', 'Auto Loader', 'Structured Streaming', 'REST APIs', 'CDC', 'ETL/ELT'] },
  { group: 'Architecture & modeling', items: ['Lakehouse', 'Medallion', 'Dimensional modeling', 'Star schema', 'SCD Type 2', 'Fact & dimension tables', 'Data marts'] },
  { group: 'Orchestration & governance', items: ['Airflow', 'Databricks Workflows', 'Unity Catalog', 'Lineage', 'RBAC', 'Data quality', 'PHI protection'] },
  { group: 'AI/ML & generative AI', items: ['MLflow', 'RAG', 'Databricks Vector Search', 'LangChain', 'LangGraph'] },
  { group: 'Cloud', items: ['Cloud-agnostic platforms', 'Object storage', 'Managed ETL', 'Serverless functions', 'Managed Airflow', 'Kubernetes', 'IAM', 'Key management'] },
  { group: 'DevOps & observability', items: ['Git', 'Jenkins', 'Terraform', 'Docker', 'Kubernetes', 'Asset Bundles', 'OpenTelemetry', 'Grafana', 'Datadog'] },
  { group: 'BI & analytics', items: ['Power BI', 'Tableau', 'Amplitude', 'Mode', 'Census'] },
  { group: 'Domains', items: ['Healthcare', 'HL7/FHIR', 'HIPAA', 'MDM', 'Identity resolution'] },
  { group: 'Leadership', items: ['System design', 'Architecture reviews', 'Code reviews', 'Mentorship', 'Agile/Scrum'] },
];

/** The core stack, for search engines. */
export const stack = ['Databricks', 'Snowflake', 'PySpark', 'Python', 'SQL', 'Kafka', 'dbt', 'Airflow', 'MLflow', 'Terraform', 'Kubernetes'];
