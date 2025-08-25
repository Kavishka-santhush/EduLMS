"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  BookOpen, 
  FileText, 
  Video, 
  Link, 
  HelpCircle, 
  Plus, 
  Edit,
  Trash2,
  Eye,
  EyeOff,
  GripVertical,
  ExternalLink,
  Download
} from "lucide-react"

interface CourseMaterial {
  id: string
  title: string
  type: "DOCUMENT" | "VIDEO" | "LINK" | "QUIZ"
  content?: string
  fileUrl?: string
  videoUrl?: string
  isPublished: boolean
  order: number
  createdAt: string
  course: {
    id: string
    title: string
    code: string
  }
}

interface CourseMaterialsProps {
  courseId: string
  userRole: "STUDENT" | "PROFESSOR" | "ADMIN"
  canEdit?: boolean
}

export function CourseMaterials({ courseId, userRole, canEdit = false }: CourseMaterialsProps) {
  const [materials, setMaterials] = useState<CourseMaterial[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<CourseMaterial | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    type: "DOCUMENT" as const,
    content: "",
    fileUrl: "",
    videoUrl: "",
    isPublished: false
  })

  useEffect(() => {
    fetchMaterials()
  }, [courseId])

  const fetchMaterials = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/materials?courseId=${courseId}`)
      if (response.ok) {
        const data = await response.json()
        setMaterials(data.materials)
      }
    } catch (error) {
      console.error("Error fetching materials:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    try {
      const url = editingMaterial 
        ? `/api/materials/${editingMaterial.id}`
        : '/api/materials'
      
      const method = editingMaterial ? 'PUT' : 'POST'
      const body = {
        ...formData,
        courseId,
        order: editingMaterial ? editingMaterial.order : materials.length
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: editingMaterial ? 'Material updated successfully!' : 'Material created successfully!' 
        })
        setShowCreateForm(false)
        setEditingMaterial(null)
        resetForm()
        await fetchMaterials()
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to save material' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while saving material' })
    }
  }

  const deleteMaterial = async (materialId: string) => {
    if (!confirm('Are you sure you want to delete this material?')) return

    try {
      const response = await fetch(`/api/materials/${materialId}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Material deleted successfully!' })
        await fetchMaterials()
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to delete material' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while deleting material' })
    }
  }

  const togglePublish = async (materialId: string, isPublished: boolean) => {
    try {
      const response = await fetch(`/api/materials/${materialId}`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ isPublished: !isPublished })
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: `Material ${!isPublished ? 'published' : 'unpublished'} successfully!` 
        })
        await fetchMaterials()
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update material' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while updating material' })
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      type: "DOCUMENT",
      content: "",
      fileUrl: "",
      videoUrl: "",
      isPublished: false
    })
  }

  const startEdit = (material: CourseMaterial) => {
    setEditingMaterial(material)
    setFormData({
      title: material.title,
      type: material.type,
      content: material.content || "",
      fileUrl: material.fileUrl || "",
      videoUrl: material.videoUrl || "",
      isPublished: material.isPublished
    })
    setShowCreateForm(true)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'DOCUMENT':
        return <FileText className="h-5 w-5" />
      case 'VIDEO':
        return <Video className="h-5 w-5" />
      case 'LINK':
        return <Link className="h-5 w-5" />
      case 'QUIZ':
        return <HelpCircle className="h-5 w-5" />
      default:
        return <BookOpen className="h-5 w-5" />
    }
  }

  const getTypeBadge = (type: string) => {
    const variants: Record<string, string> = {
      'DOCUMENT': 'bg-blue-100 text-blue-800',
      'VIDEO': 'bg-red-100 text-red-800',
      'LINK': 'bg-green-100 text-green-800',
      'QUIZ': 'bg-purple-100 text-purple-800'
    }

    return (
      <Badge className={variants[type] || 'bg-gray-100 text-gray-800'}>
        {type}
      </Badge>
    )
  }

  const visibleMaterials = canEdit 
    ? materials 
    : materials.filter(m => m.isPublished)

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

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Course Materials</h3>
          <p className="text-sm text-gray-600">Lectures, documents, videos, and other learning resources</p>
        </div>
        {canEdit && (
          <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setEditingMaterial(null) }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Material
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingMaterial ? 'Edit Material' : 'Create New Material'}
                </DialogTitle>
                <DialogDescription>
                  Add learning content for your students
                </DialogDescription>
              </DialogHeader>
              <MaterialForm 
                formData={formData} 
                setFormData={setFormData} 
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowCreateForm(false)
                  setEditingMaterial(null)
                  resetForm()
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {visibleMaterials.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No materials available</h3>
            <p className="mt-1 text-sm text-gray-500">
              {canEdit ? 'Start by adding your first material.' : 'Check back later for course materials.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visibleMaterials.map((material) => (
            <Card key={material.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        {getTypeIcon(material.type)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="text-lg font-medium text-gray-900 truncate">
                          {material.title}
                        </h4>
                        {getTypeBadge(material.type)}
                        {!material.isPublished && canEdit && (
                          <Badge variant="outline">Draft</Badge>
                        )}
                      </div>
                      
                      {material.content && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {material.content}
                        </p>
                      )}
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Order: {material.order + 1}</span>
                        <span>Added: {new Date(material.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-3">
                        {material.fileUrl && (
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        )}
                        {material.videoUrl && (
                          <Button variant="outline" size="sm">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Watch Video
                          </Button>
                        )}
                        {material.type === 'LINK' && material.content && (
                          <Button variant="outline" size="sm">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Visit Link
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {canEdit && (
                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => togglePublish(material.id, material.isPublished)}
                      >
                        {material.isPublished ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => startEdit(material)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMaterial(material.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="cursor-move">
                        <GripVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function MaterialForm({ 
  formData, 
  setFormData, 
  onSubmit, 
  onCancel 
}: {
  formData: any
  setFormData: (data: any) => void
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="Introduction to the Course"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type *</Label>
        <Select 
          value={formData.type} 
          onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="DOCUMENT">Document</SelectItem>
            <SelectItem value="VIDEO">Video</SelectItem>
            <SelectItem value="LINK">External Link</SelectItem>
            <SelectItem value="QUIZ">Quiz</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Description</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Brief description of the material..."
          rows={3}
        />
      </div>

      {formData.type === 'DOCUMENT' && (
        <div className="space-y-2">
          <Label htmlFor="fileUrl">File URL</Label>
          <Input
            id="fileUrl"
            value={formData.fileUrl}
            onChange={(e) => setFormData(prev => ({ ...prev, fileUrl: e.target.value }))}
            placeholder="https://example.com/file.pdf"
          />
        </div>
      )}

      {formData.type === 'VIDEO' && (
        <div className="space-y-2">
          <Label htmlFor="videoUrl">Video URL</Label>
          <Input
            id="videoUrl"
            value={formData.videoUrl}
            onChange={(e) => setFormData(prev => ({ ...prev, videoUrl: e.target.value }))}
            placeholder="https://youtube.com/watch?v=..."
          />
        </div>
      )}

      {formData.type === 'LINK' && (
        <div className="space-y-2">
          <Label htmlFor="content">URL *</Label>
          <Input
            id="content"
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            placeholder="https://example.com/resource"
            required
          />
        </div>
      )}

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isPublished"
          checked={formData.isPublished}
          onChange={(e) => setFormData(prev => ({ ...prev, isPublished: e.target.checked }))}
          className="rounded border-gray-300"
        />
        <Label htmlFor="isPublished">Publish immediately</Label>
      </div>

      <div className="flex items-center justify-end space-x-4 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {formData.title ? 'Update Material' : 'Create Material'}
        </Button>
      </div>
    </form>
  )
}