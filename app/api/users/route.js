// app/api/users/route.js
import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import User from '../../../models/User';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET() {
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const users = await User.find({ _id: { $ne: userId } }, 'username email followers').lean();

    const usersWithFollowingStatus = users.map(user => ({
      ...user,
      isFollowing: user.followers.map(follower => follower._id.toString()).includes(userId.toString())
    }));

    return NextResponse.json(usersWithFollowingStatus);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching users' }, { status: 500 });
  }
}
