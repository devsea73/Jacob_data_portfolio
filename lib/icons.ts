/* The tools' logos, from Iconify's open icon set "simple-icons" (CC0). This runs on the server only, at
   build time, so just the logos used reach the browser, not the set. */
import 'server-only';
import { getIconData, iconToSVG } from '@iconify/utils';
import { icons } from '@iconify-json/simple-icons';

/** A tool's name, as lib/content.ts writes it, and its logo in the set. Tools without one are shown by
    name alone. (The set's "delta" is the airline, not Delta Lake.) */
const LOGOS: Record<string, string> = {
  Airflow: 'apacheairflow',
  Databricks: 'databricks',
  Datadog: 'datadog',
  dbt: 'dbt',
  Docker: 'docker',
  Git: 'git',
  Grafana: 'grafana',
  Jenkins: 'jenkins',
  Kafka: 'apachekafka',
  Kubernetes: 'kubernetes',
  LangChain: 'langchain',
  LangGraph: 'langgraph',
  MLflow: 'mlflow',
  OpenTelemetry: 'opentelemetry',
  PostgreSQL: 'postgresql',
  'Power BI': 'powerbi',
  PySpark: 'apachespark',
  Python: 'python',
  Scala: 'scala',
  Snowflake: 'snowflake',
  Spark: 'apachespark',
  Tableau: 'tableau',
  Terraform: 'terraform',
};

/** Logos drawn so finely that they fade at the size of the text: these get a thin outline. */
const FINE = ['apacheairflow', 'databricks', 'postgresql', 'jenkins'];

export function logo(name: string) {
  const icon = LOGOS[name];
  if (!icon) return undefined;
  const data = getIconData(icons, icon);
  if (!data) throw new Error(`No icon called "${icon}"`);
  const { attributes, body } = iconToSVG(data);
  return { viewBox: attributes.viewBox, body, fine: FINE.includes(icon) };
}
