"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import Hero from "@/public/rings.jpg";
import Logo from "@/public/logo.png";
import { toast } from "sonner";

export default function SignUp() {
  const { data: session, status } = useSession();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/");
    }
  }, [status, router]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const signUpPromise = new Promise(async (resolve, reject) => {
      try {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, username, password }),
        });

        let data;
        try {
          data = await res.json();
        } catch (error) {
          console.error("Failed to parse JSON response:", error);
          reject(new Error("An unexpected error occurred. Please try again."));
          return;
        }

        if (res.ok) {
          resolve(data);
        } else {
          reject(
            new Error(
              data.error ||
                "An error occurred during sign-up. Please try again."
            )
          );
        }
      } catch (error) {
        reject(new Error("An unexpected error occurred. Please try again."));
      }
    });

    toast.promise(signUpPromise, {
      loading: "Creating your account...",
      success: () => {
        setIsLoading(false);
        router.push("/signin");
        return `Account created successfully! Please sign in to continue.`;
      },
      error: (err) => {
        setIsLoading(false);
        return `Error: ${err.message}`;
      },
    });
  };

  if (status === "loading") {
    return null;
  }

  return (
    <div className="flex min-h-screen overflow-hidden">
      {/* Left side with hero image */}
      <div className="hidden md:block relative w-2/3 h-screen">
        <div className="absolute inset-0">
          <Image
            src={Hero}
            alt="hero"
            fill
            priority={true}
            className="object-cover scale-105"
          />
          <div className="absolute inset-0 bg-black opacity-50"></div>
        </div>
      </div>
      {/* Right side with hero section */}
      <div className="flex items-center justify-center w-full md:w-1/3">
        <div className="w-full max-w-md p-8 space-y-8">
          <div className="flex flex-col items-center gap-8">
            <Image
              src={Logo}
              alt="logo"
              width={70}
              height={70}
              priority={true}
              className="w-44 h-auto"
            />
            <h2 className="text-[27px] font-bold text-center text-darkpurple">
              Create New Account
            </h2>
          </div>
          <form onSubmit={handleSignUp} className="mt-8 space-y-6">
            <div className="rounded-md shadow-sm">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full h-12 px-3 py-3 border rounded-md focus:outline-none sm:text-sm bg-[#101012] text-white placeholder-gray-600 border-none"
                />
              </div>
              <div className="mt-4">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  required
                  className="w-full h-12 px-3 py-3 border rounded-md focus:outline-none sm:text-sm bg-[#101012] text-white placeholder-gray-600 border-none"
                />
              </div>
              <div className="mt-4">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full h-12 px-3 py-3 border rounded-md focus:outline-none sm:text-sm bg-[#101012] text-white placeholder-gray-600 border-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2 mt-4 font-medium text-white rounded-md bg-darkpurple"
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Sign Up"}
            </button>
          </form>
          <p className="mt-2 text-center text-gray-400">
            Already have an account?{" "}
            <Link href="/signin" className="font-medium text-darkpurple">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
