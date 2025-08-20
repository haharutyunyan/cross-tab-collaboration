"use client";

import { useMemo, useState } from "react";
import type { ChatMessage, TypingState, User } from "@/types/collab";
import { formatTime } from "@/utils/time";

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

  const othersTyping = useMemo(() =>
    Object.entries(typing)
      .filter(([id, t]) => id !== meId && t.isTyping && Date.now() - t.updatedAt < 3000)
      .map(([id]) => usersById[id]?.name || id)
  , [typing, meId, usersById]);

  function handleSend() {
    const t = text.trim();
    if (!t) return;
    onSend(t, expires);
    setText("");
    onTyping(false);
  }

  return (
    <div className="w-full border rounded p-3">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold">Chat</h2>
        <div className="text-xs text-gray-500">{othersTyping.length ? `${othersTyping.join(", ")} typing…` : ""}</div>
      </div>
      <div className="flex gap-2 mb-2">
        <textarea
          className="flex-1 border rounded p-2 min-h-12"
          placeholder="Write a message"
          value={text}
          onChange={(e) => { setText(e.target.value); onTyping(true); }}
          onBlur={() => onTyping(false)}
        />
        <div className="flex flex-col gap-2 w-40">
          <select className="border rounded p-2" value={String(expires ?? "none")} onChange={(e) => {
            const v = e.target.value;
            setExpires(v === "none" ? undefined : Number(v));
          }}>
            <option value="none">No expiry</option>
            <option value="10000">Expires in 10s</option>
            <option value="30000">Expires in 30s</option>
            <option value="60000">Expires in 1m</option>
          </select>
          <button className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700" onClick={handleSend}>
            Send
          </button>
        </div>
      </div>

      <ul className="flex flex-col gap-2 max-h-72 overflow-auto">
        {messages.map((m) => {
          const u = usersById[m.userId];
          const isMine = m.userId === meId;
          return (
            <li key={m.id} className="border rounded p-2">
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm font-medium">{u?.name ?? m.userId}</div>
                <div className="text-xs text-gray-500">{formatTime(m.timestamp)}{m.expiresAt ? ` · expires ${formatTime(m.expiresAt)}` : ''}</div>
              </div>
              <div className="text-sm mb-1 whitespace-pre-wrap">{m.text}</div>
              {isMine && (
                <button className="text-xs text-red-600 hover:underline" onClick={() => onDelete(m.id)}>
                  Delete
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ChatPanel;
