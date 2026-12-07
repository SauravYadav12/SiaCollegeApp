import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Building2, FileText, GraduationCap, MapPin, MonitorSmartphone, Phone, Scale, Search, Sprout, Users } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/site/icons";
import { CONTACT } from "@/lib/constants";
import { formatPhone, mapsLink, telLink, whatsappLink } from "@/lib/utils";

const highlights = [
  { icon: GraduationCap, title: "100+ Universities", text: "UGC-recognised partners across India" },
  { icon: FileText, title: "Wide Course Options", text: "UG, PG, diploma and certificate programmes" },
  { icon: Users, title: "Trusted Guidance", text: "Personal counselling from admission to degree" },
];

const modes = [
  { icon: Building2, title: "Regular", text: "Attend classes on campus with full-time study and hands-on learning." },
  { icon: BookOpenCheck, title: "Distance", text: "Study at your own pace with study material and exams at nearby centres." },
  { icon: MonitorSmartphone, title: "Online", text: "Live and recorded classes from anywhere, with online exams." },
];

const steps = [
  { icon: Search, title: "Explore", text: "Search courses by name and pick a specialization." },
  { icon: Scale, title: "Compare", text: "See fees, duration and course codes side by side." },
  { icon: GraduationCap, title: "Choose", text: "Shortlist universities that fit your budget and goals." },
  { icon: Sprout, title: "Grow", text: "Our counsellor calls you and handles admission end to end." },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-sky">
        <div className="absolute inset-0 bg-pattern opacity-[0.06]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 md:grid-cols-2 md:pt-16 md:pb-20">
          <div className="animate-fade-up text-center md:text-left">
            <p className="font-script text-2xl leading-snug text-navy-800 sm:text-3xl">Your Education, Our Guidance, A Bright Tomorrow</p>
            <h1 className="mt-4 text-4xl font-extrabold text-navy-900 sm:text-5xl lg:text-6xl">
              Welcome to <span className="bg-gradient-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">SIA College</span>
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-lg font-medium text-navy-800/80 md:mx-0">
              Find <b className="text-navy-900">Regular</b> | <b className="text-navy-900">Distance</b> | <b className="text-navy-900">Online</b> courses from top universities across India.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Link href="/courses" className={buttonClass({ size: "lg", className: "bg-gradient-to-r from-navy-800 to-brand-600" })}>
                Get Started <ArrowRight className="size-5" />
              </Link>
              <a href={whatsappLink("Hi SIA College, I need help choosing a course.")} target="_blank" rel="noopener" className={buttonClass({ variant: "outline", size: "lg" })}>
                <WhatsAppIcon className="size-5 text-[#25d366]" /> Ask on WhatsApp
              </a>
            </div>
            <div className="mt-8 inline-flex flex-wrap justify-center gap-2 font-script text-xl text-white md:justify-start">
              {["Explore", "Compare", "Choose", "Grow"].map((word) => (
                <span key={word} className="rounded-full bg-navy-800 px-4 py-1 shadow-lg shadow-navy-900/20">{word}</span>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:120ms] md:max-w-none">
            <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] bg-gradient-to-br from-brand-500 to-navy-800 opacity-90" />
            <Image
              src="/images/students.webp"
              alt="Students from different professions — doctor, pilot, engineer, lawyer, chef and more"
              width={1000}
              height={1500}
              priority
              sizes="(min-width: 768px) 50vw, 90vw"
              className="relative aspect-[4/5] w-full rounded-[2rem] object-cover object-top shadow-2xl"
            />
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-8 max-w-5xl px-4 sm:px-6">
        <div className="grid divide-y divide-slate-100 rounded-3xl bg-white shadow-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {highlights.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-4 p-5 sm:flex-col sm:text-center">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-navy-800 text-white">
                <Icon className="size-6" />
              </div>
              <div>
                <p className="font-display font-bold text-navy-900">{title}</p>
                <p className="text-sm text-slate-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy-900 sm:text-4xl">Study the way that suits you</h2>
          <p className="mt-3 text-slate-500">Every course is available in one or more modes. Compare fees for each before you decide.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {modes.map(({ icon: Icon, title, text }) => (
            <Link key={title} href="/courses" className="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift">
              <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <Icon className="size-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-navy-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold text-navy-900 sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="relative rounded-3xl bg-slate-50 p-6">
                <span className="absolute top-5 right-6 font-display text-4xl font-extrabold text-slate-200">{index + 1}</span>
                <Icon className="size-8 text-accent-500" />
                <h3 className="mt-4 text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-1 text-sm text-slate-500">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link href="/courses" className={buttonClass({ size: "lg" })}>
              Find your course <ArrowRight className="size-5" />
            </Link>
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-20 bg-gradient-to-br from-brand-600 to-navy-800 py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-3">
          <a href={mapsLink()} target="_blank" rel="noopener" className="flex gap-4 rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/15">
            <MapPin className="size-7 shrink-0 text-accent-400" />
            <span>
              <span className="block text-sm font-semibold text-accent-400">Our location</span>
              <span className="mt-1 block font-medium">{CONTACT.address}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm text-white/80">Get directions <ArrowRight className="size-4" /></span>
            </span>
          </a>
          <a href={telLink()} className="flex gap-4 rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/15">
            <Phone className="size-7 shrink-0 text-accent-400" />
            <span>
              <span className="block text-sm font-semibold text-accent-400">Call us</span>
              <span className="mt-1 block font-display text-2xl font-bold">{formatPhone(CONTACT.phone)}</span>
            </span>
          </a>
          <a href={whatsappLink("Hi SIA College, I need help choosing a course.")} target="_blank" rel="noopener" className="flex gap-4 rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/15">
            <WhatsAppIcon className="size-7 shrink-0 text-accent-400" />
            <span>
              <span className="block text-sm font-semibold text-accent-400">WhatsApp</span>
              <span className="mt-1 block font-display text-2xl font-bold">{formatPhone(CONTACT.whatsapp.slice(2))}</span>
            </span>
          </a>
        </div>
      </section>
    </>
  );
}
