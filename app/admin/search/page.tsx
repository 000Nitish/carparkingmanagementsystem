"use client";

import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import SearchBar from "@/components/SearchBar";
import VehicleTable, { Column } from "@/components/VehicleTable";
import api, { VehicleRecord } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

function HighlightedText({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  if (!query.trim()) return <>{text}</>;
  const parts = text.split(
    new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
  );
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i}>{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [status, setStatus] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [results, setResults] = useState<VehicleRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 500);
    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = useCallback(async () => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setTotal(0);
      setSearched(false);
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams({
        q: debouncedQuery,
        from: "0",
        size: "50",
      });
      if (status) params.set("status", status);
      if (vehicleType) params.set("vehicleType", vehicleType);

      const res = await api.get(`/search?${params.toString()}`);
      setResults(res.data.data.results);
      setTotal(res.data.data.total);
    } catch (err) {
      console.error("Search error:", err);
      setResults([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, status, vehicleType]);

  useEffect(() => {
    performSearch();
  }, [performSearch]);

  const columns: Column<VehicleRecord>[] = [
    {
      key: "vehicleNo",
      header: "Vehicle No",
      render: (row) => (
        <HighlightedText text={row.vehicleNo} query={debouncedQuery} />
      ),
    },
    {
      key: "vehicleType",
      header: "Type",
      render: (row) => (
        <HighlightedText text={row.vehicleType} query={debouncedQuery} />
      ),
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
      key: "billAmount",
      header: "Bill ₹",
      render: (row) =>
        row.billAmount != null ? `₹${row.billAmount}` : "—",
    },
    {
      key: "assistantName",
      header: "Assistant",
      render: (row) => (
        <HighlightedText
          text={row.assistantName || "—"}
          query={debouncedQuery}
        />
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRole="ADMIN">
      <DashboardLayout role="ADMIN">
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Search Vehicles</h1>

          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search by vehicle no, type, assistant, status..."
          />

          <div className="flex flex-wrap gap-3">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">All Status</option>
              <option value="PARKED">PARKED</option>
              <option value="LEFT">LEFT</option>
            </select>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">All Types</option>
              <option value="BIKE">BIKE</option>
              <option value="CAR">CAR</option>
              <option value="TRUCK">TRUCK</option>
            </select>
          </div>

          {searched && !loading && (
            <p className="text-sm text-gray-500">
              {total} result{total !== 1 ? "s" : ""} found
            </p>
          )}

          <VehicleTable
            columns={columns}
            data={results}
            loading={loading}
            emptyMessage={
              searched
                ? "No results found"
                : "Type to search vehicles..."
            }
            keyField="vehicleNo"
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
