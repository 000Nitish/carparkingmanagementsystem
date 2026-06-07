import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { calculateDurationMinutes } from "@/lib/billing";
import { startOfDay, endOfDay } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    const where: {
      status: "LEFT";
      exitTime?: { gte: Date; lte: Date };
    } = { status: "LEFT" };

    if (dateParam) {
      const filterDate = new Date(dateParam);
      if (isNaN(filterDate.getTime())) {
        return NextResponse.json(
          { success: false, error: "Invalid date format" },
          { status: 400 }
        );
      }
      where.exitTime = {
        gte: startOfDay(filterDate),
        lte: endOfDay(filterDate),
      };
    }

    const vehicles = await prisma.vehicle.findMany({
      where,
      orderBy: { exitTime: "desc" },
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
      exitTime: v.exitTime,
      durationMinutes:
        v.exitTime ? calculateDurationMinutes(v.entryTime, v.exitTime) : 0,
      billAmount: v.billAmount,
      assistantName: v.allowedByUser.name,
      assistantEmail: v.allowedByUser.email,
    }));

    const totalRevenue = data.reduce((sum, v) => sum + (v.billAmount || 0), 0);

    return NextResponse.json({
      success: true,
      data: { vehicles: data, totalRevenue },
    });
  } catch (error) {
    console.error("Left vehicles error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
