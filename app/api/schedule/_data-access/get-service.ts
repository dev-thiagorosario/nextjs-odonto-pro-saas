import "server-only";

import type { Prisma } from "@/generated/prisma/client";

export function getService(db: Pick<Prisma.TransactionClient, "service">, userId: string, serviceId: string) {
  return db.service.findUnique({
    where: {
      id: serviceId, userId,
      status: true,
      user: {
        status: true
      }
    },
    select: {
      duration: true,
      user: {
        select: {
          availableHours: true,
          timezone: true
        }}},
  });
}
