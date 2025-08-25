import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all enrollments (with optional filtering)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const courseId = searchParams.get('courseId')
    const status = searchParams.get('status')

    const where: any = {}

    if (userId) where.userId = userId
    if (courseId) where.courseId = courseId
    if (status) where.status = status

    const enrollments = await db.enrollment.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            studentId: true,
            department: true
          }
        },
        course: {
          select: {
            id: true,
            title: true,
            code: true,
            credits: true,
            semester: true,
            year: true,
            creator: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: { enrolledAt: 'desc' }
    })

    return NextResponse.json({ enrollments })

  } catch (error) {
    console.error('Get enrollments error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new enrollment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, courseId } = body

    if (!userId || !courseId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user is already enrolled
    const existingEnrollment = await db.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId
        }
      }
    })

    if (existingEnrollment) {
      return NextResponse.json(
        { error: 'User is already enrolled in this course' },
        { status: 400 }
      )
    }

    // Check if course exists and is active
    const course = await db.course.findUnique({
      where: { id: courseId }
    })

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    if (!course.isActive) {
      return NextResponse.json(
        { error: 'Course is not active for enrollment' },
        { status: 400 }
      )
    }

    const enrollment = await db.enrollment.create({
      data: {
        userId,
        courseId,
        status: 'ACTIVE'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            studentId: true
          }
        },
        course: {
          select: {
            id: true,
            title: true,
            code: true,
            credits: true,
            semester: true,
            year: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Enrollment successful',
      enrollment
    })

  } catch (error) {
    console.error('Create enrollment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}