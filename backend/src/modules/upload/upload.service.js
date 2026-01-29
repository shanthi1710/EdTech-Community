import { uploadToCloudinary } from "../../utils/upload.js";

export default {
  uploadImage: async (_, { file }) => {
    const uploaded = await file;           // Upload object
    const realFile = await uploaded.promise; // Actual file

    const stream = realFile.createReadStream();

    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);

    const buffer = Buffer.concat(chunks);

    const cloud = await uploadToCloudinary(buffer);

    return cloud.secure_url;
  }
};
