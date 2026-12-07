"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { WhatsAppIcon } from "@/components/site/icons";
import { MODE_LABEL } from "@/lib/constants";
import { useSubmitEnquiry } from "@/lib/queries";
import type { Offering } from "@/lib/types";
import { enquirySchema } from "@/lib/validation";
import { formatINR, whatsappLink } from "@/lib/utils";

export function EnquirySheet({ open, onClose, offerings, showFees }: { open: boolean; onClose: () => void; offerings: Offering[]; showFees: boolean }) {
  const [form, setForm] = useState({ name: "", mobile: "", website: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "mobile", string>>>({});
  const submit = useSubmitEnquiry();
  const [first] = offerings;
  const course = first ? [first.programme, first.specialization, MODE_LABEL[first.mode]].filter(Boolean).join(" · ") : "";

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = enquirySchema.safeParse({ ...form, offeringIds: offerings.map((o) => o.id) });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    submit.mutate(parsed.data, { onError: (error) => toast.error(navigator.onLine ? error.message : "You are offline. Please connect and try again.") });
  };

  const close = () => {
    onClose();
    if (submit.isSuccess) submit.reset();
  };

  const message = `Hi SIA College, I am ${form.name}. I am interested in ${course} at ${offerings.map((o) => o.university).join(", ")}.`;

  return (
    <Sheet open={open} onClose={close} title={submit.isSuccess ? "Enquiry received" : "Interested? Apply now"} description={submit.isSuccess ? undefined : course}>
      {submit.isSuccess ? (
        <div className="py-4 text-center">
          <CheckCircle2 className="mx-auto size-16 text-emerald-500" />
          <p className="mt-4 text-lg font-semibold text-navy-900">Thank you, {form.name.split(" ")[0]}!</p>
          <p className="mt-1 text-slate-500">Our admission counsellor will call you on +91 {form.mobile} shortly.</p>
          <div className="mt-6 grid gap-2">
            <a href={whatsappLink(message)} target="_blank" rel="noopener" className={buttonClass({ variant: "whatsapp", size: "lg" })}>
              <WhatsAppIcon className="size-5" /> Chat on WhatsApp now
            </a>
            <Button variant="ghost" onClick={close}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <ul className="divide-y divide-slate-100 rounded-2xl bg-slate-50 px-4 text-sm">
            {offerings.map((o) => (
              <li key={o.id} className="flex justify-between gap-3 py-2.5">
                <span className="text-slate-700">{o.university}</span>
                {showFees && <b className="shrink-0 text-navy-900">{formatINR(o.totalFee)}</b>}
              </li>
            ))}
          </ul>
          <Field label="Full name" error={errors.name}>
            <Input
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value.replace(/[^a-zA-Z ]/g, "").toUpperCase() });
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="ENTER YOUR NAME"
              autoComplete="name"
              aria-invalid={!!errors.name}
            />
          </Field>
          <Field label="Mobile number" error={errors.mobile}>
            <div className="relative">
              <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[15px] text-slate-500">+91</span>
              <Input
                value={form.mobile}
                onChange={(e) => {
                  setForm({ ...form, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) });
                  setErrors((prev) => ({ ...prev, mobile: undefined }));
                }}
                placeholder="10 digit mobile number"
                inputMode="numeric"
                autoComplete="tel-national"
                className="pl-12"
                aria-invalid={!!errors.mobile}
              />
            </div>
          </Field>
          <input
            tabIndex={-1}
            aria-hidden
            autoComplete="off"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="absolute -left-[9999px] size-px opacity-0"
          />
          <Button type="submit" size="lg" className="w-full" disabled={submit.isPending}>
            {submit.isPending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
            {submit.isPending ? "Submitting…" : "Submit enquiry"}
          </Button>
          <p className="text-center text-xs text-slate-500">We only use your number to call you about admission. No spam.</p>
        </form>
      )}
    </Sheet>
  );
}
