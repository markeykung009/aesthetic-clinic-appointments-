import { bangkokDate, validateAppointment, type AppointmentInput, type Status } from "@/lib/appointments";
import { apiError, catalog, pause, store } from "@/lib/mock-store";

const statuses = new Set<Status>(["pending", "confirmed", "arrived", "cancelled"]);

export async function GET(request: Request) {
  await pause(350);
  const params = new URL(request.url).searchParams;
  const date = params.get("date");
  const status = params.get("status");
  const q = params.get("q")?.trim().toLocaleLowerCase() ?? "";
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || (status && !statuses.has(status as Status))) {
    return apiError(400, "BAD_REQUEST", "ตัวกรองวันที่หรือสถานะไม่ถูกต้อง");
  }
  if (Math.random() < 0.2) {
    return apiError(503, "MOCK_FAILURE", "ระบบจำลองขัดข้อง กรุณาลองอีกครั้ง");
  }
  const appointments = store.appointments
    .filter((item) => bangkokDate(new Date(item.start)) === date)
    .filter((item) => !status || item.status === status)
    .filter((item) => !q || item.customerName.toLocaleLowerCase().includes(q) || item.phone.includes(q))
    .sort((a, b) => a.start.localeCompare(b.start));
  return Response.json({ appointments });
}

export async function POST(request: Request) {
  await pause();
  let body: AppointmentInput;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "BAD_REQUEST", "รูปแบบ JSON ไม่ถูกต้อง");
  }
  if (!body || typeof body !== "object") return apiError(400, "BAD_REQUEST", "ข้อมูลนัดไม่ถูกต้อง");
  const input: AppointmentInput = {
    customerName: typeof body.customerName === "string" ? body.customerName.trim() : "",
    phone: typeof body.phone === "string" ? body.phone.trim() : "",
    treatmentId: typeof body.treatmentId === "string" ? body.treatmentId : "",
    doctorId: typeof body.doctorId === "string" ? body.doctorId : "",
    start: typeof body.start === "string" ? body.start : "",
    note: typeof body.note === "string" ? body.note.trim() : "",
  };
  const result = validateAppointment(input, catalog, store.appointments);
  if (Object.keys(result.fields).length) return apiError(422, "VALIDATION_ERROR", "กรุณาตรวจสอบข้อมูลนัด", result.fields);
  if (result.conflict) return apiError(409, "TIME_CONFLICT", "แพทย์มีนัดในช่วงเวลานี้แล้ว", { start: "แพทย์มีนัดในช่วงเวลานี้แล้ว" });
  const appointment = { ...input, id: crypto.randomUUID(), end: result.end, status: "pending" as const };
  store.appointments.push(appointment);
  return Response.json({ appointment }, { status: 201 });
}
