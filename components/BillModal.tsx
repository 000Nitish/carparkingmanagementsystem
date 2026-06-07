"use client";

import { BillSummary } from "@/lib/api";
import { formatTime } from "@/lib/utils";

interface BillModalProps {
  bill: BillSummary;
  onClose: () => void;
}

export default function BillModal({ bill, onClose }: BillModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6 print-receipt" id="bill-receipt">
          <div className="border-2 border-gray-800 rounded-lg p-6 font-mono text-sm">
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              <h2 className="text-lg font-bold tracking-widest">
                PARKING RECEIPT
              </h2>
              <p className="text-xs text-gray-500 mt-1">ParkEase</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Vehicle:</span>
                <span className="font-bold">{bill.vehicleNo}</span>
              </div>
              <div className="flex justify-between">
                <span>Type:</span>
                <span>{bill.vehicleType}</span>
              </div>
              <div className="flex justify-between">
                <span>Entry:</span>
                <span>{formatTime(bill.entryTime)}</span>
              </div>
              <div className="flex justify-between">
                <span>Exit:</span>
                <span>{formatTime(bill.exitTime)}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span>{bill.durationMinutes} minutes</span>
              </div>
              <div className="flex justify-between">
                <span>Rate:</span>
                <span>₹{bill.ratePerMinute}/min</span>
              </div>

              <div className="border-t-2 border-gray-800 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-base">TOTAL:</span>
                  <span className="font-bold text-2xl">₹{bill.billAmount}</span>
                </div>
              </div>

              <p className="text-xs text-gray-500 text-center mt-3">
                Handled by: {bill.assistantName}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 p-4 border-t print:hidden">
          <button
            onClick={handlePrint}
            className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 transition"
          >
            Print Bill
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
