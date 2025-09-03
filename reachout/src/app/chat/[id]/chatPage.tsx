"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Send, Shield, Search, Clock, Star } from "lucide-react"
import Link from "next/link"
import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { useChatRoom } from "@/hooks/use-chatroom"
import { useAuth } from "@/hooks/use-auth"
import { User } from "@/lib/types";
import {format} from 'date-fns/format'
import { getSocket } from "@/lib/socket"
import { getAllProfessionals, getAllUsers } from "@/actions/admin_actions"
import {nanoid} from 'nanoid'

interface Message {
  id: string
  text: string
  sender: "user" | "mentor"
  timestamp: Date
  reactions?: string[]
}

interface Mentor {
  id: string
  name: string
  role: "mentor" | "peer"
  avatar: string
  specialty: string
  isOnline: boolean
  rating: number
  responseTime: string
  bio: string
}
type MessageDTO = {
  id: string;
  roomId: string;
  content: string;
  createdAt: string;
  read: boolean;
  sender: { id: string; username: string; fullName: string | null };
  clientTempId?: string;
};

type Props ={
    token: string
    mentorId:string
}

export default function ChatRoomPage({token,mentorId}:Props) {
  const auth = useAuth();
  const [roomId,setRoomId] = useState<string>("");

  const [selectedMentor, setSelectedMentor] = useState<User | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
const socket = useMemo(() => getSocket(token), [token]);
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const loadingRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const fetchMentorData = async()=>{
    if(!mentorId) return setSelectedMentor(null);
    const users = await getAllUsers();
    const mentor = users.find((u:any)=>u.id===mentorId);
    setSelectedMentor(mentor)
  }
  useEffect(()=>{
    fetchMentorData()
  },[mentorId])

  useEffect(()=>{
    if(!selectedMentor) return;
    const socket = getSocket(token);
    socket.emit("room:create",{memberIds:[selectedMentor?.id,auth?.user.id||""]},(res:any)=>{
      setRoomId(res.roomId);
    })
  },[token,selectedMentor])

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
        if(r===roomId && userId!==auth?.user.id){
            setIsTyping(true);
            setTimeout(()=>{
                setIsTyping(false)
            },1000*2)
        }
      };
      
      inputRef.current?.addEventListener("input",typing)
  
      socket.on("message:new", onNew);
      socket.on("message:read", onRead);
      socket.on("typing", onTyping);
  
      return () => {
        socket.off("message:new", onNew);
        socket.off("message:read", onRead);
        socket.off("typing", onTyping);
        socket.emit("room:leave", roomId);
        inputRef.current?.removeEventListener("input",typing)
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
        const clientTempId = nanoid()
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

  useEffect(() => {
    scrollToBottom()
  }, [messages])




  const handleSendMessage = () => {
    if (!newMessage.trim()) return
    send(newMessage);
    setNewMessage("");
  }

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" className="p-2" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">Chat with {selectedMentor?.fullName}</h1>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Shield className="h-3 w-3" />
            {true ? "Online" : "Offline"} • Private & Anonymous
          </p>
        </div>
        <div className="relative">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-sm">{"👨‍🎓"}</span>
          </div>
          {true && (
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-8">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.sender.id === auth?.user.id ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] ${message.sender.id === auth?.user.id ? "order-2" : "order-1"}`}>
              <div
                className={`p-3 rounded-2xl ${
                  message.sender.id === auth?.user.id
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-card border border-border rounded-bl-md"
                }`}
              >
                <p className="text-sm text-balance">{message.content}</p>
              </div>

              <p className="text-xs text-muted-foreground mt-1 px-1">
                {format(new Date(message.createdAt),"Pp")}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-card border border-border p-3 rounded-2xl rounded-bl-md">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Safety Notice */}
      <div className="px-4 py-2">
        <Card className="p-3 bg-primary/5 border-primary/20">
          <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-2">
            <Shield className="h-3 w-3 text-primary" />
            Conversations are private & anonymous • Crisis support: 988
          </p>
        </Card>
      </div>

      {/* Message Input */}
      <div className="bg-card border-t border-border p-4 pb-24">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Input
            ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="rounded-2xl border-2 focus:border-primary"
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            />
          </div>
          <Button onClick={handleSendMessage} disabled={!newMessage.trim()} className="rounded-2xl px-4 py-2 h-10">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
