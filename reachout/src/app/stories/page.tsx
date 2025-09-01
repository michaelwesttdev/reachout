"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, X, Heart, Star, Sparkles } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

type Category = "success" | "ongoing" | "all";

interface Story {
  id: string
  title: string
  snippet: string
  emoji: string
  category: Category
  author: string
  timestamp: Date
  likes: number
}

const initialStories: Story[] = [
  {
    id: "1",
    title: "Finding My Voice Again",
    snippet:
      "After months of feeling lost, I discovered that journaling helped me process my emotions. It wasn't easy at first, but now I write every morning and it's become my safe space...",
    emoji: "🌟",
    category: "success",
    author: "Anonymous",
    timestamp: new Date(Date.now() - 86400000),
    likes: 24,
  },
  {
    id: "2",
    title: "Learning to Ask for Help",
    snippet:
      "I used to think asking for help was a sign of weakness. But reaching out to my school counselor was the best decision I ever made. Now I'm learning healthy coping strategies...",
    emoji: "💪",
    category: "ongoing",
    author: "Anonymous",
    timestamp: new Date(Date.now() - 172800000),
    likes: 18,
  },
  {
    id: "3",
    title: "Small Steps, Big Changes",
    snippet:
      "Recovery isn't linear, and that's okay. Some days are harder than others, but I've learned to celebrate the small victories. Today I got out of bed, and that's enough...",
    emoji: "🌱",
    category: "ongoing",
    author: "Anonymous",
    timestamp: new Date(Date.now() - 259200000),
    likes: 31,
  },
  {
    id: "4",
    title: "From Darkness to Light",
    snippet:
      "Six months ago, I couldn't imagine feeling happy again. Today, I laughed with my friends and felt genuine joy. The journey was hard, but I'm so grateful I kept going...",
    emoji: "☀️",
    category: "success",
    author: "Anonymous",
    timestamp: new Date(Date.now() - 345600000),
    likes: 42,
  },
]

const filterTabs = [
  { id: "all", label: "All", icon: Sparkles },
  { id: "success", label: "Success", icon: Star },
  { id: "ongoing", label: "Ongoing Journey", icon: Heart },
]

export default function StoriesPage() {
  const [stories, setStories] = useState<Story[]>(initialStories)
  const [activeFilter, setActiveFilter] = useState<"all" | "success" | "ongoing">("all")
  const [showModal, setShowModal] = useState(false)
  const [newStory, setNewStory] = useState<Omit<Story,"id"|"timestamp"|"likes">>({ title: "", snippet: "", emoji: "🌟", category: "ongoing",author:"" })

  const filteredStories = stories.filter((story) => activeFilter === "all" || story.category === activeFilter)

  const handleSubmitStory = () => {
    if (!newStory.title.trim() || !newStory.snippet.trim()) return

    const story: Story = {
      id: Date.now().toString(),
      title: newStory.title,
      snippet: newStory.snippet,
      emoji: newStory.emoji,
      category: newStory.category,
      author: "Anonymous",
      timestamp: new Date(),
      likes: 0,
    }

    setStories((prev) => [story, ...prev])
    setNewStory({ title: "", snippet: "", emoji: "🌟", category: "ongoing",author:"" })
    setShowModal(false)
  }

  const handleLike = (storyId: string) => {
    setStories((prev) => prev.map((story) => (story.id === storyId ? { ...story, likes: story.likes + 1 } : story)))
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">Recovery Stories</h1>
          <p className="text-xs text-muted-foreground">Share hope, find inspiration</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 py-4">
        <div className="flex gap-2 overflow-x-auto">
          {filterTabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl whitespace-nowrap transition-all ${
                  activeFilter === tab.id
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Stories List */}
      <div className="px-4 space-y-4">
        {filteredStories.map((story) => (
          <Card key={story.id} className="p-4 hover:shadow-lg transition-shadow border-l-4 border-l-primary/30">
            <div className="flex items-start gap-3">
              <div className="text-2xl">{story.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-sm text-balance leading-tight">{story.title}</h3>
                  <div
                    className={`px-2 py-1 rounded-full text-xs ${
                      story.category === "success" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {story.category === "success" ? "Success" : "Journey"}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground text-balance leading-relaxed mb-3">{story.snippet}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{story.author}</span>
                    <span>{story.timestamp.toLocaleDateString()}</span>
                  </div>
                  <button
                    onClick={() => handleLike(story.id)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Heart className="h-3 w-3" />
                    <span>{story.likes}</span>
                  </button>
                </div>
              </div>
            </div>
          </Card>
        ))}

        {filteredStories.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📖</div>
            <h3 className="font-semibold text-lg mb-2">No stories yet</h3>
            <p className="text-muted-foreground text-sm">Be the first to share your journey!</p>
          </div>
        )}
      </div>

      {/* Floating Add Button */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-xl hover:shadow-2xl transition-all duration-200 flex items-center justify-center hover:scale-110"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Share Your Story</h2>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-muted rounded-full">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Story Title</label>
                  <Input
                    value={newStory.title}
                    onChange={(e) => setNewStory((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Give your story a title..."
                    className="rounded-2xl"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Your Story</label>
                  <Textarea
                    value={newStory.snippet}
                    onChange={(e) => setNewStory((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder="Share your journey, what you've learned, or what's helping you..."
                    className="rounded-2xl min-h-32 resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Mood Emoji</label>
                  <div className="flex gap-2">
                    {["🌟", "💪", "🌱", "☀️", "💙", "🦋", "🌈"].map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => setNewStory((prev) => ({ ...prev, emoji }))}
                        className={`p-2 rounded-2xl text-xl transition-all ${
                          newStory.emoji === emoji ? "bg-primary/20 scale-110" : "hover:bg-muted"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setNewStory((prev) => ({ ...prev, category: "ongoing" }))}
                      className={`px-4 py-2 rounded-2xl text-sm transition-all ${
                        newStory.category === "ongoing"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      Ongoing Journey
                    </button>
                    <button
                      onClick={() => setNewStory((prev) => ({ ...prev, category: "success" }))}
                      className={`px-4 py-2 rounded-2xl text-sm transition-all ${
                        newStory.category === "success"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      Success Story
                    </button>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-2xl p-3">
                  <p className="text-xs text-muted-foreground text-center">
                    Your story will be shared anonymously and can inspire others on their journey 💙
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1 rounded-2xl">
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitStory}
                    disabled={!newStory.title.trim() || !newStory.snippet.trim()}
                    className="flex-1 rounded-2xl"
                  >
                    Share Story
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <BottomNavigation />
    </div>
  )
}
