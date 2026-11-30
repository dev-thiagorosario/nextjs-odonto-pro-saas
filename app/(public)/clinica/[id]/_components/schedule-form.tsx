"use client";

import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createAppointment } from "../_actions/create-appointment";
import { appointmentSchema, type AppointmentFormData } from "../_schemas/appointment-schema";

interface ScheduleFormProps {
  clinicId: string;
  services: { id: string; name: string }[];
  hours: string[];
  timeZone: string;
}

const patientFields = [
  { name: "name", label: "Nome completo", type: "text", autoComplete: "name", maxLength: 120 },
  { name: "email", label: "E-mail", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "Telefone", type: "tel", autoComplete: "tel", maxLength: 26 },
] as const;

const selectClassName = "min-h-11 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

export function ScheduleForm({ clinicId, services, hours, timeZone }: ScheduleFormProps) {
  const id = useId();
  const canSchedule = services.length > 0 && hours.length > 0;
  const [confirmation, setConfirmation] = useState("");
  const form = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { name: "", email: "", phone: "", date: "", time: "", serviceId: "" },
  });
  const { errors, isSubmitting } = form.formState;

  function fieldProps(name: keyof AppointmentFormData) {
    return {
      ...form.register(name),
      id: `${id}-${name}`,
      required: true,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    };
  }

  async function onSubmit(values: AppointmentFormData) {
    if (!canSchedule) return;

    setConfirmation("");

    try {
      const result = await createAppointment(clinicId, values);
      if (!result.success) {
        form.setError("root", { message: result.message });
        return;
      }

      form.reset();
      setConfirmation(result.message);
    } catch {
      form.setError("root", { message: "Não foi possível confirmar o agendamento. Tente novamente." });
    }
  }

  return (
    <form
      method="post"
      noValidate
      className="space-y-5"
      aria-busy={isSubmitting}
      aria-describedby={canSchedule ? undefined : `${id}-availability`}
      onSubmit={form.handleSubmit(onSubmit)}
      onChange={() => {
        form.clearErrors("root");
        setConfirmation("");
      }}
    >
      {!canSchedule && (
        <p id={`${id}-availability`} className="text-sm text-muted-foreground">
          A clínica ainda não disponibilizou agendamentos online.
        </p>
      )}

      <fieldset disabled={!canSchedule || isSubmitting} className="min-w-0 disabled:opacity-70">
        <legend className="sr-only">Dados do agendamento</legend>
        <FieldGroup>
          {patientFields.map(({ name, label, ...inputProps }) => (
            <Field key={name} data-invalid={!!errors[name]}>
              <FieldLabel htmlFor={`${id}-${name}`}>{label}</FieldLabel>
              <Input className="min-h-11" {...inputProps} {...fieldProps(name)} />
              <FieldError id={`${id}-${name}-error`} errors={[errors[name]]} />
            </Field>
          ))}

          <Field data-invalid={!!errors.serviceId}>
            <FieldLabel htmlFor={`${id}-serviceId`}>Serviço</FieldLabel>
            <select className={selectClassName} {...fieldProps("serviceId")}>
              <option value="">Selecione um serviço</option>
              {services.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
            <FieldError id={`${id}-serviceId-error`} errors={[errors.serviceId]} />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.date}>
              <FieldLabel htmlFor={`${id}-date`}>Data</FieldLabel>
              <Input className="min-h-11" type="date" {...fieldProps("date")} />
              <FieldError id={`${id}-date-error`} errors={[errors.date]} />
            </Field>

            <Field data-invalid={!!errors.time}>
              <FieldLabel htmlFor={`${id}-time`}>Horário</FieldLabel>
              <select className={selectClassName} {...fieldProps("time")}>
                <option value="">Selecione um horário</option>
                {hours.map((hour) => <option key={hour} value={hour}>{hour}</option>)}
              </select>
              <FieldError id={`${id}-time-error`} errors={[errors.time]} />
            </Field>
          </div>
          <p className="text-sm text-muted-foreground">Fuso horário da clínica ({timeZone})</p>
        </FieldGroup>
      </fieldset>

      {errors.root?.message && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
      {confirmation && <p role="status" className="text-sm font-medium">{confirmation}</p>}

      <Button type="submit" className="min-h-11 w-full" disabled={!canSchedule || isSubmitting}>
        {isSubmitting ? "Confirmando..." : "Confirmar agendamento"}
      </Button>
    </form>
  );
}
