import { Client } from "@elastic/elasticsearch";

const globalForElastic = globalThis as unknown as {
  elastic: Client | undefined;
};

function createElasticClient(): Client {
  const url = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
  return new Client({ node: url });
}

export const elastic =
  globalForElastic.elastic ?? createElasticClient();

if (process.env.NODE_ENV !== "production") {
  globalForElastic.elastic = elastic;
}

export default elastic;
