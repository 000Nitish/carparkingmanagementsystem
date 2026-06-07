"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import ExitForm from "@/components/ExitForm";
import BillModal from "@/components/BillModal";
import { useToast } from "@/components/Toast";
import api, { BillSummary } from "@/lib/api";

export default function ExitPage() {
  const { showToast, ToastComponent } = useToast();
  const [bill, setBill] = useState<BillSummary | null>(null);

  const handleSubmit = async (vehicleNo: string) => {
    try {
      const res = await api.post("/assistant/exit", { vehicleNo });
      setBill(res.data.data);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      showToast(
        axiosErr.response?.data?.error || "Failed to process exit",
        "error"
      );
      throw err;
    }
  };

  return (
    <ProtectedRoute allowedRole="ASSISTANT">
      <DashboardLayout role="ASSISTANT">
        {ToastComponent}
        {bill && <BillModal bill={bill} onClose={() => setBill(null)} />}
        <div className="max-w-lg">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Vehicle Exit
          </h1>
          <p className="text-gray-500 mb-6">
            Mark a vehicle exit and generate the parking bill
          </p>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <ExitForm onSubmit={handleSubmit} />
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
