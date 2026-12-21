import z from "zod"

export const reminderSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório."),
  description: z.string().trim().min(1, "A descrição é obrigatória.")
})

export type ReminderFormData = z.infer<typeof reminderSchema>
