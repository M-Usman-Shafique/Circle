// app/api/posts/[postId]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Post from "@/models/Post";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import cloudinary from "@/lib/cloudinary";
import Comment from "@/models/Comment"; 
import { database, ref, remove } from "@/lib/firebase";

export async function GET(req) {
  await dbConnect();

  try {
    const postId = req.nextUrl.pathname.split("/").pop();

    if (!postId || postId.length !== 24) {
      return NextResponse.json({ message: "Invalid post ID" }, { status: 400 });
    }

    // Fetch the post from the database
    const post = await Post.findById(postId).lean();

    if (!post) {
      return NextResponse.json({ message: "Post not found" }, { status: 404 });
    }

    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch post", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const postId = req.nextUrl.pathname.split("/").pop();

    if (!postId || postId.length !== 24) {
      return NextResponse.json({ message: "Invalid post ID" }, { status: 400 });
    }

    const post = await Post.findOne({ _id: postId, user: session.user.id });

    if (!post) {
      return NextResponse.json(
        { message: "Post not found or not authorized" },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const caption = formData.get("caption")?.trim() || "";
    const files = formData.getAll("files");
    const currentImages = JSON.parse(formData.get("currentImages") || "[]");

    // Delete old images from Cloudinary that are not in currentImages
    for (const image of post.images) {
      if (!currentImages.some((img) => img.public_id === image.public_id)) {
        await cloudinary.uploader.destroy(image.public_id);
      }
    }

    // Upload new images to Cloudinary
    let newImageUrls = [];
    if (files.length > 0) {
      newImageUrls = await Promise.all(
        files.map(async (file) => {
          const buffer = await file.arrayBuffer();
          const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
              { resource_type: "image" },
              (error, result) => {
                if (error) {
                  reject(new Error("Failed to upload image to Cloudinary"));
                } else {
                  resolve({
                    url: result.secure_url,
                    public_id: result.public_id,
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

    // Combine currentImages with newImageUrls
    const updatedImages = [...currentImages, ...newImageUrls];

    // Update post in MongoDB
    post.caption = caption || undefined;
    post.images = updatedImages;

    await post.save();

    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    console.error("Error updating post:", error);
    return NextResponse.json(
      { message: "Failed to update post", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    // Extract post ID from the URL
    const postId = req.nextUrl.pathname.split("/").pop();

    // Ensure postId is valid
    if (!postId || postId.length !== 24) {
      return NextResponse.json({ message: "Invalid post ID" }, { status: 400 });
    }

    // Find the post to ensure it belongs to the user
    const post = await Post.findOne({ _id: postId, user: session.user.id });

    if (!post) {
      return NextResponse.json(
        { message: "Post not found or not authorized" },
        { status: 404 }
      );
    }

        // Delete comments from MongoDB and Firebase
        if (post.comments && post.comments.length > 0) {
          // Delete comments from MongoDB
          await Comment.deleteMany({ _id: { $in: post.comments } });
    
          // Delete comments from Firebase
          const commentsRef = ref(database, `posts/${postId}/comments`);
          await remove(commentsRef);
        }

    // Delete images from Cloudinary
    if (post.images && post.images.length > 0) {
      for (const image of post.images) {
        if (image.public_id) {
          await cloudinary.uploader.destroy(image.public_id);
        }
      }
    }

    // Delete post from Database
    const result = await Post.deleteOne({ _id: postId });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "Post deletion failed" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Post and associated images deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting post:", error.message);
    return NextResponse.json(
      { message: "Failed to delete post", error: error.message },
      { status: 500 }
    );
  }
}
