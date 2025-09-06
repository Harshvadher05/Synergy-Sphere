"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, Check, X, Clock, FolderOpen } from "lucide-react"

interface Notification {
  id: number
  type: string
  title: string
  message: string
  projectId?: number
  projectName?: string
  timestamp: string
  isRead: boolean
}

interface NotificationPanelProps {
  notifications: Notification[]
  onAcceptTaskRequest: (notificationId: number, projectId: number) => void
  onMarkAsRead: (notificationId: number) => void
}

export function NotificationPanel({ notifications, onAcceptTaskRequest, onMarkAsRead }: NotificationPanelProps) {
  const unreadNotifications = notifications.filter((n) => !n.isRead)
  const readNotifications = notifications.filter((n) => n.isRead)

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "task_request":
        return <FolderOpen className="h-5 w-5 text-blue-500" />
      case "task_update":
        return <Check className="h-5 w-5 text-green-500" />
      case "deadline_reminder":
        return <Clock className="h-5 w-5 text-orange-500" />
      default:
        return <Bell className="h-5 w-5 text-gray-500" />
    }
  }

  const handleAcceptRequest = (notification: Notification) => {
    if (notification.projectId) {
      // Call parent function to handle acceptance
      onAcceptTaskRequest(notification.id, notification.projectId)
    }
  }

  const handleDeclineRequest = (notificationId: number) => {
    // Mark as read and remove from notifications
    onMarkAsRead(notificationId)
    // In real app, this would also send decline response to backend
    console.log(`Declined task request ${notificationId}`)
  }

  return (
    <div className="p-6 space-y-6 overflow-auto h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            {unreadNotifications.length > 0
              ? `You have ${unreadNotifications.length} unread notification${unreadNotifications.length > 1 ? "s" : ""}`
              : "You're all caught up!"}
          </p>
        </div>
        <Badge variant="secondary" className="text-sm">
          {notifications.length} Total
        </Badge>
      </div>

      {/* Unread Notifications */}
      {unreadNotifications.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">New Notifications</h2>
            <Badge variant="destructive">{unreadNotifications.length}</Badge>
          </div>

          <div className="space-y-3">
            {unreadNotifications.map((notification) => (
              <Card key={notification.id} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {getNotificationIcon(notification.type)}
                      <div>
                        <CardTitle className="text-base">{notification.title}</CardTitle>
                        <CardDescription className="mt-1">{notification.message}</CardDescription>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">{notification.timestamp}</div>
                  </div>
                </CardHeader>

                {/* Action buttons for task requests */}
                {notification.type === "task_request" && notification.projectId && (
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => handleAcceptRequest(notification)}>
                        <Check className="mr-2 h-4 w-4" />
                        Accept & Join Project
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDeclineRequest(notification.id)}>
                        <X className="mr-2 h-4 w-4" />
                        Decline
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onMarkAsRead(notification.id)}>
                        Mark as Read
                      </Button>
                    </div>
                  </CardContent>
                )}

                {/* Mark as read button for other notification types */}
                {notification.type !== "task_request" && (
                  <CardContent className="pt-0">
                    <Button size="sm" variant="outline" onClick={() => onMarkAsRead(notification.id)}>
                      <Check className="mr-2 h-4 w-4" />
                      Mark as Read
                    </Button>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Read Notifications */}
      {readNotifications.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">Previous Notifications</h2>
          <div className="space-y-3">
            {readNotifications.map((notification) => (
              <Card key={notification.id} className="opacity-60">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {getNotificationIcon(notification.type)}
                      <div>
                        <CardTitle className="text-base">{notification.title}</CardTitle>
                        <CardDescription className="mt-1">{notification.message}</CardDescription>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">{notification.timestamp}</div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {notifications.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="text-xl mb-2">No Notifications</CardTitle>
            <CardDescription>You don't have any notifications yet. Check back later!</CardDescription>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
