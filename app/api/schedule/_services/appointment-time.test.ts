import assert from "node:assert/strict";
import { test } from "node:test";

import { getAppointmentInterval, getClinicLocalDateTime, isFutureAppointment } from "./appointment-time";

test("uses the clinic's calendar date and rejects the current minute", () => {
  const now = new Date("2030-06-02T01:30:59.000Z");
  const localNow = getClinicLocalDateTime(null, now);

  assert.equal(localNow, "2030-06-01 22:30");
  assert.equal(isFutureAppointment("2030-06-01", "22:00", localNow), false);
  assert.equal(isFutureAppointment("2030-06-01", "22:30", localNow), false);
  assert.equal(isFutureAppointment("2030-06-01", "23:00", localNow), true);
  assert.equal(isFutureAppointment("2030-06-02", "08:00", localNow), true);
  assert.equal(getClinicLocalDateTime("America/Noronha", now), "2030-06-01 23:30");
});

test("adds the service duration to the clinic's wall-clock time across midnight", () => {
  const { start, end } = getAppointmentInterval("2030-06-01", "23:30", 90);

  assert.equal(start.toISOString(), "2030-06-01T23:30:00.000Z");
  assert.equal(end.toISOString(), "2030-06-02T01:00:00.000Z");
});
