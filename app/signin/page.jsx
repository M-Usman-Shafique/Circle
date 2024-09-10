"use client";
import { useSession, signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Best from "@/public/landy.png";
import Logo from "@/public/logo.png"
import { toast } from "sonner";

export default function SignIn() {
  const { data: session, status } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/");
    }
  }, [status, router]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setIsLoading(true);
  
    // Create a promise for the signIn process
    const signInPromise = new Promise(async (resolve, reject) => {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });
  
      if (result.ok) {
        resolve(result);
      } else {
        reject(new Error("Sign in failed"));
      }
    });
  
    // Use toast.promise to handle loading, success, and error states
    toast.promise(signInPromise, {
      loading: 'Signing in...',
      success: (data) => {
        setIsLoading(false);
        router.push("/"); // Redirect on success
        return `Welcome back ${email}`;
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
    <div className="flex min-h-screen">
      {/* Left side with hero image */}
      <div className="hidden md:block relative w-2/3 h-screen">
      <Image
          src={Best}
          alt="best"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={true}
          className="object-cover"
        />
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
            <h2 className="text-[27px] font-bold text-center text-[#877EFF]">
              Login
            </h2>
          </div>
          <form onSubmit={handleSignIn} className="mt-8 space-y-6">
            <div className="rounded-md shadow-sm">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full h-12 px-3 py-3 bg-[#101012] rounded-md outline-none text-base sm:text-sm text-white placeholder-gray-600 border-none"
                />
              </div>
              <div className="mt-4">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full h-12 px-3 py-3 bg-[#101012] rounded-md outline-none text-base sm:text-sm text-white placeholder-gray-600 border-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2 mt-4 font-medium text-white rounded-md bg-[#877EFF]"
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Login"}
            </button>
          </form>
          <p className="mt-2 text-center text-gray-400">
            Don't have an account?{" "}
            <Link href="/signup" className="font-medium text-[#877EFF]">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
