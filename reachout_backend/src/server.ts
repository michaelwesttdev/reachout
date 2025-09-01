import express from 'express';
import cors from 'cors';
import {createServer} from 'http';
import {Server} from 'socket.io';
import db from './utils/db';
import { AuthRouter } from './routes/auth';
import { verifyJWT } from './utils/jwt';
import { JWTSessionPayload } from './types/auth';


export default function buildSocketServer() {
    const app = express();
    app.use(cors());
    app.use(express.urlencoded({extended:true}));
    app.use(express.json());

    app.get("/health",(_,res)=>{
        return res.json({ok:true});
    });

    //REST API Routes
    app.use('/api/auth',AuthRouter);

    /* WebSocket */
    const httpServer = createServer(app);
    const io = new Server(httpServer,{
        cors:{origin:"*"},
        path:"/ws"
    });

    io.use(async (socket, next) => {
    try {
      // token via auth or Authorization: Bearer <token>
      const authToken =
        (socket.handshake.auth as any)?.token ||
        (socket.handshake.headers.authorization || "").replace(/^Bearer\s+/i, "");

        console.log("trying handshake")
      if (!authToken) return next(new Error("No token"));

      const {sessionId} = await verifyJWT<JWTSessionPayload>(authToken);



      const session = await db.session.findFirst({
        where: {
          id: sessionId,
          expiresAt: { gt: new Date() },
          user: { isActive: true },
        },
        include: { user: true },
      });

      if (!session) return next(new Error("Invalid session"));

      // attach user data to socket
      socket.data.userId = session.userId;
      socket.data.user = {
        id: session.user.id,
        username: session.user.username,
        role: session.user.role,
      };

      next();
    } catch (err) {
      next(err as any);
    }
  });

  // ---- Helpers ----
  const isMember = async (userId: string, chatRoomId: string) => {
    const rel = await db.usersOnChatRooms.findUnique({
      where: { userId_chatRoomId: { userId, chatRoomId } },
    });
    return !!rel;
  };

  // ---- Socket events ----
  io.on("connection", (socket) => {
    const userId: string = socket.data.userId;

    // Join all rooms this user belongs to (handy for background notifications)
    socket.on("rooms:joinAll", async () => {
      const rooms = await db.usersOnChatRooms.findMany({
        where: { userId },
        select: { chatRoomId: true },
      });
      rooms.forEach(({ chatRoomId }) => socket.join(chatRoomId));
      socket.emit("rooms:joined", rooms.map((r) => r.chatRoomId));
    });

    // Create a new room (group or 1-1)
    socket.on(
      "room:create",
      async (
        payload: { memberIds: string[] }, // must contain current userId as well
        cb?: (data: { roomId: string }) => void
      ) => {
        const members = Array.from(new Set([userId, ...payload.memberIds]));
        const room = await db.chatRoom.create({ data: {} });

        await db.usersOnChatRooms.createMany({
          data: members.map((m) => ({ userId: m, chatRoomId: room.id })),
          skipDuplicates: true,
        });

        // Auto-join creator
        socket.join(room.id);

        // Notify other members if connected (optional)
        members.forEach((m) => io.to(m).emit?.("room:new", { roomId: room.id }));

        cb?.({ roomId: room.id });
      }
    );

    // Join a room the user is a member of
    socket.on("room:join", async (roomId: string, cb?: (ok: boolean) => void) => {
      if (!(await isMember(userId, roomId))) {
        cb?.(false);
        return;
      }
      socket.join(roomId);
      cb?.(true);
    });

    // Leave a room
    socket.on("room:leave", async (roomId: string) => {
      socket.leave(roomId);
    });

    // Send message
    socket.on(
      "message:send",
      async (
        payload: { roomId: string; content: string; clientTempId?: string },
        cb?: (saved: any) => void
      ) => {
        const { roomId, content, clientTempId } = payload;

        if (!content?.trim()) return;

        if (!(await isMember(userId, roomId))) {
          cb?.({ error: "Not a member" });
          return;
        }

        const message = await db.message.create({
          data: {
            roomId,
            senderId: userId,
            content,
            // read stays false for others (you could store per-user reads in a join table, but your schema has a single boolean)
            read: true, // mark sender-side as read; receivers will flip theirs when they read via a different field/model in a real app
          },
          include: {
            sender: { select: { id: true, username: true, fullName: true } },
          },
        });

        const dto = {
          id: message.id,
          roomId,
          content: message.content,
          createdAt: message.createdAt,
          read: message.read,
          sender: message.sender,
          clientTempId,
        };

        // Emit to everyone in the room
        io.to(roomId).emit("message:new", dto);
        cb?.(dto);
      }
    );

    // Typing indicator
    socket.on("typing", (roomId: string) => {
      socket.to(roomId).emit("typing", { roomId, userId });
    });

    // Read receipt (simple: mark message.read = true)
    socket.on(
      "message:read",
      async ({ messageId }: { messageId: string }) => {
        const msg = await db.message.findUnique({ where: { id: messageId } });
        if (!msg) return;
        if (!(await isMember(userId, msg.roomId))) return;

        // NOTE: Your schema has one boolean `read` per message (not per-user).
        // This marks the message as globally read once any receiver views it.
        // For per-user receipts, you'd add a MessageRead table keyed by (messageId, userId).
        await db.message.update({
          where: { id: messageId },
          data: { read: true },
        });
        io.to(msg.roomId).emit("message:read", { messageId });
      }
    );

    // History pagination
    socket.on(
      "messages:history",
      async (
        payload: { roomId: string; cursor?: string; take?: number },
        cb?: (data: { items: any[]; nextCursor?: string }) => void
      ) => {
        const { roomId, cursor, take = 20 } = payload;

        if (!(await isMember(userId, roomId))) {
          cb?.({ items: [] });
          return;
        }

        const items = await db.message.findMany({
          where: { roomId },
          orderBy: { createdAt: "desc" },
          take: take + 1,
          ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
          include: {
            sender: { select: { id: true, username: true, fullName: true } },
          },
        });

        let nextCursor: string | undefined = undefined;
        if (items.length > take) {
          const next = items.pop()!;
          nextCursor = next.id;
        }

        cb?.({
          items: items
            .slice() // descending -> client may reverse for rendering
            .map((m) => ({
              id: m.id,
              roomId: m.roomId,
              content: m.content,
              createdAt: m.createdAt,
              read: m.read,
              sender: m.sender,
            })),
          nextCursor,
        });
      }
    );

    // Private room for user-level notifications (optional)
    socket.join(userId);

    socket.on("disconnect", () => {
      // cleanup if needed
    });
  });

  return { httpServer };

}
