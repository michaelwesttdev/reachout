import { Card } from '@/components/ui/card'
import { Feature } from '@/lib/types'
import Link from 'next/link'
import React from 'react'

type Props = {
    feature: Feature
}

export default function FeatureCard({ feature }: Props) {
    const Icon = feature.icon

    return (
        <Link href={feature.href}>
            <Card
                className={`p-6 text-center space-y-3 hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/30 bg-gradient-to-br ${feature.color} ${feature.hoverColor} transform hover:scale-105 hover:-translate-y-1`}
            >
                <div className="text-4xl animate-bounce">{feature.emoji}</div>
                <div>
                    <h3 className="font-bold text-sm text-balance leading-tight text-foreground">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground mt-2 text-balance">{feature.description}</p>
                </div>
                <div className="pt-2">
                    <Icon className="h-4 w-4 mx-auto text-primary opacity-60" />
                </div>
            </Card>
        </Link>
    )
}