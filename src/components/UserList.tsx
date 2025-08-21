"use client";

import { formatTime } from "@/utils/time";
import type { TypingState, User } from "@/types/collab";

export function UserList({
  users,
  typing,
  meId,
}: {
  users: User[];
  typing: TypingState;
  meId: string;
}) {
  const nowTs = Date.now();
  return (
    <div className="w-full">
      <h2 className="mb-2 text-lg font-semibold">Active Users</h2>
      <ul className="flex flex-col gap-2">
        {users.map((u) => {
          const t = typing[u.id];
          const isTyping = t?.isTyping && nowTs - t.updatedAt < 3000;
          return (
            <li key={u.id} className="flex items-center gap-3 rounded border p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.avatarUrl} alt={u.name} width={32} height={32} className="rounded-full" />
              <div className="flex-1">
                <div className="text-sm font-medium">
                  {u.name}
                  {u.id === meId && <span className="ml-2 text-xs text-blue-500">(You)</span>}
                </div>
                <div className="text-xs text-gray-500">Last active: {formatTime(u.lastActive)}</div>
              </div>
              {isTyping && <span className="text-xs text-green-600">typing…</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default UserList;
