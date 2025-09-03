import express from 'express';
import { getUserRooms,createChatRoom } from '../controllers/rooms_messages';
import { attachToken, requireAuth } from '../middleware/auth';

const rooms_messages_router = express.Router();

// GET /rooms -> rooms user belongs to
rooms_messages_router.get("/",requireAuth,getUserRooms);

// POST /rooms (create)
rooms_messages_router.post("/",requireAuth,createChatRoom);

export const ChatRouter = rooms_messages_router