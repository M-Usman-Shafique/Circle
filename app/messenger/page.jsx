// app/messenger/page.jsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import { useAvatar } from "@/lib/useAvatar";
import ChatBox from "@/app/components/ChatBox";
import { useFollow } from "@/context/FollowContext";
import { useSession } from "next-auth/react";
import { database, ref, set, onValue, off } from "@/lib/firebase";
import { SlArrowLeft } from "react-icons/sl";
import Link from "next/link";
import { PiWechatLogo } from "react-icons/pi";
import Loading from "../components/Loading";

export default function Messenger() {
  const [msgCounts, setMsgCounts] = useState(0);
  const { data: session, status } = useSession();
  const { users, loading } = useFollow();
  const [search, setSearch] = useState("");
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    if (!session) return;

    const msgCountRef = ref(database, `messages/${session.user.id}/msgCount`);

    const handleMsgCountChange = (snapshot) => {
      // Handle chatCount updates
      const count = snapshot.val() || {};
      setMsgCounts(count);
    };

    onValue(msgCountRef, handleMsgCountChange);

    return () => {
      off(msgCountRef, "value", handleMsgCountChange);
    };
  }, [session]);

  const searchedUsers = useMemo(() => {
    return Array.isArray(users)
      ? users.filter((user) =>
          user.username.toLowerCase().includes(search.toLowerCase())
        )
      : [];
  }, [users, search]);

  const handleUserClick = (user) => {
    setActiveChat(user);

    // Reset the message count for the selected user
    const userMsgCountRef = ref(
      database,
      `messages/${session.user.id}/msgCount/${user._id}`
    );
    set(userMsgCountRef, 0);

    // Update the chatCount when a conversation is viewed
    const chatCountRef = ref(
      database,
      `messages/${session.user.id}/chatCount/${user._id}`
    );
    set(chatCountRef, 0);
  };

  return (
    <div className="bg-black min-h-screen text-white flex flex-col md:flex-row">
      {/* Left Sidebar */}
      <div
        className={`${
          activeChat ? "hidden" : "block"
        } w-full min-h-screen md:w-1/3 bg-liteblack p-4 flex flex-col md:block`}
      >
        <div className="flex items-center gap-2 mb-4">
          <Link href="/">
            <SlArrowLeft className="text-sm text-slate-500" />
          </Link>
          <IoChatbubbleEllipsesOutline className="text-darkpurple text-3xl" />
          <h1 className="text-2xl font-semibold">Messenger</h1>
        </div>
        <div className="flex items-center bg-blackover rounded-lg p-2 mb-4">
          <CiSearch className="text-gray-500 text-xl" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-white ml-2 w-full placeholder-gray-500"
            placeholder="Search..."
          />
        </div>
        <div className="">
          {loading ? (
            <div className="flex justify-center items-center">
              <Loading />
            </div>
          ) : searchedUsers.length > 0 ? (
            searchedUsers.map((user) => {
              const { userAvatar, avatarBgColor } = useAvatar(user.username);
              const userMsgCount = msgCounts[user._id] || 0;
              return (
                <div
                  key={user._id}
                  className={`user-card relative flex items-center gap-2 p-3 rounded cursor-pointer transition-colors mb-1
                  ${
                    activeChat?._id === user._id
                      ? "bg-blackover"
                      : "hover:bg-blackover"
                  }`}
                  onClick={() => handleUserClick(user)}
                >
                  <div
                    className={`w-12 h-12 md:w-10 md:h-10 flex items-center justify-center rounded-full text-black font-semibold text-lg ${avatarBgColor}`}
                  >
                    {userAvatar}
                  </div>
                  <div className="flex flex-col">
                    <p className="text-lg md:text-sm font-semibold">
                      {user.username}
                    </p>
                    <p className="text-sm md:text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>
                  {userMsgCount > 0 && (
                    <span className="msg-count absolute top-1 left-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                      {userMsgCount}
                    </span>
                  )}
                </div>
              );
            })
          ) : search ? (
            <p className="text-slate-300">No users found</p>
          ) : null}
        </div>
      </div>

      {/* Right Chat Interface */}
      <div
        className={`${
          activeChat ? "block w-full" : "hidden"
        } md:block md:w-2/3 h-screen flex flex-col`}
      >
        {activeChat ? (
          <ChatBox user={activeChat} handleBack={() => setActiveChat(null)} />
        ) : (
          <div className="flex flex-col justify-center items-center h-full text-gray-500 opacity-60">
            <PiWechatLogo className="text-7xl text-slate-600" />
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
