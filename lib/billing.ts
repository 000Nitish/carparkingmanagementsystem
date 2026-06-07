import { VehicleType } from "@prisma/client";

const RATES: Record<VehicleType, number> = {
  BIKE: 5,
  CAR: 10,
  TRUCK: 15,
};

export function getRatePerMinute(vehicleType: VehicleType): number {
  return RATES[vehicleType];
}

export function calculateDurationMinutes(
  entryTime: Date,
  exitTime: Date
): number {
  const diffMs = exitTime.getTime() - entryTime.getTime();
  return Math.max(1, Math.ceil(diffMs / 60000));
}

export function calculateBillAmount(
  vehicleType: VehicleType,
  entryTime: Date,
  exitTime: Date
): { durationMinutes: number; ratePerMinute: number; billAmount: number } {
  const durationMinutes = calculateDurationMinutes(entryTime, exitTime);
  const ratePerMinute = getRatePerMinute(vehicleType);
  const billAmount = durationMinutes * ratePerMinute;

  return { durationMinutes, ratePerMinute, billAmount };
}

export function calculateParkedDurationMinutes(entryTime: Date): number {
  const diffMs = Date.now() - entryTime.getTime();
  return Math.max(0, Math.ceil(diffMs / 60000));
}
