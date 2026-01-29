import prisma from "../../config/db.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { hashPassword } from "../../utils/password.js";

const otpStore = {};

const forgotPasswordService = {
  async forgotPassword({ email }) {
  
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("User not found");
 
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore[email] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,  
    };

    await sendEmail(email, `Your OTP is: ${otp}`);

    return "OTP sent to your email";
  },

  async resetPassword({ email, otp, newPassword }) {
    const record = otpStore[email];

    if (!record){
      throw new Error("OTP not requested");
    }
    if (record.otp !== otp){
       throw new Error("Invalid OTP");
    }
    if (Date.now() > record.expiresAt) throw new Error("OTP expired");

     
    const hashedPassword = await hashPassword(newPassword);
 
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    delete otpStore[email];

    return "Password updated successfully";
  },
};

export default forgotPasswordService;
