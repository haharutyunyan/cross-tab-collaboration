"use client";

import type { ActivityItem, User } from "@/types/collab";
import { formatTime } from "@/utils/time";
import { motion } from "framer-motion";

export function ActivityFeed({ feed, users }: { feed: ActivityItem[]; users: User[] }) {
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));
  return (
    <div className="w-full rounded-xl border bg-white p-4 shadow-sm dark:bg-gray-800">
      <h2 className="mb-3 text-lg font-semibold">📜 Activity</h2>
      <ul className="flex max-h-64 flex-col gap-2 overflow-auto pr-1">
        {feed.map((a) => (
          <motion.li
            key={a.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm dark:bg-gray-700"
          >
            <span>
              <span className="text-gray-500">[{a.type}]</span>{" "}
              {a.userId ? byId[a.userId]?.name || a.userId : "System"}: {a.message}
            </span>
            <span className="text-xs text-gray-400">{formatTime(a.timestamp)}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

export default ActivityFeed;
