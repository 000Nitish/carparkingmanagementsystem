import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "ASSISTANT" | "ADMIN";
}

export interface VehicleRecord {
  id?: string;
  vehicleNo: string;
  vehicleType: "BIKE" | "CAR" | "TRUCK";
  entryTime: string;
  exitTime?: string | null;
  status: "PARKED" | "LEFT";
  billAmount?: number | null;
  durationMinutes?: number;
  parkedDurationMinutes?: number;
  ratePerMinute?: number;
  assistantName?: string;
  assistantEmail?: string;
}

export interface BillSummary {
  vehicleNo: string;
  vehicleType: "BIKE" | "CAR" | "TRUCK";
  entryTime: string;
  exitTime: string;
  durationMinutes: number;
  ratePerMinute: number;
  billAmount: number;
  assistantName: string;
}

export interface AdminStats {
  totalParkedNow: number;
  totalExitedToday: number;
  revenueToday: number;
  totalAssistants: number;
  vehicleTypeBreakdown: { BIKE: number; CAR: number; TRUCK: number };
  topAssistant: { name: string; vehiclesHandled: number } | null;
}

export interface DailyRevenue {
  date: string;
  totalVehicles: number;
  totalRevenue: number;
  bikeCount: number;
  carCount: number;
  truckCount: number;
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setAuth(token: string, user: User): void {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearAuth(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getDashboardPath(role: string): string {
  return role === "ADMIN" ? "/admin/dashboard" : "/assistant/dashboard";
}
