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
        <main className="flex-grow md:ml-[210px] lg:ml-[300px] lg:mr-[300px]">
          {children}
        </main>
        <Rightbar />
      </FollowProvider>
    </SessionProvider>
  );
}
