import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'Gmail', 
  auth: {
    user: process.env.EMAIL_USER,    
    pass: process.env.EMAIL_PASS     
  }
});

export async function sendFileSharedEmail(to, { sender, filename, link, expiresAt }) {
  const html = `
    <p>${sender} shared a file with you: <strong>${filename}</strong></p>
    <p><a href="${link}">Download encrypted file</a> (link expires ${expiresAt.toUTCString()})</p>
    <p>The AES key is shared encrypted; use your private key to decrypt it in your dashboard to access the file.</p>
  `;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `${sender} shared a file with you: ${filename}`,
    html,
  });
}
