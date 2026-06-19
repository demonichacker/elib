'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { getCourses, getMaterials, getFaculties, getDepartments, getLecturers, Faculty, Department, Course, Material, Lecturer, downloadMaterialFile } from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import PDFPreviewer from '@/components/pdf-previewer'
import { Search, Download, Eye, Sun, Moon, FileText, Zap, BookMarked, BellRing, MessageSquare, CheckCircle2 } from 'lucide-react'

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [lecturers, setLecturers] = useState<Lecturer[]>([])

  useEffect(() => { setCourses(getCourses()); setMaterials(getMaterials()); setLecturers(getLecturers()) }, [])
  const filteredMaterials = materials.filter(m => m.title.toLowerCase().includes(searchQuery.toLowerCase()) || m.description?.toLowerCase().includes(searchQuery.toLowerCase()))
  const handleDownload = (material: Material) => { downloadMaterialFile(material) }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950">
      <header className="sticky top-0 z-40 bg-indigo-950/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 bg-purple-500 rounded-2xl"><BellRing className="h-6 w-6 text-white" /></div>
              <div><h1 className="text-2xl font-bold text-white">Notify</h1><p className="text-xs text-purple-200">Smart Learning Alerts</p></div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/admin" className="px-4 py-2 text-sm font-medium bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors">Admin</Link>
              <button onClick={toggleTheme} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors">{theme === 'light' ? <Moon className="h-5 w-5 text-white" /> : <Sun className="h-5 w-5 text-white" />}</button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-16 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-500/20 rounded-3xl mb-6"><BellRing className="h-10 w-10 text-purple-300" /></div>
          <h2 className="text-5xl font-bold text-white mb-4">Notify</h2>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">Stay updated with smart learning alerts and instant access to educational resources.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <MessageSquare className="h-8 w-8 text-purple-300 mb-4" />
            <div className="text-3xl font-bold text-white">{materials.length}</div>
            <div className="text-sm text-purple-200">Materials</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <CheckCircle2 className="h-8 w-8 text-green-300 mb-4" />
            <div className="text-3xl font-bold text-white">{courses.length}</div>
            <div className="text-sm text-purple-200">Courses</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <Zap className="h-8 w-8 text-yellow-300 mb-4" />
            <div className="text-3xl font-bold text-white">{lecturers.length}</div>
            <div className="text-sm text-purple-200">Lecturers</div>
          </div>
        </div>

        <div className="mb-8 max-w-2xl mx-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none"><Search className="h-5 w-5 text-purple-200" /></div>
            <input type="text" placeholder="Search for materials..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/10 bg-white/10 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-2xl font-bold text-white">Available Materials</h3>
        </div>

        {filteredMaterials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material) => {
              const course = courses.find(c => c.id === material.courseId)
              const lecturer = course ? lecturers.find(l => l.id === course.lecturerId) : null
              return (
                <div key={material.id} className="group bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl hover:bg-white/10 transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-purple-500/20 rounded-xl"><FileText className="h-5 w-5 text-purple-300" /></div>
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-medium">{course?.code || 'NOTIFY'}</span>
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">{material.title}</h4>
                  <p className="text-sm text-purple-200 mb-4 line-clamp-2">{material.description || 'Learning material'}</p>
                  {lecturer && <p className="text-xs text-purple-300 mb-4">By {lecturer.name}</p>}
                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-xs text-purple-200">{material.downloadCount} downloads</span>
                    <div className="flex gap-2">
                      <button onClick={() => { setPreviewMaterial(material); setIsPreviewOpen(true) }} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"><Eye className="h-4 w-4 text-white" /></button>
                      <button onClick={() => handleDownload(material)} className="p-2 rounded-xl bg-purple-500 hover:bg-purple-600 transition-colors"><Download className="h-4 w-4 text-white" /></button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white/5 border border-white/10 rounded-2xl">
            <BookMarked className="h-12 w-12 mx-auto mb-4 text-purple-200" />
            <p className="text-lg font-medium text-white">No materials found</p>
            <p className="text-sm text-purple-200 mt-2">Try a different search query</p>
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center">
          <p className="text-sm text-purple-200">Notify • © 2026 • All rights reserved</p>
        </div>
      </footer>

      {previewMaterial && <PDFPreviewer isOpen={isPreviewOpen} material={previewMaterial} onClose={() => setIsPreviewOpen(false)} />}
    </div>
  )
}