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
import Loading from "./Loading";
import { HiOutlineUsers } from "react-icons/hi2";
import { TbPhotoPlus } from "react-icons/tb";
import Image from "next/image";
import Create from "@/public/create.svg"
import CreateW from "@/public/createW.svg"
import People from "@/public/people.svg"
import PeopleW from "@/public/peopleW.svg"

export default function Leftbar() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [hoveredLink, setHoveredLink] = useState(null);

  useEffect(() => {
    if (!session) return;

    const unreadCountRef = ref(
      database,
      `notifications/${session.user.id}/unreadCount`
    );

    const handleValueChange = (snapshot) => {
      const count = snapshot.val() || 0;
      setUnreadCount(count);
    };

    onValue(unreadCountRef, handleValueChange);

    return () => {
      off(unreadCountRef, "value", handleValueChange);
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
    <>
      {/* Header for small screens */}
      <header className="sm:hidden bg-[#09090A] text-white fixed top-0 left-0 w-full flex items-center justify-between p-4 z-50">
        <Link href="/" className="app-logo cursor-pointer">
          <Image src="/logo.png" alt="logo" width={80} height={80} />
        </Link>
        <Link
          href={`/profile/${session?.user?.id}`}
          className="user-avatar cursor-pointer"
        >
          <div
            className={`w-10 h-10 rounded-full text-black flex items-center justify-center text-xl font-semibold ${getAvatarBgColor(
              userAvatar
            )}`}
          >
            {userAvatar}
          </div>
        </Link>
      </header>

      {/* Sidebar for large screens */}
      <div className="hidden sm:block">
        <div className="bg-[#09090A] text-white fixed left-0 top-0 h-screen min-w-16 sm:min-w-20 lg:min-w-64 overflow-y-auto hide-scroll flex flex-col p-4">
          <div className="mb-8">
            <Link href="/" className="app-logo cursor-pointer">
              <div className="mb-10 mt-6">
                <Image src="/logo.png" alt="logo" width={80} height={80} className="w-40 h-auto" />
              </div>
            </Link>
            <Link
              href={`/profile/${session.user.id}`}
              className="user-avatar cursor-pointer"
            >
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
            {/* <Link
              href="/createPost"
              className={`flex items-center gap-2 px-4 py-4 rounded-lg ${
                isActive("/createPost") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
              } group font-semibold`}
            >
              <TbPhotoPlus
                className={`group-hover:text-white text-2xl mr-1 ${
                  isActive("/createPost") ? "text-white" : "text-[#877EFF]"
                }`}
              />
              Create Post
            </Link>

            <Link
              href="/people"
              className={`flex items-center gap-2 px-4 py-4 rounded-lg ${
                isActive("/people") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
              } group font-semibold`}
            >
              <HiOutlineUsers
                className={`group-hover:text-white text-2xl mr-1 ${
                  isActive("/people") ? "text-white" : "text-[#877EFF]"
                }`}
              />
              People
            </Link> */}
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
                    ? CreateW
                    : Create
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
                    ? PeopleW
                    : People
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
                isActive("/notifications")
                  ? "bg-[#877EFF]"
                  : "hover:bg-[#877EFF]"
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
              <RiLogoutCircleLine className="text-2xl text-[#877EFF] mr-1 group-hover:text-white" />
              Logout
            </button>
          </nav>
        </div>
      </div>

      {/* Footer for small screens */}
      <footer className="sm:hidden bg-[#09090A] text-white fixed bottom-0 left-0 w-full flex overflow-x-auto justify-between items-center p-2 z-50">
        <Link
          href="/"
          className={`flex flex-col items-center ${
            isActive("/") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group p-2 rounded-md`}
        >
          <GoHome
            className={`group-hover:text-white text-4xl ${
              isActive("/") ? "text-white" : "text-[#877EFF]"
            }`}
          />
        </Link>
        {/* <Link
          href="/createPost"
          className={`flex flex-col items-center ${
            isActive("/createPost") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group p-2 rounded-md`}
        >
          <TbPhotoPlus
            className={`group-hover:text-white text-4xl ${
              isActive("/createPost") ? "text-white" : "text-[#877EFF]"
            }`}
          />
        </Link>
        <Link
          href="/people"
          className={`flex flex-col items-center ${
            isActive("/people") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group p-2 rounded-md`}
        >
          <HiOutlineUsers
            className={`group-hover:text-white text-4xl ${
              isActive("/people") ? "text-white" : "text-[#877EFF]"
            }`}
          />
        </Link> */}
        <Link
          href="/createPost"
          onMouseEnter={() => handleMouseEnter("createPost")}
          onMouseLeave={handleMouseLeave}
          className={`flex flex-col items-center p-[10px] rounded-md ${
            isActive("/createPost") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          }`}
        >
          <Image
            src={
              isActive("/createPost") || hoveredLink === "createPost"
                ? CreateW
                : Create
            }
            alt="create-icon"
            width={70}
            height={70}
            className="w-8 h-auto"
          />
          {/* <span className="text-xs">Create</span> */}
        </Link>
        <Link
          href="/people"
          onMouseEnter={() => handleMouseEnter("people")}
          onMouseLeave={handleMouseLeave}
          className={`flex flex-col items-center p-[10px] rounded-md ${
            isActive("/people") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          }`}
        >
          <Image
            src={
              isActive("/people") || hoveredLink === "people"
                ? PeopleW
                : People
            }
            alt="people-icon"
            width={70}
            height={70}
            className="w-8 h-auto"
          />
          {/* <span className="text-xs">People</span> */}
        </Link>
        <Link
          href="/notifications"
          className={`relative flex flex-col items-center ${
            isActive("/notifications") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group p-2 rounded-md`}
        >
          <IoMdNotificationsOutline
            className={`group-hover:text-white text-4xl ${
              isActive("/notifications") ? "text-white" : "text-[#877EFF]"
            }`}
          />
          {unreadCount >= 0 && (
            <span className="bubble-count absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
              {unreadCount}
            </span>
          )}
        </Link>
        <Link
          href="/messages"
          className={`flex flex-col items-center ${
            isActive("/messages") ? "bg-[#877EFF]" : "hover:bg-[#877EFF]"
          } group p-2 rounded-md`}
        >
          <IoChatbubbleEllipsesOutline
            className={`group-hover:text-white text-4xl ${
              isActive("/messages") ? "text-white" : "text-[#877EFF]"
            }`}
          />
        </Link>
        <button
          onClick={handleSignOut}
          className="flex flex-col items-center group p-2 rounded-md hover:bg-[#877EFF]"
        >
          <RiLogoutCircleLine className="group-hover:text-white text-4xl text-[#877EFF]" />
        </button>
      </footer>
    </>
  );
}
