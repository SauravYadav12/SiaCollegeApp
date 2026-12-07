"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Home, Phone } from "lucide-react";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "./icons";

export function BottomNav() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    { href: "/courses", label: "Courses", icon: GraduationCap, active: pathname.startsWith("/courses") || pathname.startsWith("/compare") },
  ];
  const itemClass = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe backdrop-blur-lg md:hidden">
      <div className="flex">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link key={href} href={href} className={cn(itemClass, active ? "text-brand-600" : "text-slate-500")}>
            <Icon className="size-5" />
            {label}
          </Link>
        ))}
        <a href={telLink()} className={cn(itemClass, "text-slate-500")}>
          <Phone className="size-5" />
          Call
        </a>
        <a href={whatsappLink("Hi SIA College, I need help choosing a course.")} target="_blank" rel="noopener" className={cn(itemClass, "text-[#1faa53]")}>
          <WhatsAppIcon className="size-5" />
          WhatsApp
        </a>
      </div>
    </nav>
  );
}
