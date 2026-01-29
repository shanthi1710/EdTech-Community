import prisma from "../../config/db.js";

async function formatPost(p) {
  return {
    id: p.id,
    userId: p.userId,
    contentURL: p.contentURL,
    textContent: p.textContent,
    caption: p.caption,

    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),

    likeCount: p.likes.length,
    commentCount: p.comments.length,

    likes: p.likes,
    user: p.user,
  };
}

export default {
  likePost: async (postId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    try {
      await prisma.like.create({
        data: {
          postId: Number(postId),
          userId: context.user.id,
        },
      });
    } catch (err) {
      if (err.code !== "P2002") throw err;
    }

    const p = await prisma.post.findUnique({
      where: { id: Number(postId) },
      include: {
        user: true,
        likes: true,
        comments: true,
      },
    });

    return formatPost(p);
  },

  unlikePost: async (postId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const like = await prisma.like.findFirst({
      where: {
        postId: Number(postId),
        userId: context.user.id,
      },
    });

    if (like) {
      await prisma.like.delete({ where: { id: like.id } });
    }

    const p = await prisma.post.findUnique({
      where: { id: Number(postId) },
      include: {
        user: true,
        likes: true,
        comments: true,
      },
    });

    return formatPost(p);
  },
};
