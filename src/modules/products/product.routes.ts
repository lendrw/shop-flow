import { Router } from "express";
import { ensureAuthenticated, ensureRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { productController } from "./product.controller.js";
import { createProductSchema, listProductsSchema, productIdSchema, updateProductSchema } from "./product.schemas.js";

export const productRoutes = Router();

productRoutes.get("/", validate(listProductsSchema), productController.list);
productRoutes.get("/:id", validate(productIdSchema), productController.get);
productRoutes.post("/", ensureAuthenticated, ensureRole("admin"), validate(createProductSchema), productController.create);
productRoutes.patch("/:id", ensureAuthenticated, ensureRole("admin"), validate(updateProductSchema), productController.update);
productRoutes.delete("/:id", ensureAuthenticated, ensureRole("admin"), validate(productIdSchema), productController.delete);
