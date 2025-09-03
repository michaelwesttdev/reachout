"use server"

import { api } from "@/lib/axios"
import { User } from "@/lib/types"
import { BACKEND__API_URL } from "@/lib/utils"
import { cookies } from "next/headers"

export type Category = "Success" | "Ongoing" | "all"

export interface Story {
  id: string
  title: string
  content: string
  emoji: string
  category: Category
  author: User
  createdAt: string
  likes: number
}

// ✅ Fetch all stories
export async function getStories(): Promise<Story[]> {
  const coocies = await cookies();
      const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
  try {
    const res = await api.get(`${BACKEND__API_URL}/stories`,{
            headers:{
                Authorization:`Bearer ${cookie?.value||""}`
            }
        })
    return res.data
  } catch (err) {
    console.error("Failed to fetch stories", err)
    return []
  }
}

// ✅ Create a story
export async function createStory(newStory: Omit<Story, "id" | "createdAt" | "likes"|"author">): Promise<Story | null> {
  const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
  try {
    console.log(console.log("New story create :",newStory))
    const res = await api.post(`${BACKEND__API_URL}/stories`, newStory,{
            headers:{
                Authorization:`Bearer ${cookie?.value}`
            }
        })
    return res.data
  } catch (err) {
    console.error("Failed to create story", err)
    return null
  }
}

// ✅ Like a story
export async function likeStory(storyId: string): Promise<Story | null> {
  const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
  try {
    const res = await api.post(`${BACKEND__API_URL}/stories/${storyId}/like`,{
            headers:{
                Authorization:`Bearer ${cookie?.value}`
            }
        })
    return res.data
  } catch (err) {
    console.error("Failed to like story", err)
    return null
  }
}
