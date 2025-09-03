"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  MessageSquare,
  BookOpen,
  MapPin,
  Brain,
  Plus,
  Edit,
  Trash2,
  Search,
  BarChart3,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react"
import UserManagement from "./_components/users"
import HelpCenters from "./_components/helpCenters"



const mockStories = [
  { id: "1", title: "My Journey to Recovery", author: "john_doe", mood: "hopeful", createdAt: "2024-02-01" },
  { id: "2", title: "Finding Support", author: "jane_doe", mood: "grateful", createdAt: "2024-01-28" },
]

const mockHelpCenters = [
  {
    id: "1",
    name: "Downtown Mental Health Center",
    address: "123 Main St, City",
    phone: "555-0123",
    latitude: 40.7128,
    longitude: -74.006,
  },
  {
    id: "2",
    name: "Community Support Hub",
    address: "456 Oak Ave, City",
    phone: "555-0456",
    latitude: 40.7589,
    longitude: -73.9851,
  },
]

const mockQuizzes = [
  { id: "1", title: "Mental Health Assessment", questionCount: 10, createdAt: "2024-01-20" },
  { id: "2", title: "Stress Level Check", questionCount: 5, createdAt: "2024-01-25" },
]

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  const stats = [
    { title: "Total Users", value: "1,234", icon: Users, change: "+12%" },
    { title: "Active Chat Rooms", value: "89", icon: MessageSquare, change: "+5%" },
    { title: "Stories Published", value: "456", icon: BookOpen, change: "+18%" },
    { title: "Help Centers", value: "23", icon: MapPin, change: "+2%" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-balance">Mental Health Admin</h1>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              <Shield className="mr-1 h-3 w-3" />
              Admin Access
            </Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-fit">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="chat-rooms" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Chat Rooms
            </TabsTrigger>
            <TabsTrigger value="stories" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Stories
            </TabsTrigger>
            <TabsTrigger value="help-centers" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Help Centers
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Quizzes
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <Card key={stat.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-primary">{stat.change}</span> from last month
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest platform activities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <div className="flex-1">
                      <p className="text-sm">New user registered: john_doe</p>
                      <p className="text-xs text-muted-foreground">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-secondary" />
                    <div className="flex-1">
                      <p className="text-sm">Story published: "My Journey to Recovery"</p>
                      <p className="text-xs text-muted-foreground">15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-accent" />
                    <div className="flex-1">
                      <p className="text-sm">New chat room created</p>
                      <p className="text-xs text-muted-foreground">1 hour ago</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                  <CardDescription>Platform status overview</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Database</span>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Healthy
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Chat Service</span>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Online
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">API Response</span>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      <Clock className="mr-1 h-3 w-3" />
                      125ms
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <UserManagement/>
          </TabsContent>

          {/* Chat Rooms Tab */}
          <TabsContent value="chat-rooms" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-balance">Chat Room Management</h2>
                <p className="text-muted-foreground">Monitor and manage chat rooms</p>
              </div>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Create Room
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((room) => (
                <Card key={room}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Support Group #{room}</span>
                      <Badge variant="secondary">{Math.floor(Math.random() * 20) + 5} users</Badge>
                    </CardTitle>
                    <CardDescription>Active discussion about mental health support</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Last activity: 2 min ago</span>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Stories Tab */}
          <TabsContent value="stories" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-balance">Story Management</h2>
                <p className="text-muted-foreground">Review and manage user stories</p>
              </div>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Add Story
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {mockStories.map((story) => (
                <Card key={story.id}>
                  <CardHeader>
                    <CardTitle className="text-balance">{story.title}</CardTitle>
                    <CardDescription>
                      By {story.author} • {story.createdAt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="bg-accent/10 text-accent">
                        {story.mood}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Help Centers Tab */}
          <TabsContent value="help-centers" className="space-y-6">
            <HelpCenters/>
          </TabsContent>

          {/* Quizzes Tab */}
          <TabsContent value="quizzes" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-balance">Quiz Management</h2>
                <p className="text-muted-foreground">Create and manage mental health assessments</p>
              </div>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Create Quiz
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {mockQuizzes.map((quiz) => (
                <Card key={quiz.id}>
                  <CardHeader>
                    <CardTitle className="text-balance">{quiz.title}</CardTitle>
                    <CardDescription>
                      {quiz.questionCount} questions • Created {quiz.createdAt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">{Math.floor(Math.random() * 100) + 50} responses</Badge>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
