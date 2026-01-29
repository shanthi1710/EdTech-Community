import prisma from "../../config/db.js";

export default {
  // SAVE POST
  savePost: async (postId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const userId = context.user.id;

    // Prevent duplicate save
    try {
      await prisma.savedPost.create({
        data: {
          userId,
          postId: Number(postId),
        },
      });

      return "Post saved successfully";
    } catch (err) {
      if (err.code === "P2002") {
        return "Post already saved";
      }
      throw err;
    }
  },

  // UNSAVE POST
  unsavePost: async (postId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const userId = context.user.id;

    const existing = await prisma.savedPost.findFirst({
      where: { userId, postId: Number(postId) },
    });

    if (!existing) return "Post not saved";

    await prisma.savedPost.delete({
      where: {
        userId_postId: {
          userId,
          postId: Number(postId),
        },
      },
    });

    return "Post unsaved successfully";
  },

  getSavedPosts: async (userId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const saved = await prisma.savedPost.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: "desc" },
      include: {
        post: {
          include: {
            user: true,
            likes: true,
            comments: true,
          },
        },
      },
    });

    return saved
      .map((item) => {
        const p = item.post;

        // Skip rows where post no longer exists
        if (!p || !p.user) return null;

        return {
          __typename: "PostDetails",
          id: p.id,
          userId: p.userId,

          contentURL: p.contentURL,
          caption: p.caption,
          textContent: p.textContent,
          createdAt: p.createdAt.toISOString(),
          updatedAt: p.updatedAt.toISOString(),

          likeCount: p.likes.length,
          commentCount: p.comments.length,

          user: {
            id: p.user.id,
            name: p.user.name,
            email: p.user.email,
            profileUrl: p.user.profileUrl,
          },

          likes: p.likes.map((l) => ({
            __typename: "Like",
            id: l.id,
            userId: l.userId,
            postId: l.postId,
            createdAt: l.createdAt.toISOString(),
          })),
        };
      })
      .filter(Boolean);
  },
};
