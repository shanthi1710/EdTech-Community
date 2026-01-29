import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";

import { GET_MY_FULL_POSTS } from "../graphql/queries/getMyFullPosts";
import { DELETE_POST } from "../graphql/mutations/deletePost";
import { GET_COMMENTS } from "../graphql/queries/getComments";
import { CREATE_COMMENT } from "../graphql/mutations/commentMutations";

import { Button } from "@/components/ui/button";
import { MessageCircle, Trash2, Edit, Heart } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
export default function MyPost() {
  const { user } = useAuth();

  const { data, loading, error, refetch } = useQuery(GET_MY_FULL_POSTS);
  const [deletePost] = useMutation(DELETE_POST);
  const [createComment] = useMutation(CREATE_COMMENT);

  const [openedPostId, setOpenedPostId] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [commentInput, setCommentInput] = useState("");
  const nevigate = useNavigate();
  const { data: commentData, refetch: refetchComments } = useQuery(
    GET_COMMENTS,
    {
      variables: { postId: openedPostId },
      skip: !openedPostId,
    }
  );

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error.message}</p>;

  const posts = data.getMyFullPosts;

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    await deletePost({ variables: { id } });
    refetch();
  };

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
  };

  return (
    <div className="max-w-3xl mx-auto p-6 mt-20">
      <div
        className="
    fixed top-0 right-0 z-50
    bg-white dark:bg-gray-900
    border-b border-gray-200 dark:border-gray-700
    shadow-sm
  "
        style={{
          left: "256px",
          width: "calc(100% - 256px)",
        }}
      >
        <div className="px-5 py-5 flex items-center justify-between">
          <div className="w-1/3">
            <h1 className="text-xl font-bold dark:text-white">MyPosts</h1>
          </div>
        </div>
      </div>
      {posts.length === 0 && (
        <div className="text-center text-gray-500 mt-24 text-lg">
          You haven't posted anything yet.
        </div>
      )}
      {posts.length > 0 &&
        posts.map((post) => (
          <div
            key={post.id}
            className="p-4 shadow rounded bg-white dark:bg-gray-900 mb-6"
          >
            {/* HEADER */}
            <div className="flex items-center gap-3">
              <img
                src={post.user.profileUrl}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <p className="font-bold dark:text-white">{post.user.name}</p>
                <p className="text-gray-500 text-sm">{post.createdAt}</p>
              </div>
            </div>

            {/* IMAGE */}
            {post.contentURL && (
              <img src={post.contentURL} className="w-full rounded mt-4" />
            )}

            {/* TEXT */}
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
              <span className="flex items-center gap-1 dark:text-gray-300">
                <Heart size={20} /> {post.likeCount}
              </span>

              <button
                className="flex items-center gap-1 dark:text-gray-300"
                onClick={() =>
                  setOpenedPostId(openedPostId === post.id ? null : post.id)
                }
              >
                <MessageCircle size={20} /> {post.commentCount}
              </button>

              <Button
                variant="outline"
                onClick={() => nevigate(`/my-post/edit-post/${post.id}`)}
                className="flex items-center gap-2"
              >
                <Edit size={18} /> Edit
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDelete(post.id)}
              >
                <Trash2 size={18} /> Delete
              </Button>
            </div>

            {/* COMMENTS */}
            {openedPostId === post.id && (
              <div className="mt-4 bg-gray-100 dark:bg-gray-800 p-4 rounded">
                <h3 className="font-semibold dark:text-white mb-2">Comments</h3>

                {/* COMMENT LIST */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {commentData?.getComments.map((c) => (
                    <div
                      key={c.id}
                      className="bg-white dark:bg-gray-700 p-2 rounded"
                    >
                      {/* USER INFO */}
                      <div className="flex items-center gap-2 mb-1">
                        <img
                          src={c.user.profileUrl}
                          className="w-8 h-8 rounded-full"
                        />
                        <p className="text-sm font-medium dark:text-white">
                          {c.user.name}
                        </p>
                      </div>

                      {/* COMMENT TEXT */}
                      <p className="text-sm ml-10 dark:text-gray-200">
                        {c.comment}
                      </p>

                      {/* REPLY BUTTON */}
                      <button
                        onClick={() => setReplyTo(c.id)}
                        className="text-xs ml-10 text-blue-500"
                      >
                        Reply
                      </button>

                      {/* REPLIES */}
                      {c.replies.map((reply) => (
                        <div key={reply.id} className="ml-10 mt-2">
                          <div className="flex items-center gap-2 mb-1">
                            <img
                              src={reply.user.profileUrl}
                              className="w-7 h-7 rounded-full"
                            />
                            <p className="text-sm font-medium dark:text-white">
                              {reply.user.name}
                            </p>
                          </div>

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
                    placeholder={replyTo ? "Replying..." : "Write a comment..."}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="dark:bg-gray-700 dark:text-white"
                  />
                  <Button onClick={submitComment}>Post</Button>
                </div>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
