"use client";

import type { CounterState, User } from "@/types/collab";
import { formatTime } from "@/utils/time";

export default function CounterPanel({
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
    <div className="w-full rounded border p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Shared Counter</h2>
        <div className="text-xs text-gray-500">
          {lastUser ? (
            <span>
              Last by {lastUser.name}{" "}
              {counter.lastUpdatedAt ? `@ ${formatTime(counter.lastUpdatedAt)}` : ""}
            </span>
          ) : (
            <span>Not updated yet</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button
          className="rounded bg-gray-100 px-3 py-2 hover:bg-gray-200"
          onClick={() => onChange(-1)}
        >
          -
        </button>
        <div className="min-w-16 text-center text-2xl font-bold tabular-nums">
          {counter.value ?? 0}
        </div>
        <button
          className="rounded bg-gray-100 px-3 py-2 hover:bg-gray-200"
          onClick={() => onChange(1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
