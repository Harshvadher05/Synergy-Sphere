import type { User } from "./types"

const AUTH_KEY = "synergysphere_auth"
const USERS_KEY = "synergysphere_users"

export class AuthService {
  static getCurrentUser(): User | null {
    if (typeof window === "undefined") return null

    const authData = localStorage.getItem(AUTH_KEY)
    if (!authData) return null

    try {
      const { userId } = JSON.parse(authData)
      const users = this.getUsers()
      return users.find((u) => u.id === userId) || null
    } catch {
      return null
    }
  }

  static getUsers(): User[] {
    if (typeof window === "undefined") return []

    const users = localStorage.getItem(USERS_KEY)
    if (!users) return []

    try {
      return JSON.parse(users).map((u: any) => ({
        ...u,
        createdAt: new Date(u.createdAt),
      }))
    } catch {
      return []
    }
  }

  static async login(email: string, password: string): Promise<User | null> {
    const users = this.getUsers()
    const user = users.find((u) => u.email === email)

    if (!user) {
      throw new Error("User not found")
    }

    // Simple password check (in real app, use proper hashing)
    if (password !== "password") {
      throw new Error("Invalid password")
    }

    localStorage.setItem(AUTH_KEY, JSON.stringify({ userId: user.id }))
    return user
  }

  static async register(email: string, password: string, name: string): Promise<User> {
    const users = this.getUsers()

    if (users.find((u) => u.email === email)) {
      throw new Error("User already exists")
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      name,
      role: users.length === 0 ? "admin" : "member",
      createdAt: new Date(),
    }

    const updatedUsers = [...users, newUser]
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers))
    localStorage.setItem(AUTH_KEY, JSON.stringify({ userId: newUser.id }))

    return newUser
  }

  static logout(): void {
    localStorage.removeItem(AUTH_KEY)
  }
}

