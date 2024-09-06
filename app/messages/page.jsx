"use client";
import { useFollow } from "@/context/FollowContext";
import { useState, useMemo } from "react";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import { useAvatar } from "@/lib/useAvatar";

export default function Messages() {
  const { users } = useFollow();
  const [search, setSearch] = useState("");

  const searchedUsers = useMemo(() => {
    return users.filter((user) =>
      user.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  return (
    <div className="bg-black min-h-screen text-white p-4">
      <div className="flex items-center gap-2 mb-4">
        <IoChatbubbleEllipsesOutline className="text-[#877EFF] text-3xl" />
        <h1 className="text-2xl font-semibold">Messages</h1>
      </div>
      <div className="flex items-center bg-[#101012] rounded-lg p-2 mb-4">
        <CiSearch className="text-gray-500 text-xl" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent outline-none text-white ml-2 w-full placeholder-gray-500"
          placeholder="Search..."
        />
      </div>
      <div>
        {search && searchedUsers.length > 0 ? (
          searchedUsers.map((user) => {
            const { userAvatar, avatarBgColor } = useAvatar(user.username);
            return (
              <div
                key={user._id}
                className="flex items-center gap-2 bg-gray-800 p-2 hover:bg-gray-700 transition-colors"
              >
                <div
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-black font-semibold text-lg ${avatarBgColor}`}
                >
                  {userAvatar}
                </div>
                {user.username}
              </div>
            );
          })
        ) : search ? (
          <p className="text-slate-500">No users found</p>
        ) : null}
      </div>
    </div>
  );
}
