"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import RevenueChart from "@/components/RevenueChart";
import VehicleTable, { Column } from "@/components/VehicleTable";
import api, { AdminStats, DailyRevenue } from "@/lib/api";
import StatsCard from "@/components/StatsCard";

export default function RevenuePage() {
  const [daily, setDaily] = useState<DailyRevenue[]>([]);
  const [revenueToday, setRevenueToday] = useState(0);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [revenueRes, statsRes] = await Promise.all([
          api.get("/admin/revenue/daily"),
          api.get("/admin/stats"),
        ]);
        setDaily(revenueRes.data.data.daily);
        setRevenueToday(revenueRes.data.data.revenueToday);
        setStats(statsRes.data.data);
      } catch (err) {
        console.error("Revenue fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const columns: Column<DailyRevenue>[] = [
    {
      key: "date",
      header: "Date",
      render: (row) => {
        const isToday =
          row.date === new Date().toISOString().split("T")[0];
        return (
          <span className={isToday ? "font-bold text-primary-600" : ""}>
            {row.date}
            {isToday && (
              <span className="ml-2 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">
                Today
              </span>
            )}
          </span>
        );
      },
    },
    { key: "totalVehicles", header: "Vehicles" },
    {
      key: "totalRevenue",
      header: "Revenue ₹",
      render: (row) => (
        <span className="font-semibold">₹{row.totalRevenue}</span>
      ),
    },
    { key: "bikeCount", header: "Bikes" },
    { key: "carCount", header: "Cars" },
    { key: "truckCount", header: "Trucks" },
  ];

  return (
    <ProtectedRoute allowedRole="ADMIN">
      <DashboardLayout role="ADMIN">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold text-gray-900">Revenue Report</h1>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatsCard
              icon="💰"
              label="Today's Revenue"
              value={loading ? "—" : `₹${revenueToday}`}
              subtext="Highlighted below"
            />
            <StatsCard
              icon="📅"
              label="Days Tracked"
              value={daily.length}
            />
            <StatsCard
              icon="📊"
              label="Total (30 days)"
              value={
                loading
                  ? "—"
                  : `₹${daily.reduce((s, d) => s + d.totalRevenue, 0)}`
              }
            />
          </div>

          {!loading && stats && (
            <RevenueChart
              data={daily}
              typeBreakdown={stats.vehicleTypeBreakdown}
            />
          )}

          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Daily Summary (Last 30 Days)
            </h2>
            <VehicleTable
              columns={columns}
              data={[...daily].reverse()}
              loading={loading}
              emptyMessage="No revenue data available"
              keyField="date"
            />
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
