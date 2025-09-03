import { api } from "@/lib/axios";
import ChatRoomPage from "./chatPage"
import { cookies } from "next/headers";
import { getAllUsers } from "@/actions/admin_actions";
import { User } from "@/lib/types";
import {getSocket} from '@/lib/socket'
import { getProfile } from "@/actions/auth_actions";

export default async function ChatRoom({ params }: { params: { id: string } }) {
  const id = await params.id;
  const coocies = await cookies();
  const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY || "");

  return <ChatRoomPage mentorId={id} token={cookie?.value||""}/>

}
