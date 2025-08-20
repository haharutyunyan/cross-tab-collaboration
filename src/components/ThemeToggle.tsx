"use client";

import type { ThemeMode } from "@/types/collab";

export function ThemeToggle({ theme, onChange }: { theme: ThemeMode; onChange: (t: ThemeMode) => void }) {
  return (
    <div className="w-full border rounded p-3">
      <h2 className="text-lg font-semibold mb-2">Theme</h2>
      <div className="flex items-center gap-2">
        <button
          className={`px-3 py-2 rounded ${theme === "light" ? "bg-gray-900 text-white" : "bg-gray-100"}`}
          onClick={() => onChange("light")}
        >
          Light
        </button>
        <button
          className={`px-3 py-2 rounded ${theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-100"}`}
          onClick={() => onChange("dark")}
        >
          Dark
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-2">Syncs across tabs.</p>
    </div>
  );
}

export default ThemeToggle;
