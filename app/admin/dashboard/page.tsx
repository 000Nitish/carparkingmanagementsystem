"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import StatsCard from "@/components/StatsCard";
import VehicleTable, { Column } from "@/components/VehicleTable";
import api, { AdminStats, VehicleRecord } from "@/lib/api";
import {
  formatDateTime,
  formatDuration,
  getDurationColorClass,
  toDateInputValue,
} from "@/lib/utils";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [parked, setParked] = useState<VehicleRecord[]>([]);
  const [exitedToday, setExitedToday] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"parked" | "exited">("parked");
  const [lastUpdated, setLastUpdated] = useState(0);
  const [secondsAgo, setSecondsAgo] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, parkedRes, leftRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/vehicles/current"),
        api.get(`/admin/vehicles/left?date=${toDateInputValue()}`),
      ]);

      setStats(statsRes.data.data);
      setParked(parkedRes.data.data);
      setExitedToday(leftRes.data.data.vehicles);
      setLastUpdated(Date.now());
      setSecondsAgo(0);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (lastUpdated) {
        setSecondsAgo(Math.floor((Date.now() - lastUpdated) / 1000));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lastUpdated]);

  useEffect(() => {
    const timer = setInterval(() => {
      setParked((prev) =>
        prev.map((v) => ({
          ...v,
          parkedDurationMinutes: v.parkedDurationMinutes
            ? v.parkedDurationMinutes + 1
            : 1,
        }))
      );
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const parkedColumns: Column<VehicleRecord>[] = [
    { key: "vehicleNo", header: "Vehicle No" },
    { key: "vehicleType", header: "Type" },
    {
      key: "entryTime",
      header: "Entry Time",
      render: (row) => formatDateTime(row.entryTime),
    },
    {
      key: "parkedDurationMinutes",
      header: "Duration",
      render: (row) => {
        const mins = row.parkedDurationMinutes || 0;
        return (
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium ${getDurationColorClass(mins)}`}
          >
            {formatDuration(mins)}
          </span>
        );
      },
    },
    { key: "assistantName", header: "Handled By" },
  ];

  const exitedColumns: Column<VehicleRecord>[] = [
    { key: "vehicleNo", header: "Vehicle No" },
    { key: "vehicleType", header: "Type" },
    {
      key: "exitTime",
      header: "Exit Time",
      render: (row) => (row.exitTime ? formatDateTime(row.exitTime) : "—"),
    },
    {
      key: "billAmount",
      header: "Bill ₹",
      render: (row) => (
        <span className="font-semibold">₹{row.billAmount ?? 0}</span>
      ),
    },
    { key: "assistantName", header: "Handled By" },
  ];

  return (
    <ProtectedRoute allowedRole="ADMIN">
      <DashboardLayout role="ADMIN">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <span className="text-xs text-gray-400">
              Last updated: {secondsAgo}s ago
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              icon="🚗"
              label="Currently Parked"
              value={stats?.totalParkedNow ?? "—"}
            />
            <StatsCard
              icon="✅"
              label="Exited Today"
              value={stats?.totalExitedToday ?? "—"}
            />
            <StatsCard
              icon="💰"
              label="Revenue Today"
              value={stats ? `₹${stats.revenueToday}` : "—"}
            />
            <StatsCard
              icon="👷"
              label="Total Assistants"
              value={stats?.totalAssistants ?? "—"}
            />
          </div>

          {stats?.topAssistant && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
              🏆 Top Assistant: <strong>{stats.topAssistant.name}</strong> —{" "}
              {stats.topAssistant.vehiclesHandled} vehicles handled
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("parked")}
                className={`px-6 py-3 text-sm font-medium transition ${
                  activeTab === "parked"
                    ? "border-b-2 border-primary-600 text-primary-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Currently Parked ({parked.length})
              </button>
              <button
                onClick={() => setActiveTab("exited")}
                className={`px-6 py-3 text-sm font-medium transition ${
                  activeTab === "exited"
                    ? "border-b-2 border-primary-600 text-primary-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Exited Today ({exitedToday.length})
              </button>
            </div>

            <div className="p-4">
              {activeTab === "parked" ? (
                <VehicleTable
                  columns={parkedColumns}
                  data={parked}
                  loading={loading}
                  emptyMessage="No vehicles currently parked"
                />
              ) : (
                <VehicleTable
                  columns={exitedColumns}
                  data={exitedToday}
                  loading={loading}
                  emptyMessage="No exits today"
                />
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              href="/admin/vehicles/current"
              className="text-sm text-primary-600 hover:underline"
            >
              View all parked →
            </Link>
            <Link
              href="/admin/revenue"
              className="text-sm text-primary-600 hover:underline"
            >
              Revenue report →
            </Link>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
