import { NextRequest, NextResponse } from "next/server";
import { VehicleType } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAssistant } from "@/lib/middleware";
import { isValidVehicleNo } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const auth = requireAssistant(request);
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    const { vehicleNo, vehicleType } = body;

    if (!vehicleNo || !vehicleType) {
      return NextResponse.json(
        { success: false, error: "Vehicle number and type are required" },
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

    if (!["BIKE", "CAR", "TRUCK"].includes(vehicleType)) {
      return NextResponse.json(
        { success: false, error: "Invalid vehicle type" },
        { status: 400 }
      );
    }

    const existingParked = await prisma.vehicle.findFirst({
      where: {
        vehicleNo: normalizedVehicleNo,
        status: "PARKED",
      },
    });

    if (existingParked) {
      return NextResponse.json(
        {
          success: false,
          error: `Vehicle ${normalizedVehicleNo} is already parked`,
        },
        { status: 400 }
      );
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        vehicleNo: normalizedVehicleNo,
        vehicleType: vehicleType as VehicleType,
        entryTime: new Date(),
        status: "PARKED",
        allowedBy: auth.user.userId,
      },
      include: {
        allowedByUser: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: vehicle.id,
          vehicleNo: vehicle.vehicleNo,
          vehicleType: vehicle.vehicleType,
          entryTime: vehicle.entryTime,
          status: vehicle.status,
          assistantName: vehicle.allowedByUser.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Entry error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
