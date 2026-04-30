import { z } from "zod";

export const categoryBodySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2)
  })
});

export const categoryIdSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});
