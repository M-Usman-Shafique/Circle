// app/clientLayout.js
"use client";
import Leftbar from "./components/Leftbar";
import Rightbar from "./components/Rightbar";
import { SessionProvider } from "next-auth/react";
import { FollowProvider } from "@/context/FollowContext";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";

export default function ClientLayout({ children }) {
  const pathname = usePathname();

  const authRoutes = ["/signin", "/signup", "/messenger"];

  const isAuthRoute = authRoutes.includes(pathname);

  return (
    <SessionProvider>
      <FollowProvider>
        <Leftbar />
        <Toaster position="bottom-left" />
        <main
          className={`flex-grow ${!isAuthRoute ? "md:ml-[210px] lg:ml-[300px] lg:mr-[300px]" : ""}`}
        >
          {children}
        </main>
        <Rightbar />
      </FollowProvider>
    </SessionProvider>
  );
}
