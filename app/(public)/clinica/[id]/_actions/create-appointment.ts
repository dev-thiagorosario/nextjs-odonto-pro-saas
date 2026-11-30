"use server";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { appointmentSchema } from "../_schemas/appointment-schema";

const unavailable = { success: false, message: "Este horário está indisponível. Escolha outro horário." };

export async function createAppointment(clinicId: string, values: unknown) {
  const parsed = appointmentSchema.safeParse(values);
  if (typeof clinicId !== "string" || !parsed.success) {
    return { success: false, message: "Revise os dados do formulário." };
  }

  const { date, time, ...patientAndService } = parsed.data;

  try {
    return await prisma.$transaction(async (tx) => {
      const service = await tx.service.findUnique({
        where: { id: patientAndService.serviceId, userId: clinicId, status: true, user: { status: true } },
        select: { duration: true, user: { select: { availableHours: true, timezone: true } } },
      });

      if (!service || !service.user.availableHours.includes(time)) {
        return unavailable;
      }

      const localNow = new Intl.DateTimeFormat("sv-SE", {
        timeZone: service.user.timezone ?? "America/Bahia",
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date());

      if (`${date} ${time}` <= localNow) {
        return { success: false, message: "Escolha uma data e um horário futuros." };
      }

      // Store the clinic's calendar date at UTC midnight. The local time has its own column.
      const appointmentDate = new Date(`${date}T00:00:00.000Z`);
      const start = new Date(`${date}T${time}:00.000Z`);
      const end = new Date(start.getTime() + service.duration * 60_000);

      const [conflict] = await tx.$queryRaw<{ id: string }[]>`
        SELECT appointment.id
        FROM "Appointment" AS appointment
        JOIN "Service" AS service ON service.id = appointment."serviceId"
        WHERE appointment."userId" = ${clinicId}
          AND appointment."appointmentDate" <= ${end}
          AND appointment."appointmentDate"::date + appointment.time::time < ${end}
          AND appointment."appointmentDate"::date + appointment.time::time
                + service.duration * interval '1 minute' > ${start}
        LIMIT 1
      `;

      if (conflict) return unavailable;

      await tx.appointment.create({
        data: { ...patientAndService, userId: clinicId, appointmentDate, time },
      });

      return { success: true, message: "Agendamento confirmado." };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return { success: false, message: "A agenda foi atualizada. Tente novamente." };
    }

    console.error("Falha ao criar agendamento:", error);
    return { success: false, message: "Não foi possível confirmar o agendamento. Tente novamente." };
  }
}
