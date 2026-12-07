import { copy, type Locale } from "./i18n.ts";

export type Status = "pending" | "confirmed" | "arrived" | "cancelled";
export type Doctor = { id: string; name: string };
export type Treatment = { id: string; name: string; durationMin: number };
export type Catalog = { doctors: Doctor[]; treatments: Treatment[] };
export type Appointment = {
  id: string;
  customerName: string;
  phone: string;
  treatmentId: string;
  doctorId: string;
  start: string;
  end: string;
  status: Status;
  note: string;
};
export type AppointmentInput = Omit<Appointment, "id" | "end" | "status">;
export type FieldErrors = Partial<Record<keyof AppointmentInput, string>>;

const bangkokParts = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
};

export function bangkokDate(date = new Date()) {
  const p = bangkokParts(date);
  return `${p.year}-${p.month}-${p.day}`;
}

export function endFor(start: string, durationMin: number) {
  const end = new Date(new Date(start).getTime() + durationMin * 60_000);
  const local = new Date(end.getTime() + 7 * 60 * 60_000);
  return `${local.toISOString().slice(0, 19)}+07:00`;
}

export function canTransition(from: Status, to: Status) {
  return (from === "pending" && (to === "confirmed" || to === "cancelled")) ||
    (from === "confirmed" && (to === "arrived" || to === "cancelled"));
}

export function validateAppointment(input: AppointmentInput, catalog: Catalog, existing: Appointment[], now = new Date(), locale: Locale = "th") {
  const t = copy[locale].validation;
  const fields: FieldErrors = {};
  if (!input.customerName?.trim()) fields.customerName = t.customerName;
  if (!/^0\d{9}$/.test(input.phone || "")) fields.phone = t.phone;
  const treatment = catalog.treatments.find((item) => item.id === input.treatmentId);
  if (!treatment) fields.treatmentId = t.treatmentId;
  if (!catalog.doctors.some((item) => item.id === input.doctorId)) fields.doctorId = t.doctorId;
  const startDate = new Date(input.start);
  const validDate = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+07:00$/.test(input.start || "") &&
    !Number.isNaN(startDate.getTime()) &&
    bangkokDate(startDate) === input.start.slice(0, 10) &&
    bangkokParts(startDate).hour === input.start.slice(11, 13) &&
    bangkokParts(startDate).minute === input.start.slice(14, 16);
  if (!validDate) fields.start = t.invalidStart;
  else if (startDate.getTime() < now.getTime()) fields.start = t.pastStart;
  else if (treatment) {
    const startParts = bangkokParts(startDate);
    const endParts = bangkokParts(new Date(startDate.getTime() + treatment.durationMin * 60_000));
    const startMinute = Number(startParts.hour) * 60 + Number(startParts.minute);
    const endMinute = Number(endParts.hour) * 60 + Number(endParts.minute);
    if (startMinute < 630 || endMinute > 1170 || bangkokDate(startDate) !== bangkokDate(new Date(startDate.getTime() + treatment.durationMin * 60_000))) {
      fields.start = t.openingHours;
    }
  }
  const end = treatment && validDate ? endFor(input.start, treatment.durationMin) : "";
  const conflict = !fields.start && !!end && existing.some((item) =>
    item.status !== "cancelled" && item.doctorId === input.doctorId &&
    new Date(input.start).getTime() < new Date(item.end).getTime() &&
    new Date(end).getTime() > new Date(item.start).getTime()
  );
  return { fields, conflict, end };
}
