import { Card } from '@/components/ui/card'
import axios from 'axios'
import React, { useEffect, useState } from 'react'

type Props = {}

export default function DailyTip({}: Props) {
    const [tip,setTip] = useState("");
    async function getAffirmation(){
        const affirmation = await fetch("https://uselessfacts.jsph.pl/api/v2/facts/today",{
            method:"GET"
        }).then((v)=>{
            return v.json()
        })
        setTip(affirmation?.text??"Take 3 deep breaths right now. Inhale for 4 counts, hold for 4, exhale for 6. You've got this! 🌟")
    }
    useEffect(()=>{
        getAffirmation();
    },[])
  return (
    <>
    {/* Daily Tip */}
        <div className="mt-8 max-w-md mx-auto">
          <Card className="p-4 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20">
            <div className="flex items-start gap-3">
              <div className="text-2xl">💡</div>
              <div>
                <h4 className="font-semibold text-sm text-foreground mb-1">Daily Wellness Tip</h4>
                <p className="text-xs text-muted-foreground text-balance">
                  {tip}
                </p>
              </div>
            </div>
          </Card>
        </div>
    </>
  )
}