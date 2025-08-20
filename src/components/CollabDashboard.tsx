"use client";

import useCollaborativeSession from "@/hooks/useCollaborativeSession";
import UserList from "@/components/UserList";
import CounterPanel from "@/components/CounterPanel";
import ChatPanel from "@/components/ChatPanel";
import ActivityFeed from "@/components/ActivityFeed";
import ThemeToggle from "@/components/ThemeToggle";
import { useEffect } from "react";

export default function CollabDashboard() {
  const {
    me,
    users,
    messages,
    counter,
    typing,
    theme,
    activity,
    loading,
    error,
    sendMessage,
    deleteMessage,
    updateCounter,
    markTyping,
    setTheme,
  } = useCollaborativeSession();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  return (
    <div className="container mx-auto max-w-5xl py-6">
      <h1 className="text-2xl font-bold mb-4">Cross‑Tab Collaboration Dashboard</h1>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      {loading && <div className="mb-3 text-sm text-gray-600">Discovering other tabs…</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-4">
          <UserList users={users} typing={typing} meId={me.id} />
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
        <div className="flex flex-col gap-4">
          <CounterPanel counter={counter} users={users} onChange={updateCounter} />
          <ChatPanel
            meId={me.id}
            users={users}
            messages={messages}
            typing={typing}
            onSend={sendMessage}
            onDelete={deleteMessage}
            onTyping={markTyping}
          />
        </div>
      </div>

      <div className="mt-4">
        <ActivityFeed feed={activity} users={users} />
      </div>

      <div className="mt-6 text-xs text-gray-500">
        Tip: Open this page in multiple tabs of the same browser to see real-time synchronization.
      </div>
    </div>
  );
}
