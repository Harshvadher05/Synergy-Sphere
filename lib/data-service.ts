import type { Project, Task, Discussion, Message, Notification } from "./types"

const PROJECTS_KEY = "synergysphere_projects"
const TASKS_KEY = "synergysphere_tasks"
const DISCUSSIONS_KEY = "synergysphere_discussions"
const MESSAGES_KEY = "synergysphere_messages"
const NOTIFICATIONS_KEY = "synergysphere_notifications"

export class DataService {
  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Projects
  static getProjects(): Project[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(PROJECTS_KEY)
    if (!data) return []

    try {
      return JSON.parse(data).map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      }))
    } catch {
      return []
    }
  }

  static async createProject(projectData: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
    const now = new Date()
    const project: Project = {
      ...projectData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    }

    this.saveProject(project)
    return project
  }

  static getProjectById(id: string): Project | undefined {
    return this.getProjects().find((p) => p.id === id)
  }

  static updateProject(id: string, updates: Partial<Omit<Project, "id" | "createdAt">>): Project | null {
    const projects = this.getProjects()
    const index = projects.findIndex((p) => p.id === id)

    if (index === -1) return null

    const updatedProject = {
      ...projects[index],
      ...updates,
      updatedAt: new Date(),
    }

    projects[index] = updatedProject
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
    return updatedProject
  }

  static deleteProject(id: string): boolean {
    const projects = this.getProjects()
    const filteredProjects = projects.filter((p) => p.id !== id)

    if (filteredProjects.length === projects.length) return false

    localStorage.setItem(PROJECTS_KEY, JSON.stringify(filteredProjects))
    return true
  }

  static saveProject(project: Project): void {
    if (typeof window === "undefined") return
    const projects = this.getProjects()
    const index = projects.findIndex((p) => p.id === project.id)

    if (index >= 0) {
      projects[index] = project
    } else {
      projects.push(project)
    }

    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
  }

  // Tasks
  static getTasks(): Task[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(TASKS_KEY)
    if (!data) return []

    try {
      return JSON.parse(data).map((t: any) => ({
        ...t,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
        dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
      }))
    } catch {
      return []
    }
  }

  static async createTask(taskData: Omit<Task, "id" | "createdAt" | "updatedAt">): Promise<Task> {
    const now = new Date()
    const task: Task = {
      ...taskData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    }

    this.saveTask(task)
    return task
  }

  static getTasksByProject(projectId: string): Task[] {
    return this.getTasks().filter((task) => task.projectId === projectId)
  }

  static updateTask(id: string, updates: Partial<Omit<Task, "id" | "createdAt">>): Task | null {
    const tasks = this.getTasks()
    const index = tasks.findIndex((t) => t.id === id)

    if (index === -1) return null

    const updatedTask = {
      ...tasks[index],
      ...updates,
      updatedAt: new Date(),
    }

    tasks[index] = updatedTask
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
    return updatedTask
  }

  static saveTask(task: Task): void {
    if (typeof window === "undefined") return
    const tasks = this.getTasks()
    const index = tasks.findIndex((t) => t.id === task.id)

    if (index >= 0) {
      tasks[index] = task
    } else {
      tasks.push(task)
    }

    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
  }

  // Discussions
  static getDiscussions(): Discussion[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(DISCUSSIONS_KEY)
    if (!data) return []

    try {
      return JSON.parse(data).map((d: any) => ({
        ...d,
        createdAt: new Date(d.createdAt),
        updatedAt: new Date(d.updatedAt),
      }))
    } catch {
      return []
    }
  }

  static async createDiscussion(
    discussionData: Omit<Discussion, "id" | "createdAt" | "updatedAt">,
  ): Promise<Discussion> {
    const now = new Date()
    const discussion: Discussion = {
      ...discussionData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    }

    this.saveDiscussion(discussion)
    return discussion
  }

  static getDiscussionsByProject(projectId: string): Discussion[] {
    return this.getDiscussions().filter((discussion) => discussion.projectId === projectId)
  }

  static saveDiscussion(discussion: Discussion): void {
    if (typeof window === "undefined") return
    const discussions = this.getDiscussions()
    const index = discussions.findIndex((d) => d.id === discussion.id)

    if (index >= 0) {
      discussions[index] = discussion
    } else {
      discussions.push(discussion)
    }

    localStorage.setItem(DISCUSSIONS_KEY, JSON.stringify(discussions))
  }

  // Messages
  static getMessages(): Message[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(MESSAGES_KEY)
    if (!data) return []

    try {
      return JSON.parse(data).map((m: any) => ({
        ...m,
        createdAt: new Date(m.createdAt),
      }))
    } catch {
      return []
    }
  }

  static async createMessage(messageData: Omit<Message, "id" | "createdAt">): Promise<Message> {
    const message: Message = {
      ...messageData,
      id: this.generateId(),
      createdAt: new Date(),
    }

    this.saveMessage(message)
    return message
  }

  static getMessagesByDiscussion(discussionId: string): Message[] {
    return this.getMessages().filter((message) => message.discussionId === discussionId)
  }

  static saveMessage(message: Message): void {
    if (typeof window === "undefined") return
    const messages = this.getMessages()
    messages.push(message)
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages))
  }

  // Notifications
  static getNotifications(): Notification[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(NOTIFICATIONS_KEY)
    if (!data) return []

    try {
      return JSON.parse(data).map((n: any) => ({
        ...n,
        createdAt: new Date(n.createdAt),
      }))
    } catch {
      return []
    }
  }

  static async createNotification(notificationData: Omit<Notification, "id" | "createdAt">): Promise<Notification> {
    const notification: Notification = {
      ...notificationData,
      id: this.generateId(),
      createdAt: new Date(),
    }

    this.saveNotification(notification)
    return notification
  }

  static getUserNotifications(userId: string): Notification[] {
    return this.getNotifications().filter((notification) => notification.userId === userId)
  }

  static markNotificationAsRead(id: string): boolean {
    const notifications = this.getNotifications()
    const index = notifications.findIndex((n) => n.id === id)

    if (index === -1) return false

    notifications[index].read = true
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
    return true
  }

  static saveNotification(notification: Notification): void {
    if (typeof window === "undefined") return
    const notifications = this.getNotifications()
    const index = notifications.findIndex((n) => n.id === notification.id)

    if (index >= 0) {
      notifications[index] = notification
    } else {
      notifications.push(notification)
    }

    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
  }
}
