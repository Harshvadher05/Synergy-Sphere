"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { FolderOpen, CheckSquare, ArrowRight } from "lucide-react"

interface Project {
  id: number
  name: string
  description: string
  status: string
  taskCount: number
  completedTasks: number
}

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

interface ProjectListProps {
  projects: Project[]
  tasks: Task[]
  onProjectSelect: (projectId: number) => void
}

export function ProjectList({ projects, tasks, onProjectSelect }: ProjectListProps) {
  // Calculate project statistics from backend data
  const getProjectStats = (projectId: number) => {
    const projectTasks = tasks.filter((task) => task.projectId === projectId)
    const completedTasks = projectTasks.filter((task) => task.status === "completed").length
    const inProgressTasks = projectTasks.filter((task) => task.status === "in-progress").length
    const todoTasks = projectTasks.filter((task) => task.status === "todo").length
    const totalTasks = projectTasks.length

    // Calculate overdue tasks
    const today = new Date()
    const overdueTasks = projectTasks.filter((task) => {
      const dueDate = new Date(task.dueDate)
      return dueDate < today && task.status !== "completed"
    }).length

    return {
      total: totalTasks,
      completed: completedTasks,
      inProgress: inProgressTasks,
      todo: todoTasks,
      overdue: overdueTasks,
      completionPercentage: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "on-hold":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  const getRecentTasks = (projectId: number, limit = 3) => {
    return tasks.filter((task) => task.projectId === projectId).slice(0, limit)
  }

  return (
    <div className="p-6 space-y-6 overflow-auto h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Projects</h1>
          <p className="text-muted-foreground mt-1">Projects you're currently working on ({projects.length} total)</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm">
            {projects.filter((p) => p.status === "active").length} Active
          </Badge>
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project) => {
            const stats = getProjectStats(project.id)
            const recentTasks = getRecentTasks(project.id)

            return (
              <Card key={project.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <FolderOpen className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl group-hover:text-primary transition-colors">
                          {project.name}
                        </CardTitle>
                        <CardDescription className="mt-1">{project.description}</CardDescription>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Progress Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{stats.completionPercentage}% Complete</span>
                    </div>
                    <Progress value={stats.completionPercentage} className="h-2" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {stats.completed} of {stats.total} tasks completed
                      </span>
                      {stats.overdue > 0 && (
                        <span className="text-destructive font-medium">{stats.overdue} overdue</span>
                      )}
                    </div>
                  </div>

                  {/* Task Statistics */}
                  <div className="grid grid-cols-3 gap-4 py-3 border-t border-b">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">{stats.todo}</div>
                      <div className="text-xs text-muted-foreground">To Do</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-orange-600">{stats.inProgress}</div>
                      <div className="text-xs text-muted-foreground">In Progress</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">{stats.completed}</div>
                      <div className="text-xs text-muted-foreground">Completed</div>
                    </div>
                  </div>

                  {/* Recent Tasks Preview */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground">Recent Tasks</h4>
                    {recentTasks.length > 0 ? (
                      <div className="space-y-2">
                        {recentTasks.map((task) => (
                          <div key={task.id} className="flex items-center gap-2 text-sm">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                task.status === "completed"
                                  ? "bg-green-500"
                                  : task.status === "in-progress"
                                    ? "bg-orange-500"
                                    : "bg-gray-400"
                              }`}
                            />
                            <span className="flex-1 truncate">{task.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {task.priority}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No tasks assigned yet</p>
                    )}
                  </div>

                  {/* Action Button */}
                  <Button className="w-full mt-4" onClick={() => onProjectSelect(project.id)}>
                    <CheckSquare className="mr-2 h-4 w-4" />
                    View Tasks
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        /* Empty State */
        <Card className="text-center py-12">
          <CardContent>
            <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="text-xl mb-2">No Projects Yet</CardTitle>
            <CardDescription>
              You haven't been assigned to any projects yet. Check your notifications for new project invitations.
            </CardDescription>
          </CardContent>
        </Card>
      )}

      {/* Summary Statistics */}
      {projects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Overall Summary</CardTitle>
            <CardDescription>Your work across all projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{projects.length}</div>
                <div className="text-sm text-muted-foreground">Total Projects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{tasks.length}</div>
                <div className="text-sm text-muted-foreground">Total Tasks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {tasks.filter((t) => t.status === "completed").length}
                </div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {tasks.filter((t) => t.status === "in-progress").length}
                </div>
                <div className="text-sm text-muted-foreground">In Progress</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
