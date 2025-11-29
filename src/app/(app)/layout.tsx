"use client";

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { Skeleton } from '@/components/ui/skeleton';

function getTitleFromPathname(pathname: string): string {
    if (pathname.startsWith('/classes/')) {
        if (pathname.includes('/assignments/')) {
            return "Assignment Details";
        }
        return "Class Details";
    }

    switch (pathname) {
        case '/dashboard':
            return 'Dashboard';
        case '/classes':
            return 'My Classes';
        case '/appeals':
            return 'Grade Appeals';
        case '/settings':
            return 'Settings';
        case '/users':
            return 'User Management';
        default:
            return 'Classmate AI';
    }
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [title, setTitle] = useState("Dashboard");
  
  useEffect(() => {
      setTitle(getTitleFromPathname(pathname));
  }, [pathname]);

  // The redirect logic is now handled inside the AuthProvider.
  // This layout will only render when the user is authenticated.
  // We show a loading skeleton until the auth status is confirmed.
  if (loading || !user) {
    return (
      <div className="flex min-h-screen w-full">
         <div className="hidden md:block border-r bg-card w-64 p-4">
            <div className="flex items-center gap-2 mb-8">
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-6 w-32" />
            </div>
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
         </div>
         <div className="flex flex-col flex-1">
            <header className="flex h-14 items-center gap-4 border-b bg-background/95 px-4 lg:h-[60px] lg:px-6">
                <Skeleton className="h-8 w-48" />
                <div className="ml-auto flex items-center gap-2">
                  <Skeleton className="h-8 w-32" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
            </header>
            <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <Skeleton className="h-full w-full" />
            </main>
         </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[256px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Header title={title} />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
            {children}
        </main>
      </div>
    </div>
  );
}
