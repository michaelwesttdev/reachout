"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { MessageCircle, BookOpen, MapPin, Brain, Sparkles } from "lucide-react"
import { useState } from "react"
import MoodChecker from "./_components/MoodChecker"
import { features } from "@/lib/mock.constants"
import DailyTip from "./_components/DailyTip"
import FeatureCard from "./_components/FeatureCard"
import { useAuth } from "@/hooks/use-auth"



export default function DashboardPage() {
  const auth = useAuth()
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background pb-20">
      <div className="px-6 pt-8">
        {/* Greeting Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-6 w-6 text-primary animate-pulse" />
            <h1 className="text-2xl font-bold text-foreground text-balance">Hi {auth?.user?auth.user.username:"there"}! How are you feeling today? 😊</h1>
            <Sparkles className="h-6 w-6 text-primary animate-pulse" />
          </div>

          <MoodChecker/>
        </div>
        {/* Feature Cards Grid */}
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
          {features.map((feature) => (
            <FeatureCard feature={feature} key={feature.title}/>
          ))}
        </div>

        <DailyTip/>
      </div>

      <BottomNavigation />
    </div>
  )
}
