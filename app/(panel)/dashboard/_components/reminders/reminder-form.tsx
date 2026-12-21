"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { reminderSchema, type ReminderFormData } from "../../_schemas/reminder-schema"

export function useReminderForm() {
  return useForm<ReminderFormData>({
    resolver: zodResolver(reminderSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      description: ""
    }
  })
}
