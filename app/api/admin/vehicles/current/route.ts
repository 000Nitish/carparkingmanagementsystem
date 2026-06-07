import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { calculateParkedDurationMinutes } from "@/lib/billing";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.success) return auth.response;

  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { status: "PARKED" },
      orderBy: { entryTime: "asc" },
      include: {
        allowedByUser: {
          select: { name: true, email: true },
        },
      },
    });

    const data = vehicles.map((v) => ({
      id: v.id,
      vehicleNo: v.vehicleNo,
      vehicleType: v.vehicleType,
      entryTime: v.entryTime,
      parkedDurationMinutes: calculateParkedDurationMinutes(v.entryTime),
      assistantName: v.allowedByUser.name,
      assistantEmail: v.allowedByUser.email,
    }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Current vehicles error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
