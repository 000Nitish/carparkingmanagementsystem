"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { clearAuth } from "@/lib/api";

interface SidebarProps {
  role: "ADMIN" | "ASSISTANT";
}

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/admin/vehicles/current", label: "Current Vehicles", icon: "🚗" },
  { href: "/admin/vehicles/left", label: "Left Vehicles", icon: "✅" },
  { href: "/admin/search", label: "Search", icon: "🔍" },
  { href: "/admin/revenue", label: "Revenue", icon: "💰" },
];

const assistantLinks = [
  { href: "/assistant/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/assistant/entry", label: "New Entry", icon: "➕" },
  { href: "/assistant/exit", label: "Mark Exit", icon: "🚪" },
  { href: "/assistant/history", label: "My History", icon: "📋" },
];

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const links = role === "ADMIN" ? adminLinks : assistantLinks;

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  return (
    <>
      <button
        className="lg:hidden fixed bottom-4 right-4 z-50 bg-primary-600 text-white p-3 rounded-full shadow-lg"
        onClick={() => setCollapsed(!collapsed)}
        aria-label="Toggle menu"
      >
        {collapsed ? "✕" : "☰"}
      </button>

      <aside
        className={`${
          collapsed ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white transition-transform duration-300 flex flex-col`}
      >
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold">
            {role === "ADMIN" ? "Admin Panel" : "Assistant Panel"}
          </h2>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setCollapsed(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? "bg-primary-600 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-gray-800 transition"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {collapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setCollapsed(false)}
        />
      )}
    </>
  );
}
