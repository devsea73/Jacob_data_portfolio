import { roles, skills } from './content';
import { names } from './evidence';

/* The job ad check: which of the skills an ad names are on this site, and which are not. It looks for
   words, nothing more, and it runs in the visitor's browser. */

/** What to look for in an ad, where that is not what lib/evidence.ts looks for in the experience list. */
const IN_ADS: Record<string, string> = {
  'Data quality': 'data (?:quality|validation|testing)|quality checks',
  'Dimensional modeling': '(?:dimensional|data)[- ]model\\w*',
  'REST APIs': '(?:REST(?:ful)? )?APIs?',
  'PHI protection': 'PHI|[Pp]rotected [Hh]ealth [Ii]nformation',
  Lakehouse: 'lake ?houses?',
  // not the benefits on offer
  Healthcare: '(?:in|within|from|for|of) (?:the )?health ?care(?! (?:benefits|coverage|plans?))|health ?care (?:data|domain|industry|sector|analytics|experience|technology|compan(?:y|ies)|organi[sz]ations?|clients?|providers?|payers?|claims|systems?)|payers?|EHR',
  // also plain words
  Mode: 'Mode Analytics|(?:Looker|Tableau|Power BI|Amplitude|Census)(?:,|/| or| and|, or|, and) ?Mode',
  Census: 'Census(?! (?:Bureau|data))',
};

/** Common in data ads, and not on this site: a name, or a name and what to look for. */
const OTHERS: (string | [string, string])[] = [
  ['AWS', 'AWS|Amazon Web Services'], ['Azure', 'Azure'], ['Google Cloud', 'GCP|Google Cloud'], ['S3', 'S3'], ['Redshift', 'Redshift'], ['AWS Glue', '(?:AWS )?Glue'], ['EMR', 'EMR'], ['Athena', 'Athena'], ['Kinesis', 'Kinesis'],
  ['BigQuery', 'Big ?Query'], ['Dataflow', 'Dataflow'], ['Pub/Sub', 'Pub/?Sub'], ['Synapse', 'Synapse'], ['Data Factory', 'Data Factory|ADF'], ['Microsoft Fabric', 'Microsoft Fabric'], 'Flink', ['Trino', 'Trino|Presto'], ['Hive', 'Hive'], 'Iceberg', ['Hudi', 'Hudi'],
  ['Beam', 'Apache Beam'], ['Pulsar', 'Pulsar'], ['Dagster', 'Dagster'], ['Prefect', 'Prefect'], ['Airbyte', 'Airbyte'], ['Informatica', 'Informatica'], ['Talend', 'Talend'], ['SSIS', 'SSIS'], ['Matillion', 'Matillion'], ['Looker', 'Looker'], ['Sigma', 'Sigma Computing'],
  ['Superset', 'Superset'], ['MySQL', 'MySQL'], ['SQL Server', 'SQL Server'], ['Oracle', 'Oracle'], ['Teradata', 'Teradata'], ['MongoDB', 'Mongo ?DB'], ['Cassandra', 'Cassandra'], ['DynamoDB', 'Dynamo ?DB'], ['Redis', 'Redis'], ['Elasticsearch', 'Elastic ?search'], ['ClickHouse', 'ClickHouse'],
  ['Java', 'Java'], ['Go', 'Golang'], ['Rust', 'Rust'], ['R', 'R programming'], ['pandas', 'pandas'], ['Polars', 'Polars'], ['TensorFlow', 'TensorFlow'], ['PyTorch', 'PyTorch'], ['SageMaker', 'SageMaker'], ['Vertex AI', 'Vertex AI'], ['Feature stores', 'feature stores?'],
  ['GitHub Actions', 'GitHub Actions'], ['GitLab', 'GitLab'], ['Ansible', 'Ansible'], ['Helm', 'Helm'], ['Prometheus', 'Prometheus'], ['Splunk', 'Splunk'], ['Great Expectations', 'Great Expectations'], ['Monte Carlo', 'Monte Carlo'], ['Collibra', 'Collibra'], ['DataHub', 'DataHub'],
];

/** Every skill and tool on this site, once each. */
const OURS = [...new Set([...skills.flatMap((g) => g.items), ...roles.flatMap((r) => r.tools ?? [])])];

export function check(ad: string) {
  const has = OURS.filter((skill) => names(ad, skill, IN_ADS[skill]));
  const asks = OTHERS.map((o) => (typeof o === 'string' ? [o, o] : o)).filter(([name, words]) => names(ad, name, words)).map(([name]) => name);
  return { has, asks };
}

export const SAMPLE =
  'We are looking for a senior data engineer to own our analytics platform. You will build batch and streaming pipelines with Spark, Kafka and Airflow, model data in Snowflake with dbt, and keep data quality high. You know Python and SQL well, have run services on Kubernetes and manage infrastructure with Terraform. You will mentor two engineers and take part in code reviews. Experience in healthcare is a plus, and so is Flink.';
