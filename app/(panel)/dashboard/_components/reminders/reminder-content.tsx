"use client"

import { useId } from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useReminderForm } from "./reminder-form"
import { createReminder } from "../../_actions/create-reminder"

export function ReminderContent({ onSuccess }: { onSuccess: () => void }) {
  const formId = useId()
  const nameId = `${formId}-name`
  const nameErrorId = `${nameId}-error`
  const descriptionId = `${formId}-description`
  const descriptionErrorId = `${descriptionId}-error`
  const form = useReminderForm()
  const { errors, isSubmitting } = form.formState

  async function onSubmit(data: { name:string; description: string }) {
    try{
      const response = await createReminder(data)

      if (response.error) {
        form.setError("root",{
          message: response.error
        })

        return
      }

      form.reset()
      onSuccess()
    }catch{
      form.setError("root",{
        message: "Erro inesperado ao cadastrar o lembrete"
      })
    }
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4 py-4"
    >
      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor={nameId}>Nome do lembrete</FieldLabel>
        <Input
          id={nameId}
          placeholder="Digite o nome do lembrete"
          required
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? nameErrorId : undefined}
          {...form.register("name")}
        />
        <FieldError id={nameErrorId} errors={[errors.name]} />
      </Field>

      <Field data-invalid={!!errors.description}>
        <FieldLabel htmlFor={descriptionId}>Descrição do lembrete</FieldLabel>
        <textarea
          id={descriptionId}
          rows={3}
          placeholder="Digite a descrição do lembrete"
          className="w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40"
          required
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? descriptionErrorId : undefined}
          {...form.register("description")}
        />
        <FieldError id={descriptionErrorId} errors={[errors.description]} />
      </Field>

      {errors.root?.message && <FieldError>{errors.root.message}</FieldError>}
      <Button type="submit" disabled={isSubmitting}>
        Cadastrar lembrete
      </Button>
    </form>
  )
}
