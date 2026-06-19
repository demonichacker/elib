'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { getCourses, getMaterials, getFaculties, getDepartments, getLecturers, Faculty, Department, Course, Material, Lecturer, downloadMaterialFile } from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import PDFPreviewer from '@/components/pdf-previewer'
import { Search, Download, Eye, Sun, Moon, FileText, Zap, BookMarked, Building2, UsersRound, GraduationCap } from 'lucide-react'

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
    <div className="min-h-screen bg-[#f5f1e8]">
      <header className="sticky top-0 z-40 bg-[#f5f1e8]/80 backdrop-blur-md border-b border-[#d6c4a8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 bg-[#8b5e3c] rounded-xl"><Building2 className="h-6 w-6 text-white" /></div>
              <div><h1 className="text-2xl font-bold text-[#2d241c]">Classtore</h1><p className="text-xs text-[#7a6a5a]">Classroom Resource Hub</p></div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/admin" className="px-4 py-2 text-sm font-medium bg-[#8b5e3c] text-white rounded-xl hover:bg-[#7a4f32] transition-colors">Admin</Link>
              <button onClick={toggleTheme} className="p-2 rounded-xl bg-white/60 hover:bg-white/80 transition-colors">{theme === 'light' ? <Moon className="h-5 w-5 text-[#2d241c]" /> : <Sun className="h-5 w-5 text-[#2d241c]" />}</button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-sm font-medium text-[#8b5e3c] mb-3">WELCOME TO</p>
              <h2 className="text-5xl font-bold text-[#2d241c] mb-4">Classtore</h2>
              <p className="text-lg text-[#6b5d50] mb-8">Your one-stop classroom resource hub for accessing learning materials, notes, and academic resources.</p>
              <div className="flex gap-4">
                <Link href="#materials" className="px-6 py-3 bg-[#8b5e3c] text-white rounded-xl font-medium hover:bg-[#7a4f32] transition-colors">Browse Resources</Link>
                <Link href="#stats" className="px-6 py-3 bg-white border border-[#d6c4a8] text-[#2d241c] rounded-xl font-medium hover:bg-white/80 transition-colors">View Stats</Link>
              </div>
            </div>
            <div className="bg-[#8b5e3c] rounded-3xl p-8 text-white">
              <GraduationCap className="h-16 w-16 mb-6" />
              <div className="text-4xl font-bold mb-2">{materials.length}</div>
              <div className="text-white/70">Resources Available</div>
            </div>
          </div>
        </div>

        <div id="stats" className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white rounded-2xl p-6 border border-[#d6c4a8]">
            <FileText className="h-8 w-8 text-[#8b5e3c] mb-4" />
            <div className="text-3xl font-bold text-[#2d241c]">{materials.length}</div>
            <div className="text-sm text-[#7a6a5a]">Materials</div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#d6c4a8]">
            <UsersRound className="h-8 w-8 text-[#8b5e3c] mb-4" />
            <div className="text-3xl font-bold text-[#2d241c]">{lecturers.length}</div>
            <div className="text-sm text-[#7a6a5a]">Lecturers</div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-[#d6c4a8]">
            <Zap className="h-8 w-8 text-[#8b5e3c] mb-4" />
            <div className="text-3xl font-bold text-[#2d241c]">{courses.length}</div>
            <div className="text-sm text-[#7a6a5a]">Courses</div>
          </div>
        </div>

        <div className="mb-8">
          <div className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none"><Search className="h-5 w-5 text-[#7a6a5a]" /></div>
            <input type="text" placeholder="Search for materials..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-2xl border border-[#d6c4a8] bg-white text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
          </div>
        </div>

        <div id="materials" className="mb-6">
          <h3 className="text-2xl font-bold text-[#2d241c]">Available Materials</h3>
        </div>

        {filteredMaterials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material) => {
              const course = courses.find(c => c.id === material.courseId)
              const lecturer = course ? lecturers.find(l => l.id === course.lecturerId) : null
              return (
                <div key={material.id} className="group bg-white border border-[#d6c4a8] rounded-2xl p-6 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-[#f5f1e8] rounded-xl"><FileText className="h-5 w-5 text-[#8b5e3c]" /></div>
                    <span className="px-3 py-1 rounded-full bg-[#f5f1e8] text-[#8b5e3c] text-xs font-medium">{course?.code || 'CLASS'}</span>
                  </div>
                  <h4 className="text-lg font-semibold text-[#2d241c] mb-2 group-hover:text-[#8b5e3c] transition-colors">{material.title}</h4>
                  <p className="text-sm text-[#7a6a5a] mb-4 line-clamp-2">{material.description || 'Learning material'}</p>
                  {lecturer && <p className="text-xs text-[#8a7a6a] mb-4">By {lecturer.name}</p>}
                  <div className="flex items-center justify-between pt-4 border-t border-[#d6c4a8]">
                    <span className="text-xs text-[#7a6a5a]">{material.downloadCount} downloads</span>
                    <div className="flex gap-2">
                      <button onClick={() => { setPreviewMaterial(material); setIsPreviewOpen(true) }} className="p-2 rounded-xl bg-[#f5f1e8] hover:bg-[#e8dcc8] transition-colors"><Eye className="h-4 w-4 text-[#2d241c]" /></button>
                      <button onClick={() => handleDownload(material)} className="p-2 rounded-xl bg-[#8b5e3c] hover:bg-[#7a4f32] transition-colors"><Download className="h-4 w-4 text-white" /></button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-[#d6c4a8] rounded-2xl">
            <BookMarked className="h-12 w-12 mx-auto mb-4 text-[#7a6a5a]" />
            <p className="text-lg font-medium text-[#2d241c]">No materials found</p>
            <p className="text-sm text-[#7a6a5a] mt-2">Try a different search query</p>
          </div>
        )}
      </main>

      <footer className="border-t border-[#d6c4a8] mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center">
          <p className="text-sm text-[#7a6a5a]">Classtore • © 2026 • All rights reserved</p>
        </div>
      </footer>

      {previewMaterial && <PDFPreviewer isOpen={isPreviewOpen} material={previewMaterial} onClose={() => setIsPreviewOpen(false)} />}
    </div>
  )
}