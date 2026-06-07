"use client";

import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import VehicleTable, { Column } from "@/components/VehicleTable";
import api, { VehicleRecord } from "@/lib/api";
import { formatDateTime, formatDuration, toDateInputValue } from "@/lib/utils";

export default function LeftVehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(toDateInputValue());

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const url = date
        ? `/admin/vehicles/left?date=${date}`
        : "/admin/vehicles/left";
      const res = await api.get(url);
      setVehicles(res.data.data.vehicles);
      setTotalRevenue(res.data.data.totalRevenue);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const exportCSV = () => {
    const headers = [
      "Vehicle No",
      "Type",
      "Entry Time",
      "Exit Time",
      "Duration (min)",
      "Bill Amount",
      "Assistant",
      "Assistant Email",
    ];
    const rows = vehicles.map((v) => [
      v.vehicleNo,
      v.vehicleType,
      v.entryTime,
      v.exitTime || "",
      v.durationMinutes || 0,
      v.billAmount || 0,
      v.assistantName || "",
      v.assistantEmail || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `left-vehicles-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
      key: "billAmount",
      header: "Bill ₹",
      render: (row) => (
        <span className="font-semibold text-green-700">
          ₹{row.billAmount ?? 0}
        </span>
      ),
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Left Vehicles</h1>
            <div className="flex items-center gap-3">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <button
                onClick={exportCSV}
                disabled={vehicles.length === 0}
                className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-green-800">
              {vehicles.length} vehicle(s) exited
              {date ? ` on ${date}` : ""}
            </span>
            <span className="text-lg font-bold text-green-700">
              Total Revenue: ₹{totalRevenue}
            </span>
          </div>

          <VehicleTable
            columns={columns}
            data={vehicles}
            loading={loading}
            emptyMessage="No exited vehicles for selected date"
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
