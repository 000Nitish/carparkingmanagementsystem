"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface RevenueChartProps {
  data: { date: string; totalRevenue: number }[];
  typeBreakdown: { BIKE: number; CAR: number; TRUCK: number };
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b"];

export default function RevenueChart({ data, typeBreakdown }: RevenueChartProps) {
  const pieData = [
    { name: "BIKE", value: typeBreakdown.BIKE },
    { name: "CAR", value: typeBreakdown.CAR },
    { name: "TRUCK", value: typeBreakdown.TRUCK },
  ].filter((d) => d.value > 0);

  const chartData = data.map((d) => ({
    ...d,
    label: d.date.slice(5),
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          Daily Revenue (Last 30 Days)
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value: number) => [`₹${value}`, "Revenue"]}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Bar dataKey="totalRevenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          Currently Parked by Type
        </h3>
        {pieData.length === 0 ? (
          <div className="flex items-center justify-center h-[280px] text-gray-400">
            No parked vehicles
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
