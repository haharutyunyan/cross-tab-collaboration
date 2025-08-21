"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBroadcastChannel } from "react-broadcast-sync";
import type { BroadcastMessage } from "react-broadcast-sync";
import { randomId } from "@/utils/id";
import { now } from "@/utils/time";
import type {
  ActivityItem,
  ChatMessage,
  CollaborativeState,
  CounterState,
  ThemeMode,
  TypingState,
  User,
} from "@/types/collab";

export type CollabActionType =
  | "PRESENCE_HELLO"
  | "PRESENCE_BYE"
  | "CHAT_MESSAGE"
  | "CHAT_DELETE"
  | "COUNTER_UPDATE"
  | "TYPING"
  | "SYNC_REQUEST"
  | "SYNC_STATE"
  | "THEME_SET";

const CHANNEL = "collab-dashboard";

const REGISTERED_TYPES: CollabActionType[] = [
  "PRESENCE_HELLO",
  "PRESENCE_BYE",
  "CHAT_MESSAGE",
  "CHAT_DELETE",
  "COUNTER_UPDATE",
  "TYPING",
  "SYNC_REQUEST",
  "SYNC_STATE",
  "THEME_SET",
];

function randomName(): string {
  const adjectives = [
    "Brave",
    "Calm",
    "Swift",
    "Bright",
    "Kind",
    "Lucky",
    "Merry",
    "Nimble",
    "Witty",
    "Jolly",
  ];
  const animals = [
    "Fox",
    "Panda",
    "Otter",
    "Hawk",
    "Koala",
    "Tiger",
    "Dolphin",
    "Falcon",
    "Badger",
    "Lynx",
  ];
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${
    animals[Math.floor(Math.random() * animals.length)]
  }`;
}

function avatarUrlFor(name: string): string {
  const n = encodeURIComponent(name);
  return `https://ui-avatars.com/api/?name=${n}&background=random&size=64`;
}

function debounce<T extends unknown[]>(fn: (...args: T) => void, ms: number) {
  let t: number | undefined;
  return (...args: T) => {
    if (t !== undefined) clearTimeout(t);
    t = window.setTimeout(() => fn(...args), ms);
  };
}

export interface UseCollaborativeSessionResult {
  me: User;
  users: User[];
  messages: ChatMessage[];
  counter: CounterState;
  typing: TypingState;
  theme: ThemeMode;
  activity: ActivityItem[];
  loading: boolean;
  error: string | null;
  sendMessage: (text: string, expiresInMs?: number) => void;
  deleteMessage: (id: string) => void;
  updateCounter: (delta: number) => void;
  markTyping: (isTyping: boolean) => void;
  setTheme: (mode: ThemeMode) => void;
}

