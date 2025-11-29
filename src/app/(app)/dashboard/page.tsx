
"use client";

import { useAuth } from "@/hooks/use-auth";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { GuruDashboard } from "@/components/dashboard/guru-dashboard";
import { SiswaDashboard } from "@/components/dashboard/siswa-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="lg:col-span-2 h-80" />
                <div className="space-y-6">
                    <Skeleton className="h-40" />
                    <Skeleton className="h-52" />
                </div>
            </div>
        </div>
    )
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
