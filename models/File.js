import mongoose from "mongoose";

const FileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  s3Key: { type: String, required: true }, 
  senderEmail: { type: String, required: true },
  recipientEmail: { type: String, required: true },
  encryptedAESKey: { type: String, required: true },
  iv: { type: String, required: true }, 
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const File = mongoose.model("file", FileSchema);
