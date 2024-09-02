// app/api/posts/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Post from "@/models/Post";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import cloudinary from "@/lib/cloudinary";
import User from "@/models/User";

export async function GET() {
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    const userId = session ? session.user.id : null;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User not authenticated" },
        { status: 401 }
      );
    }

    // Get the list of users that the logged-in user follows
    const user = await User.findById(userId).select("following").lean();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const followingUserIds = user.following
      ? user.following.map((id) => id.toString())
      : [];

    // Fetch posts only from the users that the logged-in user follows
    const posts = await Post.find({
      $or: [{ user: { $in: followingUserIds } }, { user: userId }],
    })
      .populate("user")
      .sort({ createdAt: -1 })
      .lean();

      if (posts.length === 0) {
        console.log("No posts found");
      }

    const postsWithLikedStatus = posts.map((post) => {
      const liked = post.likes.some((like) => like.toString() === userId);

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

export async function POST(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized", success: false },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const caption = formData.get("caption")?.trim() || "";
    const files = formData.getAll("files");

    let imageUrls = [];
    if (files.length > 0) {
      imageUrls = await Promise.all(
        files.map(async (file) => {
          const buffer = await file.arrayBuffer();
          const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
              {
                resource_type: "image",
              },
              (error, result) => {
                if (error) {
                  reject(new Error("Failed to upload image to Cloudinary"));
                } else {
                  resolve({
                    url: result.secure_url,
                    public_id: result.public_id, // Include public_id
                  });
                }
              }
            );
            uploadStream.end(Buffer.from(buffer));
          });

          return result;
        })
      );
    }

    // Handle case where neither caption nor images are provided
    if (caption === "" && imageUrls.length === 0) {
      return NextResponse.json(
        {
          message: "Either a caption or at least one image is required.",
          success: false,
        },
        { status: 400 }
      );
    }

    const newPost = new Post({
      caption: caption || undefined,
      images: imageUrls, // Store URLs and public_ids as objects in the array
      user: session.user.id,
    });

    await newPost.save();

    return NextResponse.json({
      result: "Post successfully uploaded to MongoDB.",
      success: true,
    });
  } catch (error) {
    console.error("Error in POST handler:", error.message);
    return NextResponse.json(
      { message: "Something went wrong", error: error.message },
      { status: 500 }
    );
  }
}
