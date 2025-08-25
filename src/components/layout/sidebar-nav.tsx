"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  BookOpen, 
  Calendar, 
  MessageSquare, 
  Users, 
  Settings, 
  Home,
  FileText,
  Bell,
  BarChart3
} from "lucide-react"

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "My Courses", href: "/courses", icon: BookOpen },
  { name: "Assignments", href: "/assignments", icon: FileText },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Discussions", href: "/discussions", icon: MessageSquare },
  { name: "Grades", href: "/grades", icon: BarChart3 },
  { name: "Notifications", href: "/notifications", icon: Bell },
]

const adminNavigation = [
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Settings", href: "/admin/settings", icon: Settings },
]

interface SidebarNavProps {
  userRole?: "STUDENT" | "PROFESSOR" | "ADMIN"
}

export function SidebarNav({ userRole = "STUDENT" }: SidebarNavProps) {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="flex items-center px-6 py-4 border-b border-gray-200">
        <Link href="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-gray-900">EduLMS</span>
        </Link>
      </div>
      
      <div className="flex-1 px-3 py-4">
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </div>
        
        {userRole === "ADMIN" && (
          <div className="mt-8">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Admin
            </h3>
            <div className="mt-1 space-y-1">
              {adminNavigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
      
      <div className="px-3 py-4 border-t border-gray-200">
        <div className="flex items-center px-3 py-2">
          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">John Doe</p>
            <p className="text-xs text-gray-500">Student</p>
          </div>
        </div>
      </div>
    </nav>
  )
}