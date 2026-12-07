import type { AppointmentInput } from "@/lib/appointments";
import type { Locale } from "@/lib/i18n";

export const newForm = (date: string): AppointmentInput => ({
  customerName: "",
  phone: "",
  treatmentId: "",
  doctorId: "",
  start: date + "T10:30:00+07:00",
  note: "",
});
export const time = (iso: string) => iso.slice(11, 16);
export const dateLabel = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  }).format(new Date(date + "T12:00:00+07:00"));
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date + "T12:00:00+07:00") + days * 86400000)
    .toISOString()
    .slice(0, 10);
