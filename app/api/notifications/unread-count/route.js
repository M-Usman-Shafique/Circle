// app/api/notifications/unread-count/route.js
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth/next";
import dbConnect from "@/lib/mongodb";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session) {
    return new Response(JSON.stringify({ unreadCount: 0 }), { status: 401 });
  }

  try {
    const unreadCount = await Notification.countDocuments({
      targetUser: session.user.id,
      isRead: false,
    });

    return new Response(JSON.stringify({ unreadCount }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ unreadCount: 0 }), { status: 500 });
  }
}
