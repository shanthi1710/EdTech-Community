import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@apollo/client";

import { GET_ALL_POSTS } from "../graphql/queries/getAllPosts";
import { GET_COMMENTS } from "../graphql/queries/getComments";

import { LIKE_POST, UNLIKE_POST } from "../graphql/mutations/likeMutations";
import { CREATE_COMMENT } from "../graphql/mutations/commentMutations";

import { Button } from "@/components/ui/button";
import { Heart, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import useAuth from "../hooks/useAuth";

import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { GET_SAVED_POSTS } from "../graphql/queries/getSavedPosts";
import { SAVE_POST, UNSAVE_POST } from "../graphql/mutations/saveMutations";

import { SEARCH_POSTS } from "../graphql/queries/searchPosts";

import { Link } from "react-router-dom";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useApolloClient } from "@apollo/client";

export default function FeedPage() {
  const { user } = useAuth();

  const [cursor, setCursor] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newPostsAvailable, setNewPostsAvailable] = useState(false);

  const { data, loading, error, fetchMore, refetch } = useQuery(GET_ALL_POSTS, {
    variables: { cursor: null, limit: 5 },
    fetchPolicy: "network-only",
  });

  const [createComment] = useMutation(CREATE_COMMENT);
  const [likePost] = useMutation(LIKE_POST);
  const [unlikePost] = useMutation(UNLIKE_POST);

  const [openedPostId, setOpenedPostId] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [commentInput, setCommentInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const client = useApolloClient();
  // COMMENTS
  const { data: commentData, refetch: refetchComments } = useQuery(
    GET_COMMENTS,
    {
      variables: { postId: openedPostId },
      skip: !openedPostId,
    }
  );

  const { data: savedData, refetch: refetchSaved } = useQuery(GET_SAVED_POSTS, {
    variables: { userId: user?.id },
    skip: !user?.id,
  });

  const savedPostIds = savedData?.getSavedPosts?.map((p) => String(p.id)) || [];

  const [savePostMutation] = useMutation(SAVE_POST);
  const [unsavePostMutation] = useMutation(UNSAVE_POST);

  const toggleSave = async (postId) => {
    const isSaved = savedPostIds.includes(String(postId));

    if (isSaved) {
      await unsavePostMutation({ variables: { postId } });
    } else {
      await savePostMutation({ variables: { postId } });
    }

    refetchSaved(); // refresh saved posts
  };

  // INITIAL LOAD
  useEffect(() => {
    if (data?.getAllPosts?.posts) {
      setPosts(data.getAllPosts.posts);
      setCursor(data.getAllPosts.nextCursor);
    }
  }, [data]);

  // INFINITE SCROLL
  const handleLoadMore = async () => {
    if (!cursor) return;

    const res = await fetchMore({
      variables: { cursor, limit: 5 },
    });

    setPosts((prev) => [...prev, ...res.data.getAllPosts.posts]);
    setCursor(res.data.getAllPosts.nextCursor);
  };

  // AUTO REFRESH (check every 15 sec)
  useEffect(() => {
    const interval = setInterval(async () => {
      if (posts.length === 0) return;

      const res = await fetchMore({
        variables: { cursor: null, limit: 1 },
      });

      const newest = res.data.getAllPosts.posts[0];

      if (newest && newest.id !== posts[0].id) {
        setNewPostsAvailable(true);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [posts]);

  // LIKE / UNLIKE
  const toggleLike = async (post, liked) => {
    if (liked) {
      await unlikePost({ variables: { postId: post.id } });
    } else {
      await likePost({ variables: { postId: post.id } });
    }
    refetch();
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

  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (!value.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    const res = await client.query({
      query: SEARCH_POSTS,
      variables: { query: value },
      fetchPolicy: "network-only",
    });

    setSearchResults(res.data.searchPosts);
    setIsSearching(true);
  };

  if (loading && posts.length === 0) return <p>Loading feed...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="min-h-screen">
      <div
        className="
          fixed top-0 right-0 z-50
        bg-white dark:bg-gray-900
          border-b border-gray-200 dark:border-gray-700
          shadow-sm"
        style={{
          left: "256px",
          width: "calc(100% - 256px)", // sidebar width
        }}
      >
        <div className="px-6 py-4 flex items-center justify-between">
          {/* LEFT — Title */}
          <div className="w-1/3">
            <h1 className="text-xl font-bold dark:text-white">Feed</h1>
          </div>

          {/* CENTER — Search Bar */}
          <div className="w-1/3 flex justify-center">
            <div className="relative w-72">
              <Input
                placeholder="Search posts or users..."
                value={searchQuery}
                onChange={handleSearch}
                className="
    pl-10 pr-4 py-2 w-full rounded-xl
    bg-gray-100 dark:bg-gray-800
    border border-gray-300 dark:border-gray-700
    focus:ring-2 focus:ring-purple-500
  "
              />

              <svg
                className="w-5 h-5 absolute left-3 top-2.5 text-gray-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z"
                />
              </svg>
            </div>
          </div>

          {/* RIGHT — Spacer to balance layout */}
          <div className="w-1/3"></div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-20">
        {newPostsAvailable && (
          <div
            onClick={async () => {
              setNewPostsAvailable(false);
              await refetch();
            }}
            className="cursor-pointer bg-blue-500 text-white text-center py-2 mb-4 rounded shadow hover:bg-blue-600 transition"
          >
            New posts available — Click to refresh
          </div>
        )}

        {(isSearching ? searchResults : posts).map((post) => {
          const userLiked = post.likes.some(
            (l) => String(l.userId) === String(user.id)
          );

          return (
            <div
              key={post.id}
              className="p-4 shadow rounded bg-white dark:bg-gray-900 mb-6"
            >
              {/* USER HEADER */}
              <div className="flex items-center gap-3 cursor-pointer">
                {/* Tooltip ONLY on the avatar */}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link to={`/feed/user/${post.user.id}`}>
                        <img
                          src={post.user.profileUrl}
                          className="w-12 h-12 rounded-full"
                        />
                      </Link>
                    </TooltipTrigger>

                    <TooltipContent side="top" align="center" className="mt-2">
                      <p>View User Profile</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                {/* Username & Timestamp */}
                <Link to={`/feed/user/${post.user.id}`}>
                  <div>
                    <p className="font-bold dark:text-white">
                      {post.user.name}
                    </p>
                    <p className="text-gray-500 text-sm">
                      {new Date(post.createdAt).toLocaleString()}
                    </p>
                  </div>
                </Link>
              </div>

              {/* IMAGE */}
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
                <button
                  className={`flex items-center gap-1 ${
                    userLiked ? "text-red-500" : "dark:text-gray-300"
                  }`}
                  onClick={() => toggleLike(post, userLiked)}
                >
                  <Heart size={20} /> {post.likeCount}
                </button>

                <button
                  className="flex items-center gap-1 dark:text-gray-300"
                  onClick={() =>
                    setOpenedPostId(openedPostId === post.id ? null : post.id)
                  }
                >
                  <MessageCircle size={20} /> {post.commentCount}
                </button>
                <button
                  className="flex items-center gap-1 dark:text-gray-300"
                  onClick={() => toggleSave(post.id)}
                >
                  {savedPostIds.includes(String(post.id)) ? (
                    <FaBookmark size={20} className="text-blue-500" />
                  ) : (
                    <FaRegBookmark size={20} />
                  )}
                </button>
              </div>

              {/* COMMENTS */}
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

        {/* LOAD MORE */}
        {cursor && (
          <div className="flex justify-center mt-6">
            <Button onClick={handleLoadMore}>Load More</Button>
          </div>
        )}
      </div>
    </div>
  );
}
