import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { startOfDay, endOfDay } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.success) return auth.response;

  try {
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    const [
      totalParkedNow,
      exitedToday,
      revenueTodayAgg,
      totalAssistants,
      parkedByType,
      assistantCounts,
    ] = await Promise.all([
      prisma.vehicle.count({ where: { status: "PARKED" } }),
      prisma.vehicle.count({
        where: {
          status: "LEFT",
          exitTime: { gte: todayStart, lte: todayEnd },
        },
      }),
      prisma.vehicle.aggregate({
        where: {
          status: "LEFT",
          exitTime: { gte: todayStart, lte: todayEnd },
        },
        _sum: { billAmount: true },
      }),
      prisma.user.count({ where: { role: "ASSISTANT" } }),
      prisma.vehicle.groupBy({
        by: ["vehicleType"],
        where: { status: "PARKED" },
        _count: { vehicleType: true },
      }),
      prisma.vehicle.groupBy({
        by: ["allowedBy"],
        _count: { allowedBy: true },
        orderBy: { _count: { allowedBy: "desc" } },
        take: 1,
      }),
    ]);

    const vehicleTypeBreakdown = { BIKE: 0, CAR: 0, TRUCK: 0 };
    for (const item of parkedByType) {
      vehicleTypeBreakdown[item.vehicleType] = item._count.vehicleType;
    }

    let topAssistant: { name: string; vehiclesHandled: number } | null = null;
    if (assistantCounts.length > 0) {
      const topUser = await prisma.user.findUnique({
        where: { id: assistantCounts[0].allowedBy },
        select: { name: true },
      });
      if (topUser) {
        topAssistant = {
          name: topUser.name,
          vehiclesHandled: assistantCounts[0]._count.allowedBy,
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        totalParkedNow,
        totalExitedToday: exitedToday,
        revenueToday: revenueTodayAgg._sum.billAmount || 0,
        totalAssistants,
        vehicleTypeBreakdown,
        topAssistant,
      },
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
