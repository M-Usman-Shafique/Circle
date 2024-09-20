// app/people/page.jsx
"use client";
import { useFollow } from "@/context/FollowContext";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import Loading from "../components/Loading";
import { useAvatar } from "@/lib/useAvatar";
import { useState, useEffect } from "react";

export default function People() {
  const { data: session } = useSession();
  const [usersFetched, setUsersFetched] = useState(false);
  const { loading, loadingBtn, users, handleFollow } = useFollow(
    session?.user.id
  );

  useEffect(() => {
    if (!loading && Array.isArray(users)) {
      setUsersFetched(true);
    }
  }, [loading, users]);

  return (
    <div className="my-10 md:my-0 py-8">
      <div className="flex items-center justify-center md:justify-start gap-2 mb-5">
        <Image
          src="/people.svg"
          alt="people"
          width={28}
          height={28}
          priority={true}
        />
        <h1 className="text-2xl font-bold">All Users</h1>
      </div>
      {loading ? (
        <div className="flex justify-center items-center h-[70vh] w-full">
          <Loading />
        </div>
      ) : (
        <div className="flex flex-wrap justify-center md:justify-start gap-5">
          {Array.isArray(users) && users.length > 0
            ? users.map((user) => {
                const { userAvatar, avatarBgColor } = useAvatar(user.username);

                return (
                  <Link href={`/profile/${user._id}`} key={user._id}>
                    <div className="user-card flex flex-col items-center px-16 py-4 border border-gray-700 rounded-2xl shadow-lg space-y-4">
                      <div
                        className={`w-14 h-14 flex items-center justify-center rounded-full text-3xl text-black ${avatarBgColor}`}
                      >
                        {userAvatar}
                      </div>
                      <div className="flex flex-col justify-center items-center">
                        <div className="text-lg font-semibold">
                          {user.username}
                        </div>
                        <div className="text-gray-400 text-sm">
                          {user.email}
                        </div>
                      </div>
                      {session && session.user.id !== user._id && (
                        <button
                          onClick={(e) => handleFollow(user._id, e)}
                          disabled={loadingBtn[user._id]}
                          className={`${
                            user.isFollowing
                              ? "border border-slate-600 bg-transparent"
                              : "bg-darkpurple text-white"
                          } ${
                            loadingBtn[user._id]
                              ? "relative cursor-not-allowed text-transparent border-transparent bg-transparent"
                              : "cursor-pointer"
                          } px-6 py-2 rounded-md text-sm font-semibold mt-2 text-white relative`}
                          style={{ height: "40px", minWidth: "90px" }}
                        >
                          {loadingBtn[user._id] ? (
                            <div className="loader border-2 border-t-transparent border-white w-5 h-5 rounded-full animate-spin absolute inset-0 m-auto"></div>
                          ) : user.isFollowing ? (
                            "Unfollow"
                          ) : (
                            "Follow"
                          )}
                        </button>
                      )}
                    </div>
                  </Link>
                );
              })
            : usersFetched && <p>No users found.</p>}
        </div>
      )}
    </div>
  );
}
