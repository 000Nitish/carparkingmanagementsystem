"use client";

import { useState } from "react";
import { isValidVehicleNo } from "@/lib/utils";
import LoadingSpinner from "./LoadingSpinner";

interface EntryFormProps {
  onSubmit: (vehicleNo: string, vehicleType: string) => Promise<void>;
}

export default function EntryForm({ onSubmit }: EntryFormProps) {
  const [vehicleNo, setVehicleNo] = useState("");
  const [vehicleType, setVehicleType] = useState("CAR");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const normalized = vehicleNo.toUpperCase().trim();

    if (!normalized) {
      newErrors.vehicleNo = "Vehicle number is required";
    } else if (!isValidVehicleNo(normalized)) {
      newErrors.vehicleNo =
        "Must be 6-15 alphanumeric characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit(vehicleNo.toUpperCase().trim(), vehicleType);
      setVehicleNo("");
      setVehicleType("CAR");
      setErrors({});
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Vehicle Number
        </label>
        <input
          type="text"
          value={vehicleNo}
          onChange={(e) =>
            setVehicleNo(e.target.value.toUpperCase())
          }
          placeholder="e.g. MH12AB1234"
          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none uppercase ${
            errors.vehicleNo ? "border-red-400" : "border-gray-300"
          }`}
          maxLength={15}
        />
        {errors.vehicleNo && (
          <p className="text-red-500 text-xs mt-1">{errors.vehicleNo}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Vehicle Type
        </label>
        <select
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
        >
          <option value="BIKE">BIKE — ₹5/min</option>
          <option value="CAR">CAR — ₹10/min</option>
          <option value="TRUCK">TRUCK — ₹15/min</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition"
      >
        {loading && <LoadingSpinner size="sm" />}
        Register Entry
      </button>
    </form>
  );
}
