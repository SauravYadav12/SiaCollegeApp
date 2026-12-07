import { MODE_LABEL } from "./constants";
import type { LeadItem } from "./types";
import { formatINR } from "./utils";

interface LeadMessage {
  name: string;
  mobile: string;
  items: LeadItem[];
}

function compose({ name, mobile, items }: LeadMessage) {
  const [first] = items;
  const course = [first.programme, first.specialization, MODE_LABEL[first.mode]].filter(Boolean).join(" · ");
  const lines = items.map((i) => `• ${i.university} — ${formatINR(i.totalFee)}`);
  return { subject: `New enquiry: ${name} (${course})`, text: [`Name: ${name}`, `Mobile: ${mobile}`, `Course: ${course}`, ...lines].join("\n") };
}

async function sendEmail(subject: string, text: string) {
  const { RESEND_API_KEY, NOTIFY_EMAIL, NOTIFY_FROM } = process.env;
  if (!RESEND_API_KEY || !NOTIFY_EMAIL) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: NOTIFY_FROM || "SIA College <onboarding@resend.dev>", to: NOTIFY_EMAIL.split(","), subject, text }),
  });
}

async function sendWhatsApp(text: string) {
  const { WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, NOTIFY_WHATSAPP } = process.env;
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID || !NOTIFY_WHATSAPP) return;
  await fetch(`https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to: NOTIFY_WHATSAPP, type: "text", text: { body: text } }),
  });
}

export async function notifyLead(lead: LeadMessage) {
  const { subject, text } = compose(lead);
  const results = await Promise.allSettled([sendEmail(subject, text), sendWhatsApp(`${subject}\n\n${text}`)]);
  results.forEach((r) => r.status === "rejected" && console.error("Lead notification failed", r.reason));
}
