"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import z from "zod"

const formSchema = z.object({
  name: z.string().trim().min(1, "O nome do lembrete é obrigatório"),
  description: z.string().trim().min(1, "A descrição do lembrete é obrigatória")
})

type FormSchema = z.infer<typeof formSchema>

export async function createReminder(formData: FormSchema) {

  const session = await auth()

  if(!session?.user?.id){
    return {
      error: "Falha ao cadastrar lembrete"
    }
  }

  const schema = formSchema.safeParse(formData)

  if(!schema.success) {
    return {
      error: schema.error.issues[0].message
    }
  }

  try{
    await prisma.reminder.create({
      data:{
        name: schema.data.name,
        description: schema.data.description,
        userId: session?.user?.id
      }
    })

    revalidatePath("/dashboard")

    return {
      data: "Lembrete cadastrado com sucesso!"
    }

  }catch{
    return {
      error: "Falha ao cadastrar o lembrete"
    }
  }
}
