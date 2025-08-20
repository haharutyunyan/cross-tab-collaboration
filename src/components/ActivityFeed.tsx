"use client";

import type { ActivityItem, User } from "@/types/collab";
import { formatTime } from "@/utils/time";

export function ActivityFeed({ feed, users }: { feed: ActivityItem[]; users: User[] }) {
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));
  return (
    <div className="w-full border rounded p-3">
      <h2 className="text-lg font-semibold mb-2">Activity</h2>
      <ul className="flex flex-col gap-2 max-h-64 overflow-auto">
        {feed.map((a) => (
          <li key={a.id} className="text-sm flex items-center justify-between">
            <span>
              <span className="text-gray-600">[{a.type}]</span> {a.userId ? (byId[a.userId]?.name || a.userId) : "System"}: {a.message}
            </span>
            <span className="text-xs text-gray-500">{formatTime(a.timestamp)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ActivityFeed;
