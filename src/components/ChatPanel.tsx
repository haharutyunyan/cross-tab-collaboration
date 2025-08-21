"use client";

import { useMemo, useState } from "react";
import type { ChatMessage, TypingState, User } from "@/types/collab";
import { formatTime } from "@/utils/time";
import { SendHorizonal, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export function ChatPanel({
  meId,
  users,
  messages,
  typing,
  onSend,
  onDelete,
  onTyping,
}: {
  meId: string;
  users: User[];
  messages: ChatMessage[];
  typing: TypingState;
  onSend: (text: string, expiresInMs?: number) => void;
  onDelete: (id: string) => void;
  onTyping: (isTyping: boolean) => void;
}) {
  const [text, setText] = useState("");
  const [expires, setExpires] = useState<number | undefined>(undefined);

  const usersById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  const othersTyping = useMemo(
    () =>
      Object.entries(typing)
        .filter(([id, t]) => id !== meId && t.isTyping && Date.now() - t.updatedAt < 3000)
        .map(([id]) => usersById[id]?.name || id),
    [typing, meId, usersById]
  );

  function handleSend() {
    const t = text.trim();
    if (!t) return;
    onSend(t, expires);
    setText("");
    onTyping(false);
  }

  return (
    <div className="w-full rounded-xl border bg-white p-4 shadow-sm dark:bg-gray-800">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">💬 Chat</h2>
        <div className="text-xs text-gray-500 italic">
          {othersTyping.length ? `${othersTyping.join(", ")} typing…` : ""}
        </div>
      </div>

      <div className="mb-4 flex gap-2">
        <textarea
          className="min-h-12 flex-1 rounded-lg border bg-gray-50 p-2 text-sm dark:bg-gray-700"
          placeholder="Write a message..."
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onTyping(true);
          }}
          onBlur={() => onTyping(false)}
        />
        <div className="flex w-40 flex-col gap-2">
          <select
            className="rounded-lg border bg-gray-50 p-2 text-sm dark:bg-gray-700"
            value={String(expires ?? "none")}
            onChange={(e) => {
              const v = e.target.value;
              setExpires(v === "none" ? undefined : Number(v));
            }}
          >
            <option value="none">No expiry</option>
            <option value="10000">10s</option>
            <option value="30000">30s</option>
            <option value="60000">1m</option>
          </select>
          <button
            className="flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={handleSend}
          >
            <SendHorizonal className="h-4 w-4" /> Send
          </button>
        </div>
      </div>

      <ul className="flex max-h-72 flex-col gap-3 overflow-auto pr-1">
        {messages.map((m) => {
          const u = usersById[m.userId];
          const isMine = m.userId === meId;
          return (
            <motion.li
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-lg border p-3 ${isMine ? "bg-blue-50 dark:bg-blue-900/30" : "bg-gray-50 dark:bg-gray-700"}`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium">{u?.name ?? m.userId}</span>
                <span className="text-xs text-gray-500">
                  {formatTime(m.timestamp)}
                  {m.expiresAt ? ` · expires ${formatTime(m.expiresAt)}` : ""}
                </span>
              </div>
              <p className="mb-1 text-sm whitespace-pre-wrap">{m.text}</p>
              {isMine && (
                <button
                  className="flex items-center gap-1 text-xs text-red-600 hover:underline"
                  onClick={() => onDelete(m.id)}
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              )}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

export default ChatPanel;
