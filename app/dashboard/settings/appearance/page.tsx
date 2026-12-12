"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

const themes = [
  {
    value: "light",
    label: "Light",
    description: "A clean, bright appearance.",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Easier on the eyes in darker environments.",
  },
  {
    value: "system",
    label: "System",
    description: "Automatically match your device settings.",
  },
];

export default function AppearancePage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Appearance</h1>
        <p className="mt-2 text-sm text-description">
          Customize how PinpointDoc looks on your device.
        </p>
      </div>

      <section className="border border-light-grey rounded-xl bg-white dark:bg-second-background">
        <div className="p-5 border-b border-light-grey">
          <h2 className="text-sm font-semibold">Theme</h2>
          <p className="mt-1 text-sm text-description">
            Select your preferred appearance.
          </p>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themes.map((item) => {
            const selected = theme === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTheme(item.value)}
                className={`text-left rounded-xl border p-3 transition-colors ${
                  selected
                    ? "border-foreground"
                    : "border-light-grey hover:border-description"
                }`}
                aria-pressed={selected}
              >
                {/* Theme preview */}
                <div
                  className={`h-28 rounded-lg p-3 border ${
                    item.value === "dark"
                      ? "bg-[#171717] border-[#404040]"
                      : "bg-[#fafafa] border-[#e5e5e5]"
                  }`}
                >
                  <div className="flex gap-2 h-full">
                    <div
                      className={`w-1/4 rounded-md ${
                        item.value === "dark" ? "bg-[#262626]" : "bg-[#e5e5e5]"
                      }`}
                    />
                    <div className="flex-1 flex flex-col gap-2">
                      <div
                        className={`h-3 w-3/4 rounded ${
                          item.value === "dark"
                            ? "bg-[#404040]"
                            : "bg-[#d4d4d4]"
                        }`}
                      />
                      <div
                        className={`h-3 w-full rounded ${
                          item.value === "dark"
                            ? "bg-[#303030]"
                            : "bg-[#e5e5e5]"
                        }`}
                      />
                      <div
                        className={`h-3 w-2/3 rounded ${
                          item.value === "dark"
                            ? "bg-[#303030]"
                            : "bg-[#e5e5e5]"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-medium">{item.label}</span>

                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selected ? "border-foreground" : "border-description"
                    }`}
                  >
                    {selected && (
                      <span className="w-2 h-2 rounded-full bg-foreground" />
                    )}
                  </span>
                </div>

                <p className="mt-1 text-xs text-description">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
