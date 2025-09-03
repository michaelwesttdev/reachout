import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import db from './utils/db';
import { AuthRouter } from './routes/auth';
import { ChatRouter } from './routes/rooms_messages';
import { UsersRouter } from './routes/users';
import { verifyJWT } from './utils/jwt';
import { JWTSessionPayload } from './types/auth';
import cookieParser from 'cookie-parser'
import { ChatRoom } from './types/chat';
import { StoriesRouter } from './routes/stories';
import { Story } from '../generated/prisma';
import { HelpCenterRouter } from './routes/help';


export default function buildSocketServer() {
  const app = express();
  app.use(cors({
    origin: "http://localhost:3000",  // or your Next.js domain
    credentials: true
  }));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(cookieParser());


  app.get("/health", (_, res) => {
    return res.json({ ok: true });
  });



  //REST API Routes
  app.use('/api/auth', AuthRouter);
  app.use('/api/chat', ChatRouter);
  app.use('/api/users', UsersRouter);
  app.use('/api/stories', StoriesRouter);
  app.use('/api/helpCenter', HelpCenterRouter);

  /* WebSocket */
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*" },
    path: "/ws"
  });

  io.use(async (socket, next) => {
    try {
      // token via auth or Authorization: Bearer <token>
      const authToken =
        (socket.handshake.auth as any)?.token ||
        (socket.handshake.headers.authorization || "").replace(/^Bearer\s+/i, "");

      console.log("trying handshake")
      if (!authToken) return next(new Error("No token"));

      const { sessionId } = await verifyJWT<JWTSessionPayload>(authToken);

      const session = await db.session.findFirst({
        where: {
          id: sessionId,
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

  const onlineUsers = new Map<string, string>();

  // ---- Socket events ----
  io.on("connection", (socket) => {

    console.log("connecting socket ")
    const userId: string = socket.data.userId;
    onlineUsers.set(userId, socket.id);
    io.emit("presence:update", Array.from(onlineUsers.keys()));

    socket.on("presence:update",()=>{
      io.emit("presence:update", Array.from(onlineUsers.keys()));
    })

    // Join all rooms this user belongs to (handy for background notifications)
    socket.on("rooms:joinAll", async () => {
      const rooms = await db.usersOnChatRooms.findMany({
        where: { userId },
        select: { chatRoomId: true },
      });
      rooms.forEach(({ chatRoomId }) => socket.join(chatRoomId));
      socket.emit("rooms:joined", rooms.map((r) => r.chatRoomId));
    });
    socket.on("rooms:list", async () => {
      try {
        // find all rooms for this user
        const rooms = await db.chatRoom.findMany({
          where: {
            users: {
              some: { userId }, // user belongs to the room
            },
          },
          include: {
            users: {
              include: {
                user: { select: { id: true, username: true,fullName:true, role: true } },
              },
            },
            messages: {
              orderBy: { createdAt: "desc" },
              take: 1, // only get last message
              select: { id: true, content: true, createdAt: true },
            },
          },
        });

        // join all rooms so user gets live updates
        rooms.forEach((room) => socket.join(room.id));

        // map to ChatRoom type
        const formatted: ChatRoom[] = rooms.map((room) => ({
          id: room.id,
          members: room.users.map((u) => ({
            id: u.user.id,
            name: u.user.fullName??u.user.username,
            role: u.user.role,
          })),
          lastMessage: room.messages[0]
            ? {
              id: room.messages[0].id,
              text: room.messages[0].content,
              createdAt: room.messages[0].createdAt.toISOString(),
            }
            : undefined,
        }));

        socket.emit("rooms:joined", formatted);
      } catch (err) {
        console.error("rooms:list error", err);
        socket.emit("error", { message: "Failed to fetch rooms" });
      }
    });

    // Create a new room (group or 1-1)
    socket.on(
      "room:create",
      async (
        payload: { memberIds: string[] }, // must contain current userId as well
        cb?: (data: { roomId: string }) => void
      ) => {
        const members = Array.from(new Set([userId, ...payload.memberIds]));

        const candidateRooms = await db.chatRoom.findMany({
          where: {
            users: {
              some: { userId }
            }
          },
          include: {
            users: true,
            messages: true
          }
        });
        const existingRoom = candidateRooms.find(room => {
          const roomMemberIds = room.users.map(u => u.userId).sort();
          return (
            roomMemberIds.length === members.length &&
            roomMemberIds.every((id, i) => id === members.sort()[i])
          );
        });
        if (existingRoom) {
          socket.join(existingRoom.id);
          // Notify other members if connected (optional)
          members.forEach((m) => io.to(m).emit?.("room:new", { roomId: existingRoom.id }));
          cb?.({ roomId: existingRoom.id })
        } else {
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
      }
    );

    // Join a room the user is a member of
    socket.on("room:join", async (roomId: string, cb?: (ok: boolean) => void) => {
      console.log("joining room: ",roomId)
      if(!roomId){ 
        cb?.(false);
        return;
      }
      const ismember = await isMember(userId, roomId)
      if (!ismember) {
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
          console.log("not a member")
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

        const members = await db.usersOnChatRooms.findMany({ where: { chatRoomId: roomId } });
        for (const member of members) {
          if (member.userId !== userId) {
            const recipientSocketId = onlineUsers.get(member.userId);
            if (recipientSocketId) {
              io.to(recipientSocketId).emit("message:notify", message);
            }
          }

        }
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

    socket.on("feed:update",async (
        payload: {story:Story},
        cb?: (data: { items: any[]; nextCursor?: string }) => void
      ) => {
        const story = await db.story.findUnique({
          where:{
            id:payload.story.id
          },
          include:{
            author:true
          }
        })
        io.emit("feed:new", story)
      })

    // Private room for user-level notifications (optional)
    socket.join(userId);

    socket.on("disconnect", () => {
      // cleanup if needed
      onlineUsers.delete(userId);
      io.emit("presence:update", Array.from(onlineUsers.keys()));
    });
  });

  return { httpServer };

}
