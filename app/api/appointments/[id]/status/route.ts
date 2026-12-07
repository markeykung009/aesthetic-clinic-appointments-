import { canTransition, type Status } from "@/lib/appointments";
import { apiError, pause, store } from "@/lib/mock-store";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  await pause(550);
  const { id } = await context.params;
  const appointment = store.appointments.find((item) => item.id === id);
  if (!appointment) return apiError(404, "NOT_FOUND", "ไม่พบนัดหมายนี้");
  let body: { status?: Status };
  try {
    body = await request.json();
  } catch {
    return apiError(400, "BAD_REQUEST", "รูปแบบ JSON ไม่ถูกต้อง");
  }
  if (!body || !["pending", "confirmed", "arrived", "cancelled"].includes(body.status ?? "")) {
    return apiError(400, "BAD_REQUEST", "สถานะไม่ถูกต้อง");
  }
  if (!canTransition(appointment.status, body.status!)) {
    return apiError(409, "INVALID_TRANSITION", "เปลี่ยนสถานะจากสถานะปัจจุบันไม่ได้");
  }
  if (Math.random() < 0.2) return apiError(503, "MOCK_FAILURE", "ระบบจำลองขัดข้อง กรุณาลองอีกครั้ง");
  appointment.status = body.status!;
  return Response.json({ appointment });
}
