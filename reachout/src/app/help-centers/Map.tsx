"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Clock, Star, Map, List } from "lucide-react"
import { HelpCenter } from "@/actions/help_centers"

interface HelpCenterMapProps {
  helpCenters: HelpCenter[]
}

const typeColors: Record<HelpCenter["type"], string> = {
  Clinic: "bg-blue-100 text-blue-700",
  Hotline: "bg-red-100 text-red-700",
  Rehab: "bg-green-100 text-green-700",
  Counseling: "bg-purple-100 text-purple-700",
}

export function HelpCenterMap({ helpCenters }: HelpCenterMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedCenter, setSelectedCenter] = useState<HelpCenter | null>(null)
  const [map, setMap] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mobileView, setMobileView] = useState<"map" | "list">("map")

  useEffect(() => {
    let leaflet: any
    let mapInstance: any

    const initializeMap = async () => {
        if(mapInstance) return ;
      try {
        leaflet = await import("leaflet")

        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)

        delete (leaflet.Icon.Default.prototype as any)._getIconUrl
        leaflet.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
          iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        })

        if (mapRef.current && !mapInstance) {
          const validCenters = helpCenters.filter((center) => center.latitude && center.longitude)
          const centerLat =
            validCenters.length > 0
              ? validCenters.reduce((sum, center) => sum + center.latitude!, 0) / validCenters.length
              : 40.7128
          const centerLng =
            validCenters.length > 0
              ? validCenters.reduce((sum, center) => sum + center.longitude!, 0) / validCenters.length
              : -74.006

          mapInstance = leaflet.map(mapRef.current).setView([centerLat, centerLng], 12)

          leaflet
            .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
              attribution: "© OpenStreetMap contributors",
            })
            .addTo(mapInstance)

          validCenters.forEach((center) => {
            const marker = leaflet
              .marker([center.latitude!, center.longitude!])
              .addTo(mapInstance)
              .bindPopup(`
                <div class="p-2">
                  <h3 class="font-semibold text-sm">${center.name}</h3>
                  <p class="text-xs text-gray-600 mt-1">${center.address}</p>
                  <p class="text-xs mt-1">Type: ${center.type}</p>
                  <p class="text-xs">Hours: ${center.hours}</p>
                  ${center.phone ? `<p class="text-xs">Phone: ${center.phone}</p>` : ""}
                </div>
              `)

            marker.on("click", () => {
              setSelectedCenter(center)
              if (window.innerWidth < 1024) {
                setMobileView("list")
              }
            })
          })

          setMap(mapInstance)
        }
      } catch (error) {
        console.error("Error initializing map:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeMap()

    return () => {
      if (map) {
        map.remove()
      }
    }
  }, [helpCenters])

  const flyToCenter = (center: HelpCenter) => {
    if (map && center.latitude && center.longitude) {
      map.flyTo([center.latitude, center.longitude], 15)
      setSelectedCenter(center)
      if (window.innerWidth < 1024) {
        setMobileView("map")
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="lg:hidden flex gap-2">
        <Button
          variant={mobileView === "map" ? "default" : "outline"}
          size="sm"
          onClick={() => setMobileView("map")}
          className="flex-1"
        >
          <Map className="h-4 w-4 mr-2" />
          Map View
        </Button>
        <Button
          variant={mobileView === "list" ? "default" : "outline"}
          size="sm"
          onClick={() => setMobileView("list")}
          className="flex-1"
        >
          <List className="h-4 w-4 mr-2" />
          List View ({helpCenters.length})
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px] md:h-[500px] lg:h-[600px]">
        <div className={`lg:col-span-2 relative ${mobileView === "list" ? "hidden lg:block" : ""}`}>
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading map...</p>
              </div>
            </div>
          )}
          <div ref={mapRef} className="w-full h-full rounded-lg" />
        </div>

        <div className={`space-y-4 overflow-y-auto ${mobileView === "map" ? "hidden lg:block" : ""}`}>
          <h2 className="text-lg font-semibold text-foreground lg:block hidden">Help Centers ({helpCenters.length})</h2>

          {helpCenters.map((center) => (
            <Card
              key={center.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedCenter?.id === center.id ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => flyToCenter(center)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-sm font-medium pr-2">{center.name}</CardTitle>
                  <Badge className={`text-xs flex-shrink-0 ${typeColors[center.type]}`}>{center.type}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                <div className="flex items-start gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span className="break-words">{center.address}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 flex-shrink-0" />
                  <span>{center.hours}</span>
                </div>

                {center.phone && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone className="h-3 w-3 flex-shrink-0" />
                    <span>{center.phone}</span>
                  </div>
                )}

                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs font-medium">{center.rating}/5</span>
                </div>

                {center.latitude && center.longitude && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs h-8 bg-transparent"
                    onClick={(e) => {
                      e.stopPropagation()
                      flyToCenter(center)
                    }}
                  >
                    <Map className="h-3 w-3 mr-1" />
                    View on Map
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
