"use client"
import { Heart, Shield, Users } from "lucide-react"
import Link from "next/link"

export default function OnboardingPage() {

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      <div className="flex flex-col items-center justify-center min-h-screen px-6 pb-20">
        <div className="text-center space-y-8 max-w-sm">

          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-foreground text-balance leading-tight">
              Welcome ! ! !
            </h1>
            <p className="text-xl text-primary font-semibold text-balance">Your safe space starts here 💙</p>
            <p className="text-base text-muted-foreground text-balance">
              Connect with mentors, share stories, and find resources in a supportive community built just for you.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">Safe & Anonymous</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">Peer Support</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">Mental Wellness</p>
            </div>
          </div>

          <div className="space-y-4">
            <Link href={"/auth"}>
              <button
                className="w-full bg-primary text-primary-foreground py-5 px-8 rounded-2xl font-bold text-xl shadow-xl hover:bg-primary/90 hover:shadow-2xl transition-all duration-200 transform hover:scale-105"
              >
                Get Started
              </button>
            </Link>
          </div>

          <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-4 border border-border/50">
            <p className="text-sm text-muted-foreground text-center">
              <span className="font-semibold text-primary">100% Anonymous</span> • Your identity stays private • Secure
              & safe
            </p>
          </div>

          <div className="text-center pt-4">
            <p className="text-xs text-muted-foreground">Trusted by thousands of young people seeking support</p>
          </div>
        </div>
      </div>
    </div>
  )
}
