"use client";

import { useState } from "react";
import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";

type NavbarMenuProps = {
  isLoggedIn: boolean;
};

export default function NavbarMenu({ isLoggedIn }: NavbarMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Desktop navigation */}
      <div className="hidden md:block">
        <ul className="flex items-center justify-center space-x-9">
          <li>
            <a href="#features" className="text-dark text-sm font-normal">
              <img
                src="/icons/features.svg"
                alt=""
                className="inline-block w-4 h-4 mr-1 opacity-50"
              />
              Features
            </a>
          </li>

          <li>
            <a href="#how-it-works" className="text-dark text-sm font-normal">
              <img
                src="/icons/how-it-works.svg"
                alt=""
                className="inline-block w-4 h-4 mr-1"
              />
              How it Works
            </a>
          </li>

          {isLoggedIn ? (
            <>
              <li>
                <Link href="/dashboard" className="text-dark text-sm">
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
                <Link href="/auth/login" className="text-dark text-sm">
                  Log In
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/signup"
                  className="text-background bg-foreground px-4 py-2 rounded-full text-sm"
                >
                  Sign Up Free
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Mobile toggle button */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        className="md:hidden p-2 text-foreground cursor-pointer"
      >
        {menuOpen ? (
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        )}
      </button>

      {/* Mobile dropdown menu */}

      <div
        className={`absolute top-full left-0 w-full md:hidden border-t border-black/10 bg-background shadow-lg z-50
    transition-all duration-300 ease-in-out
    ${
      menuOpen
        ? "translate-y-0 opacity-100 visible"
        : "-translate-y-2 opacity-0 invisible pointer-events-none"
    }`}
      >
        <ul className="flex flex-col gap-5 p-6">
          <li>
            <a
              href="#features"
              onClick={() => setMenuOpen(false)}
              className="text-dark text-sm"
            >
              Features
            </a>
          </li>

          <li>
            <a
              href="#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="text-dark text-sm"
            >
              How it Works
            </a>
          </li>

          {isLoggedIn ? (
            <>
              <li>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="text-dark text-sm"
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
                  onClick={() => setMenuOpen(false)}
                  className="text-dark text-sm"
                >
                  Log In
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/signup"
                  onClick={() => setMenuOpen(false)}
                  className="inline-block text-background bg-foreground px-4 py-2 rounded-full text-sm"
                >
                  Sign Up Free
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </>
  );
}
