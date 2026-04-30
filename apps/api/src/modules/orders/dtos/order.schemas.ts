import { OrderStatus } from "@prisma/client";
import { z } from "zod";

export const orderIdSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});

export const updateOrderStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.nativeEnum(OrderStatus)
  })
});
