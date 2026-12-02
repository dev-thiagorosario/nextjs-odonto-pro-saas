"use server"

import { prisma } from "@/lib/prisma"
import z from "zod"

const formSchema = z.object({
  reminderId: z.string({
    error: (issue) =>
      issue.input === undefined
        ? "O ID do lembrete é obrigatório"
        : "O ID do lembrete é inválido"
  }).trim().min(1, {
    error: "O ID do lembrete é obrigatório"
  })
})

type FormSchema = z.infer<typeof formSchema>

export async function deleteReminder(formData: FormSchema) {
  const schema = formSchema.safeParse(formData)

  if (!schema.success){
    return {
      error: schema.error.issues[0].message
    }
  }

  try {

    await prisma.reminder.delete({
      where: {
        id: formData.reminderId
      }
    })

    return {
      data: "Lembrete deletado com sucesso"
    }

  }catch(err){
    return{
      error: "Não foi possivel deletar o lembrete"
    }
  }
}
