"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/contexts/auth-context"
import {
  Search,
  Plus,
  Calendar,
  MessageSquare,
  Send,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react"

interface Task {
  id: string
  title: string
  description: string
  assignee: {
    id: string
    name: string
    avatar?: string
  }
  dueDate: string
  priority: "low" | "medium" | "high"
  status: "To Do" | "In Progress" | "Completed"
}

interface Thread {
  id: string
  title: string
  messages: {
    id: string
    author: {
      id: string
      name: string
      avatar?: string
    }
    content: string
    timestamp: string
  }[]
  replyCount: number
}

interface Member {
  id: string
  name: string
  role: string
  avatar?: string
}

export function ProjectPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("tasks")
  const [searchQuery, setSearchQuery] = useState("")
  const [showAddTask, setShowAddTask] = useState(false)
  const [showAddMember, setShowAddMember] = useState(false)
  const [expandedThreads, setExpandedThreads] = useState<Set<string>>(new Set())
  const [newMessage, setNewMessage] = useState("")

  // Mock data - TODO: Replace with actual API calls
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      title: "Design Homepage Layout",
      description: "Create wireframes and mockups for the new homepage design with modern UI elements",
      assignee: { id: "1", name: "Alice Johnson", avatar: "/placeholder.svg?height=32&width=32" },
      dueDate: "2024-01-15",
      priority: "high",
      status: "In Progress",
    },
    {
      id: "2",
      title: "Implement Navigation Component",
      description: "Build responsive navigation with dropdown menus and mobile hamburger menu",
      assignee: { id: "2", name: "Bob Smith", avatar: "/placeholder.svg?height=32&width=32" },
      dueDate: "2024-01-20",
      priority: "medium",
      status: "To Do",
    },
    {
      id: "3",
      title: "Setup Database Schema",
      description: "Design and implement the database structure for user management and content",
      assignee: { id: "3", name: "Carol Davis", avatar: "/placeholder.svg?height=32&width=32" },
      dueDate: "2024-01-18",
      priority: "high",
      status: "Completed",
    },
  ])

  const [threads, setThreads] = useState<Thread[]>([
    {
      id: "1",
      title: "Design System Discussion",
      replyCount: 5,
      messages: [
        {
          id: "1",
          author: { id: "1", name: "Alice Johnson", avatar: "/placeholder.svg?height=32&width=32" },
          content: "I think we should establish a consistent design system before moving forward.",
          timestamp: "2 hours ago",
        },
        {
          id: "2",
          author: { id: "2", name: "Bob Smith", avatar: "/placeholder.svg?height=32&width=32" },
          content: "Agreed! Should we use Material Design or create our own?",
          timestamp: "1 hour ago",
        },
        {
          id: "3",
          author: { id: "3", name: "Carol Davis", avatar: "/placeholder.svg?height=32&width=32" },
          content: "I suggest we create a custom design system that aligns with our brand.",
          timestamp: "45 minutes ago",
        },
      ],
    },
    {
      id: "2",
      title: "Performance Optimization",
      replyCount: 3,
      messages: [
        {
          id: "4",
          author: { id: "2", name: "Bob Smith", avatar: "/placeholder.svg?height=32&width=32" },
          content: "We need to optimize the loading times for the homepage.",
          timestamp: "3 hours ago",
        },
        {
          id: "5",
          author: { id: "1", name: "Alice Johnson", avatar: "/placeholder.svg?height=32&width=32" },
          content: "I can help with image optimization and lazy loading implementation.",
          timestamp: "2 hours ago",
        },
      ],
    },
  ])

  const [members, setMembers] = useState<Member[]>([
    { id: "1", name: "Alice Johnson", role: "UI/UX Designer", avatar: "/placeholder.svg?height=40&width=40" },
    { id: "2", name: "Bob Smith", role: "Frontend Developer", avatar: "/placeholder.svg?height=40&width=40" },
    { id: "3", name: "Carol Davis", role: "Backend Developer", avatar: "/placeholder.svg?height=40&width=40" },
    { id: "4", name: "David Wilson", role: "Project Manager", avatar: "/placeholder.svg?height=40&width=40" },
  ])

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignee: "",
    dueDate: "",
    priority: "medium" as "low" | "medium" | "high",
  })

  const [memberEmail, setMemberEmail] = useState("")

  // Filter data based on search query and active tab
  const filteredData = useMemo(() => {
    const query = searchQuery.toLowerCase()
    switch (activeTab) {
      case "tasks":
        return tasks.filter(
          (task) =>
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query) ||
            task.assignee.name.toLowerCase().includes(query),
        )
      case "threads":
        return threads.filter(
          (thread) =>
            thread.title.toLowerCase().includes(query) ||
            thread.messages.some((msg) => msg.content.toLowerCase().includes(query)),
        )
      case "members":
        return members.filter(
          (member) => member.name.toLowerCase().includes(query) || member.role.toLowerCase().includes(query),
        )
      default:
        return []
    }
  }, [searchQuery, activeTab, tasks, threads, members])

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskForm.title || !taskForm.assignee) return

    const assignee = members.find((m) => m.id === taskForm.assignee)
    if (!assignee) return

    const newTask: Task = {
      id: Date.now().toString(),
      title: taskForm.title,
      description: taskForm.description,
      assignee: { id: assignee.id, name: assignee.name, avatar: assignee.avatar },
      dueDate: taskForm.dueDate,
      priority: taskForm.priority,
      status: "To Do",
    }

    // TODO: Replace with actual API call
    console.log("[API] Creating new task:", newTask)

    setTasks((prev) => [...prev, newTask])
    setTaskForm({ title: "", description: "", assignee: "", dueDate: "", priority: "medium" })
    setShowAddTask(false)
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!memberEmail) return

    // TODO: Replace with actual API call to verify email and add member
    console.log("[API] Adding member with email:", memberEmail)

    // Mock email verification - in real app, this would check backend
    const mockNewMember: Member = {
      id: Date.now().toString(),
      name: memberEmail.split("@")[0],
      role: "Team Member",
      avatar: "/placeholder.svg?height=40&width=40",
    }

    setMembers((prev) => [...prev, mockNewMember])
    setMemberEmail("")
    setShowAddMember(false)
  }

  const toggleThread = (threadId: string) => {
    setExpandedThreads((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(threadId)) {
        newSet.delete(threadId)
      } else {
        newSet.add(threadId)
      }
      return newSet
    })
  }

  const handleSendMessage = (threadId: string) => {
    if (!newMessage.trim() || !user) return

    const message = {
      id: Date.now().toString(),
      author: { id: user.id, name: user.name, avatar: user.avatar },
      content: newMessage,
      timestamp: "Just now",
    }

    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              messages: [...thread.messages, message],
              replyCount: thread.replyCount + 1,
            }
          : thread,
      ),
    )

    setNewMessage("")
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Completed":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />
      case "In Progress":
        return <Clock className="h-4 w-4 text-blue-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Website Redesign Project</h1>
          <p className="text-gray-600">Complete overhaul of company website with modern design and functionality</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Tabs Navigation and Search */}
          <div className="flex items-center justify-between">
            <TabsList className="grid w-auto grid-cols-3">
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="threads">Threads</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
            </TabsList>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={`Search ${activeTab}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Project Tasks</h2>
              <Button onClick={() => setShowAddTask(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </div>

            <div className="grid gap-4">
              {(filteredData as Task[]).map((task) => (
                <Card key={task.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          {getStatusIcon(task.status)}
                          <h3 className="font-semibold text-gray-900">{task.title}</h3>
                          <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                          <Badge variant="outline">{task.status}</Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{task.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={task.assignee.avatar || "/placeholder.svg"} alt={task.assignee.name} />
                              <AvatarFallback className="text-xs">
                                {task.assignee.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span>{task.assignee.name}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>Due: {task.dueDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Threads Tab */}
          <TabsContent value="threads" className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Project Discussions</h2>

            <div className="space-y-4">
              {(filteredData as Thread[]).map((thread) => (
                <Card key={thread.id} className="overflow-hidden">
                  <CardHeader
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleThread(thread.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <MessageSquare className="h-5 w-5 text-blue-600" />
                        <CardTitle className="text-lg">{thread.title}</CardTitle>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">{thread.replyCount} replies</span>
                        {expandedThreads.has(thread.id) ? (
                          <ChevronUp className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                    {!expandedThreads.has(thread.id) && (
                      <div className="flex items-center space-x-2 mt-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage
                            src={thread.messages[thread.messages.length - 1]?.author.avatar || "/placeholder.svg"}
                            alt={thread.messages[thread.messages.length - 1]?.author.name}
                          />
                          <AvatarFallback className="text-xs">
                            {thread.messages[thread.messages.length - 1]?.author.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-sm text-gray-600 truncate">
                          {thread.messages[thread.messages.length - 1]?.content}
                        </p>
                      </div>
                    )}
                  </CardHeader>

                  {expandedThreads.has(thread.id) && (
                    <CardContent className="pt-0">
                      <ScrollArea className="h-64 mb-4">
                        <div className="space-y-4">
                          {thread.messages.map((message) => (
                            <div key={message.id} className="flex space-x-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage
                                  src={message.author.avatar || "/placeholder.svg"}
                                  alt={message.author.name}
                                />
                                <AvatarFallback className="text-xs">
                                  {message.author.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <span className="font-medium text-sm">{message.author.name}</span>
                                  <span className="text-xs text-gray-500">{message.timestamp}</span>
                                </div>
                                <p className="text-sm text-gray-700">{message.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>

                      <div className="flex space-x-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.avatar || "/placeholder.svg"} alt={user?.name} />
                          <AvatarFallback className="text-xs">
                            {user?.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex space-x-2">
                          <Input
                            placeholder="Type your message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                handleSendMessage(thread.id)
                              }
                            }}
                          />
                          <Button size="sm" onClick={() => handleSendMessage(thread.id)}>
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Members Tab */}
          <TabsContent value="members" className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">TechCorp Team</h2>
                <p className="text-gray-600">Manage project team members</p>
              </div>
              <Button onClick={() => setShowAddMember(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Member
              </Button>
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {(filteredData as Member[]).map((member) => (
                    <div key={member.id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                        <AvatarFallback>
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{member.name}</h3>
                        <p className="text-sm text-gray-600">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Task Dialog */}
      <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
            <DialogDescription>Create a new task and assign it to a team member.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddTask} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Task Title</Label>
              <Input
                id="task-title"
                placeholder="Enter task title"
                value={taskForm.title}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-description">Description</Label>
              <Textarea
                id="task-description"
                placeholder="Describe the task requirements"
                value={taskForm.description}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-assignee">Assignee</Label>
                <Select
                  value={taskForm.assignee}
                  onValueChange={(value) => setTaskForm((prev) => ({ ...prev, assignee: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="task-due-date">Due Date</Label>
                <Input
                  id="task-due-date"
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm((prev) => ({ ...prev, dueDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-priority">Priority</Label>
              <Select
                value={taskForm.priority}
                onValueChange={(value: "low" | "medium" | "high") =>
                  setTaskForm((prev) => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddTask(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Add Task
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
            <DialogDescription>Invite a new member to join this project.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddMember} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="member-email">Email Address</Label>
              <Input
                id="member-email"
                type="email"
                placeholder="Enter member's email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddMember(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Add Member
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
