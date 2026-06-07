"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import VehicleTable, { Column } from "@/components/VehicleTable";
import api, { VehicleRecord } from "@/lib/api";
import { formatDateTime, formatDuration } from "@/lib/utils";

export default function HistoryPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/assistant/history");
        setVehicles(res.data.data);
      } catch (err) {
        console.error("History fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const columns: Column<VehicleRecord>[] = [
    { key: "vehicleNo", header: "Vehicle No" },
    { key: "vehicleType", header: "Type" },
    {
      key: "entryTime",
      header: "Entry Time",
      render: (row) => formatDateTime(row.entryTime),
    },
    {
      key: "exitTime",
      header: "Exit Time",
      render: (row) =>
        row.exitTime ? formatDateTime(row.exitTime) : "—",
    },
    {
      key: "durationMinutes",
      header: "Duration",
      render: (row) => formatDuration(row.durationMinutes || 0),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-semibold ${
            row.status === "PARKED"
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "billAmount",
      header: "Bill Amount",
      render: (row) =>
        row.billAmount != null ? (
          <span className="font-semibold">₹{row.billAmount}</span>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <ProtectedRoute allowedRole="ASSISTANT">
      <DashboardLayout role="ASSISTANT">
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">My History</h1>
          <p className="text-gray-500 text-sm">
            All vehicles you have handled, sorted by latest first
          </p>
          <VehicleTable
            columns={columns}
            data={vehicles}
            loading={loading}
            emptyMessage="No vehicles handled yet"
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
