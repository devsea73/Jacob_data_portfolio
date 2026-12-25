/* Everything personal lives here, in Jacob's own voice. Edit this file to update the site: the timeline,
   the tables of the SQL section and the search-engine data all follow it. */

export const profile = {
  name: 'Jacob Adams',
  role: 'Senior Data Engineer',
  location: 'Kansas City, MO',
  email: 'jacobsa9521@outlook.com',
  phone: '(912) 212-0857', // leave empty ('') to keep it off the site
  linkedin: 'https://www.linkedin.com/in/jacob-a-205185288',
  linkedinLabel: 'linkedin.com/in/jacob-a-205185288',
  headline: 'I build data pipelines and the platforms they run on. At Elevance Health I lead a team of five.',
  intro: 'More than nine years in, the first three at Apple.',
  /** The story under "About me", a paragraph each. */
  about: [
    'I studied computer science at Fontbonne University in St. Louis, and Apple hired me in 2017, the year I finished. That’s where I started building data pipelines, and I’ve been at it ever since.',
    'In 2020 I moved to Elevance Health, and since then I’ve worked with health data: claims, pharmacy, members, providers and clinical records. My team brings it together in one lakehouse, checks that it’s right and controls who can see it. From there it goes into dashboards, machine learning and generative AI.',
  ],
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

/** Newest first. The highlights say what the work was, each under a short heading. A new job added here,
    in date order, appears on the timeline, in the experience list and in the SQL tables. */
export const roles: Role[] = [
  {
    id: 'elevance',
    kind: 'work',
    org: 'Elevance Health',
    title: 'Senior Data Engineer',
    from: '2020-10',
    summary: 'My team and I build and run a healthcare lakehouse on Databricks and Snowflake.',
    tools: ['Python', 'SQL', 'Databricks', 'Snowflake', 'Spark', 'Kafka', 'dbt', 'Airflow', 'Terraform', 'Kubernetes', 'MLflow', 'Power BI'],
    highlights: [
      { lead: 'Lakehouse', text: 'I designed and modernized our healthcare lakehouse: Databricks and Delta Lake on cloud object storage, organized with Medallion Architecture. Claims, pharmacy, member, provider and clinical data all come together there.' },
      { lead: 'Leadership', text: 'I lead a team of five data engineers. Architecture decisions and engineering standards are on me, and so are mentoring and code reviews. We work Agile with product, analytics and data science.' },
      { lead: 'Ingestion', text: 'Data comes to us in batches, as streams, through CDC and over REST APIs. I built the pipelines that take it in, with Kafka, Databricks Auto Loader, Spark Structured Streaming, managed ETL and serverless functions. That made our data fresher and more reliable.' },
      { lead: 'ETL/ELT at scale', text: 'I tuned our Bronze, Silver and Gold pipelines, which are written in Python, PySpark and Spark SQL. Thanks to AQE, Delta MERGE, schema evolution and file compaction, they now run with less processing overhead.' },
      { lead: 'Modeling', text: 'For payment integrity and Member 360 I build dimensional models and marts in Databricks SQL, Snowflake and dbt, with SCD Type 2 and incremental transforms. I also work on HL7/FHIR integration and on identity resolution, which puts one person’s records together.' },
      { lead: 'Governance', text: 'With health data it matters who can see what. I use Unity Catalog for role-based access, lineage and metadata, along with PHI masking, managed-key encryption and automated quality checks, all to support HIPAA compliance.' },
      { lead: 'Orchestration & CI/CD', text: 'I run our jobs with Databricks Workflows and Airflow, and release changes with Jenkins, Terraform and Asset Bundles. Our services ship in containers on Docker and Kubernetes.' },
      { lead: 'Data products & AI', text: 'Our governed data goes into Power BI, Tableau and ML models. For generative AI I build RAG-ready pipelines with MLflow, Databricks Vector Search, LangChain and LangGraph. OpenTelemetry, Grafana and Datadog tell us how it’s all running.' },
    ],
  },
  {
    id: 'apple',
    kind: 'work',
    org: 'Apple',
    title: 'Software Engineer',
    from: '2017-08',
    to: '2020-09',
    summary: 'I worked on Apple’s business data, the kind that sales, retail and finance run on.',
    tools: ['Python', 'SQL', 'Spark', 'Hadoop', 'Kafka', 'Airflow'],
    highlights: [
      { lead: 'Pipelines', text: 'This was my main job. I wrote data pipelines in Python and SQL, used Spark and Hadoop for the large data sets and Kafka for events, and scheduled the runs with Airflow.' },
      { lead: 'Warehouse & models', text: 'I designed the data warehouse tables and data models that analysts and reports worked from.' },
      { lead: 'Data quality', text: 'I tested the data and set up alerts and dashboards. When something failed, I found out why and fixed it.' },
      { lead: 'Data tools', text: 'Other teams needed the data too, so I built APIs, services and self-serve tools they could use to get it themselves.' },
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

/** The technical skills, by group. A name that has a logo (lib/icons.ts) is shown with it. */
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
