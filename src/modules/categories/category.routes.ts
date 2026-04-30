import { Router } from "express";
import { ensureAuthenticated, ensureRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { categoryController } from "./category.controller.js";
import { categoryBodySchema, categoryIdSchema } from "./category.schemas.js";

export const categoryRoutes = Router();

categoryRoutes.get("/", categoryController.list);
categoryRoutes.post("/", ensureAuthenticated, ensureRole("admin"), validate(categoryBodySchema), categoryController.create);
categoryRoutes.patch(
  "/:id",
  ensureAuthenticated,
  ensureRole("admin"),
  validate(categoryIdSchema.merge(categoryBodySchema)),
  categoryController.update
);
categoryRoutes.delete("/:id", ensureAuthenticated, ensureRole("admin"), validate(categoryIdSchema), categoryController.delete);
