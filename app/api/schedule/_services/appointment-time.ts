export type AppointmentInterval = {
  time: string;
  start: Date;
  end: Date;
};

export function getClinicLocalDateTime(timeZone: string | null, now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: timeZone ?? "America/Bahia",
    dateStyle: "short",
    timeStyle: "short",
  }).format(now);
}

export function isFutureAppointment(date: string, time: string, localNow: string) {
  return `${date} ${time}` > localNow;
}

export function getAppointmentInterval(date: string, time: string, duration: number): AppointmentInterval {
  // Use UTC to compare clinic wall-clock times stored as a date and a separate time.
  const start = new Date(`${date}T${time}:00.000Z`);
  const end = new Date(start.getTime() + duration * 60_000);

  return { time, start, end };
}
