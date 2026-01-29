import prisma from "../../config/db.js";

export default {

  // -----------------------------
  // FOLLOW A USER
  // -----------------------------
  followUser: async (userId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const followerId = context.user.id;
    const followeeId = Number(userId);

    if (followerId === followeeId)
      throw new Error("You cannot follow yourself");

    try {
      await prisma.follow.create({
        data: {
          followerId,
          followeeId,
        },
      });

      return "User followed successfully";
    } catch (err) {
      if (err.code === "P2002") {
        return "Already following this user";
      }
      throw err;
    }
  },


  // -----------------------------
  // UNFOLLOW A USER
  // -----------------------------
  unfollowUser: async (userId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const followerId = context.user.id;
    const followeeId = Number(userId);

    const existing = await prisma.follow.findFirst({
      where: { followerId, followeeId },
    });

    if (!existing) return "You are not following this user";

    await prisma.follow.delete({
      where: {
        followerId_followeeId: {
          followerId,
          followeeId,
        },
      },
    });

    return "User unfollowed successfully";
  },


  // -----------------------------
  // CHECK IF FOLLOWING
  // -----------------------------
  isFollowing: async (userId, context) => {
    if (!context.user) throw new Error("Not authenticated");

    const followerId = context.user.id;
    const followeeId = Number(userId);

    const relation = await prisma.follow.findFirst({
      where: { followerId, followeeId },
    });

    return !!relation;
  },


  // -----------------------------
  // GET FOLLOWERS (who follows user)
  // -----------------------------
  getFollowers: async (userId) => {
    return prisma.user.findMany({
      where: {
        following: {
          some: {
            followeeId: Number(userId),
          },
        },
      },
    });
  },


  // -----------------------------
  // GET FOLLOWING (who user follows)
  // -----------------------------
  getFollowing: async (userId) => {
    return prisma.user.findMany({
      where: {
        followers: {
          some: {
            followerId: Number(userId),
          },
        },
      },
    });
  },


  // -----------------------------
  // FOLLOWER COUNT
  // -----------------------------
  followerCount: async (userId) => {
    return prisma.follow.count({
      where: { followeeId: Number(userId) },
    });
  },


  // -----------------------------
  // FOLLOWING COUNT
  // -----------------------------
  followingCount: async (userId) => {
    return prisma.follow.count({
      where: { followerId: Number(userId) },
    });
  },
};
