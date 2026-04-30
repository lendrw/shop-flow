import { Router } from "express";
import { ensureAuthenticated, ensureRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { orderController } from "./order.controller.js";
import { orderIdSchema, updateOrderStatusSchema } from "./order.schemas.js";

export const orderRoutes = Router();

orderRoutes.use(ensureAuthenticated);
orderRoutes.post("/", orderController.checkout);
orderRoutes.get("/", orderController.list);
orderRoutes.get("/:id", validate(orderIdSchema), orderController.get);
orderRoutes.patch("/:id/status", ensureRole("admin"), validate(updateOrderStatusSchema), orderController.updateStatus);
