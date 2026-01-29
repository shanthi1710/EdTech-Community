import prisma from "../../config/db.js";

export default {

  createComment: async ({ postId, comment, parentId }, context) => {
    if (!context.user) throw new Error("Not authenticated");

    return prisma.comment.create({
      data: {
        postId: Number(postId),
        userId: context.user.id,
        comment,
        parentId: parentId ? Number(parentId) : null,
      },
    });
  },

  getComments: async (postId) => {
    return prisma.comment.findMany({
      where: {
        postId: Number(postId),
        parentId: null,
      },
      orderBy: { createdAt: "asc" },
    });
  },

  getReplies: async (parentId) => {
    return prisma.comment.findMany({
      where: { parentId: Number(parentId) },
      orderBy: { createdAt: "asc" },
    });
  },
};
