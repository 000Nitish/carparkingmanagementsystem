"use client";

import Link from "next/link";
import { getStoredUser, getDashboardPath } from "@/lib/api";
import RoleBadge from "@/components/RoleBadge";

export default function UnauthorizedPage() {
  const user = getStoredUser();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4">🚫</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Access Denied
        </h1>
        <p className="text-gray-500 mb-4">
          You don&apos;t have permission to access this page.
        </p>
        {user && (
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="text-sm text-gray-600">Your role:</span>
            <RoleBadge role={user.role} />
          </div>
        )}
        {user ? (
          <Link
            href={getDashboardPath(user.role)}
            className="inline-block bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition"
          >
            Go to My Dashboard
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-block bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition"
          >
            Go to Login
          </Link>
        )}
      </div>
    </div>
  );
}
