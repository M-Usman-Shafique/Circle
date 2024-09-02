// app/api/users/[userId]/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req, { params }) {
  await dbConnect();

  const { userId } = params;

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const currentUserId = session.user.id;
    const user = await User.findById(userId).populate('followers following');

    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

  const isFollowing = user.followers.some(follower => follower._id.toString() === currentUserId.toString());

    return NextResponse.json({ success: true, user, isFollowing });
  } catch (error) {
    console.error('Error fetching user details:', error.message);
    return NextResponse.json({ success: false, message: 'Failed to fetch user details' }, { status: 500 });
  }
}
