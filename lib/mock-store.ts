import seed from "@/data/clinic.json";
import { endFor, type Appointment, type Catalog } from "./appointments";

type Store = { appointments: Appointment[] };
const globalStore = globalThis as typeof globalThis & { __clinicMockStore?: Store };
export const catalog: Catalog = { doctors: seed.doctors, treatments: seed.treatments };
export const store = globalStore.__clinicMockStore ??= {
  appointments: seed.appointments.map((item) => ({
    ...item,
    status: item.status as Appointment["status"],
    end: endFor(item.start, seed.treatments.find((treatment) => treatment.id === item.treatmentId)!.durationMin),
  })),
};
export const pause = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
export const apiError = (status: number, code: string, message: string, fields?: Record<string, string>) =>
  Response.json({ error: { code, message, ...(fields ? { fields } : {}) } }, { status });
