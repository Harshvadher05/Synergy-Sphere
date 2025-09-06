"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAuth } from "@/contexts/auth-context"
import { Sidebar } from "@/components/sidebar"
import { ProjectPage } from "@/components/project-page"
import {
  Plus,
  Users,
  FolderOpen,
  CheckCircle,
  Clock,
  Calendar,
  BarChart3,
  Bell,
  Settings,
  Home,
  ArrowLeft,
} from "lucide-react"

interface Project {
  id: string
  name: string
  description: string
  status: "active" | "completed" | "on-hold"
  progress: number
  teamSize: number
  dueDate: string
  createdBy: string
  priority: "low" | "medium" | "high"
}

export function ManagerDashboard() {
  const { user, logout } = useAuth()
  const [showCreateProject, setShowCreateProject] = useState(false)
  const [activeView, setActiveView] = useState("dashboard")
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [projects, setProjects] = useState<Project[]>([
    {
      id: "1",
      name: "Website Redesign Project",
      description: "Complete overhaul of company website",
      status: "active",
      progress: 65,
      teamSize: 6,
      dueDate: "2024-02-15",
      createdBy: user?.name || "Manager",
      priority: "high",
    },
    {
      id: "2",
      name: "Mobile App Development",
      description: "iOS and Android app development",
      status: "active",
      progress: 30,
      teamSize: 4,
      dueDate: "2024-03-20",
      createdBy: user?.name || "Manager",
      priority: "medium",
    },
    {
      id: "3",
      name: "Database Migration",
      description: "Migrate to new database infrastructure",
      status: "completed",
      progress: 100,
      teamSize: 3,
      dueDate: "2024-01-30",
      createdBy: user?.name || "Manager",
      priority: "high",
    },
  ])

  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    dueDate: "",
    priority: "medium" as "low" | "medium" | "high",
  })

  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === "active").length,
    completedProjects: projects.filter((p) => p.status === "completed").length,
    totalTeamMembers: 24,
    pendingTasks: 45,
    completedTasks: 128,
  }

  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: Home, active: activeView === "dashboard" },
    { id: "projects", label: "All Projects", icon: FolderOpen, active: activeView === "projects" },
    { id: "team", label: "Team Management", icon: Users, active: activeView === "team" },
    { id: "analytics", label: "Analytics", icon: BarChart3, active: activeView === "analytics" },
    { id: "notifications", label: "Notifications", icon: Bell, active: activeView === "notifications", badge: 5 },
  ]

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!projectForm.name || !projectForm.description || !projectForm.dueDate) {
      return
    }

    const newProject: Project = {
      id: Date.now().toString(),
      name: projectForm.name,
      description: projectForm.description,
      status: "active",
      progress: 0,
      teamSize: 0,
      dueDate: projectForm.dueDate,
      createdBy: user?.name || "Manager",
      priority: projectForm.priority,
    }

    console.log(`[API] Creating new project:`, newProject)

    setProjects((prev) => [newProject, ...prev])
    setProjectForm({ name: "", description: "", dueDate: "", priority: "medium" })
    setShowCreateProject(false)
  }

  const handleProjectClick = (projectId: string) => {
    console.log(`[Navigation] Opening project ${projectId}`)
    setSelectedProject(projectId)
    setActiveView("project-detail")
  }

  const handleBackToProjects = () => {
    setSelectedProject(null)
    setActiveView("projects")
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "on-hold":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const renderMainContent = () => {
    if (activeView === "project-detail" && selectedProject) {
      const project = projects.find((p) => p.id === selectedProject)
      return (
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={handleBackToProjects}
              className="flex items-center space-x-2 bg-transparent"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Projects</span>
            </Button>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{project?.name}</h2>
              <p className="text-sm text-gray-600">{project?.description}</p>
            </div>
          </div>
          <ProjectPage />
        </div>
      )
    }

    switch (activeView) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                  <FolderOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalProjects}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.activeProjects} active, {stats.completedProjects} completed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalTeamMembers}</div>
                  <p className="text-xs text-muted-foreground">Across all projects</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingTasks}</div>
                  <p className="text-xs text-muted-foreground">Require attention</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.completedTasks}</div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Projects</CardTitle>
                  <CardDescription>Your most recently updated projects</CardDescription>
                </div>
                <Button onClick={() => setShowCreateProject(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Project
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projects.slice(0, 3).map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleProjectClick(project.id)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{project.name}</h3>
                          <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
                          <Badge className={getPriorityColor(project.priority)}>{project.priority}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {project.teamSize} members
                          </span>
                          <span className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            Due: {project.dueDate}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-900">{project.progress}%</div>
                        <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case "projects":
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <div>
                  <CardTitle>All Projects</CardTitle>
                  <CardDescription>Manage and monitor your team projects</CardDescription>
                </div>
                <Button onClick={() => setShowCreateProject(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Project
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleProjectClick(project.id)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{project.name}</h3>
                          <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
                          <Badge className={getPriorityColor(project.priority)}>{project.priority}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {project.teamSize} members
                          </span>
                          <span className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            Due: {project.dueDate}
                          </span>
                          <span>Created by: {project.createdBy}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-900">{project.progress}%</div>
                        <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case "team":
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Management</CardTitle>
                <CardDescription>Manage team members and their roles</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Team management functionality coming soon...</p>
              </CardContent>
            </Card>
          </div>
        )

      case "analytics":
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Analytics & Reports</CardTitle>
                <CardDescription>View project performance and team productivity</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Analytics dashboard coming soon...</p>
              </CardContent>
            </Card>
          </div>
        )

      case "notifications":
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage your notifications and alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Notification center coming soon...</p>
              </CardContent>
            </Card>
          </div>
        )

      default:
        return null
    }
  }

  const getHeaderTitle = () => {
    if (activeView === "project-detail" && selectedProject) {
      const project = projects.find((p) => p.id === selectedProject)
      return project?.name || "Project Details"
    }

    switch (activeView) {
      case "dashboard":
        return "Manager Dashboard"
      case "projects":
        return "All Projects"
      case "team":
        return "Team Management"
      case "analytics":
        return "Analytics & Reports"
      case "notifications":
        return "Notifications"
      default:
        return "Manager Dashboard"
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar user={user} logout={logout} navigationItems={navigationItems} onNavigate={setActiveView} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{getHeaderTitle()}</h1>
              <p className="text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{renderMainContent()}</main>
      </div>

      <Dialog open={showCreateProject} onOpenChange={setShowCreateProject}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Add a new project to your workspace and start collaborating with your team.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                placeholder="Enter project name"
                value={projectForm.name}
                onChange={(e) => setProjectForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-description">Description</Label>
              <Textarea
                id="project-description"
                placeholder="Describe the project goals and objectives"
                value={projectForm.description}
                onChange={(e) => setProjectForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project-due-date">Due Date</Label>
                <Input
                  id="project-due-date"
                  type="date"
                  value={projectForm.dueDate}
                  onChange={(e) => setProjectForm((prev) => ({ ...prev, dueDate: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-priority">Priority</Label>
                <Select
                  value={projectForm.priority}
                  onValueChange={(value: "low" | "medium" | "high") =>
                    setProjectForm((prev) => ({ ...prev, priority: value }))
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
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowCreateProject(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Create Project
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
