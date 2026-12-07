import test from "node:test";
import assert from "node:assert/strict";
import { validateAppointment, canTransition, endFor, bangkokDate } from "./appointments.ts";

const catalog = {
  doctors: [{ id: "d1", name: "Doctor" }],
  treatments: [{ id: "t1", name: "HIFU", durationMin: 60 }],
};
const valid = {
  customerName: "มานี",
  phone: "0812345678",
  treatmentId: "t1",
  doctorId: "d1",
  start: "2026-12-14T10:30:00+07:00",
  note: "",
};
const now = new Date("2026-12-07T12:00:00+07:00");

test("calculates the end from treatment duration", () => {
  assert.equal(endFor(valid.start, 60), "2026-12-14T11:30:00+07:00");
});

test("rejects malformed phone, past time and closing time", () => {
  assert.ok(validateAppointment({ ...valid, phone: "123", start: "2026-12-06T19:00:00+07:00" }, catalog, [], now).fields.phone);
  assert.ok(validateAppointment({ ...valid, start: "2026-12-06T19:00:00+07:00" }, catalog, [], now).fields.start);
  assert.ok(validateAppointment({ ...valid, start: "2026-12-14T19:00:00+07:00" }, catalog, [], now).fields.start);
  assert.ok(validateAppointment({ ...valid, start: "2030-02-30T10:30:00+07:00" }, catalog, [], now).fields.start);
});

test("rejects overlapping active doctor appointments but permits touching edges and cancelled ones", () => {
  const existing = [{ ...valid, id: "a1", start: "2026-12-14T11:00:00+07:00", end: "2026-12-14T12:00:00+07:00", status: "confirmed" }];
  assert.equal(validateAppointment(valid, catalog, existing, now).conflict, true);
  assert.equal(validateAppointment({ ...valid, start: "2026-12-14T10:00:00+07:00" }, catalog, existing, now).conflict, false);
  assert.equal(validateAppointment({ ...valid, start: "2026-12-14T12:00:00+07:00" }, catalog, existing, now).conflict, false);
  assert.equal(validateAppointment(valid, catalog, [{ ...existing[0], status: "cancelled" }], now).conflict, false);
});

test("allows only forward status transitions and cancellation before arrival", () => {
  assert.equal(canTransition("pending", "confirmed"), true);
  assert.equal(canTransition("confirmed", "arrived"), true);
  assert.equal(canTransition("pending", "cancelled"), true);
  assert.equal(canTransition("confirmed", "cancelled"), true);
  assert.equal(canTransition("arrived", "cancelled"), false);
  assert.equal(canTransition("cancelled", "confirmed"), false);
});

test("formats the current date in Bangkok", () => {
  assert.equal(bangkokDate(new Date("2026-12-06T18:00:00Z")), "2026-12-07");
});

test("returns English field errors when English is selected", () => {
  const result = validateAppointment({ ...valid, phone: "123" }, catalog, [], now, "en");
  assert.equal(result.fields.phone, "Phone number must be 10 digits and start with 0");
});
