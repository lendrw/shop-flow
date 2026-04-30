import { Router } from "express";
import { ensureAuthenticated } from "../../shared/middlewares/auth.js";
import { validate } from "../../shared/middlewares/validate.js";
import { cartController } from "./controllers/cart.controller.js";
import { cartItemBodySchema, cartItemParamsSchema, updateCartItemSchema } from "./dtos/cart.schemas.js";

export const cartRoutes = Router();

cartRoutes.use(ensureAuthenticated);
cartRoutes.get("/", cartController.get);
cartRoutes.post("/items", validate(cartItemBodySchema), cartController.addItem);
cartRoutes.patch("/items/:productId", validate(updateCartItemSchema), cartController.updateItem);
cartRoutes.delete("/items/:productId", validate(cartItemParamsSchema), cartController.removeItem);
