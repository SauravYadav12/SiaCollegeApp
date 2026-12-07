import Link from "next/link";
import { Phone } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { formatPhone, telLink, whatsappLink } from "@/lib/utils";
import { CONTACT } from "@/lib/constants";
import { Logo } from "./logo";
import { WhatsAppIcon } from "./icons";

const nav = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Find a course" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-navy-900">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={whatsappLink("Hi SIA College, I need help choosing a course.")} target="_blank" rel="noopener" aria-label="WhatsApp" className={buttonClass({ variant: "whatsapp", size: "icon", className: "md:hidden" })}>
            <WhatsAppIcon className="size-5" />
          </a>
          <a href={telLink()} className={buttonClass({ variant: "outline", size: "sm", className: "hidden md:inline-flex" })}>
            <Phone className="size-4" /> {formatPhone(CONTACT.phone)}
          </a>
          <Link href="/courses" className={buttonClass({ size: "sm", className: "hidden sm:inline-flex" })}>
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
