import imgTest from "@/app/(public)/_assets/image1.png"
import { MapPin } from "lucide-react";
import Image from "next/image";

import type { getInfoSchedule } from "../_data-access/get-info-schedule";
import { ScheduleForm } from "./schedule-form";
import { useState } from "react";

interface ScheduleContentProps {
  clinic: NonNullable<Awaited<ReturnType<typeof getInfoSchedule>>>;
}

interface TimeSlot {
  time: string;
  isAvailable: boolean;

}

export function ScheduleContent({ clinic }: ScheduleContentProps) {

  const [selectedTime, setSelectedTime] = useState("")
  const [avaiableTimeSlots, setAvailbleTimeSlots] = useState<TimeSlot[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Horarios Bloqueados
  const [blockedTimes, setBlockedTimes] = useState<string[]>([])

  // Função que busca horarios bloqueados

  return (
    <main className="min-h-svh flex flex-col">
      <div className="h-32 bg-emerald-500" />
      <section className="container mx-auto px-4 -mt-16">
        <article className="flex flex-col items-center">
          <div className="mb-4">
            <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-md">
              <Image
                src={clinic.image || imgTest}
                alt=""
                className="object-cover"
                sizes="192px"
                fill
              />
            </div>
          </div>

          <h1 className="text-2xl font-bold mb-2">
            {clinic.name || "Clínica"}
          </h1>

          {clinic.address && (
            <div className="flex items-start gap-2 text-zinc-600">
              <MapPin aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />
              <span>{clinic.address}</span>
            </div>
          )}
        </article>
      </section>

      <section aria-labelledby="schedule-title" className="mx-auto w-full max-w-xl px-4 pb-12 pt-8">
        <div className="space-y-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-8">
          <h2 id="schedule-title" className="text-xl font-semibold">Agendar consulta</h2>
          <ScheduleForm
            clinicId={clinic.id}
            services={clinic.services}
            hours={clinic.availableHours}
            timeZone={clinic.timezone ?? "America/Bahia"}
          />
        </div>
      </section>
    </main>
  )
}
