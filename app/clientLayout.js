// app/clientLayout.js
"use client";
import Leftbar from './components/Leftbar';
import Rightbar from './components/Rightbar';
import { usePathname } from 'next/navigation';
import { SessionProvider } from "next-auth/react";

export default function ClientLayout({ children }) {
  const pathname = usePathname();

  return (
    <SessionProvider>
    <Leftbar />
    <main className="flex-grow ml-[64px] mr-[64px] sm:ml-[80px] sm:mr-[80px] lg:ml-[256px] lg:mr-[256px]">
      {children}
    </main>
    <Rightbar />
    {/* {pathname === '/' && <Rightbar />} */}
</SessionProvider>

  );
}