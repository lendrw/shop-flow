import { Router } from "express";
import { ensureAuthenticated, ensureRole } from "../../shared/middlewares/auth.js";
import { validate } from "../../shared/middlewares/validate.js";
import { orderController } from "./controllers/order.controller.js";
import { orderIdSchema, updateOrderStatusSchema } from "./dtos/order.schemas.js";

export const orderRoutes = Router();

orderRoutes.use(ensureAuthenticated);
orderRoutes.post("/", orderController.checkout);
orderRoutes.get("/", orderController.list);
orderRoutes.get("/:id", validate(orderIdSchema), orderController.get);
orderRoutes.patch("/:id/status", ensureRole("admin"), validate(updateOrderStatusSchema), orderController.updateStatus);
