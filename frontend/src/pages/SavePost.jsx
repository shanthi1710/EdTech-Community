import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";

import { GET_SAVED_POSTS } from "../graphql/queries/getSavedPosts";
import { SAVE_POST, UNSAVE_POST } from "../graphql/mutations/saveMutations";
import { GET_COMMENTS } from "../graphql/queries/getComments";
import { LIKE_POST, UNLIKE_POST } from "../graphql/mutations/likeMutations";
import { CREATE_COMMENT } from "../graphql/mutations/commentMutations";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart, MessageCircle } from "lucide-react";
import { FaBookmark } from "react-icons/fa";
import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth";

export default function SavePostPage() {
  const { user } = useAuth();

  const [openedPostId, setOpenedPostId] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [commentInput, setCommentInput] = useState("");

  // LOAD SAVED POSTS
  const { data, loading, error, refetch } = useQuery(GET_SAVED_POSTS, {
    variables: { userId: user?.id },
    skip: !user?.id,
    fetchPolicy: "network-only",
  });

  const savedPosts = data?.getSavedPosts || [];

  // LIKES + SAVE MUTATIONS
  const [likePost] = useMutation(LIKE_POST);
  const [unlikePost] = useMutation(UNLIKE_POST);
  const [unsavePostMutation] = useMutation(UNSAVE_POST);
  const [createComment] = useMutation(CREATE_COMMENT);

  // COMMENTS QUERY
  const { data: commentData, refetch: refetchComments } = useQuery(
    GET_COMMENTS,
    {
      variables: { postId: openedPostId },
      skip: !openedPostId,
    }
  );

  // LIKE
  const toggleLike = async (post, liked) => {
    if (liked) {
      await unlikePost({ variables: { postId: post.id } });
    } else {
      await likePost({ variables: { postId: post.id } });
    }
    refetch();
  };

  // UNSAVE
  const toggleSave = async (postId) => {
    await unsavePostMutation({ variables: { postId } });
    refetch(); // refresh list
  };

  // COMMENT SUBMIT
  const submitComment = async () => {
    if (!commentInput.trim()) return;

    await createComment({
      variables: {
        postId: openedPostId,
        comment: commentInput,
        parentId: replyTo,
      },
    });

    setCommentInput("");
    setReplyTo(null);
    refetchComments();
    refetch();
  };

  if (loading) return <p>Loading saved posts...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="min-h-screen">
      {/* PAGE HEADER */}
      <div
        className="fixed top-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm"
        style={{
          left: "256px",
          width: "calc(100% - 256px)",
        }}
      >
        <div className="px-6 py-4 flex items-center">
          <h1 className="text-xl font-bold dark:text-white">Saved Posts</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-20">
        {savedPosts.length === 0 && (
          <p className="text-center text-gray-500 dark:text-gray-300 mt-10">
            You haven't saved any posts yet.
          </p>
        )}

        {/* POSTS */}
        {savedPosts.map((post) => {
          const userLiked =
            post.likes?.some((l) => String(l.userId) === String(user.id)) ||
            false;

          return (
            <div
              key={post.id}
              className="p-4 shadow rounded bg-white dark:bg-gray-900 mb-6"
            >
              {/* HEADER */}
              <Link
                to={`/feed/user/${post.user.id}`}
                className="flex items-center gap-3 cursor-pointer"
              >
                <img
                  src={post.user.profileUrl}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <p className="font-bold dark:text-white">{post.user.name}</p>
                  <p className="text-gray-500 text-sm">
                    {new Date(post.createdAt).toLocaleString()}
                  </p>
                </div>
              </Link>

              {/* CONTENT */}
              {post.contentURL && (
                <img src={post.contentURL} className="w-full rounded mt-4" />
              )}
              {post.caption && (
                <p className="font-semibold mt-2 dark:text-white">
                  {post.caption}
                </p>
              )}
              {post.textContent && (
                <p className="text-gray-700 dark:text-gray-300 mt-1">
                  {post.textContent}
                </p>
              )}

              {/* ACTIONS */}
              <div className="flex items-center gap-4 mt-3">
                {/* LIKE */}
                <button
                  className={`flex items-center gap-1 ${
                    userLiked ? "text-red-500" : "dark:text-gray-300"
                  }`}
                  onClick={() => toggleLike(post, userLiked)}
                >
                  <Heart size={20} /> {post.likeCount}
                </button>

                {/* COMMENT */}
                <button
                  className="flex items-center gap-1 dark:text-gray-300"
                  onClick={() =>
                    setOpenedPostId(openedPostId === post.id ? null : post.id)
                  }
                >
                  <MessageCircle size={20} /> {post.commentCount}
                </button>

                {/* UNSAVE */}
                <button
                  className="flex items-center gap-1 dark:text-gray-300"
                  onClick={() => toggleSave(post.id)}
                >
                  <FaBookmark size={20} className="text-blue-500" />
                </button>
              </div>

              {/* COMMENTS SECTION */}
              {openedPostId === post.id && (
                <div className="mt-4 bg-gray-100 dark:bg-gray-800 p-4 rounded">
                  <h3 className="font-semibold dark:text-white mb-2">
                    Comments
                  </h3>

                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {commentData?.getComments?.map((c) => (
                      <div
                        key={c.id}
                        className="bg-white dark:bg-gray-700 p-2 rounded"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <img
                            src={c.user.profileUrl}
                            className="w-8 h-8 rounded-full"
                          />
                          <p className="text-sm font-medium dark:text-white">
                            {c.user.name}
                          </p>
                        </div>

                        <p className="text-sm ml-10 dark:text-gray-200">
                          {c.comment}
                        </p>

                        <button
                          onClick={() => setReplyTo(c.id)}
                          className="text-xs ml-10 text-blue-500"
                        >
                          Reply
                        </button>

                        {c.replies.map((reply) => (
                          <div key={reply.id} className="ml-10 mt-2">
                            <p className="text-sm ml-10 dark:text-gray-200">
                              {reply.comment}
                            </p>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* COMMENT INPUT */}
                  <div className="flex items-center gap-2 mt-4">
                    <Input
                      placeholder={
                        replyTo ? "Replying..." : "Write a comment..."
                      }
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                    />
                    <Button onClick={submitComment}>Post</Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
