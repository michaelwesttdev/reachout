"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus, X, Heart, Star, Sparkles } from "lucide-react"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getSocket } from "@/lib/socket"

import { getStories, createStory, likeStory, type Story, type Category } from "@/actions/stories"
import { useAuth } from "@/hooks/use-auth"
import type { Socket } from "socket.io-client"

const filterTabs = [
  { id: "all", label: "All", icon: Sparkles },
  { id: "Success", label: "Success", icon: Star },
  { id: "Ongoing", label: "Ongoing Journey", icon: Heart },
]

export default function StoriesPage() {
  const [stories, setStories] = useState<Story[]>([])
  const [activeFilter, setActiveFilter] = useState<Category>("all")
  const [showModal, setShowModal] = useState(false)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)
  const [loading, setLoading] = useState(false)
  const [socket, setSocket] = useState<Socket>()
  const auth = useAuth()
  const [newStory, setNewStory] = useState<Omit<Story, "id" | "createdAt" | "likes" | "author">>({
    title: "",
    content: "",
    emoji: "🌟",
    category: "Ongoing",
  })

  // ✅ Load stories once
  useEffect(() => {
    getStories().then(setStories)
  }, [])

  const filteredStories = stories.filter((story) => activeFilter === "all" || story.category === activeFilter)

  // ✅ Submit story
  const handleSubmitStory = async () => {
    if (!newStory.title.trim() || !newStory.content.trim()) return
    setLoading(true)

    const created = await createStory(newStory)
    if (created) {
      socket?.emit("feed:update", { story: created })
      setNewStory({ title: "", content: "", emoji: "🌟", category: "Ongoing" })
      setShowModal(false)
    }
    setLoading(false)
  }

  // ✅ Like story
  const handleLike = async (storyId: string) => {
    const updated = await likeStory(storyId)
    if (updated) {
      socket?.emit("feed:update", { story: updated })
      if (selectedStory && selectedStory.id === storyId) {
        setSelectedStory(updated)
      }
    }
  }

  useEffect(() => {
    const token = auth?.token || ""
    if (!token) return

    setSocket(getSocket(token))

    socket?.on("feed:new", (story) => {
      setStories((prev) => {
        console.log("updating...")

        let updated = [...prev]
        const exists = updated.some(s=>s.id===story.id);
        if(exists){
          updated = updated.map(s=>{
            if(s.id===story.id){
              return story;
            }else{
              return s;
            }
          })
        }else{
          updated = [story,...updated]
        }
        return updated
      })
    })

    return () => {
      socket?.off("feed:new")
    }
  }, [auth, socket])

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
                onClick={() => setActiveFilter(tab.id as Category)}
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
          <Card
            key={story.id}
            className="p-4 hover:shadow-lg transition-shadow border-l-4 border-l-primary/30 cursor-pointer"
            onClick={() => setSelectedStory(story)}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl">{story.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-sm leading-tight">{story.title}</h3>
                  <div
                    className={`px-2 py-1 rounded-full text-xs ${
                      story.category === "Success" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {story.category === "Success" ? "Success" : "Journey"}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">{story.content.slice(0, 120)}...</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{story.author.role === "Professional" ? story.author.username : "Anonymous"}</span>
                    <span>{new Date(story.createdAt).toLocaleDateString()}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleLike(story.id)
                    }}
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

      <Dialog open={!!selectedStory} onOpenChange={() => setSelectedStory(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedStory && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{selectedStory.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <DialogTitle className="text-xl font-semibold leading-tight mb-2">
                      {selectedStory.title}
                    </DialogTitle>
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`px-3 py-1 rounded-full text-sm ${
                          selectedStory.category === "Success"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {selectedStory.category === "Success" ? "Success Story" : "Ongoing Journey"}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>
                          {selectedStory.author.role === "Professional" ? selectedStory.author.username : "Anonymous"}
                        </span>
                        <span>{new Date(selectedStory.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <div className="prose prose-sm max-w-none">
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">{selectedStory.content}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleLike(selectedStory.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Heart className="h-4 w-4" />
                      <span className="text-sm font-medium">{selectedStory.likes}</span>
                    </button>
                  </div>

                  <Button variant="outline" onClick={() => setSelectedStory(null)} className="rounded-full">
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Story Modal */}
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
                    value={newStory.content}
                    onChange={(e) => setNewStory((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder="Share your journey..."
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
                      onClick={() => setNewStory((prev) => ({ ...prev, category: "Ongoing" }))}
                      className={`px-4 py-2 rounded-2xl text-sm transition-all ${
                        newStory.category === "Ongoing"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      Ongoing Journey
                    </button>
                    <button
                      onClick={() => setNewStory((prev) => ({ ...prev, category: "Success" }))}
                      className={`px-4 py-2 rounded-2xl text-sm transition-all ${
                        newStory.category === "Success"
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
                    disabled={!newStory.title.trim() || !newStory.content.trim() || loading}
                    className="flex-1 rounded-2xl"
                  >
                    {loading ? "Sharing..." : "Share Story"}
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
