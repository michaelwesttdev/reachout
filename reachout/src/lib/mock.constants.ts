import { BookOpen, Brain, MapPin, MessageCircle } from "lucide-react"
import { Feature } from "./types"

export const moodOptions = [
  { emoji: "😊", label: "Great", color: "text-green-500" },
  { emoji: "😌", label: "Good", color: "text-blue-500" },
  { emoji: "😐", label: "Okay", color: "text-yellow-500" },
  { emoji: "😔", label: "Not great", color: "text-orange-500" },
  { emoji: "😢", label: "Struggling", color: "text-red-500" },
]

export const features:Feature[] = [
  {
    icon: MessageCircle,
    emoji: "🗨️",
    title: "Chat with a Mentor",
    href: "/chat",
    description: "Get support from trained mentors",
    color: "from-blue-400/20 to-blue-600/20",
    hoverColor: "hover:from-blue-400/30 hover:to-blue-600/30",
  },
  {
    icon: BookOpen,
    emoji: "📖",
    title: "Recovery Stories",
    href: "/stories",
    description: "Read inspiring journeys",
    color: "from-purple-400/20 to-purple-600/20",
    hoverColor: "hover:from-purple-400/30 hover:to-purple-600/30",
  },
  {
    icon: MapPin,
    emoji: "📍",
    title: "Find Help Near You",
    href: "/help-centers",
    description: "Locate nearby resources",
    color: "from-green-400/20 to-green-600/20",
    hoverColor: "hover:from-green-400/30 hover:to-green-600/30",
  },
  {
    icon: Brain,
    emoji: "🎮",
    title: "Wellness Quiz",
    href: "/quiz",
    description: "Check your mental wellness",
    color: "from-orange-400/20 to-orange-600/20",
    hoverColor: "hover:from-orange-400/30 hover:to-orange-600/30",
  },
]

