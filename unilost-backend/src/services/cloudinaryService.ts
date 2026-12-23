import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary";
import { env } from "../config/env";
import type { ImageAsset } from "../types";
import { ApiError } from "../utils/ApiError";

export async function uploadBufferToCloudinary(
  file: Express.Multer.File,
  subfolder = "items"
): Promise<ImageAsset> {
  if (!isCloudinaryConfigured) {
    throw ApiError.badRequest(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const folder = `${env.CLOUDINARY_FOLDER}/${subfolder}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result) {
          reject(ApiError.badRequest(error?.message ?? "Image upload failed"));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(file.buffer);
  });
}

export async function uploadMultipleBuffers(
  files: Express.Multer.File[],
  subfolder = "items"
): Promise<ImageAsset[]> {
  if (!files.length) return [];
  if (files.length > env.MAX_UPLOAD_FILES) {
    throw ApiError.badRequest(`Maximum ${env.MAX_UPLOAD_FILES} images allowed`);
  }
  return Promise.all(files.map((file) => uploadBufferToCloudinary(file, subfolder)));
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  if (!publicId || !isCloudinaryConfigured) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
