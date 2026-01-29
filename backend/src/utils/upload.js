import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

const upload = multer({ storage: multer.memoryStorage() });

export const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "academian_uploads",
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

export default upload;
