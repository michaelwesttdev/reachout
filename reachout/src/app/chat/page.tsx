"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, Clock, Star } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { User } from "@/lib/types"
import { getAllProfessionals } from "@/actions/admin_actions"
import { useAuth } from "@/hooks/use-auth"
import { getSocket } from "@/lib/socket"
import { getProfile } from "@/actions/auth_actions"

type ChatRoom = {
  id: string;
  members: { id: string; name: string; role: string }[];
  lastMessage?: { id: string; text: string; createdAt: string };
};

export default function ChatPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterOnline, setFilterOnline] = useState(false)
  const [filterRole, setFilterRole] = useState<"all" | "mentor" | "peer">("all");
  const router = useRouter();
  const [mentors,setMentors] = useState<(User&{id:string})[]>([])
  const [chats, setChats] = useState<ChatRoom[]>([]);
  const auth = useAuth();
  const [onlineUsers,setOnlineUsers] = useState<string[]>([]);

  /** Fetch mentors */
  async function getMentors(){
    const pros = await getAllProfessionals();
    const user = await getProfile();
    setMentors(pros.filter((m:any)=>m.id!==user?.user?.id));
  }
  useEffect(()=>{
    getMentors()
  },[]);

  /** Fetch chats via socket */
  useEffect(() => {
    const token = auth?.token||""
    if (!token) return;

    const socket = getSocket(token);

    socket.emit("rooms:list", {});

    socket.on("rooms:joined",(rooms:ChatRoom[])=>{
      setChats(rooms);
    })

    socket.on("room:new", (chat: ChatRoom) => {
      socket.emit("rooms:list", {})
    });

    socket.on("message:notify", (message) => {
      setChats((prev) => {
        const idx = prev.findIndex((c) => c.id === message.roomId);
        if (idx === -1) return prev;

        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          lastMessage: {
            id:message.id,
            text:message.content,
            createdAt:message.createdAt
          },
        };
        return [updated[idx], ...updated.filter((_, i) => i !== idx)];
      });
    });
    socket.on("presence:update", (users: string[]) => {
    setOnlineUsers(users);
  });
  socket.emit("presence:update", (users: string[]) => {
    setOnlineUsers(users);
  });

    return () => {
      socket.off("rooms:list");
      socket.off("rooms:joined");
      socket.off("room:new");
      socket.off("message:notify");
      socket.off("presence:update");
    };
  }, [auth]);

  /** Apply filters */
  const filteredMentors = mentors.filter((mentor) => {
  // check if user already has a chat with this mentor
  const alreadyInChat = chats.some((chat) =>
    chat.members.some((m) => m.id === mentor.id)
  );

  if (alreadyInChat) return false; // exclude if already in chat

  const matchesSearch =
    mentor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.profession.toLowerCase().includes(searchQuery.toLowerCase());
  
  const isOnline = filterOnline?onlineUsers.find(u=>u===mentor.id):true;

  const matchesRole =
    filterRole === "all" ||
    (mentor.role === "Professional" && filterRole === "mentor");

  return matchesSearch && isOnline && matchesRole;
});

  const filteredChats = chats.filter((chat) => {
    const other = chat.members.find(m => m.id !== auth?.user?.id);
    const isOnline = filterOnline?onlineUsers.find(u=>other?.id===u):true;
    return (
      (other?.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      chat.lastMessage?.text.toLowerCase().includes(searchQuery.toLowerCase())) &&
      isOnline
    );
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">
            {
              auth?.user?.role ==="Professional"?"Help With A Full Heart":"Choose Your Support"
            }
            </h1>
          <p className="text-xs text-muted-foreground">
            {
              auth?.user?.role === "Professional"?"See Those who need your help":"Search professionals or continue chats"
            }
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, specialty, or chat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-2xl"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filterRole === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterRole("all")}
            className="rounded-full"
          >
            All
          </Button>
          <Button
            variant={filterOnline ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterOnline(!filterOnline)}
            className="rounded-full"
          >
            🟢 Online Only
          </Button>
        </div>
      </div>

      {/* Chats Section */}
      <div className="px-4">
        {filteredChats.length > 0 && (
          <h2 className="text-sm font-semibold text-muted-foreground mb-2">Your Chats</h2>
        )}
        <div className="space-y-3">
          {filteredChats.map((chat) => {
            const other = chat.members.find(m => m.id !== auth?.user.id);
            const isOnline = onlineUsers.find(u=>u===other?.id)
            return (
              <Card
                key={chat.id}
                className="p-4 cursor-pointer hover:shadow-md"
                onClick={() => router.push(`/chat/${other?.id}`)}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-xl">
                    {"💬"}
                  </div>
                  {
                    isOnline&&<div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background"></div>
                  }
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{other?.name} {isOnline&&<Badge variant={"default"} className="text-xs">Online</Badge>}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {chat.lastMessage?.text || "No messages yet"}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Professionals Section */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground mb-2">Professionals</h2>
        {filteredMentors.map((mentor) => {
          const isOnline = onlineUsers.find(u=>u===mentor?.id)
          return <Card
            key={mentor.id}
            className="p-4 cursor-pointer transition-all hover:shadow-md"
            onClick={() => router.push(`/chat/${mentor.id}`)}
          >
            <div className="flex items-start gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-xl">
                  {"👨‍🎓"}
                </div>
                {isOnline&&<div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background"></div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-sm">{mentor.fullName}</h3>
                  <Badge variant={"default"} className="text-xs">
                    {mentor.role}
                  </Badge>
                </div>
                <p className="text-xs text-primary font-medium mb-1">{mentor.profession}</p>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{"Bio"}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span>{4.5}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{"Usually responds in 2-4 hours"}</span>
                  </div>
                  {isOnline&&<Badge variant={"default"} className="text-xs">Online</Badge>}
                </div>
              </div>
            </div>
          </Card>
})}
      </div>
    </div>
  )
}
