import assert from "node:assert/strict";
import { test } from "node:test";

import { getBlockedTimesSchema } from "./get-blocked-times-schema";

const query = { userId: "clinic-id", date: "2032-02-29", serviceId: "11111111-1111-4111-8111-111111111111" };

test("validates clinic, calendar date and service query parameters", () => {
  assert.deepEqual(getBlockedTimesSchema.parse(query), query);

  for (const override of [
    { userId: null },
    { userId: " " },
    { userId: "null" },
    { date: "2030-02-29" },
    { date: "2030-06-01T00:00:00.000Z" },
    { serviceId: null },
    { serviceId: "not-a-uuid" },
  ]) {
    assert.equal(getBlockedTimesSchema.safeParse({ ...query, ...override }).success, false);
  }
});
