"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import ThemeSwitcher from "@/components/ThemeSwitcher";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "/icons/dashboard-icon.svg",
  },
  {
    label: "Documents",
    href: "/dashboard/documents",
    icon: "/icons/doc-icon.svg",
  },
  {
    label: "Chats",
    href: "/dashboard/chats",
    icon: "/icons/chat-icon.svg",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: "/icons/settings-icon.svg",
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);

  const [recentChats, setRecentChats] = useState<
    { id: string; title: string }[]
  >([]);

  useEffect(() => {
    async function fetchRecentChats() {
      const { data, error } = await supabase
        .from("chats")
        .select("id, title")
        .order("updated_at", { ascending: false })
        .limit(5);

      if (error) {
        console.error("Error fetching recent chats:", error);
        return;
      }

      setRecentChats(data ?? []);
      console.log("Fetched recent chats:", data);
    }

    fetchRecentChats();

    // Refresh the list when a chat receives a new message.
    window.addEventListener("chat-updated", fetchRecentChats);

    return () => {
      window.removeEventListener("chat-updated", fetchRecentChats);
    };
  }, [supabase, pathname]);

  return (
    <aside className="w-full h-full p-4 flex flex-col bg-light-bg border-r border-light-grey">
      <div className="flex justify-end lg:hidden">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("close-sidebar"))}
          aria-label="Close menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-light-grey"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex flex-col flex-1 w-full h-full">
        {/* Logo */}
        <div className="px-2">
          <Logo />
        </div>

        {/* Navigation */}
        <nav className="mt-9">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/dashboard/chats"
                  ? pathname === "/dashboard/chats"
                  : pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(`${item.href}/`));

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`group flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-foreground text-background font-medium"
                        : "text-foreground hover:bg-light-bg"
                    }`}
                  >
                    <img
                      src={item.icon}
                      alt=""
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isActive
                          ? "invert dark:invert-0"
                          : "invert-0 dark:invert"
                      }`}
                    />

                    <span>{item.label}</span>
                  </Link>

                  {/* Recent chats subsection */}
                  {item.label === "Chats" && recentChats.length > 0 && (
                    <div className="mt-5 ml-3">
                      <p className="px-3 mb-2 text-[10px] font-semibold tracking-wider text-description uppercase">
                        Recent chats
                      </p>

                      <ul className="flex flex-col gap-1">
                        {recentChats.map((chat) => {
                          const isChatActive =
                            pathname === `/dashboard/chats/${chat.id}`;

                          return (
                            <li key={chat.id}>
                              <Link
                                href={`/dashboard/chats/${chat.id}`}
                                title={chat.title}
                                className={`relative flex items-center min-w-0 py-2 px-3 rounded-lg text-[13px] transition-colors ${
                                  isChatActive
                                    ? "bg-light-grey text-foreground font-medium"
                                    : "text-description hover:bg-light-bg hover:text-foreground"
                                }`}
                              >
                                {isChatActive && (
                                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-foreground" />
                                )}

                                <span className="truncate pl-1">
                                  {chat.title}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>

                      <Link
                        href="/dashboard/chats"
                        className={`flex items-center gap-2 mt-2 px-3 py-2 text-xs transition-colors ${
                          pathname === "/dashboard/chats"
                            ? "text-foreground font-medium"
                            : "text-description hover:text-foreground"
                        }`}
                      >
                        View all chats
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Bottom section */}
      <div className="pt-4 mt-4 border-t border-light-grey">
        <ThemeSwitcher />
      </div>
    </aside>
  );
}
