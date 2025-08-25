"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { EnrollmentManager } from "@/components/enrollments/enrollment-manager"
import { useAuth } from "@/contexts/auth-context"

function EnrollmentsPageContent() {
  const { user } = useAuth()

  if (!user) {
    return <div>Please log in to view enrollments.</div>
  }

  return (
    <DashboardLayout userRole={user.role}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Course Enrollment</h1>
          <p className="text-gray-600">Manage your course enrollments and browse available courses</p>
        </div>
        
        <EnrollmentManager userId={user.id} userRole={user.role} />
      </div>
    </DashboardLayout>
  )
}

export default function EnrollmentsPage() {
  return (
    <ProtectedRoute>
      <EnrollmentsPageContent />
    </ProtectedRoute>
  )
}