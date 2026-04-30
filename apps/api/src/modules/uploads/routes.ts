import { Router } from "express";
import multer from "multer";
import { ensureAuthenticated, ensureRole } from "../../shared/middlewares/auth.js";
import { AppError } from "../../shared/errors/AppError.js";
import { uploadController } from "./controllers/upload.controller.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      return callback(new AppError(400, "File must be an image"));
    }

    return callback(null, true);
  }
});

export const uploadRoutes = Router();

uploadRoutes.post(
  "/products/image",
  ensureAuthenticated,
  ensureRole("admin"),
  upload.single("image"),
  uploadController.productImage
);
