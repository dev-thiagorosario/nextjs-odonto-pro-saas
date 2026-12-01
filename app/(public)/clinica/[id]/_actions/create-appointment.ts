"use server";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getConflictingTimes } from "@/app/api/schedule/_data-access/get-conflicting-times";
import { getService } from "@/app/api/schedule/_data-access/get-service";
import { getAppointmentInterval, getClinicLocalDateTime, isFutureAppointment } from "@/app/api/schedule/_services/appointment-time";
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
      const service = await getService(tx, clinicId, patientAndService.serviceId);

      if (!service || !service.user.availableHours.includes(time)) {
        return unavailable;
      }

      const localNow = getClinicLocalDateTime(service.user.timezone);
      if (!isFutureAppointment(date, time, localNow)) {
        return { success: false, message: "Escolha uma data e um horário futuros." };
      }

      const interval = getAppointmentInterval(date, time, service.duration);
      const conflicts = await getConflictingTimes(tx, clinicId, [interval]);
      if (conflicts.length > 0) return unavailable;

      // Store the clinic's calendar date at UTC midnight. The local time has its own column.
      const appointmentDate = new Date(`${date}T00:00:00.000Z`);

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
