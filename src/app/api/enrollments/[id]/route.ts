import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface RouteParams {
  params: {
    id: string
  }
}

// GET single enrollment
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const enrollment = await db.enrollment.findUnique({
      where: { id: params.id },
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
      }
    })

    if (!enrollment) {
      return NextResponse.json(
        { error: 'Enrollment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ enrollment })

  } catch (error) {
    console.error('Get enrollment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT update enrollment (status, grade)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json()
    const { status, grade } = body

    const existingEnrollment = await db.enrollment.findUnique({
      where: { id: params.id }
    })

    if (!existingEnrollment) {
      return NextResponse.json(
        { error: 'Enrollment not found' },
        { status: 404 }
      )
    }

    const enrollment = await db.enrollment.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(grade !== undefined && { grade })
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
      message: 'Enrollment updated successfully',
      enrollment
    })

  } catch (error) {
    console.error('Update enrollment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE enrollment (drop course)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const existingEnrollment = await db.enrollment.findUnique({
      where: { id: params.id }
    })

    if (!existingEnrollment) {
      return NextResponse.json(
        { error: 'Enrollment not found' },
        { status: 404 }
      )
    }

    await db.enrollment.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      message: 'Enrollment deleted successfully'
    })

  } catch (error) {
    console.error('Delete enrollment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}