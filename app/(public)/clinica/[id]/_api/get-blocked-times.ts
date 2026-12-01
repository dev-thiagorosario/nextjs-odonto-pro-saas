import { z } from "zod";

export interface BlockedTimesQuery {
  userId: string;
  date: string;
  serviceId: string;
}

const hoursSchema = z.array(z.iso.time({ precision: -1 }));
const blockedTimesResponseSchema = z.object({
  availableHours: hoursSchema,
  blockedTimes: hoursSchema,
});

export type ScheduleAvailability = z.infer<typeof blockedTimesResponseSchema>;

export async function getBlockedTimes(
  { userId, date, serviceId }: BlockedTimesQuery,
  signal: AbortSignal,
): Promise<ScheduleAvailability> {
  const params = new URLSearchParams({ userId, date, serviceId });
  const response = await fetch(`/api/schedule/get-appointments?${params}`, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Falha na consulta de horários (${response.status}).`);
  }

  const payload: unknown = await response.json();
  return blockedTimesResponseSchema.parse(payload);
}
