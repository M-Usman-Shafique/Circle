// app/profile/[userId]/page.jsx
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PostCard from "@/app/components/PostCard";
import { useSession } from "next-auth/react";
import Loading from "@/app/components/Loading";
import Link from "next/link";
import { useFollow } from "@/context/FollowContext";
import Image from "next/image";
import { useAvatar } from "@/lib/useAvatar";

export default function Profile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const { data: session } = useSession();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { users, fetchUsers } = useFollow();
  const { userAvatar, avatarBgColor } = user
    ? useAvatar(user.username)
    : { userAvatar: null, avatarBgColor: "" };

  useEffect(() => {
    if (!userId) return;

    const fetchUserDetails = async () => {
      try {
        const response = await fetch(`/api/users/${userId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch user details");
        }
        const data = await response.json();
        setUser(data.user);
        setIsFollowing(data.isFollowing);
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    };

    const fetchUserPosts = async () => {
      try {
        const response = await fetch(`/api/posts/profile?userId=${userId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch user posts");
        }
        const data = await response.json();
        setPosts(data.posts);
      } catch (error) {
        console.error("Error fetching user posts:", error);
      }
    };

    fetchUserDetails();
    fetchUserPosts();
  }, [userId, users]);

  const handleFollowClick = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "PATCH",
      });

      if (response.ok) {
        const data = await response.json();
        setIsFollowing(data.isFollowing);
        fetchUsers();
      } else {
        console.error("Failed to follow/unfollow user");
      }
    } catch (error) {
      console.error("Error following/unfollowing user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditPost = (postId) => {
    router.push(`/posts/${postId}/editPost`);
  };

  const handleDeletePost = async (postId) => {
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setPosts(posts.filter((post) => post._id !== postId));
      } else {
        console.error("Failed to delete the post");
      }
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };

  const handleLikePost = async (postId, liked) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "PATCH",
      });

      if (res.ok) {
        const data = await res.json();
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === postId
              ? { ...post, likeCount: data.likeCount, liked: !liked }
              : post
          )
        );
      } else {
        console.error("Failed to like the post");
      }
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };

  const handleFetchComments = async (postId) => {
    try {
      const res = await fetch(`/api/posts/${postId}/comment`);
      const data = await res.json();
      if (data.success) {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === postId ? { ...post, comments: data.comments } : post
          )
        );
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-[100vh] w-full">
        <Loading />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 gap-10 py-10 px-5 md:p-14 w-full h-full my-10 md:my-0">
      <div className="flex flex-col gap-8 relative max-w-5xl w-full">
        <div className="flex flex-col lg:flex-row items-center flex-1 gap-7">
          <div
            className={`w-28 h-28 md:w-32 md:h-32 rounded-full flex items-center justify-center text-7xl text-black ${avatarBgColor}`}
          >
            {userAvatar}
          </div>
          <div className="flex flex-col flex-1 justify-between md:mt-2">
            <div className="flex justify-center lg:justify-start gap-8 md:gap-28">
              <div>
                <h1 className="text-center xl:text-left text-3xl md:text-4xl font-semibold w-full">
                  {user.username}
                </h1>
                <p className="text-center xl:text-left text-lg text-slate-500">
                  {user.email}
                </p>
              </div>
              <div>
                {session && session.user.id !== userId ? (
                  <button
                    onClick={handleFollowClick}
                    disabled={loading}
                    className={`${
                      isFollowing
                        ? "border border-slate-600"
                        : "bg-darkpurple text-white"
                    } ${
                      loading
                        ? "relative cursor-not-allowed text-transparent border-transparent bg-transparent"
                        : "cursor-pointer"
                    } px-6 py-2 rounded-md text-lg font-semibold text-white relative`}
                    style={{ height: "45px", minWidth: "110px" }}
                  >
                    {loading ? (
                      <div className="loader border-2 border-t-transparent border-white w-5 h-5 rounded-full animate-spin absolute inset-0 m-auto"></div>
                    ) : isFollowing ? (
                      "Unfollow"
                    ) : (
                      "Follow"
                    )}
                  </button>
                ) : (
                  <Link
                    href="#"
                    className="flex justify-center items-center h-12 bg-[#1F1F22] px-5 text-light-1 flex-center gap-2 rounded-lg"
                  >
                    <Image src="/edit.svg" alt="edit" width={20} height={20} />
                    <p className="flex whitespace-nowrap small-medium">
                      Edit Profile
                    </p>
                  </Link>
                )}
              </div>
            </div>
            <div className="flex gap-10 mt-6 items-center justify-center lg:justify-start flex-wrap">
              <div>
                <span className="text-xl text-darkpurple font-bold mr-1">
                  {posts.length}
                </span>
                <span className="font-medium text-lg">Posts</span>
              </div>
              <div>
                <span className="text-xl text-darkpurple font-bold mr-1">
                  {user.followers.length}
                </span>
                <span className="font-medium text-lg">Followers</span>
              </div>
              <div>
                <span className="text-xl text-darkpurple font-bold mr-1">
                  {user.following.length}
                </span>
                <span className="font-medium text-lg">Following</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full max-w-5xl space-y-6">
        {user &&
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              session={session}
              onEdit={handleEditPost}
              onDelete={handleDeletePost}
              onLike={handleLikePost}
              onFetchComments={handleFetchComments}
            />
          ))}
      </div>
    </div>
  );
}
