"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AuthSideBar from "@/components/AuthSideBar";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[4fr_5fr] gap-6 min-h-screen bg-background">
      <AuthSideBar />

      <div className="flex flex-col items-center justify-center gap-4 p-8">
        <div className="top-part">
          <div className="flex items-center gap-1 mb-8 justify-self-end">
            <p className="text-base font-normal text-foreground/50">
              Don’t have an account?
            </p>

            <Link
              href="/auth/signup"
              className="text-base font-normal text-foreground underline"
            >
              Sign up
            </Link>
          </div>

          <div className="title">
            <h2 className="text-3xl font-semibold">Welcome back</h2>

            <p className="text-sm font-normal text-foreground/50 mt-4">
              Log in to continue to your documents.
            </p>

            <div className="mt-6 flex gap-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-4 shadow-[0px_3px_4px_0px_rgba(0,0,0,0.0235)] rounded-lg border border-gray-200 px-4 py-3 font-medium cursor-pointer bg-transparent text-foreground hover:bg-light-bg disabled:opacity-50"
              >
                <img
                  src="/icons/google.svg"
                  alt="Google Logo"
                  style={{ width: "13px", height: "13px" }}
                  className="dark:invert"
                />
                {loading ? "Redirecting..." : "Continue with Google"}
              </button>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-sm text-gray-500">or</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSignIn}
          className="flex flex-col gap-4 w-full max-w-md"
        >
          <label
            htmlFor="email"
            className="text-sm font-medium text-foreground"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="shadow-[0px_3px_4px_0px_rgba(0,0,0,0.0235)] border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <label
            htmlFor="password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="shadow-[0px_3px_4px_0px_rgba(0,0,0,0.0235)] border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <div className="flex justify-end">
            <Link
              href="/auth/forgot-password"
              className="text-sm text-foreground/60 hover:text-foreground underline"
            >
              Forgot password?
            </Link>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-foreground text-background hover:bg-foreground/90 text-sm font-medium py-4 px-4 rounded-md mt-4 mb-4 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}
