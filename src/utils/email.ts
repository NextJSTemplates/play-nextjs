import nodemailer from "nodemailer";
import { sendViaSequenzy } from "./sequenzy";

type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

function shouldUseSequenzy(): boolean {
  const provider = process.env.EMAIL_PROVIDER?.toLowerCase();
  if (provider === "sequenzy") return true;
  if (provider === "smtp") return false;
  return Boolean(process.env.SEQUENZY_API_KEY && !process.env.EMAIL_SERVER_HOST);
}

// Replace with your SMTP credentials
const smtpOptions = {
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "2525"),
  secure: false,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
};

export const sendEmail = async (data: EmailPayload) => {
  if (shouldUseSequenzy()) {
    const apiKey = process.env.SEQUENZY_API_KEY;
    if (!apiKey) {
      throw new Error("SEQUENZY_API_KEY is required when EMAIL_PROVIDER=sequenzy");
    }
    const from = process.env.SEQUENZY_FROM || process.env.EMAIL_FROM;
    if (!from) {
      throw new Error("EMAIL_FROM or SEQUENZY_FROM is required for Sequenzy");
    }
    return await sendViaSequenzy(
      {
        from,
        to: data.to,
        subject: data.subject,
        html: data.html,
      },
      {
        apiKey,
        apiUrl: process.env.SEQUENZY_API_URL,
      },
    );
  }

  const transporter = nodemailer.createTransport({
    ...smtpOptions,
  });

  return await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    ...data,
  });
};
