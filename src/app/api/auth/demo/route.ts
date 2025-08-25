import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    // Create demo users
    const demoUsers = [
      {
        email: 'admin@university.edu',
        name: 'Admin User',
        password: 'password',
        role: 'ADMIN',
        department: 'Administration'
      },
      {
        email: 'professor.smith@university.edu',
        name: 'Dr. Smith',
        password: 'password',
        role: 'PROFESSOR',
        department: 'Computer Science'
      },
      {
        email: 'student.john@university.edu',
        name: 'John Doe',
        password: 'password',
        role: 'STUDENT',
        studentId: 'S12345',
        department: 'Computer Science'
      }
    ]

    const results = []

    for (const userData of demoUsers) {
      // Check if user already exists
      const existingUser = await db.user.findUnique({
        where: { email: userData.email }
      })

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 12)
        
        const user = await db.user.create({
          data: {
            ...userData,
            password: hashedPassword
          }
        })

        const { password: _, ...userWithoutPassword } = user
        results.push(userWithoutPassword)
      } else {
        const { password: _, ...userWithoutPassword } = existingUser
        results.push({ ...userWithoutPassword, message: 'Already exists' })
      }
    }

    return NextResponse.json({
      message: 'Demo users created successfully',
      users: results
    })

  } catch (error) {
    console.error('Demo user creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}