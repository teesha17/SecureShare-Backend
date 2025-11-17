import { File } from "../../models/index.js";
import { getPresignedUrl } from "../../utils/s3.js";

export const ListReceived = async (req, res) => {
  try {
    const userEmail = req.user?.email || req.query.email;
    console.log("ListReceived for user:", userEmail);
    if (!userEmail) return res.status(400).json({ message: "Missing recipient email" });

    const records = await File.find({ recipientEmail: userEmail }).sort({ createdAt: -1 });

    // For each record, generate a presigned url (expires in 1 hour)
    const data = await Promise.all(records.map(async (r) => {
      const presignedUrl = await getPresignedUrl(r.s3Key, 60 * 60);
      return {
        id: r._id,
        filename: r.filename,
        senderEmail: r.senderEmail,
        encryptedAESKey: r.encryptedAESKey, // base64
        iv: r.iv,
        expiresAt: r.expiresAt,
        presignedUrl,
      };
    }));

    res.json({ message: "OK", data });
  } catch (err) {
    console.error("listReceivedFiles error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
