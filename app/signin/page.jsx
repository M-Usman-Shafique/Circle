"use client";
import { useSession, signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (result.ok) {
      router.push("/");
    } else {
      alert(result.error);
      router.push("/signup");
    }
    setIsLoading(false);
  };

  if (status === "loading") {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-8 rounded-lg shadow">
        <h2 className="text-3xl font-bold text-center text-[#877EFF]">
          Login
        </h2>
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
          <Link
            href="/signup"
            className="font-medium text-[#877EFF]"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
