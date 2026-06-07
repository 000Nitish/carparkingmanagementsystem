"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import StatsCard from "@/components/StatsCard";
import api, { getStoredUser, VehicleRecord } from "@/lib/api";
import { toDateInputValue } from "@/lib/utils";

export default function AssistantDashboardPage() {
  const user = getStoredUser();
  const [stats, setStats] = useState({
    enteredToday: 0,
    exitedToday: 0,
    revenueToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/assistant/history");
        const vehicles: VehicleRecord[] = res.data.data;
        const today = toDateInputValue();

        const enteredToday = vehicles.filter(
          (v) => v.entryTime.startsWith(today)
        ).length;

        const exitedToday = vehicles.filter(
          (v) => v.status === "LEFT" && v.exitTime?.startsWith(today)
        ).length;

        const revenueToday = vehicles
          .filter(
            (v) => v.status === "LEFT" && v.exitTime?.startsWith(today)
          )
          .reduce((sum, v) => sum + (v.billAmount || 0), 0);

        setStats({ enteredToday, exitedToday, revenueToday });
      } catch (err) {
        console.error("Stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <ProtectedRoute allowedRole="ASSISTANT">
      <DashboardLayout role="ASSISTANT">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome, {user?.name}! 👋
            </h1>
            <p className="text-gray-500 mt-1">
              Here&apos;s your activity summary for today
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatsCard
              icon="➕"
              label="Vehicles Entered Today"
              value={loading ? "—" : stats.enteredToday}
            />
            <StatsCard
              icon="🚪"
              label="Vehicles Exited Today"
              value={loading ? "—" : stats.exitedToday}
            />
            <StatsCard
              icon="💰"
              label="Revenue Generated Today"
              value={loading ? "—" : `₹${stats.revenueToday}`}
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/assistant/entry"
              className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-700 transition shadow-sm"
            >
              ➕ New Entry
            </Link>
            <Link
              href="/assistant/exit"
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition shadow-sm"
            >
              🚪 Mark Exit
            </Link>
            <Link
              href="/assistant/history"
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-medium hover:bg-gray-200 transition"
            >
              📋 My History
            </Link>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
