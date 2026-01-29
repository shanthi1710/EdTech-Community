import authService from "../modules/auth/auth.service.js";
import userService from "../modules/user/user.service.js";
import forgotPasswordService from "../modules/auth/forgotPassword.service.js";
import postService from "../modules/post/post.service.js";
import commentService from "../modules/comment/comment.service.js";
import likeService from "../modules/like/like.service.js";
import followService from "../modules/follow/follow.service.js";
import uploadService from "../modules/upload/upload.service.js";
import savePostService from "../modules/savepost/savePost.service.js";

import prisma from "../config/db.js";

export default {
  Query: {
    me: (_, __, context) => userService.me(context),
    userData: (_, __, context) => userService.userData(context),

    getComments: (_, { postId }) => commentService.getComments(postId),

    getPostLikes: (_, { postId }) => likeService.getPostLikes(postId),
    hasUserLiked: (_, { postId }, context) =>
      likeService.hasUserLiked(postId, context),

    getFollowers: (_, { userId }) => followService.getFollowers(userId),
    getFollowing: (_, { userId }) => followService.getFollowing(userId),
    followerCount: (_, { userId }) => followService.followerCount(userId),
    followingCount: (_, { userId }) => followService.followingCount(userId),
    isFollowing: (_, { userId }, context) =>
      followService.isFollowing(userId, context),

    getMyPosts: (_, __, context) => postService.getMyPosts(context),

    getMyFullPosts: (_, __, context) => postService.getMyFullPosts(context),

    getPostById: (_, { id }) => postService.getPostById(id),

    getAllPosts: (_, { cursor, limit }, context) =>
      postService.getAllPosts(cursor, limit, context),

    getUserById: (_, { userId }) => userService.getUserById(userId),
    getPostsByUser: (_, { userId }) => postService.getPostsByUser(userId),

    getSavedPosts: (_, { userId }, context) =>
      savePostService.getSavedPosts(userId, context),

    searchPosts: (_, args, context) =>
      postService.searchPosts(_, args, context),
  },

  Mutation: {
    register: (_, args) => authService.register(args),
    login: (_, args) => authService.login(args),
    googleAuth: (_, args) => authService.googleAuth(args),

    forgotPassword: (_, args) => forgotPasswordService.forgotPassword(args),
    resetPassword: (_, args) => forgotPasswordService.resetPassword(args),

    createPost: (_, args, context) => postService.createPost(args, context),
    updatePost: (_, args, context) => postService.updatePost(args, context),
    deletePost: (_, { id }, context) => postService.deletePost(id, context),

    createComment: (_, args, context) =>
      commentService.createComment(args, context),
    updateComment: (_, args, context) =>
      commentService.updateComment(args, context),
    deleteComment: (_, { id }, context) =>
      commentService.deleteComment(id, context),

    likePost: (_, { postId }, context) => likeService.likePost(postId, context),
    unlikePost: (_, { postId }, context) =>
      likeService.unlikePost(postId, context),

    followUser: (_, { userId }, context) =>
      followService.followUser(userId, context),
    unfollowUser: (_, { userId }, context) =>
      followService.unfollowUser(userId, context),

    uploadImage: (_, args, context) =>
      uploadService.uploadImage(_, args, context),
    updateProfile: (_, args, context) =>
      userService.updateProfile(args, context),

    savePost: (_, { postId }, context) =>
      savePostService.savePost(postId, context),

    unsavePost: (_, { postId }, context) =>
      savePostService.unsavePost(postId, context),
  },
  PostDetails: {
    likes: async (parent) => {
      return prisma.like.findMany({
        where: { postId: parent.id },
      });
    },

    likeCount: async (parent) => {
      return prisma.like.count({
        where: { postId: parent.id },
      });
    },

    commentCount: async (parent) => {
      return prisma.comment.count({
        where: { postId: parent.id },
      });
    },

    user: async (parent) => {
      return prisma.user.findUnique({
        where: { id: parent.userId },
      });
    },
  },
  Comment: {
    user: async (parent) => {
      return prisma.user.findUnique({
        where: { id: parent.userId },
      });
    },

    replies: (parent) => commentService.getReplies(parent.id),
  },
};
