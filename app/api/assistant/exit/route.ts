import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAssistant } from "@/lib/middleware";
import { calculateBillAmount } from "@/lib/billing";
import { isValidVehicleNo } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const auth = requireAssistant(request);
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    const { vehicleNo } = body;

    if (!vehicleNo) {
      return NextResponse.json(
        { success: false, error: "Vehicle number is required" },
        { status: 400 }
      );
    }

    const normalizedVehicleNo = vehicleNo.toUpperCase().trim();

    if (!isValidVehicleNo(normalizedVehicleNo)) {
      return NextResponse.json(
        {
          success: false,
          error: "Vehicle number must be 6-15 alphanumeric characters",
        },
        { status: 400 }
      );
    }

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        vehicleNo: normalizedVehicleNo,
        status: "PARKED",
      },
      include: {
        allowedByUser: {
          select: { name: true },
        },
      },
    });

    if (!vehicle) {
      return NextResponse.json(
        {
          success: false,
          error: `No parked vehicle found with number ${normalizedVehicleNo}`,
        },
        { status: 404 }
      );
    }

    const exitTime = new Date();
    const { durationMinutes, ratePerMinute, billAmount } = calculateBillAmount(
      vehicle.vehicleType,
      vehicle.entryTime,
      exitTime
    );

    await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: {
        exitTime,
        status: "LEFT",
        billAmount,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        vehicleNo: vehicle.vehicleNo,
        vehicleType: vehicle.vehicleType,
        entryTime: vehicle.entryTime,
        exitTime,
        durationMinutes,
        ratePerMinute,
        billAmount,
        assistantName: vehicle.allowedByUser.name,
      },
    });
  } catch (error) {
    console.error("Exit error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
