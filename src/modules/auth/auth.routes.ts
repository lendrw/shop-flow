import { Router } from "express";
import { ensureAuthenticated } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { authController } from "./auth.controller.js";
import { loginSchema, refreshSchema, registerSchema } from "./auth.schemas.js";

export const authRoutes = Router();

authRoutes.post("/register", validate(registerSchema), authController.register);
authRoutes.post("/login", validate(loginSchema), authController.login);
authRoutes.post("/refresh", validate(refreshSchema), authController.refresh);
authRoutes.post("/logout", ensureAuthenticated, authController.logout);
