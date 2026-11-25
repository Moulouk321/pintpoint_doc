"use client";

import Link from "next/link";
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
    label: "History",
    href: "/dashboard/history",
    icon: "/icons/history-icon.svg",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: "/icons/settings-icon.svg",
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 p-4 shrink-0 flex flex-col justify-between min-h-[calc(100vh-2rem)]">
      <div className="bg-background h-full flex flex-col gap-8">
        <div>
          <Logo />

          <nav className="mt-8">
            <ul className="flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href;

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
