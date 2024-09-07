// app/messages/page.jsx
"use client";
import { useMemo, useState } from "react";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import { useAvatar } from "@/lib/useAvatar";
import ChatBox from "@/app/components/ChatBox";
import { useFollow } from "@/context/FollowContext";

export default function Messages() {
  const { users } = useFollow();
  const [search, setSearch] = useState("");
  const [activeChat, setActiveChat] = useState(null);

  const searchedUsers = useMemo(() => {
    return Array.isArray(users) 
      ? users.filter((user) =>
          user.username.toLowerCase().includes(search.toLowerCase())
        )
      : [];
  }, [users, search]);

  const handleUserClick = (user) => {
    setActiveChat(user);
  };

  return (
    <div className="bg-black min-h-screen text-white p-4 flex">
      {/* Left Sidebar */}
      <div className="w-1/3 bg-[#101012] p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <IoChatbubbleEllipsesOutline className="text-[#877EFF] text-3xl" />
          <h1 className="text-2xl font-semibold">Messages</h1>
        </div>
        <div className="flex items-center bg-[#202020] rounded-lg p-2 mb-4">
          <CiSearch className="text-gray-500 text-xl" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-white ml-2 w-full placeholder-gray-500"
            placeholder="Search..."
          />
        </div>
        <div className="overflow-y-auto">
          {search && searchedUsers.length > 0 ? (
            searchedUsers.map((user) => {
              const { userAvatar, avatarBgColor } = useAvatar(user.username);
              return (
                <div
                  key={user._id}
                  className="flex items-center gap-2  p-2 hover:bg-[#202020] transition-colors cursor-pointer"
                  onClick={() => handleUserClick(user)}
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
            <p className="text-slate-300">No users found</p>
          ) : null}
        </div>
      </div>

      {/* Right Chat Interface */}
      <div className="w-2/3 p-4 flex flex-col">
        {activeChat ? (
          <ChatBox user={activeChat} />
        ) : (
          <div className="text-center text-gray-500">
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
