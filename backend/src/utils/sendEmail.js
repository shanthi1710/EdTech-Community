import nodemailer from "nodemailer";

export const sendEmail = async (to, message) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.PASSWORD,
    },
  });

  await transporter.sendMail({
    to,
    subject: "Password Reset OTP",
    text: message,
  });
};
