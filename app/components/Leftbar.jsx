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
import { getAvatarBgColor } from "@/lib/Avatar";
import { database, ref, onValue, off } from "@/lib/firebase";
import Image from "next/image";
import Loading from "./Loading";

export default function Leftbar() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { data: session, status } = useSession();
  const [hoveredLink, setHoveredLink] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!session) return;

    const unreadCountRef = ref(
      database,
      `notifications/${session.user.id}/unreadCount`
    );

    // Listen for real-time updates from Firebase
    const handleValueChange = (snapshot) => {
      const count = snapshot.val() || 0;
      setUnreadCount(count);
    };

    onValue(unreadCountRef, handleValueChange);

    return () => {
      // Clean up the listener when the component unmounts
      off(unreadCountRef, "value", handleValueChange); // Correct usage of off function
    };
  }, [session]);

  if (status === "loading") {
    return <Loading />;
  }

  if (pathname === "/signin" || pathname === "/signup") return null;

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
    signOut({ callbackUrl: "/signin" });
  };

  const userAvatar = session.user.name
    ? session.user.name.charAt(0).toUpperCase()
    : "?";

  return (
    <div className="hidden lg:block">
    <div className="bg-[#09090A] text-white fixed left-0 top-0 h-screen min-w-16 sm:min-w-20 lg:min-w-64 overflow-y-auto hide-scroll flex flex-col p-4">
      <div className="mb-8">
        <Link href="/" className="cursor-pointer">
          <div className="mb-10 mt-6">
            <img src="/logo.png" alt="logo" className="w-[170px] h-auto" />
          </div>
        </Link>
        <Link href={`/profile/${session.user.id}`} className="cursor-pointer">
          <div className="user-avatar flex gap-2">
            <div
              className={`w-12 h-12 rounded-full text-black flex items-center justify-center text-2xl font-semibold ${getAvatarBgColor(
                userAvatar
              )}`}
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
            isActive("/") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group font-semibold`}
        >
          <GoHome
            className={`group-hover:text-white text-2xl mr-1 ${
              isActive("/") ? "text-white" : "text-[#877EFF]"
            }`}
          />
          Home
        </Link>
        <Link
          href="/createPost"
          onMouseEnter={() => handleMouseEnter("createPost")}
          onMouseLeave={handleMouseLeave}
          className={`flex items-center gap-2 px-4 py-4 rounded-lg font-semibold ${
            isActive("/createPost") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          }`}
        >
          <Image
            src={
              isActive("/createPost") || hoveredLink === "createPost"
                ? "/createW.svg"
                : "/create.svg"
            }
            alt="create-icon"
            width={23}
            height={23}
          />
          Create Post
        </Link>

        <Link
          href="/people"
          onMouseEnter={() => handleMouseEnter("people")}
          onMouseLeave={handleMouseLeave}
          className={`flex items-center gap-2 px-4 py-4 rounded-lg font-semibold ${
            isActive("/people") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          }`}
        >
          <Image
            src={
              isActive("/people") || hoveredLink === "people"
                ? "/peopleW.svg"
                : "/people.svg"
            }
            alt="people-icon"
            width={23}
            height={23}
          />
          People
        </Link>
        <Link
          href="/notifications"
          className={`relative flex items-center gap-2 px-4 py-4 rounded-lg ${
            isActive("/notifications") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group font-semibold`}
        >
          <div className="relative">
            <IoMdNotificationsOutline
              className={`group-hover:text-white text-2xl mr-1 ${
                isActive("/notifications") ? "text-white" : "text-[#877EFF]"
              }`}
            />
            {unreadCount >= 0 && (
              <span className="bubble-count absolute -top-2 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                {unreadCount}
              </span>
            )}
          </div>
          Notifications
        </Link>
        <Link
          href="/messages"
          className={`flex items-center gap-2 px-4 py-4 rounded-lg ${
            isActive("/messages") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group font-semibold`}
        >
          <IoChatbubbleEllipsesOutline
            className={`group-hover:text-white text-2xl mr-1 ${
              isActive("/messages") ? "text-white" : "text-[#877EFF]"
            }`}
          />
          Messages
        </Link>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-4 py-4 rounded-lg w-full text-left hover:bg-[#877EFF] group font-semibold"
        >
          <RiLogoutCircleLine className="text-2xl text-[#7C67FE] mr-1 group-hover:text-white" />
          Logout
        </button>
      </nav>
    </div>
    </div>
  );
}
