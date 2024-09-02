// app/api/notifications/route.js
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth/next";
import dbConnect from "@/lib/mongodb";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session) {
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });
  }

  try {
    const notifications = await Notification.find({
      targetUser: session.user.id,
    })
      .populate("fromUser", "username")
      .populate("targetUser", "username")
      .populate("post", "caption")
      .sort({ createdAt: -1 });

    // console.log("Fetched notifications data:", notifications);

    return new Response(JSON.stringify(notifications), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), {
      status: 500,
    });
  }
}
