"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type StudentLogoutButtonProps = {
  className?: string;
  label?: string;
};

export default function StudentLogoutButton({
  className,
  label = "Logout",
}: StudentLogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/student/logout", { method: "POST" });
      router.push("/student/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={className}
    >
      {loading ? "Signing out..." : label}
    </button>
  );
}
