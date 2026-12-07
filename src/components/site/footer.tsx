import { MapPin, Phone } from "lucide-react";
import { CONTACT } from "@/lib/constants";
import { formatPhone, mapsLink, telLink, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "./icons";

export function SiteFooter() {
  return (
    <footer className="bg-navy-950 pb-20 text-slate-300 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-bold text-white">SIA COLLEGE</p>
          <p className="mt-1 font-script text-lg text-accent-400">Education Today, A Bright Tomorrow…</p>
        </div>
        <a href={mapsLink()} target="_blank" rel="noopener" className="flex gap-3 hover:text-white">
          <MapPin className="mt-0.5 size-5 shrink-0 text-accent-400" />
          <span>{CONTACT.address}</span>
        </a>
        <div className="space-y-2">
          <a href={telLink()} className="flex items-center gap-3 hover:text-white">
            <Phone className="size-5 text-accent-400" /> +91 {formatPhone(CONTACT.phone)}
          </a>
          <a href={whatsappLink()} target="_blank" rel="noopener" className="flex items-center gap-3 hover:text-white">
            <WhatsAppIcon className="size-5 text-accent-400" /> +91 {formatPhone(CONTACT.whatsapp.slice(2))}
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">© SIA College, Dholpur. All rights reserved.</div>
    </footer>
  );
}
