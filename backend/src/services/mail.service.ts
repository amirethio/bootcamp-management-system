import { resetPasswordTemplate } from "../templates/resetEmail";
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

export const sendResetEmail = async (email: string, resetLink: string , firstName: string) => {
  const templates = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Reset Password",
    html: resetPasswordTemplate({firstName, resetLink 
      
    }),
  });
  return templates;
};