"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Send, Shield, Search, Clock, Star } from "lucide-react"
import Link from "next/link"
import { useState, useRef, useEffect } from "react"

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

const mentors: Mentor[] = [
  {
    id: "1",
    name: "Sarah Chen",
    role: "mentor",
    avatar: "👩‍💼",
    specialty: "Anxiety & Stress",
    isOnline: true,
    rating: 4.9,
    responseTime: "Usually responds in 2-5 min",
    bio: "Licensed counselor with 5+ years helping teens with anxiety",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    role: "peer",
    avatar: "👨‍🎓",
    specialty: "Depression Support",
    isOnline: true,
    rating: 4.8,
    responseTime: "Usually responds in 5-10 min",
    bio: "Peer supporter who's been through similar struggles",
  },
  {
    id: "3",
    name: "Emma Rodriguez",
    role: "mentor",
    avatar: "👩‍⚕️",
    specialty: "Self-Harm Recovery",
    isOnline: false,
    rating: 4.9,
    responseTime: "Usually responds in 1-3 hours",
    bio: "Specialized therapist in self-harm and recovery support",
  },
  {
    id: "4",
    name: "Alex Kim",
    role: "peer",
    avatar: "👨‍💻",
    specialty: "Social Anxiety",
    isOnline: true,
    rating: 4.7,
    responseTime: "Usually responds in 3-8 min",
    bio: "College student who overcame social anxiety, here to help",
  },
  {
    id: "5",
    name: "Dr. Lisa Park",
    role: "mentor",
    avatar: "👩‍🔬",
    specialty: "Eating Disorders",
    isOnline: false,
    rating: 5.0,
    responseTime: "Usually responds in 2-4 hours",
    bio: "Clinical psychologist specializing in eating disorder recovery",
  },
]

const reactionEmojis = [
  { emoji: "💙", label: "Heart" },
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "🙏", label: "Thank you" },
]

export default function ChatPage() {
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterOnline, setFilterOnline] = useState(false)
  const [filterRole, setFilterRole] = useState<"all" | "mentor" | "peer">("all")

  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const filteredMentors = mentors.filter((mentor) => {
    const matchesSearch =
      mentor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.specialty.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesOnline = !filterOnline || mentor.isOnline
    const matchesRole = filterRole === "all" || mentor.role === filterRole

    return matchesSearch && matchesOnline && matchesRole
  })

  const handleSelectMentor = (mentor: Mentor) => {
    setSelectedMentor(mentor)
    const welcomeMessage: Message = {
      id: "1",
      text: `Hi there! I'm ${mentor.name}. ${mentor.bio} How are you feeling today? 😊`,
      sender: "mentor",
      timestamp: new Date(),
    }
    setMessages([welcomeMessage])
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (!newMessage.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: newMessage,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setNewMessage("")
    setIsTyping(true)

    // Simulate mentor response
    setTimeout(() => {
      const mentorResponses = [
        "Thank you for sharing that with me. How does that make you feel?",
        "I hear you. That sounds really challenging. You're being so brave by talking about it.",
        "It's completely normal to feel that way. What do you think might help you right now?",
        "I'm proud of you for reaching out. That takes real courage. 💙",
        "Those feelings are valid. Have you tried any coping strategies that work for you?",
      ]

      const mentorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: mentorResponses[Math.floor(Math.random() * mentorResponses.length)],
        sender: "mentor",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, mentorMessage])
      setIsTyping(false)
    }, 2000)
  }

  const handleReaction = (messageId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === messageId) {
          const reactions = msg.reactions || []
          const hasReaction = reactions.includes(emoji)
          return {
            ...msg,
            reactions: hasReaction ? reactions.filter((r) => r !== emoji) : [...reactions, emoji],
          }
        }
        return msg
      }),
    )
  }

  if (!selectedMentor) {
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
            <h1 className="font-semibold text-lg">Choose Your Support</h1>
            <p className="text-xs text-muted-foreground">Select a mentor or peer to chat with</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or specialty..."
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
              variant={filterRole === "mentor" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterRole("mentor")}
              className="rounded-full"
            >
              👩‍💼 Mentors
            </Button>
            <Button
              variant={filterRole === "peer" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterRole("peer")}
              className="rounded-full"
            >
              👥 Peers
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

        {/* Mentor List */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3">
          {filteredMentors.map((mentor) => (
            <Card
              key={mentor.id}
              className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                mentor.isOnline ? "border-primary/20" : "opacity-75"
              }`}
              onClick={() => handleSelectMentor(mentor)}
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-xl">
                    {mentor.avatar}
                  </div>
                  {mentor.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background"></div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{mentor.name}</h3>
                    <Badge variant={mentor.role === "mentor" ? "default" : "secondary"} className="text-xs">
                      {mentor.role}
                    </Badge>
                  </div>

                  <p className="text-xs text-primary font-medium mb-1">{mentor.specialty}</p>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{mentor.bio}</p>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span>{mentor.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{mentor.responseTime}</span>
                    </div>
                    <Badge variant={mentor.isOnline ? "default" : "secondary"} className="text-xs">
                      {mentor.isOnline ? "Online" : "Offline"}
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {filteredMentors.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No mentors found matching your criteria</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("")
                  setFilterOnline(false)
                  setFilterRole("all")
                }}
                className="mt-2"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        <BottomNavigation />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" className="p-2" onClick={() => setSelectedMentor(null)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">Chat with {selectedMentor.name}</h1>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Shield className="h-3 w-3" />
            {selectedMentor.isOnline ? "Online" : "Offline"} • Private & Anonymous
          </p>
        </div>
        <div className="relative">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-sm">{selectedMentor.avatar}</span>
          </div>
          {selectedMentor.isOnline && (
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-32">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] ${message.sender === "user" ? "order-2" : "order-1"}`}>
              <div
                className={`p-3 rounded-2xl ${
                  message.sender === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-card border border-border rounded-bl-md"
                }`}
              >
                <p className="text-sm text-balance">{message.text}</p>
              </div>

              {/* Reactions */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex gap-1">
                  {reactionEmojis.map((reaction) => (
                    <button
                      key={reaction.emoji}
                      onClick={() => handleReaction(message.id, reaction.emoji)}
                      className={`p-1 rounded-full text-xs transition-all ${
                        message.reactions?.includes(reaction.emoji) ? "bg-primary/20 scale-110" : "hover:bg-muted"
                      }`}
                    >
                      {reaction.emoji}
                    </button>
                  ))}
                </div>
                {message.reactions && message.reactions.length > 0 && (
                  <div className="flex gap-1">
                    {message.reactions.map((reaction, index) => (
                      <span key={index} className="text-xs bg-muted px-2 py-1 rounded-full">
                        {reaction}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-xs text-muted-foreground mt-1 px-1">
                {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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
