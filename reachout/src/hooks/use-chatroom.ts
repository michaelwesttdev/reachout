// hooks/useChatRoom.ts
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

type MessageDTO = {
  id: string;
  roomId: string;
  content: string;
  createdAt: string;
  read: boolean;
  sender: { id: string; username: string; fullName: string | null };
  clientTempId?: string;
};

export function useChatRoom({
  token,
  roomId,
}: {
  token: string;
  roomId: string;
}) {
  const socket = useMemo(() => getSocket(token), [token]);
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const loadingRef = useRef(false);

  // join room
  useEffect(() => {
    if(!roomId) return;
    socket.emit("room:join", roomId, (ok: boolean) => {
      if (ok) {
        socket.emit("messages:history", { roomId }, (res: any) => {
          setMessages(res.items.reverse()); // oldest -> newest
          setNextCursor(res.nextCursor);
        });
      }
    });

    const onNew = (m: MessageDTO) => {
      if (m.roomId === roomId) setMessages((prev) => [...prev, m]);
    };
    const onRead = ({ messageId }: { messageId: string }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, read: true } : m))
      );
    };
    const onTyping = ({ roomId: r, userId }: any) => {
      // expose to UI if you want
    };

    socket.on("message:new", onNew);
    socket.on("message:read", onRead);
    socket.on("typing", onTyping);

    return () => {
      socket.off("message:new", onNew);
      socket.off("message:read", onRead);
      socket.off("typing", onTyping);
      socket.emit("room:leave", roomId);
    };
  }, [roomId, socket]);

  const loadMore = useCallback(() => {
    if (loadingRef.current || !nextCursor) return;
    loadingRef.current = true;
    socket.emit(
      "messages:history",
      { roomId, cursor: nextCursor },
      (res: any) => {
        setMessages((prev) => [...res.items.reverse(), ...prev]);
        setNextCursor(res.nextCursor);
        loadingRef.current = false;
      }
    );
  }, [nextCursor, roomId, socket]);

  const send = useCallback(
    (text: string) => {
      const clientTempId = crypto.randomUUID();
      socket.emit(
        "message:send",
        { roomId, content: text, clientTempId },
        (saved: MessageDTO | { error: string }) => {
          // server echoes back canonical message; optimistic update optional
          console.log(saved)
        }
      );
    },
    [roomId, socket]
  );

  const markRead = useCallback(
    (messageId: string) => {
      socket.emit("message:read", { messageId });
    },
    [socket]
  );

  const typing = useCallback(() => {
    socket.emit("typing", roomId);
  }, [roomId, socket]);

  return { messages, send, loadMore, hasMore: !!nextCursor, typing, markRead };
}