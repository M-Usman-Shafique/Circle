// app/api/posts/[postId]/comment/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Post from "@/models/Post";
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { database, ref, get, set, onValue } from "@/lib/firebase";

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
    const { postId, text } = await req.json();

    if (!postId || !text.trim()) {
      return NextResponse.json(
        { message: "Post ID and text are required", success: false },
        { status: 400 }
      );
    }

    const newComment = new Comment({
      text: text.trim(),
      user: session.user.id,
      post: postId,
    });

    await newComment.save();

    await Post.findByIdAndUpdate(postId, {
      $push: { comments: newComment._id },
    });

    const post = await Post.findById(postId);

    // Push the comment to Firebase Realtime Database
    const commentRef = ref(
      database,
      `posts/${postId}/comments/${newComment._id}`
    );

    const commentIdString = newComment._id.toString();
    await set(commentRef, {
      _id: commentIdString,
      id: commentIdString,
      text: newComment.text,
      user: {
        id: session.user.id,
        username: session.user.name,
      },
      createdAt: newComment.createdAt.toISOString(),
    });

    if (session.user.id !== post.user.toString()) {
      const notification = new Notification({
        type: "comment",
        targetUser: post.user,
        fromUser: session.user.id,
        post: postId,
        message: `${session.user.name} commented on your post`,
      });

      // console.log("Notification to be saved:", notification);

      await notification.save();

      const notificationRef = ref(
        database,
        `notifications/${post.user}/unreadCount`
      );
      const snapshot = await get(notificationRef);

      const currentCount = snapshot.exists() ? snapshot.val() : 0;
      await set(notificationRef, currentCount + 1);

      // Push notification to Firebase Realtime Database
      // const notificationDataRef = ref(
      //   database,
      //   `notifications/${post.user}/messages/${notification._id}`
      // );
      // await set(notificationDataRef, {
      //   id: notification._id,
      //   type: notification.type,
      //   message: notification.message,
      //   fromUser: session.user.name,
      //   postId: postId,
      //   createdAt: notification.createdAt.toISOString(),
      // });
    }

    return NextResponse.json({
      result: "Comment added successfully.",
      success: true,
      comment: newComment,
    });
  } catch (error) {
    console.error("Error in POST handler:", error);
    return NextResponse.json(
      { message: "Something went wrong", error },
      { status: 500 }
    );
  }
}

export async function GET(req, { params }) {
  await dbConnect();

  try {
    const { postId } = params;

    if (!postId) {
      return NextResponse.json(
        { message: "Post ID is required", success: false },
        { status: 400 }
      );
    }

    const comments = await Comment.find({ post: postId })
      .populate("user")
      .lean();

    return NextResponse.json({ success: true, comments });
  } catch (error) {
    console.error("Error fetching comments:", error.message);
    return NextResponse.json(
      { message: "Failed to fetch comments", error: error.message },
      { status: 500 }
    );
  }
}
