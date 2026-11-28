"use client";

import { useTheme } from "next-themes";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex gap-2">
      <button onClick={() => setTheme("light")} className="cursor-pointer">
        Light
      </button>

      <button onClick={() => setTheme("dark")} className="cursor-pointer">
        Dark
      </button>

      <button onClick={() => setTheme("system")} className="cursor-pointer">
        System
      </button>
    </div>
  );
}
