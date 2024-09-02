// app/api/users/[userId]/following/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(req, { params }) {
  await dbConnect();

  const { userId } = params;

  try {
    const user = await User.findById(userId).populate('following').lean();
    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const followingUsers = Array.isArray(user.following)
    ? user.following.map((followingUser) => ({
        _id: followingUser._id.toString(),
        username: followingUser.username,
        email: followingUser.email,
      }))
    : [];

    return NextResponse.json(followingUsers);
  } catch (error) {
    console.error('Error fetching following users:', error.message);
    return NextResponse.json({ success: false, message: 'Failed to fetch following users' }, { status: 500 });
  }
}
