"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { TaskOverview } from "@/components/task-overview"
import { ProjectList } from "@/components/project-list"
import { TaskList } from "@/components/task-list"
import { TaskDetail } from "@/components/task-detail"
import { NotificationPanel } from "@/components/notification-panel"
import { useAuth } from "@/contexts/auth-context"

// Mock data - In real app, this would come from backend API
const mockNotifications = [
  {
    id: 1,
    type: "task_request",
    title: "New Task Assignment",
    message: 'You have been assigned to "Website Redesign" project',
    projectId: 1,
    projectName: "Website Redesign",
    timestamp: "2 hours ago",
    isRead: false,
  },
  {
    id: 2,
    type: "task_request",
    title: "Project Invitation",
    message: 'Join the "Mobile App Development" team',
    projectId: 2,
    projectName: "Mobile App Development",
    timestamp: "1 day ago",
    isRead: false,
  },
]

const mockProjects = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Complete overhaul of company website",
    status: "active",
    taskCount: 8,
    completedTasks: 3,
  },
  {
    id: 2,
    name: "Mobile App Development",
    description: "iOS and Android app development",
    status: "active",
    taskCount: 12,
    completedTasks: 5,
  },
]

const mockTasks = [
  {
    id: 1,
    projectId: 1,
    name: "Design Homepage Layout",
    description: "Create wireframes and mockups for the new homepage design",
    priority: "high",
    dueDate: "2024-01-15",
    status: "todo",
    assignedBy: "John Manager",
  },
  {
    id: 2,
    projectId: 1,
    name: "Implement Navigation",
    description: "Code the responsive navigation component",
    priority: "medium",
    dueDate: "2024-01-20",
    status: "in-progress",
    assignedBy: "John Manager",
  },
  {
    id: 3,
    projectId: 2,
    name: "Setup Authentication",
    description: "Implement user login and registration system",
    priority: "high",
    dueDate: "2024-01-18",
    status: "completed",
    assignedBy: "Sarah Lead",
  },
]

export function EmployeeDashboard() {
  const { user, logout } = useAuth()

  const [activeView, setActiveView] = useState<"overview" | "projects" | "tasks" | "notifications">("overview")
  const [selectedProject, setSelectedProject] = useState<number | null>(null)
  const [selectedTask, setSelectedTask] = useState<number | null>(null)
  const [notifications, setNotifications] = useState(mockNotifications)
  const [projects, setProjects] = useState(mockProjects)
  const [tasks, setTasks] = useState(mockTasks)

  // Handle accepting task requests from notifications
  const handleAcceptTaskRequest = (notificationId: number, projectId: number) => {
    // Mark notification as read and accepted
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId))

    // TODO: Replace with actual API call to accept the task/project
    // Example: await fetch(`/api/tasks/accept`, { method: 'POST', body: JSON.stringify({ notificationId, projectId }) })
    console.log(`[API] Accepted task request for project ${projectId} by user ${user?.id}`)

    // Switch to projects view to show the newly accepted project
    setActiveView("projects")
  }

  // Handle task status updates
  const handleTaskStatusUpdate = (taskId: number, newStatus: "todo" | "in-progress" | "completed") => {
    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)))

    // TODO: Replace with actual API call to update task status
    // Example: await fetch(`/api/tasks/${taskId}/status`, { method: 'PUT', body: JSON.stringify({ status: newStatus }) })
    console.log(`[API] Updated task ${taskId} status to ${newStatus} by user ${user?.id}`)
  }

  const renderMainContent = () => {
    if (selectedTask) {
      const task = tasks.find((t) => t.id === selectedTask)
      return <TaskDetail task={task} onBack={() => setSelectedTask(null)} onStatusUpdate={handleTaskStatusUpdate} />
    }

    switch (activeView) {
      case "overview":
        return (
          <TaskOverview projects={projects} tasks={tasks} notifications={notifications} onViewChange={setActiveView} />
        )
      case "projects":
        return (
          <ProjectList
            projects={projects}
            tasks={tasks}
            onProjectSelect={(projectId) => {
              setSelectedProject(projectId)
              setActiveView("tasks")
            }}
          />
        )
      case "tasks":
        return (
          <TaskList
            tasks={selectedProject ? tasks.filter((t) => t.projectId === selectedProject) : tasks}
            projects={projects}
            onTaskSelect={setSelectedTask}
            selectedProject={selectedProject}
            onBackToProjects={() => {
              setSelectedProject(null)
              setActiveView("projects")
            }}
          />
        )
      case "notifications":
        return (
          <NotificationPanel
            notifications={notifications}
            onAcceptTaskRequest={handleAcceptTaskRequest}
            onMarkAsRead={(id) => {
              setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
            }}
          />
        )
      default:
        return (
          <TaskOverview projects={projects} tasks={tasks} notifications={notifications} onViewChange={setActiveView} />
        )
    }
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar */}
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        notificationCount={notifications.filter((n) => !n.isRead).length}
        user={user}
        onLogout={logout}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden">{renderMainContent()}</main>
    </div>
  )
}
