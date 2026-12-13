"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    function closeSidebar() {
      setIsSidebarOpen(false);
    }

    window.addEventListener("close-sidebar", closeSidebar);

    return () => {
      window.removeEventListener("close-sidebar", closeSidebar);
    };
  }, []);

  return (
    <div className="flex max-h-screen overflow-y-hidden">
      {/* Mobile backdrop */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <div
        className={`
    fixed inset-y-0 left-0 z-50
    w-72 h-screen
    bg-light-bg
    transform transition-transform duration-300 ease-in-out
    lg:relative lg:inset-auto lg:translate-x-0 lg:shrink-0
    ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
  `}
      >
        <DashboardSidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 min-w-0 bg-white min-h-0 overflow-y-auto dark:bg-background">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex h-14 items-center border-b border-light-grey bg-white px-4 dark:bg-background lg:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-light-bg"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 h-[94vh] lg:h-full">
          <div className="w-full h-full max-w-6xl mx-auto min-h-0 flex flex-col">
            {children}
          </div>
        </div>
        {/* <div className="p-4 sm:p-6 lg:p-8 min-h-full">
          <div className="w-full max-w-6xl mx-auto min-h-full">{children}</div>
        </div> */}
      </main>
    </div>
  );
}
