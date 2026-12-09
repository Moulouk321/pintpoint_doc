"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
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
  const supabase = createClient();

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
    }

    fetchRecentChats();
  }, []);

  return (
    <aside className="w-84 p-4 shrink-0 flex flex-col justify-between min-h-[calc(100vh-2rem)]">
      <div className="bg-background h-full flex flex-col gap-8">
        <div>
          <Logo />

          <nav className="mt-8">
            <ul className="flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" &&
                    pathname.startsWith(`${item.href}/`));

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`group flex items-center gap-3 w-full py-3 px-2 rounded-lg text-sm transition-colors duration-150 ${
                        isActive
                          ? "bg-foreground text-background"
                          : "text-foreground hover:bg-foreground hover:text-background"
                      }`}
                    >
                      <img
                        src={item.icon}
                        alt=""
                        className={`w-4 h-4 ${
                          isActive
                            ? "invert dark:invert-0"
                            : "invert-0 group-hover:invert dark:invert dark:group-hover:invert-0"
                        }`}
                      />

                      {item.label}
                    </Link>

                    {item.label === "Chats" && recentChats.length > 0 && (
                      <div className="mt-4 ml-4">
                        <ul className="flex flex-col gap-1">
                          {recentChats.map((chat) => {
                            const isChatActive =
                              pathname === `/dashboard/chats/${chat.id}`;

                            return (
                              <li key={chat.id}>
                                <Link
                                  href={`/dashboard/chats/${chat.id}`}
                                  title={chat.title}
                                  className={`block truncate py-2 px-2 rounded-lg text-sm transition-colors ${
                                    isChatActive
                                      ? "bg-light-grey text-foreground"
                                      : "text-foreground hover:bg-light-grey hover:text-foreground"
                                  }`}
                                >
                                  {chat.title}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>

                        <Link
                          href="/dashboard/chats"
                          className="block text-xs text-gray-400 hover:text-foreground mt-3 px-2"
                        >
                          View all chats
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
      <ThemeSwitcher />
    </aside>
  );
}
