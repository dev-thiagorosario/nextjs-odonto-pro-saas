import { z } from "zod";

export const getBlockedTimesSchema = z.object({
  userId: z.string().trim().min(1).refine((id) => id !== "null" && id !== "undefined"),
  date: z.iso.date(),
  serviceId: z.uuid(),
});

export type GetBlockedTimesInput = z.infer<typeof getBlockedTimesSchema>;
