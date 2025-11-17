import { File } from "../../models/index.js";
import { getPresignedUrl } from "../../utils/s3.js"
import crypto from "crypto";

export const Preview = async (req, res) => {
  try {
    const fileId = req.params.id;
    const userEmail = req.user.email;

    const record = await File.findById(fileId);
    if (!record) return res.status(404).send("File not found");

    if (record.recipientEmail !== userEmail)
      return res.status(403).send("Unauthorized");

    // fetch encrypted file from s3
    const encryptedStream = getPresignedUrl({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: record.s3Key,
    }).createReadStream();

    // decrypt AES key with RSA
    const privateKey = req.userPrivateKey;

    const decryptedAESKey = crypto.privateDecrypt(
      {
        key: privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      },
      Buffer.from(record.encryptedAESKey, "base64")
    );

    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      decryptedAESKey,
      Buffer.from(record.iv, "base64")
    );

    // headers for inline PDF preview
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${record.filename}"`);

    encryptedStream.pipe(decipher).pipe(res);

  } catch (err) {
    console.error("Preview error:", err);
    res.status(500).send("Server error");
  }
};
