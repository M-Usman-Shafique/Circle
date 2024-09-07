// app/components/Rightbar.jsx
"use client";
import { useFollow } from "@/context/FollowContext";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAvatar } from "@/lib/useAvatar";

export default function Rightbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { loading, loadingBtn, users, handleFollow } = useFollow(
    session?.user.id
  );

  if (pathname === "/signin" || pathname === "/signup") return null;
  // if (pathname === "/signin" || pathname === "/signup" || pathname === "/messages") return null;

  const followingUsers = Array.isArray(users) ? users.filter((user) => user.isFollowing) : [];


  if (loading) {
    return null;
  }

  return (
    <div className="hidden lg:block bg-[#09090A] overflow-y-auto fixed right-0 top-0 min-h-screen min-w-64 p-4 mt-6">
      <div className="flex flex-col gap-4 items-center justify-center">
        <h1 className="text-xl font-bold">Following</h1>
        {followingUsers.length === 0 ? (
          <p className="text-gray-500">You're not following anyone.</p>
        ) : (
          followingUsers.map((user) => {
            const { userAvatar, avatarBgColor } = useAvatar(user.username);
            return (
              <Link
                href={`/profile/${user._id}`}
                key={user._id}
                className="w-full"
              >
                <div className="user-card px-4 py-6 bg-black border border-gray-700 rounded-2xl shadow-lg flex flex-col items-center space-y-2">
                  <div
                    className={`w-14 h-14 flex items-center justify-center rounded-full text-3xl text-black ${avatarBgColor}`}
                  >
                    {userAvatar}
                  </div>
                  <div className="flex flex-col justify-center items-center">
                    <div className="text-lg font-semibold">{user.username}</div>
                    <div className="text-gray-400 text-sm">{user.email}</div>
                  </div>
                  {session && session.user.id !== user._id && (
                    <button
                      onClick={(e) => handleFollow(user._id, e)}
                      disabled={loadingBtn}
                      className={`${
                        user.isFollowing
                          ? "border border-slate-600"
                          : "bg-[#877EFF]"
                      } px-5 py-2 rounded-md text-sm font-semibold mt-2 text-white`}
                    >
                      {user.isFollowing ? "Unfollow" : "Follow"}
                    </button>
                  )}
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
