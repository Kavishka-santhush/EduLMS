import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface RouteParams {
  params: {
    id: string
  }
}

// GET single material
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const material = await db.courseMaterial.findUnique({
      where: { id: params.id },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            code: true,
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

    if (!material) {
      return NextResponse.json(
        { error: 'Material not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ material })

  } catch (error) {
    console.error('Get material error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT update material
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json()
    const { title, type, content, fileUrl, videoUrl, order, isPublished } = body

    const existingMaterial = await db.courseMaterial.findUnique({
      where: { id: params.id }
    })

    if (!existingMaterial) {
      return NextResponse.json(
        { error: 'Material not found' },
        { status: 404 }
      )
    }

    const material = await db.courseMaterial.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(type !== undefined && { type }),
        ...(content !== undefined && { content }),
        ...(fileUrl !== undefined && { fileUrl }),
        ...(videoUrl !== undefined && { videoUrl }),
        ...(order !== undefined && { order }),
        ...(isPublished !== undefined && { isPublished })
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
      message: 'Material updated successfully',
      material
    })

  } catch (error) {
    console.error('Update material error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE material
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const existingMaterial = await db.courseMaterial.findUnique({
      where: { id: params.id }
    })

    if (!existingMaterial) {
      return NextResponse.json(
        { error: 'Material not found' },
        { status: 404 }
      )
    }

    await db.courseMaterial.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      message: 'Material deleted successfully'
    })

  } catch (error) {
    console.error('Delete material error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}