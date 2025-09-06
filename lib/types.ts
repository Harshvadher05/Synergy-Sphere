export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: "admin" | "member"
  createdAt: Date
}

export interface Project {
  id: string
  name: string
  description: string
  color: string
  ownerId: string
  memberIds: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: string
  title: string
  description?: string
  projectId: string
  assigneeId?: string
  status: "todo" | "in-progress" | "review" | "completed"
  priority: "low" | "medium" | "high"
  dueDate?: Date
  createdAt: Date
  updatedAt: Date
}

export interface Discussion {
  id: string
  projectId: string
  title: string
  authorId: string
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  id: string
  discussionId: string
  authorId: string
  content: string
  createdAt: Date
}

export interface Notification {
  id: string
  userId: string
  type: "task_assigned" | "project_invite" | "discussion_reply" | "task_completed"
  title: string
  message: string
  read: boolean
  createdAt: Date
}
