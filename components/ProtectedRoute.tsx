"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "./LoadingSpinner";
import { getStoredUser } from "@/lib/api";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: "ADMIN" | "ASSISTANT";
}

export default function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = getStoredUser();

    if (!token || !user) {
      router.replace("/login");
      return;
    }

    if (allowedRole && user.role !== allowedRole) {
      router.replace("/unauthorized");
      return;
    }

    setChecking(false);
  }, [router, allowedRole]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}
