import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAssistant } from "@/lib/middleware";
import { calculateDurationMinutes, calculateParkedDurationMinutes } from "@/lib/billing";

export async function GET(request: NextRequest) {
  const auth = requireAssistant(request);
  if (!auth.success) return auth.response;

  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { allowedBy: auth.user.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        vehicleNo: true,
        vehicleType: true,
        entryTime: true,
        exitTime: true,
        status: true,
        billAmount: true,
      },
    });

    const data = vehicles.map((v) => ({
      ...v,
      durationMinutes:
        v.status === "LEFT" && v.exitTime
          ? calculateDurationMinutes(v.entryTime, v.exitTime)
          : calculateParkedDurationMinutes(v.entryTime),
    }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("History error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
