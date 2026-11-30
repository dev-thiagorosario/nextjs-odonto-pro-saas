import { z } from "zod";

export const appointmentSchema = z.object({
  name: z.string().trim().min(1, "Informe seu nome.").max(120, "Use até 120 caracteres."),
  email: z.email("Informe um e-mail válido.").max(254, "Use até 254 caracteres."),
  phone: z.string().trim().max(26, "Informe um telefone válido.")
    .refine((phone) => /^\+?[0-9 ()-]+$/.test(phone) && /^[0-9]{8,15}$/.test(phone.replace(/\D/g, "")), "Informe um telefone válido."),
  date: z.iso.date("Informe uma data válida."),
  time: z.string().regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/, "Escolha um horário."),
  serviceId: z.uuid("Escolha um serviço."),
});

export type AppointmentFormData = z.infer<typeof appointmentSchema>;
