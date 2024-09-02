// app/api/users/[userId]/follow/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";
import Notification from "@/models/Notification";
import { database, ref, get, set } from "@/lib/firebase";

export async function PATCH(req, { params }) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const userId = session.user.id;
  const { userId: followUserId } = params;

  try {
    const user = await User.findById(userId);
    const followUser = await User.findById(followUserId);

    if (!user || !followUser) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const isFollowing = user.following.includes(followUserId);
    if (isFollowing) {
      // Unfollow
      user.following = user.following.filter(
        (id) => id.toString() !== followUserId
      );
      followUser.followers = followUser.followers.filter(
        (id) => id.toString() !== userId
      );
      user.followingCount--;
      followUser.followerCount--;
    } else {
      // Follow
      user.following.push(followUserId);
      followUser.followers.push(userId);
      user.followingCount++;
      followUser.followerCount++;

      const notification = new Notification({
        type: "follow",
        targetUser: followUserId,
        fromUser: userId,
        isRead: false,
        message: `${session.user.name} started following you.`,
      });
      await notification.save();

      // Update unreadCount in Firebase Realtime Database
      const notificationRef = ref(
        database,
        `notifications/${followUserId}/unreadCount`
      );
      const snapshot = await get(notificationRef);
      const currentCount = snapshot.exists() ? snapshot.val() : 0;
      await set(notificationRef, currentCount + 1); // Increment unreadCount by 1
    }

    await user.save();
    await followUser.save();

    return NextResponse.json({ success: true, isFollowing: !isFollowing });
  } catch (error) {
    console.error("Error following/unfollowing user:", error.message);
    return NextResponse.json(
      { success: false, message: "Failed to follow/unfollow user" },
      { status: 500 }
    );
  }
}
