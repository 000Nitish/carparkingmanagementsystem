"use client";

import { useRouter } from "next/navigation";
import RoleBadge from "./RoleBadge";
import { clearAuth, getStoredUser } from "@/lib/api";

export default function Navbar() {
  const router = useRouter();
  const user = getStoredUser();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "ParkEase";

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
      <h1 className="text-xl font-bold text-primary-600">{appName}</h1>
      {user && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-700 hidden sm:inline">
            {user.name}
          </span>
          <RoleBadge role={user.role} />
          <button
            onClick={handleLogout}
            className="text-sm text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded hover:bg-red-50 transition"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
