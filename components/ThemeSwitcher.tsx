"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const buttonClass = (mode: string) =>
    `flex items-center justify-center w-9 h-9 rounded-full cursor-pointer transition-colors ${
      mounted && theme === mode ? "bg-light-bg" : "bg-transparent"
    }`;

  return (
    <div className="flex gap-2 p-2 bg-white rounded-4xl max-w-max border border-light-grey">
      <button
        onClick={() => setTheme("light")}
        className={buttonClass("light")}
        aria-label="Light mode"
      >
        <img src="/icons/light-icon.svg" alt="" className="dark:invert" />
      </button>

      <button
        onClick={() => setTheme("dark")}
        className={buttonClass("dark")}
        aria-label="Dark mode"
      >
        <img src="/icons/dark-icon.svg" alt="" className="dark:invert" />
      </button>

      <button
        onClick={() => setTheme("system")}
        className={buttonClass("system")}
        aria-label="System mode"
      >
        <img src="/icons/system-icon.svg" alt="" className="dark:invert" />
      </button>
    </div>
  );
}
