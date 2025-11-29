"use client";

import { useAuth } from "@/hooks/use-auth";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { GuruDashboard } from "@/components/dashboard/guru-dashboard";
import { SiswaDashboard } from "@/components/dashboard/siswa-dashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null; // Or a loading spinner
  }

  const renderDashboard = () => {
    switch (user.role) {
      case "Admin":
        return <AdminDashboard />;
      case "Guru":
        return <GuruDashboard />;
      case "Siswa":
        return <SiswaDashboard />;
      default:
        return <div>Invalid user role</div>;
    }
  };

  return <>{renderDashboard()}</>;
}
