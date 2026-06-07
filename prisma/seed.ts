import { PrismaClient, Role, VehicleType, Status } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const assistantPassword = await bcrypt.hash("pass123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@parkease.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@parkease.com",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  const assistant1 = await prisma.user.upsert({
    where: { email: "assistant1@parkease.com" },
    update: {},
    create: {
      name: "Assistant One",
      email: "assistant1@parkease.com",
      passwordHash: assistantPassword,
      role: Role.ASSISTANT,
    },
  });

  const assistant2 = await prisma.user.upsert({
    where: { email: "assistant2@parkease.com" },
    update: {},
    create: {
      name: "Assistant Two",
      email: "assistant2@parkease.com",
      passwordHash: assistantPassword,
      role: Role.ASSISTANT,
    },
  });

  console.log("✅ Users created:", admin.email, assistant1.email, assistant2.email);

  await prisma.vehicle.deleteMany({});

  const now = new Date();

  const sampleVehicles = [
    {
      vehicleNo: "MH12AB1234",
      vehicleType: VehicleType.CAR,
      entryTime: new Date(now.getTime() - 45 * 60000),
      status: Status.PARKED,
      allowedBy: assistant1.id,
    },
    {
      vehicleNo: "DL01XY5678",
      vehicleType: VehicleType.BIKE,
      entryTime: new Date(now.getTime() - 120 * 60000),
      status: Status.PARKED,
      allowedBy: assistant1.id,
    },
    {
      vehicleNo: "KA03TR9012",
      vehicleType: VehicleType.TRUCK,
      entryTime: new Date(now.getTime() - 30 * 60000),
      status: Status.PARKED,
      allowedBy: assistant2.id,
    },
    {
      vehicleNo: "TN09CD3456",
      vehicleType: VehicleType.CAR,
      entryTime: new Date(now.getTime() - 200 * 60000),
      status: Status.PARKED,
      allowedBy: assistant2.id,
    },
    {
      vehicleNo: "GJ05EF7890",
      vehicleType: VehicleType.BIKE,
      entryTime: new Date(now.getTime() - 3 * 3600000),
      exitTime: new Date(now.getTime() - 2 * 3600000),
      status: Status.LEFT,
      billAmount: 300,
      allowedBy: assistant1.id,
    },
    {
      vehicleNo: "RJ14GH1234",
      vehicleType: VehicleType.CAR,
      entryTime: new Date(now.getTime() - 5 * 3600000),
      exitTime: new Date(now.getTime() - 4 * 3600000),
      status: Status.LEFT,
      billAmount: 600,
      allowedBy: assistant1.id,
    },
    {
      vehicleNo: "UP32IJ5678",
      vehicleType: VehicleType.TRUCK,
      entryTime: new Date(now.getTime() - 8 * 3600000),
      exitTime: new Date(now.getTime() - 6 * 3600000),
      status: Status.LEFT,
      billAmount: 1800,
      allowedBy: assistant2.id,
    },
    {
      vehicleNo: "WB19KL9012",
      vehicleType: VehicleType.CAR,
      entryTime: new Date(now.getTime() - 24 * 3600000),
      exitTime: new Date(now.getTime() - 23 * 3600000),
      status: Status.LEFT,
      billAmount: 600,
      allowedBy: assistant1.id,
    },
    {
      vehicleNo: "AP07MN3456",
      vehicleType: VehicleType.BIKE,
      entryTime: new Date(now.getTime() - 48 * 3600000),
      exitTime: new Date(now.getTime() - 47 * 3600000),
      status: Status.LEFT,
      billAmount: 300,
      allowedBy: assistant2.id,
    },
    {
      vehicleNo: "MP09OP7890",
      vehicleType: VehicleType.CAR,
      entryTime: new Date(now.getTime() - 90 * 60000),
      exitTime: new Date(now.getTime() - 30 * 60000),
      status: Status.LEFT,
      billAmount: 600,
      allowedBy: assistant1.id,
    },
  ];

  for (const vehicle of sampleVehicles) {
    await prisma.vehicle.create({ data: vehicle });
  }

  console.log(`✅ Created ${sampleVehicles.length} sample vehicles`);
  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
