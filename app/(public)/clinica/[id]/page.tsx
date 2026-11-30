import { redirect } from "next/navigation";

import { getInfoSchedule } from "./_data-access/get-info-schedule";
import { ScheduleContent } from "./_components/schedule-content";

export default async function SchedulePage({ params }: PageProps<"/clinica/[id]">) {
  const { id: userId } = await params;
  const user = await getInfoSchedule({ userId });

  if (!user) {
    redirect("/user-not-found");
  }

  return (
    <ScheduleContent clinic={user} />
  );
}
