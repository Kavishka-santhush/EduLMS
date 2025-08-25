"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  BookOpen, 
  Users, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Clock,
  UserPlus,
  UserMinus
} from "lucide-react"

interface Course {
  id: string
  title: string
  code: string
  description?: string
  credits: number
  semester: string
  year: number
  isActive: boolean
  creator: {
    id: string
    name: string
    email: string
  }
  _count: {
    enrollments: number
    assignments: number
    materials: number
  }
}

interface Enrollment {
  id: string
  userId: string
  courseId: string
  status: string
  enrolledAt: string
  grade?: string
  course: Course
}

interface EnrollmentManagerProps {
  userId: string
  userRole: "STUDENT" | "PROFESSOR" | "ADMIN"
}

export function EnrollmentManager({ userId, userRole }: EnrollmentManagerProps) {
  const [availableCourses, setAvailableCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  useEffect(() => {
    fetchData()
  }, [userId])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch available courses
      const coursesResponse = await fetch("/api/courses")
      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json()
        setAvailableCourses(coursesData.courses)
      }

      // Fetch user enrollments
      const enrollmentsResponse = await fetch(`/api/enrollments?userId=${userId}`)
      if (enrollmentsResponse.ok) {
        const enrollmentsData = await enrollmentsResponse.json()
        setEnrollments(enrollmentsData.enrollments)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const enrollInCourse = async (courseId: string) => {
    try {
      setActionLoading(courseId)
      setMessage(null)

      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId,
          courseId
        })
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Successfully enrolled in course!' })
        await fetchData() // Refresh data
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to enroll in course' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while enrolling' })
    } finally {
      setActionLoading(null)
    }
  }

  const dropCourse = async (enrollmentId: string) => {
    try {
      setActionLoading(enrollmentId)
      setMessage(null)

      const response = await fetch(`/api/enrollments/${enrollmentId}`, {
        method: "DELETE"
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Successfully dropped course!' })
        await fetchData() // Refresh data
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to drop course' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while dropping course' })
    } finally {
      setActionLoading(null)
    }
  }

  const enrolledCourseIds = enrollments.map(e => e.courseId)
  const coursesToDisplay = availableCourses.filter(course => 
    course.isActive && !enrolledCourseIds.includes(course.id)
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>
      case 'COMPLETED':
        return <Badge variant="secondary">Completed</Badge>
      case 'DROPPED':
        return <Badge variant="destructive">Dropped</Badge>
      case 'WITHDRAWN':
        return <Badge variant="outline">Withdrawn</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {/* Current Enrollments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookOpen className="h-5 w-5" />
            <span>My Courses</span>
          </CardTitle>
          <CardDescription>
            Courses you are currently enrolled in
          </CardDescription>
        </CardHeader>
        <CardContent>
          {enrollments.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No enrollments yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Browse available courses below to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {enrollments.map((enrollment) => (
                <div key={enrollment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium">{enrollment.course.title}</h4>
                      <span className="text-sm text-gray-500 font-mono">
                        {enrollment.course.code}
                      </span>
                      {getStatusBadge(enrollment.status)}
                    </div>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>{enrollment.course.credits} credits</span>
                      <span>{enrollment.course.semester} {enrollment.course.year}</span>
                      <span>Instructor: {enrollment.course.creator.name}</span>
                      {enrollment.grade && (
                        <Badge variant="outline">Grade: {enrollment.grade}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {enrollment.status === 'ACTIVE' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => dropCourse(enrollment.id)}
                        disabled={actionLoading === enrollment.id}
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        {actionLoading === enrollment.id ? 'Dropping...' : 'Drop'}
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      View Course
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Courses */}
      {(userRole === 'STUDENT' || userRole === 'ADMIN') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5" />
              <span>Available Courses</span>
            </CardTitle>
            <CardDescription>
              Courses available for enrollment
            </CardDescription>
          </CardHeader>
          <CardContent>
            {coursesToDisplay.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No available courses</h3>
                <p className="mt-1 text-sm text-gray-500">
                  All courses are either inactive or you're already enrolled.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coursesToDisplay.map((course) => (
                  <div key={course.id} className="p-4 border rounded-lg">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{course.title}</h4>
                          <p className="text-sm text-gray-500 font-mono">{course.code}</p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => enrollInCourse(course.id)}
                          disabled={actionLoading === course.id}
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          {actionLoading === course.id ? 'Enrolling...' : 'Enroll'}
                        </Button>
                      </div>
                      
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {course.description || "No description available"}
                      </p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{course.credits} credits</span>
                        <span>{course.semester} {course.year}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>Instructor: {course.creator.name}</span>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{course._count.enrollments} enrolled</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}