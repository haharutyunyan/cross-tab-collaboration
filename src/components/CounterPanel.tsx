"use client";

import type { CounterState, User } from "@/types/collab";
import { formatTime } from "@/utils/time";

export function CounterPanel({
  counter,
  users,
  onChange,
}: {
  counter: CounterState;
  users: User[];
  onChange: (delta: number) => void;
}) {
  const lastUser = users.find((u) => u.id === counter.lastUpdatedBy);
  return (
    <div className="w-full border rounded p-3">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold">Shared Counter</h2>
        <div className="text-xs text-gray-500">
          {lastUser ? (
            <span>
              Last by {lastUser.name} {counter.lastUpdatedAt ? `@ ${formatTime(counter.lastUpdatedAt)}` : ""}
            </span>
          ) : (
            <span>Not updated yet</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200" onClick={() => onChange(-1)}>
          -
        </button>
        <div className="text-2xl font-bold tabular-nums min-w-16 text-center">{counter.value ?? 0}</div>
        <button className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200" onClick={() => onChange(1)}>
          +
        </button>
      </div>
    </div>
  );
}

export default CounterPanel;
