"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import EntryForm from "@/components/EntryForm";
import { useToast } from "@/components/Toast";
import api from "@/lib/api";
import { formatTime } from "@/lib/utils";

export default function EntryPage() {
  const { showToast, ToastComponent } = useToast();

  const handleSubmit = async (vehicleNo: string, vehicleType: string) => {
    try {
      const res = await api.post("/assistant/entry", {
        vehicleNo,
        vehicleType,
      });
      const data = res.data.data;
      showToast(
        `Vehicle ${data.vehicleNo} entered at ${formatTime(data.entryTime)}`,
        "success"
      );
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      showToast(
        axiosErr.response?.data?.error || "Failed to register entry",
        "error"
      );
      throw err;
    }
  };

  return (
    <ProtectedRoute allowedRole="ASSISTANT">
      <DashboardLayout role="ASSISTANT">
        {ToastComponent}
        <div className="max-w-lg">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Vehicle Entry
          </h1>
          <p className="text-gray-500 mb-6">
            Register a new vehicle entering the parking lot
          </p>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <EntryForm onSubmit={handleSubmit} />
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
