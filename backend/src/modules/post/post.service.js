import prisma from "../../config/db.js";

export default {
  // CREATE POST
  createPost: async (args, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const { contentURL, textContent, caption } = args;

    const post = await prisma.post.create({
      data: {
        userId: context.user.id,
        contentURL,
        textContent,
        caption,
      },
    });

    return post;
  },

  getPostById: async (id) => {
    return await prisma.post.findUnique({
      where: { id: Number(id) },
    });
  },
  // UPDATE POST (Only Owner)
  updatePost: async (args, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const { id, contentURL, textContent, caption } = args;

    const existingPost = await prisma.post.findUnique({
      where: { id: Number(id) },
    });

    if (!existingPost) throw new Error("Post not found");
    if (existingPost.userId !== context.user.id)
      throw new Error("Not authorized to update this post");

    return await prisma.post.update({
      where: { id: Number(id) },
      data: { contentURL, textContent, caption },
    });
  },

  deletePost: async (id, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const existingPost = await prisma.post.findUnique({
      where: { id: Number(id) },
    });

    if (!existingPost) throw new Error("Post not found");
    if (existingPost.userId !== context.user.id)
      throw new Error("Not authorized to delete this post");

    await prisma.post.update({
      where: { id: Number(id) },
      data: { isDeleted: true },
    });

    return "Post deleted successfully";
  },

  // GET MY POSTS
  getMyPosts: async (context) => {
    if (!context.user) throw new Error("Not authenticated");

    return prisma.post.findMany({
      where: { userId: context.user.id, isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },

  // GET SINGLE POST
  getPostById: async (id) => {
    return prisma.post.findUnique({
      where: { id: Number(id) },
    });
  },

  getMyFullPosts: async (context) => {
    if (!context.user) {
      throw new Error("Not authenticated");
    }

    const posts = await prisma.post.findMany({
      where: {
        userId: context.user.id,
        isDeleted: false,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: true,
        comments: true,
        likes: true,
      },
    });

    return posts.map((p) => ({
      ...p,
      likeCount: p.likes.length,
      commentCount: p.comments.length,
    }));
  },

  getAllPosts: async (cursor, limit, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const where = { isDeleted: false };

    const posts = await prisma.post.findMany({
      where,
      take: limit,
      skip: cursor ? 1 : 0, // skip cursor itself
      cursor: cursor ? { id: Number(cursor) } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        user: true,
        likes: true,
        comments: true,
      },
    });

    const formatted = posts.map((p) => ({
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
      user: p.user,
      likes: p.likes.map((l) => ({
        __typename: "Like",
        id: l.id,
        userId: l.userId,
        postId: l.postId,
        createdAt: l.createdAt.toISOString(),
      })),
    }));

    const nextCursor =
      posts.length === limit ? posts[posts.length - 1].id : null;

    return { posts: formatted, nextCursor };
  },
  getPostsByUser: async (userId) => {
    const posts = await prisma.post.findMany({
      where: { userId: Number(userId), isDeleted: false },
      orderBy: { createdAt: "desc" },
      include: {
        user: true,
        likes: true,
        comments: true,
      },
    });

    return posts.map((p) => ({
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
      user: p.user,
      likes: p.likes,
    }));
  },
  searchPosts: async (_, { query }, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const posts = await prisma.post.findMany({
      where: {
        isDeleted: false,
        OR: [
          { caption: { contains: query } }, // removed mode
          { textContent: { contains: query } }, // removed mode
          { user: { name: { contains: query } } }, // removed mode
        ],
      },
      include: {
        user: true,
        likes: true,
        comments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return posts.map((p) => ({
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
    }));
  },
};
