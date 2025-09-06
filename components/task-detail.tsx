"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Calendar, User, Flag, Clock, CheckCircle, PlayCircle, Circle } from "lucide-react"

interface Task {
  id: number
  projectId: number
  name: string
  description: string
  priority: "low" | "medium" | "high"
  dueDate: string
  status: "todo" | "in-progress" | "completed"
  assignedBy: string
}

interface TaskDetailProps {
  task: Task | undefined
  onBack: () => void
  onStatusUpdate: (taskId: number, newStatus: "todo" | "in-progress" | "completed") => void
}

export function TaskDetail({ task, onBack, onStatusUpdate }: TaskDetailProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  if (!task) {
    return (
      <div className="p-6 space-y-6 overflow-auto h-full">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
        </div>
        <Card className="text-center py-12">
          <CardContent>
            <h2 className="text-xl font-semibold mb-2">Task Not Found</h2>
            <p className="text-muted-foreground">The requested task could not be found.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleStatusUpdate = async (newStatus: "todo" | "in-progress" | "completed") => {
    setIsUpdating(true)

    // Simulate API call delay - In real app, this would be an actual API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Call parent function to update task status
    onStatusUpdate(task.id, newStatus)

    setIsUpdating(false)

    // In real app, this would make API call to backend
    console.log(`Task ${task.id} status updated to ${newStatus}`)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <Flag className="h-4 w-4 text-red-500" />
      case "medium":
        return <Flag className="h-4 w-4 text-orange-500" />
      case "low":
        return <Flag className="h-4 w-4 text-green-500" />
      default:
        return <Flag className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "in-progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "todo":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "in-progress":
        return <PlayCircle className="h-5 w-5 text-blue-500" />
      case "todo":
        return <Circle className="h-5 w-5 text-gray-500" />
      default:
        return <Circle className="h-5 w-5 text-gray-500" />
    }
  }

  const isOverdue = (dueDate: string, status: string) => {
    if (status === "completed") return false
    return new Date(dueDate) < new Date()
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "todo":
        return "in-progress"
      case "in-progress":
        return "completed"
      case "completed":
        return null // No next status for completed tasks
      default:
        return "in-progress"
    }
  }

  const getPreviousStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "in-progress":
        return "todo"
      case "completed":
        return "in-progress"
      case "todo":
        return null // No previous status for todo tasks
      default:
        return null
    }
  }

  const overdue = isOverdue(task.dueDate, task.status)
  const nextStatus = getNextStatus(task.status)
  const previousStatus = getPreviousStatus(task.status)

  return (
    <div className="p-6 space-y-6 overflow-auto h-full">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Tasks
        </Button>
      </div>

      {/* Task Header */}
      <Card className={overdue ? "border-l-4 border-l-red-500" : ""}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-2xl mb-2">{task.name}</CardTitle>
              <CardDescription className="text-base">{task.description}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {overdue && (
                <Badge variant="destructive" className="text-sm">
                  Overdue
                </Badge>
              )}
              <span className={`text-sm px-3 py-1 rounded-full ${getStatusColor(task.status)}`}>
                {task.status.replace("-", " ")}
              </span>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Task Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Task Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Task Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Assigned By</p>
                    <p className="font-medium">{task.assignedBy}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className={`font-medium ${overdue ? "text-red-600" : ""}`}>{formatDate(task.dueDate)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {getPriorityIcon(task.priority)}
                  <div>
                    <p className="text-sm text-muted-foreground">Priority</p>
                    <Badge variant={getPriorityColor(task.priority)} className="mt-1">
                      {task.priority}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusIcon(task.status)}
                  <div>
                    <p className="text-sm text-muted-foreground">Current Status</p>
                    <p className="font-medium capitalize">{task.status.replace("-", " ")}</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Task Description */}
            <div>
              <h3 className="font-semibold mb-3">Description</h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm leading-relaxed">{task.description}</p>
              </div>
            </div>

            {/* Time Information */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-medium">Timeline</h4>
              </div>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Due: {formatDate(task.dueDate)}</p>
                {overdue && <p className="text-red-600 font-medium">This task is overdue!</p>}
                <p>
                  Days remaining:{" "}
                  {Math.ceil((new Date(task.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Update Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Update Status</CardTitle>
            <CardDescription>Change the status of this task as you work on it</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Current Status */}
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                {getStatusIcon(task.status)}
                <span className="font-semibold capitalize">{task.status.replace("-", " ")}</span>
              </div>
              <p className="text-sm text-muted-foreground">Current Status</p>
            </div>

            {/* Status Update Buttons */}
            <div className="space-y-3">
              {/* Move to Previous Status */}
              {previousStatus && (
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => handleStatusUpdate(previousStatus)}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    "Updating..."
                  ) : (
                    <>
                      Move to {previousStatus.replace("-", " ")}
                      {getStatusIcon(previousStatus)}
                    </>
                  )}
                </Button>
              )}

              {/* Move to Next Status */}
              {nextStatus && (
                <Button className="w-full" onClick={() => handleStatusUpdate(nextStatus)} disabled={isUpdating}>
                  {isUpdating ? (
                    "Updating..."
                  ) : (
                    <>
                      {nextStatus === "in-progress" && "Start Working"}
                      {nextStatus === "completed" && "Mark Complete"}
                      {getStatusIcon(nextStatus)}
                    </>
                  )}
                </Button>
              )}

              {/* Completed Task Message */}
              {task.status === "completed" && (
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="font-medium text-green-700 dark:text-green-300">Task Completed!</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Great job finishing this task.</p>
                </div>
              )}
            </div>

            {/* Status Flow Guide */}
            <div className="mt-6 p-3 bg-muted/30 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Status Flow</h4>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="text-center">
                  <Circle className="h-4 w-4 mx-auto mb-1" />
                  <span>To Do</span>
                </div>
                <div className="flex-1 h-px bg-muted-foreground/30 mx-2" />
                <div className="text-center">
                  <PlayCircle className="h-4 w-4 mx-auto mb-1" />
                  <span>In Progress</span>
                </div>
                <div className="flex-1 h-px bg-muted-foreground/30 mx-2" />
                <div className="text-center">
                  <CheckCircle className="h-4 w-4 mx-auto mb-1" />
                  <span>Completed</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
