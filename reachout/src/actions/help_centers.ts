"use server"

import { api } from "@/lib/axios"
import { User } from "@/lib/types"
import { BACKEND__API_URL } from "@/lib/utils"
import { cookies } from "next/headers"

export type Category = "Success" | "Ongoing" | "all"

export interface HelpCenter {
  id: string
  name: string
  type: "Clinic" | "Hotline" | "Rehab" | "Counseling"
  address: string
  phone?: string
  hours: string
  rating: number
  latitude: number
  longitude: number
  createdAt: Date
}

// ✅ Fetch all stories
export async function getHelpCenters(): Promise<HelpCenter[]> {
  const coocies = await cookies();
  const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY || "");
  try {
    const res = await api.get(`${BACKEND__API_URL}/helpCenter`, {
      headers: {
        Authorization: `Bearer ${cookie?.value || ""}`
      }
    })
    return res.data
  } catch (err) {
    console.error("Failed to fetch centers", err)
    return []
  }
}

// ✅ Create a story
export async function createCenter(newCenter: Omit<HelpCenter, "id" | "createdAt" | "rating">): Promise<HelpCenter | null> {
  const coocies = await cookies();
  const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY || "");
  try {
    const res = await api.post(`${BACKEND__API_URL}/helpCenter`, newCenter, {
      headers: {
        Authorization: `Bearer ${cookie?.value}`
      }
    })
    return res.data
  } catch (err) {
    console.error("Failed to create center", err)
    return null
  }
}

