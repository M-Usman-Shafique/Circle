// app/api/posts/[postId]/comment/[commentId]/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Post from "@/models/Post";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { database, ref, set, remove } from "@/lib/firebase";

export async function PUT(req, { params }) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized", success: false },
      { status: 401 }
    );
  }

  try {
    const { commentId } = params;
    const { text } = await req.json();

    if (!commentId || !text.trim()) {
      return NextResponse.json(
        { message: "Comment ID and text are required", success: false },
        { status: 400 }
      );
    }

    const updatedComment = await Comment.findByIdAndUpdate(
      commentId,
      { text: text.trim() },
      { new: true }
    );

    if (!updatedComment) {
      return NextResponse.json(
        { message: "Comment not found", success: false },
        { status: 404 }
      );
    }

    // Update the comment in Firebase
    const commentRef = ref(
      database,
      `posts/${updatedComment.post}/comments/${updatedComment._id}`
    );
    await set(commentRef, {
      id: updatedComment._id.toString(),
      text: updatedComment.text,
      user: {
        id: updatedComment.user.toString(),
        username: session.user.name,
      },
      createdAt: updatedComment.createdAt.toISOString(),
    });

    return NextResponse.json({
      result: "Comment updated successfully.",
      success: true,
      comment: updatedComment,
    });
  } catch (error) {
    console.error("Error in PUT handler:", error);
    return NextResponse.json(
      { message: "Something went wrong", error },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized", success: false },
      { status: 401 }
    );
  }

  try {
    const { commentId } = params;

    if (!commentId) {
      return NextResponse.json(
        { message: "Comment ID is required", success: false },
        { status: 400 }
      );
    }

    const deletedComment = await Comment.findByIdAndDelete(commentId);

    if (!deletedComment) {
      return NextResponse.json(
        { message: "Comment not found", success: false },
        { status: 404 }
      );
    }

    // Remove the comment from the associated post
    await Post.findByIdAndUpdate(deletedComment.post, {
      $pull: { comments: deletedComment._id },
    });

    // Remove the comment from Firebase
    const commentRef = ref(
      database,
      `posts/${deletedComment.post}/comments/${deletedComment._id}`
    );
    await remove(commentRef);

    return NextResponse.json({
      result: "Comment deleted successfully.",
      success: true,
    });
  } catch (error) {
    console.error("Error in DELETE handler:", error);
    return NextResponse.json(
      { message: "Something went wrong", error },
      { status: 500 }
    );
  }
}
