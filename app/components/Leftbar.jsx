// app/components/Leftbar.jsx
"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { GoHome } from "react-icons/go";
import { RiLogoutCircleLine } from "react-icons/ri";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { IoMdNotificationsOutline } from "react-icons/io";
import { useAvatar } from "@/lib/useAvatar";
import { database, ref, onValue, off } from "@/lib/firebase";
import Image from "next/image";
import Create from "@/public/create.svg";
import CreateW from "@/public/createW.svg";
import People from "@/public/people.svg";
import PeopleW from "@/public/peopleW.svg";
import { toast } from "sonner";

export default function Leftbar() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatCount, setChatCount] = useState(0);
  const { data: session, status } = useSession();
  const { userAvatar, avatarBgColor } = useAvatar(session?.user?.name);
  const pathname = usePathname();
  const [hoveredLink, setHoveredLink] = useState(null);

  useEffect(() => {
    if (!session) return;

    const unreadCountRef = ref(
      database,
      `notifications/${session.user.id}/unreadCount`
    );

    const handleUnreadChange = (snapshot) => {
      const count = snapshot.val() || 0;
      setUnreadCount(count);
    };

    const chatCountRef = ref(database, `messages/${session.user.id}/chatCount`);

    const handleChatCountChange = (snapshot) => {
      const countObj = snapshot.val() || {};
      const count = Object.keys(countObj).filter(
        (key) => countObj[key] > 0
      ).length;
      setChatCount(count);
    };

    onValue(unreadCountRef, handleUnreadChange);
    onValue(chatCountRef, handleChatCountChange);

    return () => {
      off(unreadCountRef, "value", handleUnreadChange);
      off(chatCountRef, "value", handleChatCountChange);
    };
  }, [session]);

  if (status === "loading") {
    return null;
  }

  if (
    pathname === "/signin" ||
    pathname === "/signup" ||
    pathname === "/messenger"
  )
    return null;

  if (status === "unauthenticated") {
    return null;
  }

  const isActive = (path) => pathname === path;

  const handleMouseEnter = (link) => {
    setHoveredLink(link);
  };

  const handleMouseLeave = () => {
    setHoveredLink(null);
  };

  const handleSignOut = () => {
    toast.promise(signOut(), {
      loading: "Signing out...",
      success: "Successfully signed out.",
      error: "Failed to sign out. Please try again.",
    });
  };

  return (
    <>
      {/* Header for small screens */}
      <header className="sm:hidden bg-liteblack text-white fixed top-0 left-0 w-full flex items-center justify-between p-4 z-50">
        <Link href="/" className="app-logo cursor-pointer">
          <Image
            src="/logo.png"
            alt="logo"
            width={80}
            height={80}
            priority={true}
            className="w-36 h-auto"
          />
        </Link>
        <Link
          href={`/profile/${session?.user?.id}`}
          className="user-avatar cursor-pointer"
        >
          <div
            className={`w-10 h-10 rounded-full text-black flex items-center justify-center text-xl font-semibold ${avatarBgColor}`}
          >
            {userAvatar}
          </div>
        </Link>
      </header>
      {/* Sidebar for large screens */}
      <div className="hidden sm:block">
        <div className="bg-liteblack text-white fixed left-0 top-0 h-screen min-w-16 sm:min-w-20 lg:min-w-64 overflow-y-auto hide-scroll flex flex-col p-4">
          <div className="mb-8">
            <Link href="/" className="app-logo cursor-pointer">
              <div className="mb-10 mt-6">
                <Image
                  src="/logo.png"
                  alt="logo"
                  width={80}
                  height={80}
                  priority={true}
                  className="w-40 h-auto"
                />
              </div>
            </Link>
            <Link
              href={`/profile/${session.user.id}`}
              className="user-avatar cursor-pointer"
            >
              <div className="user-avatar flex gap-2">
                <div
                  className={`w-14 h-14 rounded-full text-black flex items-center justify-center text-2xl font-semibold ${avatarBgColor}`}
                >
                  {userAvatar}
                </div>
                <div>
                  <p className="text-lg font-semibold">{session.user.name}</p>
                  <p className="text-sm text-slate-500">{session.user.email}</p>
                </div>
              </div>
            </Link>
          </div>
          <nav className="flex flex-col space-y-4">
            <Link
              href="/"
              className={`flex items-center gap-2 px-4 py-4 rounded-lg ${
                isActive("/") ? "bg-darkpurple" : "hover:bg-darkpurple"
              } group font-semibold`}
            >
              <GoHome
                className={`group-hover:text-white text-2xl mr-1 ${
                  isActive("/") ? "text-white" : "text-darkpurple"
                }`}
              />
              Home
            </Link>
            <Link
              href="/createPost"
              onMouseEnter={() => handleMouseEnter("createPost")}
              onMouseLeave={handleMouseLeave}
              className={`flex items-center gap-2 px-4 py-4 rounded-lg font-semibold ${
                isActive("/createPost")
                  ? "bg-darkpurple"
                  : "hover:bg-darkpurple"
              }`}
            >
              <Image
                src={Create}
                alt="create-icon"
                width={23}
                height={23}
                className={`${
                  isActive("/createPost") || hoveredLink === "createPost"
                    ? "hidden"
                    : "block"
                }`}
              />
              <Image
                src={CreateW}
                alt="create-icon-hover"
                width={23}
                height={23}
                className={`${
                  isActive("/createPost") || hoveredLink === "createPost"
                    ? "block"
                    : "hidden"
                }`}
              />
              Create Post
            </Link>
            <Link
              href="/people"
              onMouseEnter={() => handleMouseEnter("people")}
              onMouseLeave={handleMouseLeave}
              className={`flex items-center gap-2 px-4 py-4 rounded-lg font-semibold ${
                isActive("/people") ? "bg-darkpurple" : "hover:bg-darkpurple"
              }`}
            >
              <Image
                src={People}
                alt="people-icon"
                width={23}
                height={23}
                className={`${
                  isActive("/people") || hoveredLink === "people"
                    ? "hidden"
                    : "block"
                }`}
              />
              <Image
                src={PeopleW}
                alt="people-icon-hover"
                width={23}
                height={23}
                className={`${
                  isActive("/people") || hoveredLink === "people"
                    ? "block"
                    : "hidden"
                }`}
              />
              People
            </Link>
            <Link
              href="/notifications"
              className={`relative flex items-center gap-2 px-4 py-4 rounded-lg ${
                isActive("/notifications")
                  ? "bg-darkpurple"
                  : "hover:bg-darkpurple"
              } group font-semibold`}
            >
              <div className="relative">
                <IoMdNotificationsOutline
                  className={`group-hover:text-white text-2xl mr-1 ${
                    isActive("/notifications")
                      ? "text-white"
                      : "text-darkpurple"
                  }`}
                />
                {unreadCount > 0 && (
                  <span className="notify-count absolute -top-2 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                    {unreadCount}
                  </span>
                )}
              </div>
              Notifications
            </Link>
            <Link
              href="/messenger"
              className={`relative flex items-center gap-2 px-4 py-4 rounded-lg ${
                isActive("/messenger") ? "bg-darkpurple" : "hover:bg-darkpurple"
              } group font-semibold`}
            >
              <IoChatbubbleEllipsesOutline
                className={`group-hover:text-white text-2xl mr-1 ${
                  isActive("/messenger") ? "text-white" : "text-darkpurple"
                }`}
              />
              {chatCount > 0 && (
                <span className="chat-count absolute top-2 left-7 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                  {chatCount}
                </span>
              )}
              Messenger
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-4 rounded-lg w-full text-left hover:bg-darkpurple group font-semibold"
            >
              <RiLogoutCircleLine className="text-2xl text-darkpurple mr-1 group-hover:text-white" />
              Logout
            </button>
          </nav>
        </div>
      </div>

      {/* Footer for small screens */}
      <footer className="sm:hidden bg-liteblack text-white fixed bottom-0 left-0 w-full flex overflow-x-auto justify-between items-center p-2 z-50">
        <Link
          href="/"
          className={`flex flex-col items-center ${
            isActive("/") ? "bg-darkpurple" : "hover:bg-darkpurple"
          } group p-2 rounded-md`}
        >
          <GoHome
            className={`group-hover:text-white text-4xl ${
              isActive("/") ? "text-white" : "text-darkpurple"
            }`}
          />
        </Link>
        <Link
          href="/createPost"
          onMouseEnter={() => handleMouseEnter("createPost")}
          onMouseLeave={handleMouseLeave}
          className={`flex flex-col items-center p-[10px] rounded-md ${
            isActive("/createPost") ? "bg-darkpurple" : "hover:bg-darkpurple"
          }`}
        >
          <Image
            src={Create}
            alt="create-icon"
            width={32}
            height={32}
            className={`${
              isActive("/createPost") || hoveredLink === "createPost"
                ? "hidden"
                : "block"
            }`}
          />
          <Image
            src={CreateW}
            alt="create-icon-hover"
            width={32}
            height={32}
            className={`${
              isActive("/createPost") || hoveredLink === "createPost"
                ? "block"
                : "hidden"
            }`}
          />
        </Link>
        <Link
          href="/people"
          onMouseEnter={() => handleMouseEnter("people")}
          onMouseLeave={handleMouseLeave}
          className={`flex flex-col items-center p-[10px] rounded-md ${
            isActive("/people") ? "bg-darkpurple" : "hover:bg-darkpurple"
          }`}
        >
          <Image
            src={People}
            alt="people-icon"
            width={32}
            height={32}
            className={`${
              isActive("/people") || hoveredLink === "people"
                ? "hidden"
                : "block"
            }`}
          />
          <Image
            src={PeopleW}
            alt="people-icon-hover"
            width={32}
            height={32}
            className={`${
              isActive("/people") || hoveredLink === "people"
                ? "block"
                : "hidden"
            }`}
          />
        </Link>
        <Link
          href="/notifications"
          className={`relative flex flex-col items-center ${
            isActive("/notifications") ? "bg-darkpurple" : "hover:bg-darkpurple"
          } group p-2 rounded-md`}
        >
          <IoMdNotificationsOutline
            className={`group-hover:text-white text-4xl ${
              isActive("/notifications") ? "text-white" : "text-darkpurple"
            }`}
          />
          {unreadCount > 0 && (
            <span className="bubble-count absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
              {unreadCount}
            </span>
          )}
        </Link>
        <Link
          href="/messenger"
          className={`relative flex flex-col items-center ${
            isActive("/messenger") ? "bg-darkpurple" : "hover:bg-darkpurple"
          } group p-2 rounded-md`}
        >
          <IoChatbubbleEllipsesOutline
            className={`group-hover:text-white text-4xl ${
              isActive("/messenger") ? "text-white" : "text-darkpurple"
            }`}
          />
          {chatCount > 0 && (
            <span className="chat-count absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
              {chatCount}
            </span>
          )}
        </Link>
        <button
          onClick={handleSignOut}
          className="flex flex-col items-center group p-2 rounded-md hover:bg-darkpurple"
        >
          <RiLogoutCircleLine className="group-hover:text-white text-4xl text-darkpurple" />
        </button>
      </footer>
    </>
  );
}
