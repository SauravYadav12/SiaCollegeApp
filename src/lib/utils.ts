import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { CONTACT } from "./constants";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatINR = (value: number) => inr.format(value || 0);

export const normalize = (text: string) => text.toLowerCase().replace(/[\s.\-()]/g, "");

export const computeTotal = (o: { admissionFee: number; programmeFeePerSem: number; examFeePerSem: number; durationSemesters: number }) =>
  o.admissionFee + o.durationSemesters * (o.programmeFeePerSem + o.examFeePerSem);

export const telLink = (phone = CONTACT.phone) => `tel:+91${phone}`;

export const whatsappLink = (text?: string, number = CONTACT.whatsapp) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const mapsLink = (address = CONTACT.address) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

export const formatPhone = (phone: string) => phone.replace(/(\d{5})(\d{5})/, "$1 $2");
