import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { env } from "../../../config/env.js";
import { AppError } from "../../../shared/errors/AppError.js";

const s3 = new S3Client({
  region: env.AWS_REGION,
  credentials:
    env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: env.AWS_ACCESS_KEY_ID,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY
        }
      : undefined
});

export const uploadService = {
  async uploadProductImage(file: Express.Multer.File) {
    if (!env.AWS_S3_BUCKET) {
      throw new AppError(500, "S3 bucket is not configured");
    }

    const extension = file.originalname.split(".").pop();
    const key = `products/${randomUUID()}${extension ? `.${extension}` : ""}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype
      })
    );

    return {
      key,
      url: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`
    };
  },

  async createPresignedProductUpload(contentType: string) {
    if (!env.AWS_S3_BUCKET) {
      throw new AppError(500, "S3 bucket is not configured");
    }

    const key = `products/${randomUUID()}`;
    const command = new PutObjectCommand({
      Bucket: env.AWS_S3_BUCKET,
      Key: key,
      ContentType: contentType
    });

    return {
      key,
      uploadUrl: await getSignedUrl(s3, command, { expiresIn: 300 }),
      publicUrl: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`
    };
  }
};
