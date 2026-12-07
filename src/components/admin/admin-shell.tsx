"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, ExternalLink, Inbox, LayoutDashboard, Landmark, LogOut, Settings } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import { prefetchAdmin, useMe } from "@/lib/queries";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/universities", label: "Universities", icon: Landmark },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const client = useQueryClient();
  const me = useMe();
  useEffect(() => {
    prefetchAdmin(client);
  }, [client]);

  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    client.removeQueries({ queryKey: ["admin"] });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-slate-50 md:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-white md:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-5 py-5">
          <Image src="/images/logo.webp" alt="" width={40} height={36} className="h-9 w-auto" />
          <span className="font-display font-extrabold text-navy-900">SIA Admin</span>
        </Link>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive(href) ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <Icon className="size-5" /> {label}
            </Link>
          ))}
        </nav>
        <div className="space-y-1 border-t border-slate-100 p-3">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100">
            <ExternalLink className="size-5" /> View website
          </Link>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100">
            <LogOut className="size-5" /> Sign out
          </button>
          {me.data && <p className="truncate px-3 pt-1 text-xs text-slate-400">{me.data.email}</p>}
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:hidden">
        <span className="flex items-center gap-2 font-display font-extrabold text-navy-900">
          <Image src="/images/logo.webp" alt="" width={32} height={29} className="h-7 w-auto" /> SIA Admin
        </span>
        <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
          <LogOut className="size-5" />
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 md:py-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-200 bg-white pb-safe md:hidden">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium", isActive(href) ? "text-brand-600" : "text-slate-500")}>
            <Icon className="size-5" /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
