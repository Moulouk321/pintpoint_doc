import Logo from "@/components/Logo";
import Link from "next/link";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import SignOutButton from "@/components/SignOutButton";

export default async function Navbar() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // console.time("Navbar getUser");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // console.timeEnd("Navbar getUser");

  return (
    <nav className="bg-background p-0.5 border-b border-black/10">
      <div className="container mx-auto py-4 flex items-center justify-between">
        <Logo />
        <div className="nav-menu">
          <ul className="flex space-x-9 items-center justify-center">
            <li>
              <a href="#features" className="text-dark text-sm font-normal">
                <img
                  src="/icons/features.svg"
                  alt="Features Icon"
                  className="inline-block w-4 h-4 mr-1 opacity-50"
                />
                Features
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="text-dark text-sm font-normal">
                <img
                  src="/icons/how-it-works.svg"
                  alt="Features Icon"
                  className="inline-block w-4 h-4 mr-1"
                />
                How it Works
              </a>
            </li>
            {user ? (
              <>
                <li>
                  <Link
                    href="/dashboard"
                    className="text-dark text-sm font-normal"
                  >
                    Dashboard
                  </Link>
                </li>

                <li>
                  <SignOutButton />
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    href="/auth/login"
                    className="text-dark text-sm font-normal"
                  >
                    Log In
                  </Link>
                </li>

                <li>
                  <Link
                    href="/auth/signup"
                    className="text-background bg-foreground px-4 py-2 rounded-full text-sm font-normal"
                  >
                    Sign Up Free
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
