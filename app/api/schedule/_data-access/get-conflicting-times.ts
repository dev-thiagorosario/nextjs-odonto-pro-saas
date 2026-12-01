import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { AppointmentInterval } from "../_services/appointment-time";

export async function getConflictingTimes(
  db: Pick<Prisma.TransactionClient, "appointment">,
  userId: string,
  intervals: AppointmentInterval[],
): Promise<string[]> {
  if (intervals.length === 0) return [];

  const latestEnd = new Date(
    Math.max(...intervals.map(({ end }) => new Date(end).getTime())),
  );

  const appointments = await db.appointment.findMany({
    where: {
      userId,
      appointmentDate: {
        lte: latestEnd,
      },
    },
    select: {
      appointmentDate: true,
      time: true,
      service: {
        select: {
          duration: true,
        },
      },
    },
  });

  const occupiedIntervals = appointments.map((appointment) => {
    const [hours, minutes] = appointment.time.split(":").map(Number);

    const start = new Date(appointment.appointmentDate);

    start.setUTCHours(hours, minutes, 0, 0);

    const end = new Date(
      start.getTime() + appointment.service.duration * 60_000,
    );

    return { start, end };
  });

  return intervals
    .filter((candidate) =>
      occupiedIntervals.some(
        (appointment) =>
          appointment.start < new Date(candidate.end) &&
          appointment.end > new Date(candidate.start),
      ),
    )
    .map(({ time }) => time);
}
