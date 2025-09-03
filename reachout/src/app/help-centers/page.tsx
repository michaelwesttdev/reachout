"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Map, List, Phone, MapPin, Clock, Star } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { HelpCenterMap } from "./Map"
import { getHelpCenters, HelpCenter } from "@/actions/help_centers"

const typeColors = {
  Clinic: "bg-red-100 text-red-700",
  Rehab: "bg-blue-100 text-blue-700",
  Hotline: "bg-orange-100 text-orange-700",
  Counseling: "bg-purple-100 text-purple-700",
}

const typeIcons = {
  Clinic: "🏥",
  Rehab: "🏢",
  Hotline: "🚨",
  Counseling: "⚖️",
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"map" | "list">("list")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [helpCenters,setHelpCenters] = useState<HelpCenter[]>([])

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, "_self")
  }

  const filteredCenters = helpCenters.filter((center) => {
    const matchesSearch = center.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === "all" || center.type === selectedType
    return matchesSearch && matchesType
  });

  useEffect(()=>{
    getHelpCenters().then(setHelpCenters)
  },[])

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="font-semibold text-lg">Find Help Near You</h1>
          <p className="text-xs text-muted-foreground">Local resources and support</p>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === "map" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Map className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for help centers, services..."
            className="pl-10 rounded-2xl border-2 focus:border-primary"
          />
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="flex gap-2 overflow-x-auto">
          {[
            { id: "all", label: "All", icon: "🏢" },
            { id: "Clinic", label: "Clinic", icon: "🏥" },
            { id: "Hotline", label: "Hotline", icon: "🚨" },
            { id: "Rehab", label: "Rehab", icon: "🏢" },
            { id: "Counseling", label: "Counseling", icon: "⚖️" },
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedType(filter.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl whitespace-nowrap transition-all ${
                selectedType === filter.id
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <span>{filter.icon}</span>
              <span className="text-sm font-medium">{filter.label}</span>
            </button>
          ))}
        </div>
      </div>

      {viewMode === "map" && (
        <div className="px-4 pb-4">
          <Card className="overflow-hidden">
            <HelpCenterMap helpCenters={filteredCenters} />
          </Card>
        </div>
      )}

      {viewMode === "list" && (
        <div className="px-4 space-y-4">
          {filteredCenters.map((center) => (
            <Card key={center.id} className="p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-3">
                <div className="text-2xl">{typeIcons[center.type]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-semibold text-sm text-balance leading-tight">{center.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs ${typeColors[center.type]}`}>
                          {center.type.charAt(0).toUpperCase() + center.type.slice(1).toLowerCase()}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-xs text-muted-foreground">{center.rating}</span>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => handleCall(center?.phone||"")} size="sm" className="rounded-2xl px-3 py-1 h-8">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{center.address}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{center.hours}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                    <span className="text-xs text-muted-foreground">{center.phone}</span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="rounded-2xl px-3 py-1 h-7 text-xs bg-transparent">
                        Directions
                      </Button>
                      <Button variant="outline" size="sm" className="rounded-2xl px-3 py-1 h-7 text-xs bg-transparent">
                        Save
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {filteredCenters.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="font-semibold text-lg mb-2">No results found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      )}

      <div className="px-4 py-4">
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🚨</div>
            <div className="flex-1">
              <h4 className="font-semibold text-sm text-red-800 mb-1">Crisis Support</h4>
              <p className="text-xs text-red-700">
                If you're in immediate danger, call 911 or go to your nearest emergency room
              </p>
            </div>
            <Button
              onClick={() => handleCall("988")}
              size="sm"
              className="bg-red-600 hover:bg-red-700 rounded-2xl px-3 py-1 h-8"
            >
              Call 988
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
