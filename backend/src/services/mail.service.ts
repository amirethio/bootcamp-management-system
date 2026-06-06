import { welcomeEmailTemplate } from "../templates/welcomeEmail";
import type { SendWelcomeEmailInput } from "../types/mail.types";
import transporter from "../utils/mailer";
export async function sendWelcomeEmail({
  email,
  firstName,
  lastName,
  username,
  randomPassword,
}: SendWelcomeEmailInput) {
   const templates = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Welcome to CSEC Bootcamp Management System",
    html: welcomeEmailTemplate({
      email,
      firstName,
      lastName,
      username,
      randomPassword,
    }),
  });
  return templates;
}
