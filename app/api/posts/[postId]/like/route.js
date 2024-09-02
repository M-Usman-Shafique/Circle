// app/api/posts/[postId]/like/route.js
import Post from "@/models/Post";
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth/next";
import dbConnect from "@/lib/mongodb";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { database, ref, get, set } from "@/lib/firebase";

export async function PATCH(req, { params }) {
  const { postId } = params;

  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(
        JSON.stringify({ success: false, message: "Unauthorized" }),
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const post = await Post.findById(postId);

    if (!post) {
      return new Response(
        JSON.stringify({ success: false, message: "Post not found" }),
        { status: 404 }
      );
    }

    const isLiked = post.likes.some((like) => like.toString() === userId);

    const updatedPost = await Post.findOneAndUpdate(
      { _id: postId },
      isLiked
        ? { $pull: { likes: userId }, $inc: { likeCount: -1 } }
        : { $addToSet: { likes: userId }, $inc: { likeCount: 1 } },
      { new: true }
    );

    if (!isLiked && userId !== post.user.toString()) {
      const notification = new Notification({
        type: "like",
        targetUser: post.user,
        fromUser: userId,
        post: postId,
        message: `${session.user.name} liked your post.`,
      });
      await notification.save();

      // Update unreadCount in Firebase Realtime Database
      const notificationRef = ref(
        database,
        `notifications/${post.user}/unreadCount`
      );
      const snapshot = await get(notificationRef);
      
      const currentCount = snapshot.exists() ? snapshot.val() : 0;
      await set(notificationRef, currentCount + 1); // Increment unreadCount by 1
    }

    return new Response(
      JSON.stringify({ success: true, likeCount: updatedPost.likeCount }),
      { status: 200 }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500 }
    );
  }
}
