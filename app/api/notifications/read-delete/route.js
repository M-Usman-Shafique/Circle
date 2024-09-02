// app/api/notifications/read-delete/route.js
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth/next";
import dbConnect from "@/lib/mongodb";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PATCH(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ success: false }), { status: 401 });
  }

  try {
    await Notification.updateMany(
      { targetUser: session.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false }), { status: 500 });
  }
}

export async function DELETE(req) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ success: false }), { status: 401 });
  }

  try {
    await Notification.deleteMany({ targetUser: session.user.id });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false }), { status: 500 });
  }
}
