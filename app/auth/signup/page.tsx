"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AuthSideBar from "@/components/AuthSideBar";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      setSuccess(
        data.session
          ? "Your account has been created successfully!"
          : "Account created! Please check your email to confirm your account.",
      );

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
    <div className="grid grid-cols-1 md:grid-cols-[4fr_5fr] min-h-screen bg-white">
      <AuthSideBar />

      <div className="flex flex-col items-center justify-center gap-4 p-8 bg-background">
        <div className="top-part">
          <div className="flex items-center gap-1 mb-8 justify-self-end">
            <p className="text-base font-normal text-foreground/50">
              Already have an account?
            </p>

            <Link
              href="/auth/login"
              className="text-base font-normal text-foreground underline"
            >
              Log in
            </Link>
          </div>

          <div className="title">
            <h2 className="text-3xl font-semibold">Create your account</h2>

            <p className="text-sm font-normal text-foreground/50 mt-4">
              Start chatting with your documents in minutes.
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
              {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
            </div>
            <div className="flex items-center gap-3 mt-6">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-sm text-gray-500">or</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSignup}
          className="flex flex-col gap-4 w-full max-w-md"
        >
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Alex Rivera"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="shadow-[0px_3px_4px_0px_rgba(0,0,0,0.0235)] border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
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
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="shadow-[0px_3px_4px_0px_rgba(0,0,0,0.0235)] border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-foreground/50 -mt-2">
            At least 8 characters
          </p>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {success && <p className="text-sm text-green-600">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-foreground text-background hover:bg-foreground/90 text-sm font-medium py-4 px-4 rounded-md mt-4 mb-4 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Creating account..." : "Create free account"}
          </button>
        </form>
      </div>
    </div>
  );
}
