import "server-only";

import { prisma } from "@/lib/prisma";
import { getConflictingTimes } from "../_data-access/get-conflicting-times";
import { getService } from "../_data-access/get-service";
import type { GetBlockedTimesInput } from "../_schemas/get-blocked-times-schema";
import { getAppointmentInterval, getClinicLocalDateTime, isFutureAppointment } from "../_services/appointment-time";

export async function getBlockedTimesUseCase({ userId, date, serviceId }: GetBlockedTimesInput) {
  const service = await getService(prisma, userId, serviceId);
  if (!service) return null;

  const { availableHours, timezone } = service.user;
  const localNow = getClinicLocalDateTime(timezone);
  const intervals = availableHours
    .filter((time) => isFutureAppointment(date, time, localNow))
    .map((time) => getAppointmentInterval(date, time, service.duration));
  const conflicts = new Set(await getConflictingTimes(prisma, userId, intervals));

  const blockedTimes = availableHours.filter((time) =>
    !isFutureAppointment(date, time, localNow) || conflicts.has(time),
  );

  return { availableHours, blockedTimes };
}
