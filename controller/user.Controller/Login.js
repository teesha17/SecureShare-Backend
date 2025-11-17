import { User } from "../../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export const Login = async (req, res) => {
  try {
    const { email, password, signedChallenge } = req.body;

    // 1. Validate required fields
    if (!email || !password || !signedChallenge) {
      return res.status(400).json({ message: "Email, password, and signedChallenge are required" });
    }

    console.log("Login attempt for:", email);

    // 2. Fetch user
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // 3. Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    // 4. Get challenge from session
    const challenge = req.session.challenge;
    if (!challenge) return res.status(400).json({ message: "No challenge found" });

    // 5. Validate signature
    const isValidSignature = crypto.verify(
      "sha256",
      Buffer.from(challenge, "utf8"),
      {
        key: user.publicKey,
        padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
        saltLength: 32,
      },
      Buffer.from(signedChallenge, "base64")
    );

    if (!isValidSignature) {
      return res.status(401).json({ message: "Invalid signature" });
    }

    // 6. Generate JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 7. Clear challenge
    req.session.challenge = null;

    return res.json({
      message: "Login successful",
      status: true,
      token,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
      status: false,
    });
  }
};
