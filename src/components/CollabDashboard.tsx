"use client";

import useCollaborativeSession from "@/hooks/useCollaborativeSession";
import UserList from "@/components/UserList";
import CounterPanel from "@/components/CounterPanel";
import ChatPanel from "@/components/ChatPanel";
import ActivityFeed from "@/components/ActivityFeed";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function CollabDashboard() {
  const [mounted, setMounted] = useState(false);

  const {
    me,
    users,
    messages,
    counter,
    typing,
    activity,
    loading,
    error,
    sendMessage,
    deleteMessage,
    updateCounter,
    markTyping,
  } = useCollaborativeSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="container mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center bg-gray-50 py-10 text-gray-900 transition-colors dark:bg-gray-900 dark:text-gray-100">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm text-gray-600">Loading collaborative session…</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto min-h-screen max-w-6xl bg-gray-50 py-6 text-gray-900 transition-colors dark:bg-gray-900 dark:text-gray-100">
      <h1 className="mb-6 text-center text-3xl font-bold">🚀 Cross-Tab Collaboration Dashboard</h1>

      {error && (
        <div className="mb-4 rounded bg-red-100 p-2 text-sm text-red-600 dark:bg-red-800/30">
          {error}
        </div>
      )}
      {loading && (
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" /> Discovering other tabs…
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <UserList users={users} typing={typing} meId={me.id} />
        <div className="flex flex-col gap-6">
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

      <div className="mt-6">
        <ActivityFeed feed={activity} users={users} />
      </div>

      <p className="mt-8 text-center text-xs text-gray-500 italic">
        💡 Tip: Open this page in multiple tabs of the same browser to see real-time sync.
      </p>
    </div>
  );
}
