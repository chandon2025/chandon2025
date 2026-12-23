import multer from "multer";
import { ALLOWED_IMAGE_MIME_TYPES } from "../constants";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const storage = multer.memoryStorage();

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (
    ALLOWED_IMAGE_MIME_TYPES.includes(
      file.mimetype as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Invalid image format (${file.mimetype}). Allowed formats: JPEG, PNG, WebP, GIF.`
      )
    );
  }
};

export const uploadImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_UPLOAD_FILE_SIZE_MB * 1024 * 1024,
    files: env.MAX_UPLOAD_FILES,
  },
});

export const uploadSingleImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_UPLOAD_FILE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
});
