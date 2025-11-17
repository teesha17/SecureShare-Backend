import { uploadToS3, getPresignedUrl } from "../../utils/s3.js";
import { sendFileSharedEmail } from "../../utils/email.js";
import crypto from "crypto";
import { File } from "../../models/index.js";
import multer from "multer";

const storage = multer.memoryStorage();
const upload = multer({ storage }).single("file");

export const SendFile = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      console.error("Multer upload error:", err);
      return res.status(500).json({ message: "File upload failed" });
    }

    try {
      const file = req.file;
      const { filename, encryptedData, iv, encryptedAESKey, recipientEmail } = req.body;
      const senderEmail = req.user?.email || req.body.senderEmail || "unknown";

      if (!file && !encryptedData) {
        return res.status(400).json({ message: "No file or encrypted data provided" });
      }

      let fileBuffer;
      let finalFilename = filename;

      if (file) {
        fileBuffer = file.buffer;
        finalFilename = file.originalname;
      } else {
        fileBuffer = Buffer.from(encryptedData, "base64");
      }

      if (!recipientEmail || !iv || !encryptedAESKey) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const random = crypto.randomBytes(6).toString("hex");
      const s3Key = `shared/${Date.now()}_${random}_${finalFilename}`;

      await uploadToS3(s3Key, fileBuffer, "application/octet-stream");

      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      const shared = new File({
        filename: finalFilename,
        s3Key,
        senderEmail,
        recipientEmail,
        encryptedAESKey,
        iv,
        expiresAt,
      });
      await shared.save();

      const url = await getPresignedUrl(s3Key, 60 * 60);

      await sendFileSharedEmail(recipientEmail, {
        sender: senderEmail,
        filename: finalFilename,
        link: url,
        expiresAt,
      });

      return res.status(201).json({
        message: "File shared successfully",
        data: { id: shared._id, presignedUrl: url, expiresAt },
      });
    } catch (err) {
      console.error("sendFile error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  });
};
