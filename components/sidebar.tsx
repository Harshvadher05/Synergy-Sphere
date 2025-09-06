"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LayoutDashboard, FolderOpen, CheckSquare, Bell, Settings, LogOut } from "lucide-react"

interface SidebarProps {
  activeView: "overview" | "projects" | "tasks" | "notifications"
  onViewChange: (view: "overview" | "projects" | "tasks" | "notifications") => void
  notificationCount: number
  user: { id: string; name: string; email: string; role: "manager" | "lead" | "member"; avatar?: string } | null
  onLogout: () => void
}

export function Sidebar({ activeView, onViewChange, notificationCount, user, onLogout }: SidebarProps) {
  const menuItems = [
    {
      id: "overview" as const,
      label: "Dashboard",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "projects" as const,
      label: "Projects",
      icon: FolderOpen,
      badge: null,
    },
    {
      id: "tasks" as const,
      label: "My Tasks",
      icon: CheckSquare,
      badge: null,
    },
    {
      id: "notifications" as const,
      label: "Notifications",
      icon: Bell,
      badge: notificationCount > 0 ? notificationCount : null,
    },
  ]

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-foreground">SynergySphere</h1>
        <p className="text-sm text-sidebar-foreground/70 mt-1">Employee Portal</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id

          return (
            <Button
              key={item.id}
              variant={isActive ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3 h-11",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
              onClick={() => onViewChange(item.id)}
            >
              <Icon className="h-5 w-5" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <Badge variant="destructive" className="h-5 px-2 text-xs">
                  {item.badge}
                </Badge>
              )}
            </Button>
          )
        })}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-sidebar-border space-y-3">
        {user && (
          <div className="flex items-center gap-3 p-2 rounded-lg bg-sidebar-accent/50">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
              <AvatarFallback className="text-xs">{getUserInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/70 capitalize">{user.role}</p>
            </div>
          </div>
        )}

        <div className="space-y-1">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 h-10 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </Button>

          <Button
            variant="ghost"
            onClick={onLogout}
            className="w-full justify-start gap-3 h-10 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
