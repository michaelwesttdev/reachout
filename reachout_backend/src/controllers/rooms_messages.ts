import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth";
import db from "../utils/db";
import { ReasonPhrases } from "http-status-codes";

export async function getUserRooms(req: AuthRequest, res: Response) {
    // auth like above; for brevity assume userId via header
    try {
        const userId = req.user.id;
        const rooms = await db.usersOnChatRooms.findMany({
            where: { userId },
            include: { chatRoom: {
                include:{
                    users:{
                        include:{
                            user:true
                        }
                    }
                }
            } },
        });
        return res.json({rooms:rooms.map((r) => r.chatRoom),ok:true});
    } catch (error) {
        return res.json({ok:false, message:ReasonPhrases.INTERNAL_SERVER_ERROR})
    }
}

export async function createChatRoom(req: AuthRequest, res: Response) {
  const { memberIds } = req.body;

  // include the current user
  const ids = Array.from(new Set([...memberIds, req.user.id]));

  // Step 1: find all rooms where the current user is a member
  const candidateRooms = await db.chatRoom.findMany({
    where: {
      users: {
        some: { userId: req.user.id }
      }
    },
    include: {
      users: true,
      messages:true
    }
  });

  // Step 2: check if any candidate room has the exact same members
  const existingRoom = candidateRooms.find(room => {
    const roomMemberIds = room.users.map(u => u.userId).sort();
    return (
      roomMemberIds.length === ids.length &&
      roomMemberIds.every((id, i) => id === ids.sort()[i])
    );
  });

  if (existingRoom) {
    return res.status(200).json({ room: existingRoom, existing: true });
  }

  // Step 3: create new room if none exists
  const room = await db.chatRoom.create({
    data: {
      users: {
        createMany: {
          data: ids.map(userId => ({ userId }))
        }
      }
    },
    include: {
      users: true,
      messages:true
    }
  });

  res.status(201).json({ room, existing: false });
}