import { getReminders } from "../../_data-access/get-reminders"
import { ReminderContent } from "./reminder-content"


export async function Reminders({ userId }: { userId: string }){

  const reminders = await getReminders({ userId: userId })

  return (
    <div className="">
      <ReminderContent reminder={reminders} />
    </div>
  )
}
