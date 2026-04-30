import type { Request, Response } from "express";
import { AppError } from "../../../shared/errors/AppError.js";
import { uploadService } from "../services/upload.service.js";

export const uploadController = {
  async productImage(request: Request, response: Response) {
    if (!request.file) {
      throw new AppError(400, "Image was not uploaded");
    }

    return response.status(201).json(await uploadService.uploadProductImage(request.file));
  }
};
