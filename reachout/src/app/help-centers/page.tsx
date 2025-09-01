"use client"

import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Map, List, Phone, MapPin, Clock, Star } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface HelpCenter {
  id: string
  name: string
  type: "clinic" | "hotline" | "rehab" | "counseling"
  address: string
  phone: string
  hours: string
  rating: number
  distance: string
  description: string
  coordinates: { lat: number; lng: number }
}

const helpCenters: HelpCenter[] = [
  {
    id: "1",
    name: "Youth Crisis Hotline",
    type: "hotline",
    address: "24/7 Support Line",
    phone: "1-800-273-8255",
    hours: "24/7",
    rating: 4.9,
    distance: "Available Now",
    description: "Free, confidential support for young people in crisis",
    coordinates: { lat: 40.7128, lng: -74.006 },
  },
  {
    id: "2",
    name: "Mindful Wellness Center",
    type: "clinic",
    address: "123 Hope Street, Downtown",
    phone: "(555) 123-4567",
    hours: "Mon-Fri 9AM-6PM",
    rating: 4.7,
    distance: "0.8 miles",
    description: "Specialized therapy for teens and young adults",
    coordinates: { lat: 40.7589, lng: -73.9851 },
  },
  {
    id: "3",
    name: "Safe Harbor Counseling",
    type: "counseling",
    address: "456 Healing Ave, Midtown",
    phone: "(555) 987-6543",
    hours: "Mon-Sat 8AM-8PM",
    rating: 4.8,
    distance: "1.2 miles",
    description: "Group and individual counseling in a safe environment",
    coordinates: { lat: 40.7505, lng: -73.9934 },
  },
  {
    id: "4",
    name: "New Beginnings Recovery",
    type: "rehab",
    address: "789 Recovery Road, Uptown",
    phone: "(555) 456-7890",
    hours: "24/7 Intake",
    rating: 4.6,
    distance: "2.1 miles",
    description: "Comprehensive addiction recovery programs for youth",
    coordinates: { lat: 40.7831, lng: -73.9712 },
  },
  {
    id: "5",
    name: "Teen Support Network",
    type: "counseling",
    address: "321 Community Blvd, Eastside",
    phone: "(555) 234-5678",
    hours: "Tue-Thu 2PM-9PM",
    rating: 4.5,
    distance: "1.7 miles",
    description: "Peer support groups and mentorship programs",
    coordinates: { lat: 40.7282, lng: -73.9942 },
  },
]

const typeColors = {
  clinic: "bg-blue-100 text-blue-700",
  hotline: "bg-red-100 text-red-700",
  rehab: "bg-green-100 text-green-700",
  counseling: "bg-purple-100 text-purple-700",
}

const typeIcons = {
  clinic: "🏥",
  hotline: "📞",
  rehab: "🌱",
  counseling: "💬",
}

export default function HelpCentersPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"map" | "list">("list")
  const [selectedType, setSelectedType] = useState<string>("all")

  const filteredCenters = helpCenters.filter((center) => {
    const matchesSearch =
      center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      center.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === "all" || center.type === selectedType
    return matchesSearch && matchesType
  })

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, "_self")
  }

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

      {/* Search Bar */}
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

      {/* Filter Tabs */}
      <div className="px-4 pb-4">
        <div className="flex gap-2 overflow-x-auto">
          {[
            { id: "all", label: "All", icon: "🏢" },
            { id: "hotline", label: "Hotlines", icon: "📞" },
            { id: "clinic", label: "Clinics", icon: "🏥" },
            { id: "counseling", label: "Counseling", icon: "💬" },
            { id: "rehab", label: "Recovery", icon: "🌱" },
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

      {/* Map View */}
      {viewMode === "map" && (
        <div className="px-4 pb-4">
          <Card className="h-64 bg-gradient-to-br from-primary/5 to-secondary/5 border-2 border-dashed border-primary/20 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">Interactive Map</h3>
              <p className="text-sm text-muted-foreground text-balance">
                Map integration would show help centers with pins and real-time locations
              </p>
              <div className="flex justify-center gap-4 mt-4">
                {filteredCenters.slice(0, 3).map((center) => (
                  <div key={center.id} className="text-center">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold mb-1">
                      {center.id}
                    </div>
                    <p className="text-xs text-muted-foreground">{center.name.split(" ")[0]}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* List View */}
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
                          {center.type.charAt(0).toUpperCase() + center.type.slice(1)}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-xs text-muted-foreground">{center.rating}</span>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => handleCall(center.phone)} size="sm" className="rounded-2xl px-3 py-1 h-8">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{center.address}</span>
                      <span className="text-primary font-medium">• {center.distance}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{center.hours}</span>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground text-balance leading-relaxed">{center.description}</p>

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

      {/* Emergency Banner */}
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

      <BottomNavigation />
    </div>
  )
}
