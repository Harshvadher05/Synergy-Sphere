"use client"

import { useAuth } from "@/contexts/auth-context"
import { AuthForm } from "@/components/auth-form"
import { EmployeeDashboard } from "@/components/employee-dashboard"
import { ManagerDashboard } from "@/components/manager-dashboard"

export default function HomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  // Role-based dashboard rendering
  if (user.role === "manager" || user.role === "lead") {
    return <ManagerDashboard />
  }

  return <EmployeeDashboard />
}
