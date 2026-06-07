import { PrismaClient } from "@prisma/client";
import { Client } from "@elastic/elasticsearch";

const prisma = new PrismaClient();
const elastic = new Client({
  node: process.env.ELASTICSEARCH_URL || "http://localhost:9200",
});

const INDEX_NAME = "vehicles";

const indexMapping = {
  mappings: {
    properties: {
      vehicleNo: { type: "keyword" },
      vehicleType: { type: "keyword" },
      status: { type: "keyword" },
      entryTime: { type: "date" },
      exitTime: { type: "date" },
      billAmount: { type: "float" },
      assistantName: { type: "text" },
      assistantEmail: { type: "keyword" },
    },
  },
};

async function ensureIndex() {
  const exists = await elastic.indices.exists({ index: INDEX_NAME });
  if (!exists) {
    await elastic.indices.create({
      index: INDEX_NAME,
      ...indexMapping,
    });
    console.log(`Created index "${INDEX_NAME}"`);
  } else {
    console.log(`Index "${INDEX_NAME}" already exists`);
  }
}

async function syncToElastic() {
  console.log("Starting Elasticsearch sync...");

  await ensureIndex();

  const vehicles = await prisma.vehicle.findMany({
    include: {
      allowedByUser: {
        select: { name: true, email: true },
      },
    },
  });

  const total = vehicles.length;
  console.log(`Found ${total} vehicles to sync`);

  if (total === 0) {
    console.log("No records to sync.");
    return;
  }

  const BATCH_SIZE = 100;
  let synced = 0;

  for (let i = 0; i < total; i += BATCH_SIZE) {
    const batch = vehicles.slice(i, i + BATCH_SIZE);

    const operations = batch.flatMap((vehicle) => [
      { index: { _index: INDEX_NAME, _id: vehicle.id } },
      {
        vehicleNo: vehicle.vehicleNo,
        vehicleType: vehicle.vehicleType,
        status: vehicle.status,
        entryTime: vehicle.entryTime.toISOString(),
        exitTime: vehicle.exitTime?.toISOString() ?? null,
        billAmount: vehicle.billAmount,
        assistantName: vehicle.allowedByUser.name,
        assistantEmail: vehicle.allowedByUser.email,
      },
    ]);

    const response = await elastic.bulk({ operations, refresh: true });

    if (response.errors) {
      const errored = response.items.filter(
        (item) => item.index?.error
      );
      console.error(`Bulk errors: ${errored.length}`);
    }

    synced += batch.length;
    console.log(`Synced ${synced} of ${total} records`);
  }

  console.log("Elasticsearch sync complete!");
}

syncToElastic()
  .catch((err) => {
    console.error("Sync failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
