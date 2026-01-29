import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";

import { GET_USER_PROFILE } from "../graphql/queries/getUserProfile";
import { GET_USER_POSTS } from "../graphql/queries/getUserPosts";

import UserProfileHeader from "../components/pages/UserProfileHeader";
import UserPostsList from "../components/pages/UserPostsList";

import {
  FOLLOW_USER,
  UNFOLLOW_USER,
} from "../graphql/mutations/followMutations";

import useAuth from "../hooks/useAuth";

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: loggedInUser } = useAuth(); // ⭐ your login user

  const { data, loading, error, refetch } = useQuery(GET_USER_PROFILE, {
    variables: { userId: id },
  });

  const { data: postData, refetch: refetchPosts } = useQuery(GET_USER_POSTS, {
    variables: { userId: id },
  });

  const [followUser] = useMutation(FOLLOW_USER);
  const [unfollowUser] = useMutation(UNFOLLOW_USER);

  if (loading || !data) return <p>Loading profile...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const user = data.user;
  const postCount = postData?.getPostsByUser?.length || 0;

  // ⭐ CHECK IF THIS IS MY OWN PROFILE
  const isOwnProfile = String(loggedInUser?.id) === String(user.id);

  const toggleFollow = async () => {
    if (data.isFollowing) {
      await unfollowUser({ variables: { userId: user.id } });
    } else {
      await followUser({ variables: { userId: user.id } });
    }

    refetch();
    refetchPosts();
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <UserProfileHeader
        user={user}
        followerCount={data.followerCount}
        followingCount={data.followingCount}
        postCount={postCount}
        isFollowing={data.isFollowing}
        toggleFollow={toggleFollow}
        hideFollowButton={isOwnProfile}
      />

      <UserPostsList
        posts={postData?.getPostsByUser || []}
        refreshPosts={refetchPosts}
      />
    </div>
  );
}
