"use client";

import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import VehicleTable, { Column } from "@/components/VehicleTable";
import api, { VehicleRecord } from "@/lib/api";
import {
  formatDateTime,
  formatDuration,
  getDurationColorClass,
} from "@/lib/utils";

export default function CurrentVehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVehicles = useCallback(async () => {
    try {
      const res = await api.get("/admin/vehicles/current");
      setVehicles(res.data.data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
    const interval = setInterval(fetchVehicles, 60000);
    return () => clearInterval(interval);
  }, [fetchVehicles]);

  useEffect(() => {
    const timer = setInterval(() => {
      setVehicles((prev) =>
        prev.map((v) => ({
          ...v,
          parkedDurationMinutes: (v.parkedDurationMinutes || 0) + 1,
        }))
      );
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const columns: Column<VehicleRecord>[] = [
    { key: "vehicleNo", header: "Vehicle No" },
    {
      key: "vehicleType",
      header: "Type",
      render: (row) => (
        <span className="font-medium">{row.vehicleType}</span>
      ),
    },
    {
      key: "entryTime",
      header: "Entry Time",
      render: (row) => formatDateTime(row.entryTime),
    },
    {
      key: "parkedDurationMinutes",
      header: "Parked Duration",
      render: (row) => {
        const mins = row.parkedDurationMinutes || 0;
        return (
          <span
            className={`px-2 py-0.5 rounded text-xs font-semibold ${getDurationColorClass(mins)}`}
          >
            {formatDuration(mins)}
          </span>
        );
      },
    },
    {
      key: "assistantName",
      header: "Handled By",
      render: (row) => (
        <div>
          <div className="font-medium">{row.assistantName}</div>
          <div className="text-xs text-gray-400">{row.assistantEmail}</div>
        </div>
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRole="ADMIN">
      <DashboardLayout role="ADMIN">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Currently Parked Vehicles
            </h1>
            <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold">
              Total: {vehicles.length}
            </span>
          </div>

          <div className="flex gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-green-100 border border-green-300" />
              &lt; 1 hour
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-yellow-100 border border-yellow-300" />
              1–3 hours
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-red-100 border border-red-300" />
              &gt; 3 hours
            </span>
          </div>

          <VehicleTable
            columns={columns}
            data={vehicles}
            loading={loading}
            emptyMessage="No vehicles currently parked"
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
