# นัดหมายคลินิก

หน้าจอสำหรับพนักงานหน้าเคาน์เตอร์ สร้างด้วย Next.js, TypeScript และ MUI มีภาษาไทย/อังกฤษจาก `lib/i18n.ts` สลับได้ทันทีและจำภาษาที่เลือกในเบราว์เซอร์ มี Light/Dark theme โดยเริ่มตามค่าระบบและจำค่าที่ผู้ใช้เลือก ข้อมูลตั้งต้นอยู่ที่ `data/clinic.json` mock API เก็บการเปลี่ยนแปลงในหน่วยความจำ และรีเซ็ตเป็นข้อมูลใน JSON เมื่อรีสตาร์ตเซิร์ฟเวอร์

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

เปิด http://localhost:3000 เลือกวันที่ 14 ธันวาคม 2026 เพื่อดูข้อมูลตัวอย่าง หรือเพิ่มนัดในวันที่ปัจจุบัน

## โครงสร้างหน้าจอ

- `app/page.tsx` เป็นทางเข้าของหน้า
- `components/appointments/AppointmentApp.tsx` จัดการธีมและภาษา
- `AppointmentDashboard.tsx` จัดการข้อมูลนัด ตัวกรอง และ optimistic update
- `AppointmentList.tsx`, `AppointmentCards.tsx`, `AppointmentTable.tsx` แสดงรายการตามขนาดหน้าจอ
- `AppointmentDrawer.tsx` จัดการฟอร์มเพิ่มนัด
- `lib/api-client.ts` ตรวจ response และแปลง API error

การเรียก API ใน component ใช้ `fetch` กับ `async/await` โดยตรง เช่น:

```ts
const response = await fetch("/api/appointments?date=2026-12-14", {
  cache: "no-store",
});
const data = await readApiResponse<{ appointments: Appointment[] }>(response);
```

`readApiResponse` ตรวจ HTTP status และส่ง error ของ API ให้หน้าจอจัดการ toast หรือคืนสถานะเดิมได้

## API contract สำหรับ Backend Go

ทุก endpoint ใช้ JSON เวลา `start` และ `end` เป็น RFC3339 พร้อม offset `+07:00` ตาม `Asia/Bangkok` เซิร์ฟเวอร์คำนวณ `end = start + treatment.durationMin` เอง วันที่ใน query เป็น `YYYY-MM-DD` ตามเวลาไทย

### `GET /api/catalog`

ตอบ `200`:

```json
{ "doctors": [{ "id": "d1", "name": "พญ.สมมติ ใจดี" }], "treatments": [{ "id": "t1", "name": "Botox", "durationMin": 30 }] }
```

### `GET /api/appointments?date=2026-12-14&status=pending&q=มานี`

`date` จำเป็น; `status` และ `q` ไม่จำเป็น ค้นหาชื่อหรือเบอร์โทรแบบไม่สนตัวพิมพ์ใหญ่เล็ก ผลลัพธ์เรียงตาม `start` `status` รับ `pending`, `confirmed`, `arrived`, `cancelled`

ตอบ `200`:

```json
{ "appointments": [{ "id": "a1", "customerName": "มานี มีสุข", "phone": "0812345678", "treatmentId": "t1", "doctorId": "d1", "start": "2026-12-14T10:30:00+07:00", "end": "2026-12-14T11:00:00+07:00", "status": "confirmed", "note": "" }] }
```

### `POST /api/appointments`

Request:

```json
{ "customerName": "มานี มีสุข", "phone": "0812345678", "treatmentId": "t1", "doctorId": "d1", "start": "2026-12-14T10:30:00+07:00", "note": "" }
```

ตอบ `201` เป็น `{ "appointment": { ... } }` รายการใหม่มี `id`, `end` และ `status: "pending"` ซึ่งเซิร์ฟเวอร์กำหนด ข้อมูลต้องครบ, เบอร์โทรตรง `^0\d{9}$`, เวลาเริ่มไม่อยู่ในอดีต, เริ่มไม่ก่อน 10:30, จบไม่เกิน 19:30, และแพทย์ต้องไม่มีนัดทับกันเมื่อไม่นับนัด `cancelled` ช่วงเวลาที่แตะขอบกันพอดีไม่ถือว่าทับกัน

### `PATCH /api/appointments/{id}/status`

Request: `{ "status": "confirmed" }` ตอบ `200`: `{ "appointment": { ... } }` ลำดับที่อนุญาตคือ `pending → confirmed → arrived`; `pending` หรือ `confirmed` เปลี่ยนเป็น `cancelled` ได้ `arrived` และ `cancelled` เป็นสถานะสุดท้าย UI อัปเดตก่อนรับคำตอบและคืนสถานะเดิมเมื่อ API ล้มเหลว

### Error

ข้อผิดพลาดตอบ `{ "error": { "code": "VALIDATION_ERROR", "message": "ข้อความสำหรับผู้ใช้", "fields": { "phone": "เบอร์โทรต้องมี 10 หลักและขึ้นต้นด้วย 0" } } }` โดย `fields` มีเฉพาะเมื่อเป็นข้อผิดพลาดรายช่อง

| HTTP | code | กรณี |
| --- | --- | --- |
| 400 | `BAD_REQUEST` | query หรือ JSON ไม่ถูกต้อง |
| 404 | `NOT_FOUND` | ไม่พบรายการนัด |
| 409 | `TIME_CONFLICT` | แพทย์มีนัดทับช่วงเวลา |
| 409 | `INVALID_TRANSITION` | เปลี่ยนสถานะผิดลำดับ |
| 422 | `VALIDATION_ERROR` | ข้อมูลนัดไม่ผ่านเงื่อนไข พร้อม `fields` |
| 503 | `MOCK_FAILURE` | mock API จำลองความล้มเหลว |

`GET /api/appointments` และ `PATCH /api/appointments/{id}/status` ของ mock API มีโอกาสตอบ `503 MOCK_FAILURE` แบบสุ่ม 20% เพื่อทดลองหน้าจอโหลดผิดพลาดและ optimistic update ตามลำดับ หน้าโหลดผิดพลาดจะแสดง toast และปุ่มลองอีกครั้ง Backend จริงไม่ต้องสุ่ม error

## ตรวจสอบ

```bash
npm run test
npm run typecheck
npm run build
```
