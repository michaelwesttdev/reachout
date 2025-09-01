"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, RotateCcw, Share2 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface Question {
  id: string
  question: string
  options: {
    text: string
    value: number
    color: string
    emoji: string
  }[]
}

const quizQuestions: Question[] = [
  {
    id: "1",
    question: "How have you been feeling emotionally this week?",
    options: [
      { text: "Really great! Positive and energetic", value: 4, color: "bg-green-500 hover:bg-green-600", emoji: "😊" },
      { text: "Pretty good, mostly positive", value: 3, color: "bg-blue-500 hover:bg-blue-600", emoji: "🙂" },
      { text: "Okay, some ups and downs", value: 2, color: "bg-yellow-500 hover:bg-yellow-600", emoji: "😐" },
      { text: "Not great, struggling a bit", value: 1, color: "bg-orange-500 hover:bg-orange-600", emoji: "😔" },
      { text: "Really difficult, feeling overwhelmed", value: 0, color: "bg-red-500 hover:bg-red-600", emoji: "😢" },
    ],
  },
  {
    id: "2",
    question: "How well have you been sleeping lately?",
    options: [
      { text: "Sleeping great, feeling rested", value: 4, color: "bg-purple-500 hover:bg-purple-600", emoji: "😴" },
      { text: "Pretty good sleep most nights", value: 3, color: "bg-indigo-500 hover:bg-indigo-600", emoji: "😌" },
      { text: "Some good nights, some bad", value: 2, color: "bg-teal-500 hover:bg-teal-600", emoji: "😪" },
      { text: "Having trouble sleeping", value: 1, color: "bg-amber-500 hover:bg-amber-600", emoji: "😵‍💫" },
      { text: "Sleep has been really poor", value: 0, color: "bg-rose-500 hover:bg-rose-600", emoji: "😫" },
    ],
  },
  {
    id: "3",
    question: "How connected do you feel to friends and family?",
    options: [
      { text: "Very connected and supported", value: 4, color: "bg-pink-500 hover:bg-pink-600", emoji: "🥰" },
      { text: "Pretty connected, good relationships", value: 3, color: "bg-cyan-500 hover:bg-cyan-600", emoji: "😊" },
      { text: "Sometimes connected, sometimes not", value: 2, color: "bg-lime-500 hover:bg-lime-600", emoji: "🤔" },
      { text: "Feeling a bit isolated", value: 1, color: "bg-orange-500 hover:bg-orange-600", emoji: "😞" },
      { text: "Feeling very alone and disconnected", value: 0, color: "bg-gray-500 hover:bg-gray-600", emoji: "😢" },
    ],
  },
  {
    id: "4",
    question: "How are you managing stress and challenges?",
    options: [
      { text: "Handling stress really well", value: 4, color: "bg-emerald-500 hover:bg-emerald-600", emoji: "💪" },
      { text: "Managing okay with some strategies", value: 3, color: "bg-sky-500 hover:bg-sky-600", emoji: "👍" },
      {
        text: "Sometimes cope well, sometimes don't",
        value: 2,
        color: "bg-violet-500 hover:bg-violet-600",
        emoji: "🤷",
      },
      { text: "Struggling to cope with stress", value: 1, color: "bg-red-400 hover:bg-red-500", emoji: "😰" },
      { text: "Feeling overwhelmed by everything", value: 0, color: "bg-slate-500 hover:bg-slate-600", emoji: "😵" },
    ],
  },
  {
    id: "5",
    question: "How hopeful do you feel about your future?",
    options: [
      { text: "Very hopeful and excited", value: 4, color: "bg-yellow-400 hover:bg-yellow-500", emoji: "🌟" },
      { text: "Pretty optimistic about things", value: 3, color: "bg-green-400 hover:bg-green-500", emoji: "🌈" },
      { text: "Mixed feelings about the future", value: 2, color: "bg-blue-400 hover:bg-blue-500", emoji: "🤞" },
      { text: "Not very hopeful right now", value: 1, color: "bg-purple-400 hover:bg-purple-500", emoji: "😕" },
      { text: "Feeling hopeless about the future", value: 0, color: "bg-gray-400 hover:bg-gray-500", emoji: "😔" },
    ],
  },
]

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)

  const progress = ((currentQuestion + (selectedAnswer !== null ? 1 : 0)) / quizQuestions.length) * 100

  const handleAnswerSelect = (value: number) => {
    setSelectedAnswer(value)
  }

  const handleNext = () => {
    if (selectedAnswer === null) return

    const newAnswers = [...answers]
    newAnswers[currentQuestion] = selectedAnswer

    setAnswers(newAnswers)
    setSelectedAnswer(null)

    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setIsCompleted(true)
    }
  }

  const calculateScore = () => {
    const totalScore = answers.reduce((sum, answer) => sum + answer, 0)
    const maxScore = quizQuestions.length * 4
    return Math.round((totalScore / maxScore) * 100)
  }

  const getScoreMessage = (score: number) => {
    if (score >= 80) {
      return {
        title: "You're doing amazing! 🌟",
        message: "Your wellness score shows you're in a great place mentally. Keep up the fantastic work!",
        color: "text-green-600",
        bgColor: "bg-green-50",
        emoji: "🎉",
      }
    } else if (score >= 60) {
      return {
        title: "You're doing well! 💪",
        message:
          "You're managing things pretty well. There might be some areas to focus on, but you're on a good path.",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        emoji: "👍",
      }
    } else if (score >= 40) {
      return {
        title: "You're working through things 🌱",
        message:
          "It sounds like you're facing some challenges. Remember, it's okay to ask for help and take things one day at a time.",
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        emoji: "🤗",
      }
    } else {
      return {
        title: "You're being so brave 💙",
        message:
          "Things seem really tough right now, and that's okay. You're not alone, and reaching out for support is a sign of strength.",
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        emoji: "🫂",
      }
    }
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setSelectedAnswer(null)
    setIsCompleted(false)
  }

  if (isCompleted) {
    const score = calculateScore()
    const scoreData = getScoreMessage(score)

    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background pb-20">
        <div className="px-6 pt-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-6xl mb-4 animate-bounce">{scoreData.emoji}</div>
            <h1 className="text-2xl font-bold text-foreground mb-2">{scoreData.title}</h1>
            <p className="text-muted-foreground">Quiz completed!</p>
          </div>

          {/* Score Card */}
          <Card className={`p-6 text-center mb-6 ${scoreData.bgColor} border-2`}>
            <div className="text-4xl font-bold mb-2 ${scoreData.color}">{score}%</div>
            <p className="text-sm text-balance leading-relaxed ${scoreData.color}">{scoreData.message}</p>
          </Card>

          {/* Recommendations */}
          <Card className="p-4 mb-6">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <span>💡</span>
              What you can do next:
            </h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              {score >= 60 ? (
                <>
                  <p>• Keep up your current wellness practices</p>
                  <p>• Share your story to inspire others</p>
                  <p>• Consider mentoring someone who needs support</p>
                </>
              ) : (
                <>
                  <p>• Talk to a mentor about what you're going through</p>
                  <p>• Read recovery stories for inspiration</p>
                  <p>• Find professional help near you</p>
                </>
              )}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Link href="/chat">
                <Button className="w-full rounded-2xl py-3">Chat with Mentor</Button>
              </Link>
              <Link href="/stories">
                <Button variant="outline" className="w-full rounded-2xl py-3 bg-transparent">
                  Read Stories
                </Button>
              </Link>
            </div>

            <div className="flex gap-3">
              <Button onClick={resetQuiz} variant="outline" className="flex-1 rounded-2xl py-3 bg-transparent">
                <RotateCcw className="h-4 w-4 mr-2" />
                Retake Quiz
              </Button>
              <Button variant="outline" className="flex-1 rounded-2xl py-3 bg-transparent">
                <Share2 className="h-4 w-4 mr-2" />
                Share Results
              </Button>
            </div>

            <Link href="/dashboard">
              <Button variant="ghost" className="w-full rounded-2xl py-3">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <BottomNavigation />
      </div>
    )
  }

  const question = quizQuestions[currentQuestion]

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
          <h1 className="font-semibold text-lg">Wellness Quiz</h1>
          <p className="text-xs text-muted-foreground">
            Question {currentQuestion + 1} of {quizQuestions.length}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-6 py-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-sm font-medium text-muted-foreground">Progress</span>
          <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question */}
      <div className="px-6 py-4">
        <Card className="p-6 mb-6">
          <div className="text-center mb-6">
            <div className="text-3xl mb-4">🧠</div>
            <h2 className="text-lg font-semibold text-balance leading-tight">{question.question}</h2>
          </div>
        </Card>

        {/* Answer Options */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(option.value)}
              className={`w-full p-4 rounded-2xl text-left transition-all duration-200 transform ${
                selectedAnswer === option.value
                  ? `${option.color} text-white scale-105 shadow-lg`
                  : "bg-card hover:bg-muted hover:scale-102 shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">{option.emoji}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-balance leading-tight">{option.text}</p>
                </div>
                {selectedAnswer === option.value && (
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Next Button */}
        <Button
          onClick={handleNext}
          disabled={selectedAnswer === null}
          className="w-full py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
        >
          {currentQuestion === quizQuestions.length - 1 ? "Complete Quiz" : "Next Question"}
          <ArrowRight className="h-5 w-5 ml-2" />
        </Button>

        {/* Encouragement */}
        <div className="text-center mt-6">
          <p className="text-xs text-muted-foreground">Take your time - there are no wrong answers 💙</p>
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
