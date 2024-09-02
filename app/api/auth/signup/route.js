// app/api/auth/signup/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const { email, username, password } = await request.json();
    await dbConnect();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = new User({ email, username, password: hashedPassword });
    await newUser.save();

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Error in sign-up process:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
