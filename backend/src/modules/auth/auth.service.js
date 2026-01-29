import prisma from "../../config/db.js";
import { hashPassword, comparePassword } from "../../utils/password.js";
import { generateToken } from "../../utils/jwt.js";

export default {
  register: async ({ name, email, password }) => {
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing){
      throw new Error("Email already registered");
    }

    const hashed = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
      },
    });

    const token = generateToken(user);

    return { token, user };
  },

  login: async ({ email, password }) => {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user){
      throw new Error("Invalid email or password");
    }

    const match = await comparePassword(password, user.password);

    if (!match){
      throw new Error("Invalid email or password");
    }

    const token = generateToken(user);

    return { token, user };
  },
  googleAuth: async ({ name, email }) => {
  let user = await prisma.user.findUnique({ where: { email } });
 
  if (user) {
    const token = generateToken(user);
    return { token, user };
  }

   
  user = await prisma.user.create({
    data: {
      name,
      email,
      password: "GOOGLE_ACCOUNT",  
      provider: "GOOGLE"
    },
  });

  const token = generateToken(user);
  return { token, user };
},

};
