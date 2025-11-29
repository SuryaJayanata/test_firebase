"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  BookCopy,
  FileText,
  MessageSquareWarning,
  Settings,
  GraduationCap
} from "lucide-react";

const getNavLinks = (role: string) => {
  switch (role) {
    case "Siswa":
      return [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/classes", label: "Classes", icon: BookCopy },
      ];
    case "Guru":
      return [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/classes", label: "Classes", icon: BookCopy },
        { href: "/appeals", label: "Appeals", icon: MessageSquareWarning, badge: 1 },
      ];
    case "Admin":
       return [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/users", label: "Users", icon: Users },
        { href: "/settings", label: "Settings", icon: Settings },
      ];
    default:
      return [];
  }
};

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const navLinks = user ? getNavLinks(user.role) : [];

  return (
    <aside className="hidden border-r bg-card md:block w-64">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold font-headline">
            <Logo className="h-6 w-6 text-primary" />
            <span>Classmate AI</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {navLinks.map(({ href, label, icon: Icon, badge }) => (
              <Link
                key={label}
                href={href}
                className={cn(
                  buttonVariants({ variant: 'ghost' }),
                  "justify-start gap-3 my-1",
                  pathname === href ? "bg-secondary text-secondary-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                {badge && <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">{badge}</Badge>}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </aside>
  );
}
