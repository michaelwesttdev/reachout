import { moodOptions } from '@/lib/mock.constants'
import React, { useState } from 'react'

type Props = {}

export default function MoodChecker({}: Props) {
    const [selectedMood, setSelectedMood] = useState<string | null>(null)
  return (
    <>
    {/* Mood Selector */}
          <div className="flex justify-center gap-2 mb-4">
            {moodOptions.map((mood) => (
              <button
                key={mood.label}
                onClick={() => setSelectedMood(mood.label)}
                className={`p-3 rounded-2xl transition-all duration-200 ${
                  selectedMood === mood.label
                    ? "bg-primary/20 scale-110 shadow-lg"
                    : "bg-card hover:bg-card/80 hover:scale-105"
                }`}
              >
                <div className="text-2xl">{mood.emoji}</div>
              </button>
            ))}
          </div>

          {selectedMood && (
            <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-4 border border-border/50 mb-4 animate-in fade-in duration-300">
              <p className="text-sm text-muted-foreground">
                Thanks for sharing!{" "}
                {selectedMood === "Great" || selectedMood === "Good"
                  ? "Keep up the positive energy!"
                  : "Remember, it's okay to not be okay. We're here to support you."}
              </p>
            </div>
          )}

          <p className="text-muted-foreground">Choose what feels right for you today</p>
    </>
  )
}