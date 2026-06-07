import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { startOfDay, endOfDay, toDateInputValue } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.success) return auth.response;

  try {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const vehicles = await prisma.vehicle.findMany({
      where: {
        status: "LEFT",
        exitTime: { gte: thirtyDaysAgo },
      },
      select: {
        exitTime: true,
        billAmount: true,
        vehicleType: true,
      },
    });

    const dailyMap = new Map<
      string,
      {
        date: string;
        totalVehicles: number;
        totalRevenue: number;
        bikeCount: number;
        carCount: number;
        truckCount: number;
      }
    >();

    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = toDateInputValue(d);
      dailyMap.set(dateStr, {
        date: dateStr,
        totalVehicles: 0,
        totalRevenue: 0,
        bikeCount: 0,
        carCount: 0,
        truckCount: 0,
      });
    }

    for (const v of vehicles) {
      if (!v.exitTime) continue;
      const dateStr = toDateInputValue(v.exitTime);
      const entry = dailyMap.get(dateStr);
      if (!entry) continue;

      entry.totalVehicles += 1;
      entry.totalRevenue += v.billAmount || 0;
      if (v.vehicleType === "BIKE") entry.bikeCount += 1;
      if (v.vehicleType === "CAR") entry.carCount += 1;
      if (v.vehicleType === "TRUCK") entry.truckCount += 1;
    }

    const daily = Array.from(dailyMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    const todayStr = toDateInputValue(today);
    const todayEntry = dailyMap.get(todayStr);
    const revenueToday = todayEntry?.totalRevenue || 0;

    return NextResponse.json({
      success: true,
      data: { daily, revenueToday },
    });
  } catch (error) {
    console.error("Daily revenue error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
