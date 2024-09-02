// app/api/posts/profile/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Post from "@/models/Post";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(request) {
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    const userId = session ? session.user.id : null;
    const url = new URL(request.url);
    const profileUserId = url.searchParams.get('userId');

    if (!profileUserId) {
      return NextResponse.json(
        { success: false, message: "User ID not provided" },
        { status: 400 }
      );
    }

    // Fetch all posts of the user whose profile is being viewed
    const posts = await Post.find({ user: profileUserId })
      .populate("user")
      .sort({ createdAt: -1 })
      .lean();

    const postsWithLikedStatus = posts.map((post) => {
      const liked = userId && post.likes.some((like) => like.toString() === userId);
      return {
        ...post,
        images: post.images.map((image) => ({
          ...image,
          url: image.url,
        })),
        liked,
      };
    });

    return NextResponse.json({
      success: true,
      posts: JSON.parse(JSON.stringify(postsWithLikedStatus)),
    });
  } catch (error) {
    console.error("Error fetching posts:", error.message);
    return NextResponse.json(
      { message: "Failed to fetch posts", error: error.message },
      { status: 500 }
    );
  }
}
