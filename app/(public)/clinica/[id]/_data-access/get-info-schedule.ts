import "server-only";

import { prisma } from "@/lib/prisma";

export function getInfoSchedule({ userId }: { userId: string }) {
  return prisma.user.findUnique({
    where: { id: userId, status: true },
    select: {
      id: true,
      name: true,
      address: true,
      image: true,
      availableHours: true,
      timezone: true,
      services: {
        where: { status: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      },
    },
  });
}