export function useCollaborativeSession(): UseCollaborativeSessionResult {
  const userIdRef = useRef<string>(randomId("user"));
  const [name] = useState<string>(randomName());
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [loading, setLoading] = useState(true);

  const me: User = useMemo(
    () => ({ id: userIdRef.current, name, avatarUrl: avatarUrlFor(name), lastActive: now() }),
    [name]
  );

  const {
    postMessage,
    messages: received,
    ping,
    error,
    clearReceivedMessages,
  } = useBroadcastChannel(CHANNEL, {
    sourceName: me.id,
    registeredTypes: REGISTERED_TYPES,
    batchingDelayMs: 20,
    excludedBatchMessageTypes: ["TYPING", "SYNC_REQUEST", "SYNC_STATE"],
    namespace: "collab",
  });

  const [usersMap, setUsersMap] = useState<Record<string, User>>({ [me.id]: me });
  const [counter, setCounter] = useState<CounterState>({ value: 0 });
  const [typing, setTyping] = useState<TypingState>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const processedIdsRef = useRef<Set<string>>(new Set());
  const postMessageRef = useRef(postMessage);
  const pingRef = useRef(ping);
  postMessageRef.current = postMessage;
  pingRef.current = ping;

  const addActivity = useCallback((item: Omit<ActivityItem, "id">) => {
    setActivity((prev) => [{ id: randomId("act"), ...item }, ...prev].slice(0, 50));
  }, []);

  const broadcast = useCallback(
    (type: CollabActionType, message: unknown, expirationMs?: number) => {
      try {
        postMessageRef.current(
          type,
          message as unknown,
          expirationMs ? { expirationDuration: expirationMs } : undefined
        );
      } catch (e) {
        console.error("Broadcast error", e);
      }
    },
    []
  );

  useEffect(() => {
    broadcast("PRESENCE_HELLO", { user: me });
    addActivity({ type: "join", userId: me.id, timestamp: now(), message: `${me.name} joined` });
  }, [addActivity, broadcast, me]);

  useEffect(() => {
    const syncTimer = setTimeout(() => broadcast("SYNC_REQUEST", { from: me.id }), 50);

    pingRef.current(300).finally(() => setLoading(false));

    const onBeforeUnload = () => {
      broadcast("PRESENCE_BYE", { userId: me.id });
    };
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      clearTimeout(syncTimer);
      window.removeEventListener("beforeunload", onBeforeUnload);
      broadcast("PRESENCE_BYE", { userId: me.id });
    };
  }, [broadcast, me]);

  useEffect(() => {
    const interval = setInterval(() => {
      const t = now();
      setMessages((prev) => prev.filter((m) => !m.expiresAt || m.expiresAt > t));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Process incoming broadcast messages
  useEffect(() => {
    if (!received?.length) return;

    const newOnes: BroadcastMessage[] = received.filter((m) => !processedIdsRef.current.has(m.id));
    if (!newOnes.length) return;

    newOnes.forEach((bm) => {
      processedIdsRef.current.add(bm.id);
      const { type, message, source, timestamp } = bm;
      // update lastActive for the source on any message
      if (source) {
        setUsersMap((prev) =>
          prev[source] ? { ...prev, [source]: { ...prev[source], lastActive: now() } } : prev
        );
      }
      switch (type as CollabActionType) {
        case "PRESENCE_HELLO": {
          const user: User = message.user;
          setUsersMap((prev) => ({ ...prev, [user.id]: { ...user, lastActive: now() } }));
          if (user.id !== me.id)
            addActivity({
              type: "join",
              userId: user.id,
              timestamp,
              message: `${user.name} joined`,
            });
          break;
        }
        case "PRESENCE_BYE": {
          const userId: string = message.userId;
          setUsersMap((prev) => {
            const copy = { ...prev };
            delete copy[userId];
            return copy;
          });
          if (userId !== me.id)
            addActivity({ type: "leave", userId, timestamp, message: `User left` });
          break;
        }
        case "CHAT_MESSAGE": {
          const msg: ChatMessage = message;
          if (!msg.expiresAt || msg.expiresAt > now()) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [...prev, msg].sort((a, b) => a.timestamp - b.timestamp);
            });
            addActivity({
              type: "chat",
              userId: msg.userId,
              timestamp: msg.timestamp,
              message: msg.text,
            });
          }
          break;
        }
        case "CHAT_DELETE": {
          const id: string = message.id;
          setMessages((prev) => prev.filter((m) => m.id !== id));
          addActivity({ type: "delete", userId: source, timestamp, message: `deleted a message` });
          break;
        }
        case "COUNTER_UPDATE": {
          const patch: CounterState = message;
          setCounter((prev) => ({ ...prev, ...patch }));
          addActivity({
            type: "counter",
            userId: patch.lastUpdatedBy,
            timestamp: patch.lastUpdatedAt || timestamp,
            message: `counter ${patch.value}`,
          });
          break;
        }
        case "TYPING": {
          const { userId, isTyping } = message as { userId: string; isTyping: boolean };
          setTyping((prev) => ({
            ...prev,
            [userId]: { isTyping, updatedAt: now() },
          }));
          break;
        }
        case "SYNC_REQUEST": {
          const { from } = message as { from: string };
          const snapshot: CollaborativeState = {
            users: usersMap,
            messages,
            counter,
            typing,
            theme,
          };
          broadcast("SYNC_STATE", { snapshot, to: from });
          break;
        }
        case "SYNC_STATE": {
          const { snapshot, to } = message as { snapshot: CollaborativeState; to: string };
          if (to && to !== me.id) return; // not for us
          // Merge snapshot
          setUsersMap((prev) => ({ ...prev, ...snapshot.users }));
          setMessages((prev) => {
            const map: Record<string, ChatMessage> = {};
            [...prev, ...snapshot.messages].forEach((m) => {
              if (!m.expiresAt || m.expiresAt > now()) map[m.id] = m;
            });
            return Object.values(map).sort((a, b) => a.timestamp - b.timestamp);
          });
          setCounter((prev) => {
            const localTs = prev.lastUpdatedAt ?? 0;
            const remoteTs = snapshot.counter.lastUpdatedAt ?? 0;
            return remoteTs > localTs ? snapshot.counter : prev;
          });
          setThemeState((prev) => snapshot.theme ?? prev);
          addActivity({ type: "sync", timestamp, message: `state synced` });
          break;
        }
        case "THEME_SET": {
          const { theme: th } = message as { theme: ThemeMode };
          setThemeState(th);
          addActivity({ type: "theme", userId: source, timestamp, message: `theme -> ${th}` });
          break;
        }
      }
    });

    clearReceivedMessages({ types: REGISTERED_TYPES });
  }, [
    received,
    me.id,
    addActivity,
    broadcast,
    clearReceivedMessages,
    counter,
    messages,
    theme,
    typing,
    usersMap,
  ]);

  const sendMessage = useCallback<UseCollaborativeSessionResult["sendMessage"]>(
    (text, expiresInMs) => {
      const msg: ChatMessage = {
        id: randomId("msg"),
        userId: me.id,
        text,
        timestamp: now(),
        expiresAt: expiresInMs ? now() + expiresInMs : undefined,
      };
      setMessages((prev) => [...prev, msg]);
      broadcast("CHAT_MESSAGE", msg, expiresInMs);
    },
    [broadcast, me.id]
  );

  const deleteMessage = useCallback<UseCollaborativeSessionResult["deleteMessage"]>(
    (id) => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      broadcast("CHAT_DELETE", { id });
    },
    [broadcast]
  );

  const updateCounter = useCallback<UseCollaborativeSessionResult["updateCounter"]>(
    (delta) => {
      setCounter((prev) => {
        const next: CounterState = {
          value: (prev.value ?? 0) + delta,
          lastUpdatedBy: me.id,
          lastUpdatedAt: now(),
        };
        broadcast("COUNTER_UPDATE", next);
        return next;
      });
    },
    [broadcast, me.id]
  );

  const debouncedTypingSend = useMemo(
    () =>
      debounce((isTyping: boolean) => {
        broadcast("TYPING", { userId: me.id, isTyping }, 2000);
      }, 100),
    [broadcast, me.id]
  );

  const markTyping = useCallback<UseCollaborativeSessionResult["markTyping"]>(
    (isTyping) => {
      setTyping((prev) => ({ ...prev, [me.id]: { isTyping, updatedAt: now() } }));
      debouncedTypingSend(isTyping);
    },
    [debouncedTypingSend, me.id]
  );

  const setTheme = useCallback<UseCollaborativeSessionResult["setTheme"]>(
    (mode) => {
      setThemeState(mode);
      broadcast("THEME_SET", { theme: mode });
    },
    [broadcast]
  );

  const users = useMemo(
    () => Object.values(usersMap).sort((a, b) => b.lastActive - a.lastActive),
    [usersMap]
  );

  return {
    me,
    users,
    messages,
    counter,
    typing,
    theme,
    activity,
    loading,
    error: error ?? null,
    sendMessage,
    deleteMessage,
    updateCounter,
    markTyping,
    setTheme,
  };
}

export default useCollaborativeSession;
