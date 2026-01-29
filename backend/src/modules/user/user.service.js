import prisma from "../../config/db.js";

export default {
  me: async (context) => {
    if (!context.user) {
      throw new Error("Not authenticated");
    }

    // ALWAYS fetch fresh data from database
    const user = await prisma.user.findUnique({
      where: { id: context.user.id },
    });

    return user;
  },

  userData: (context) => {
    if (!context.user) {
      throw new Error("Not authenticated");
    }

    return `Welcome user: ${context.user.email}`;
  },
  updateProfile: async ({ name, email, profileUrl }, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const updatedUser = await prisma.user.update({
      where: { id: context.user.id },
      data: {
        name,
        email,
        profileUrl,
      },
    });

    return updatedUser;
  },
  getUserById: async (userId) => {
    return prisma.user.findUnique({
      where: { id: Number(userId) },
    });
  },
};
