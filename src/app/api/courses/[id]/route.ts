import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface RouteParams {
  params: {
    id: string
  }
}

// GET single course
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const course = await db.course.findUnique({
      where: { id: params.id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        enrollments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                studentId: true
              }
            }
          }
        },
        assignments: {
          orderBy: { dueDate: 'asc' }
        },
        materials: {
          orderBy: { order: 'asc' }
        },
        forums: {
          include: {
            posts: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              },
              orderBy: { createdAt: 'desc' }
            }
          }
        },
        events: {
          orderBy: { startTime: 'asc' }
        }
      }
    })

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ course })

  } catch (error) {
    console.error('Get course error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT update course
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json()
    const { title, code, description, credits, semester, year, isActive } = body

    const existingCourse = await db.course.findUnique({
      where: { id: params.id }
    })

    if (!existingCourse) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    // Check if course code is being changed and already exists
    if (code && code !== existingCourse.code) {
      const codeExists = await db.course.findUnique({
        where: { code }
      })

      if (codeExists) {
        return NextResponse.json(
          { error: 'Course code already exists' },
          { status: 400 }
        )
      }
    }

    const course = await db.course.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(code && { code }),
        ...(description !== undefined && { description }),
        ...(credits !== undefined && { credits }),
        ...(semester && { semester }),
        ...(year && { year }),
        ...(isActive !== undefined && { isActive })
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Course updated successfully',
      course
    })

  } catch (error) {
    console.error('Update course error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE course
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const existingCourse = await db.course.findUnique({
      where: { id: params.id }
    })

    if (!existingCourse) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    await db.course.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      message: 'Course deleted successfully'
    })

  } catch (error) {
    console.error('Delete course error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}