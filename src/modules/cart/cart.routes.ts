import { Router } from "express";
import { ensureAuthenticated } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { cartController } from "./cart.controller.js";
import { cartItemBodySchema, cartItemParamsSchema, updateCartItemSchema } from "./cart.schemas.js";

export const cartRoutes = Router();

cartRoutes.use(ensureAuthenticated);
cartRoutes.get("/", cartController.get);
cartRoutes.post("/items", validate(cartItemBodySchema), cartController.addItem);
cartRoutes.patch("/items/:productId", validate(updateCartItemSchema), cartController.updateItem);
cartRoutes.delete("/items/:productId", validate(cartItemParamsSchema), cartController.removeItem);
