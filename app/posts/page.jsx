// app/posts/page.jsx
"use client";
import { useEffect, useState } from "react";
import Loading from "@/app/components/Loading";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import PostCard from "@/app/components/PostCard";
import { GoHome } from "react-icons/go";

export default function Posts() {
  const { data: session } = useSession();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchComments = async (postId) => {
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

  useEffect(() => {
    const getPosts = async () => {
      setLoading(true);
      try {
        let result = await fetch("/api/posts");
        result = await result.json();
        if (result.success) {
          setPosts(result.posts);
          result.posts.forEach((post) => fetchComments(post._id));
        } else {
          console.error("Failed to fetch posts");
        }
      } catch (error) {
        console.error("An error occurred:", error);
      } finally {
        setLoading(false);
      }
    };

    getPosts();
  }, []);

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

   return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 my-12 md:my-5">
        <div className="space-y-6">
          <h1 className="flex items-center gap-1 text-2xl md:text-3xl font-bold mb-4">
            <GoHome className="text-[#877EFF] text-3xl md:text-4xl"/>Home Feed
          </h1>
          {loading ? (
            <div className="flex justify-center items-center min-h-[60vh] w-full">
              <Loading />
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                session={session}
                onEdit={handleEditPost}
                onDelete={handleDeletePost}
                onLike={handleLikePost}
                onFetchComments={fetchComments}
              />
            ))
          )}
        </div>
      </div>
  );
}