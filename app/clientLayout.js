// app/clientLayout.js
"use client";
import Leftbar from "./components/Leftbar";
import Rightbar from "./components/Rightbar";
import { SessionProvider } from "next-auth/react";
import { FollowProvider } from "@/context/FollowContext";

export default function ClientLayout({ children }) {
  return (
    <SessionProvider>
      <FollowProvider>
        <Leftbar />
        <main className="flex-grow ml-[64px] mr-[64px] sm:ml-[80px] sm:mr-[80px] lg:ml-[256px] lg:mr-[256px]">
          {children}
        </main>
        <Rightbar />
      </FollowProvider>
    </SessionProvider>
  );
}
