import { Router } from "express";
import { authRoutes } from "./modules/auth/routes.js";
import { cartRoutes } from "./modules/cart/routes.js";
import { categoryRoutes } from "./modules/categories/routes.js";
import { orderRoutes } from "./modules/orders/routes.js";
import { productRoutes } from "./modules/products/routes.js";
import { uploadRoutes } from "./modules/uploads/routes.js";

export const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/products", productRoutes);
routes.use("/categories", categoryRoutes);
routes.use("/cart", cartRoutes);
routes.use("/orders", orderRoutes);
routes.use("/uploads", uploadRoutes);
