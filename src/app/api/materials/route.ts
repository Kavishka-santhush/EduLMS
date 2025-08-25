import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all materials (with optional filtering)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('courseId')
    const type = searchParams.get('type')
    const isPublished = searchParams.get('published')

    const where: any = {}

    if (courseId) where.courseId = courseId
    if (type) where.type = type
    if (isPublished !== null) where.isPublished = isPublished === 'true'

    const materials = await db.courseMaterial.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            title: true,
            code: true
          }
        }
      },
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' }
      ]
    })

    return NextResponse.json({ materials })

  } catch (error) {
    console.error('Get materials error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new material
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, type, content, fileUrl, videoUrl, courseId, order, isPublished } = body

    if (!title || !type || !courseId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if course exists
    const course = await db.course.findUnique({
      where: { id: courseId }
    })

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    const material = await db.courseMaterial.create({
      data: {
        title,
        type,
        content,
        fileUrl,
        videoUrl,
        courseId,
        order: order || 0,
        isPublished: isPublished ?? false
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            code: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Material created successfully',
      material
    })

  } catch (error) {
    console.error('Create material error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}