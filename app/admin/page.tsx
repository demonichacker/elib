'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { getCourses, getMaterials, getLecturers, getActivityLogs, Course, Material, Lecturer, ActivityLog, saveCourses, saveMaterials, saveLecturers, logActivity } from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import { Sun, Moon, LogOut, Trash2, Upload, Eye, Building2, UsersRound, FileText, Activity } from 'lucide-react'

export default function AdminPanel() {
  const { theme, toggleTheme } = useTheme()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [lecturers, setLecturers] = useState<Lecturer[]>([])
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [newMaterial, setNewMaterial] = useState({ title: '', courseId: '', description: '' })
  const [newCourse, setNewCourse] = useState({ code: '', name: '' })
  const [newLecturer, setNewLecturer] = useState({ name: '', email: '' })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadedFile, setUploadedFile] = useState<{name: string, dataUrl: string} | null>(null)

  useEffect(() => { const savedAuth = sessionStorage.getItem('classtore_admin_auth'); if (savedAuth === 'true') { setIsLoggedIn(true); refreshData() } }, [])
  const handleSignIn = (e: React.FormEvent) => { e.preventDefault(); if (email === 'admin@classtore.com' && password === 'admin123') { setIsLoggedIn(true); sessionStorage.setItem('classtore_admin_auth', 'true'); logActivity('Admin Login', 'Admin console accessed'); refreshData(); showNotification('Welcome, Admin!') } else { showNotification('Invalid credentials', 'error') } }
  const handleSignOut = () => { setIsLoggedIn(false); sessionStorage.removeItem('classtore_admin_auth') }
  const refreshData = () => { setCourses(getCourses()); setMaterials(getMaterials()); setLecturers(getLecturers()); setLogs(getActivityLogs()) }
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => { setNotification({ message, type }); setTimeout(() => setNotification(null), 3000) }
  const handleFileSelect = (file: File) => { if (file.type !== 'application/pdf') { showNotification('Only PDF files are supported', 'error'); return }; const reader = new FileReader(); reader.onload = (e) => { setUploadedFile({ name: file.name, dataUrl: e.target?.result as string }) }; reader.readAsDataURL(file) }
  const handleAddMaterial = (e: React.FormEvent) => { e.preventDefault(); if (!uploadedFile || !newMaterial.title || !newMaterial.courseId) { showNotification('Please fill all fields', 'error'); return }; const material: Material = { id: `mat-${Date.now()}`, title: newMaterial.title, fileName: uploadedFile.name, fileSize: '1.5 MB', uploadDate: new Date().toISOString().split('T')[0], downloadCount: 0, courseId: newMaterial.courseId, description: newMaterial.description, fileData: uploadedFile.dataUrl }; saveMaterials([material, ...getMaterials()]); logActivity('Material Uploaded', `Added "${newMaterial.title}"`); showNotification('Material uploaded successfully'); setNewMaterial({ title: '', courseId: '', description: '' }); setUploadedFile(null); refreshData() }
  const handleDeleteMaterial = (id: string) => { saveMaterials(getMaterials().filter(m => m.id !== id)); logActivity('Material Deleted', 'Material removed'); showNotification('Material deleted'); refreshData() }
  const handleAddCourse = (e: React.FormEvent) => { e.preventDefault(); if (!newCourse.code || !newCourse.name) { showNotification('Code and name required', 'error'); return }; const course: Course = { id: `course-${Date.now()}`, code: newCourse.code, name: newCourse.name, description: '', departmentId: 'intro', level: 100, semester: 1, lecturerId: lecturers[0]?.id || 'instructor' }; saveCourses([...getCourses(), course]); logActivity('Course Added', `Added ${newCourse.code}`); showNotification('Course added successfully'); setNewCourse({ code: '', name: '' }); refreshData() }
  const handleDeleteCourse = (id: string) => { saveCourses(getCourses().filter(c => c.id !== id)); saveMaterials(getMaterials().filter(m => m.courseId !== id)); logActivity('Course Deleted', 'Course removed'); showNotification('Course deleted'); refreshData() }
  const handleAddLecturer = (e: React.FormEvent) => { e.preventDefault(); if (!newLecturer.name) { showNotification('Name required', 'error'); return }; const lecturer: Lecturer = { id: `lec-${Date.now()}`, name: newLecturer.name, email: newLecturer.email, departmentId: 'intro' }; saveLecturers([...getLecturers(), lecturer]); logActivity('Lecturer Added', `Added ${newLecturer.name}`); showNotification('Lecturer added successfully'); setNewLecturer({ name: '', email: '' }); refreshData() }
  const handleDeleteLecturer = (id: string) => { saveLecturers(getLecturers().filter(l => l.id !== id)); logActivity('Lecturer Deleted', 'Lecturer removed'); showNotification('Lecturer deleted'); refreshData() }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#f5f1e8]">
        <div className="w-full max-w-md bg-white border border-[#d6c4a8] rounded-3xl p-8">
          <div className="text-center space-y-4 mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#8b5e3c] rounded-2xl"><Building2 className="h-8 w-8 text-white" /></div>
            <h1 className="text-2xl font-bold text-[#2d241c]">Classtore</h1>
            <p className="text-sm text-[#7a6a5a]">Admin Console</p>
          </div>
          <div className="bg-[#f5f1e8] border border-[#d6c4a8] rounded-2xl p-4 text-sm text-[#7a6a5a] mb-8 space-y-2"><p>admin@classtore.com</p><p>admin123</p></div>
          <form onSubmit={handleSignIn} className="space-y-4">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
            <button type="submit" className="w-full py-3 font-medium text-sm bg-[#8b5e3c] text-white rounded-2xl hover:bg-[#7a4f32] transition-colors">Sign In</button>
          </form>
          <div className="text-center mt-6"><Link href="/" className="text-sm text-[#7a6a5a] hover:text-[#2d241c] transition-colors">← Back to Classtore</Link></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f1e8]">
      <header className="sticky top-0 z-40 bg-[#f5f1e8]/80 backdrop-blur-md border-b border-[#d6c4a8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 bg-[#8b5e3c] rounded-2xl"><Building2 className="h-6 w-6 text-white" /></div>
              <div><h1 className="text-xl font-bold text-[#2d241c]">Classtore</h1><p className="text-xs text-[#7a6a5a]">Admin Console</p></div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/" className="px-4 py-2 text-sm font-medium bg-white border border-[#d6c4a8] rounded-xl transition-colors">Dashboard</Link>
              <button onClick={toggleTheme} className="p-2 rounded-xl bg-white border border-[#d6c4a8] transition-colors">{theme === 'light' ? <Moon className="h-5 w-5 text-[#2d241c]" /> : <Sun className="h-5 w-5 text-[#2d241c]" />}</button>
              <button onClick={handleSignOut} className="px-4 py-2 text-sm font-medium bg-[#8b5e3c] text-white rounded-xl hover:bg-[#7a4f32] transition-colors">Logout</button>
            </div>
          </div>
        </div>
      </header>
      {notification && <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-2xl font-medium text-sm shadow-lg ${notification.type === 'success' ? 'bg-[#8b5e3c] text-white' : 'bg-red-500 text-white'}`}>{notification.message}</div>}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6"><FileText className="h-5 w-5 text-[#8b5e3c] mb-3" /><div className="text-2xl font-bold text-[#2d241c]">{materials.length}</div><div className="text-sm text-[#7a6a5a]">Materials</div></div>
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6"><Building2 className="h-5 w-5 text-[#8b5e3c] mb-3" /><div className="text-2xl font-bold text-[#2d241c]">{courses.length}</div><div className="text-sm text-[#7a6a5a]">Courses</div></div>
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6"><UsersRound className="h-5 w-5 text-[#8b5e3c] mb-3" /><div className="text-2xl font-bold text-[#2d241c]">{lecturers.length}</div><div className="text-sm text-[#7a6a5a]">Lecturers</div></div>
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6"><Activity className="h-5 w-5 text-[#8b5e3c] mb-3" /><div className="text-2xl font-bold text-[#2d241c]">{logs.length}</div><div className="text-sm text-[#7a6a5a]">Activity Logs</div></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-[#2d241c]">Materials</h2>
            <form onSubmit={handleAddMaterial} className="space-y-4 mb-8 pb-8 border-b border-[#d6c4a8]">
              <input type="text" value={newMaterial.title} onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})} placeholder="Material title" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
              <select value={newMaterial.courseId} onChange={(e) => setNewMaterial({...newMaterial, courseId: e.target.value})} className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all"><option value="">Select course</option>{courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}</select>
              <input type="text" value={newMaterial.description} onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})} placeholder="Description" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
              <label className="block w-full px-4 py-3 border-2 border-dashed border-[#d6c4a8] rounded-2xl cursor-pointer text-center hover:border-[#8b5e3c] transition-colors">{uploadedFile ? uploadedFile.name : '+ Upload PDF'}<input type="file" accept=".pdf" onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} className="hidden" /></label>
              <button type="submit" className="w-full py-3 font-medium text-sm bg-[#8b5e3c] text-white rounded-2xl hover:bg-[#7a4f32] transition-colors">Add Material</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">{materials.map(m => <div key={m.id} className="flex items-center justify-between bg-[#f5f1e8] p-3 border border-[#d6c4a8] rounded-xl"><div className="flex-1 min-w-0"><p className="font-medium text-sm text-[#2d241c] truncate">{m.title}</p><p className="text-xs text-[#7a6a5a]">{m.fileName}</p></div><button onClick={() => handleDeleteMaterial(m.id)} className="ml-2 p-2 hover:bg-red-100 transition-colors rounded-lg"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</div>
          </div>
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-[#2d241c]">Courses</h2>
            <form onSubmit={handleAddCourse} className="space-y-4 mb-8 pb-8 border-b border-[#d6c4a8]">
              <input type="text" value={newCourse.code} onChange={(e) => setNewCourse({...newCourse, code: e.target.value})} placeholder="Course code" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
              <input type="text" value={newCourse.name} onChange={(e) => setNewCourse({...newCourse, name: e.target.value})} placeholder="Course name" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
              <button type="submit" className="w-full py-3 font-medium text-sm bg-[#8b5e3c] text-white rounded-2xl hover:bg-[#7a4f32] transition-colors">Add Course</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">{courses.map(c => <div key={c.id} className="flex items-center justify-between bg-[#f5f1e8] p-3 border border-[#d6c4a8] rounded-xl"><div><p className="font-medium text-sm text-[#2d241c]">{c.code}</p><p className="text-xs text-[#7a6a5a]">{c.name}</p></div><button onClick={() => handleDeleteCourse(c.id)} className="p-2 hover:bg-red-100 transition-colors rounded-lg"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</div>
          </div>
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-[#2d241c]">Lecturers</h2>
            <form onSubmit={handleAddLecturer} className="space-y-4 mb-8 pb-8 border-b border-[#d6c4a8]">
              <input type="text" value={newLecturer.name} onChange={(e) => setNewLecturer({...newLecturer, name: e.target.value})} placeholder="Name" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
              <input type="email" value={newLecturer.email} onChange={(e) => setNewLecturer({...newLecturer, email: e.target.value})} placeholder="Email" className="w-full px-4 py-3 border border-[#d6c4a8] rounded-2xl bg-[#f5f1e8] text-[#2d241c] placeholder:text-[#7a6a5a] focus:outline-none focus:ring-2 focus:ring-[#8b5e3c] transition-all" />
              <button type="submit" className="w-full py-3 font-medium text-sm bg-[#8b5e3c] text-white rounded-2xl hover:bg-[#7a4f32] transition-colors">Add Lecturer</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">{lecturers.map(l => <div key={l.id} className="flex items-center justify-between bg-[#f5f1e8] p-3 border border-[#d6c4a8] rounded-xl"><div><p className="font-medium text-sm text-[#2d241c]">{l.name}</p><p className="text-xs text-[#7a6a5a]">{l.email}</p></div><button onClick={() => handleDeleteLecturer(l.id)} className="p-2 hover:bg-red-100 transition-colors rounded-lg"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</div>
          </div>
          <div className="bg-white border border-[#d6c4a8] rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-[#2d241c]">Activity Logs</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">{logs.map(log => <div key={log.id} className="bg-[#f5f1e8] p-3 border border-[#d6c4a8] rounded-xl"><p className="font-medium text-sm text-[#2d241c]">{log.action}</p><p className="text-xs text-[#7a6a5a]">{log.details}</p><p className="text-xs text-[#7a6a5a] mt-1">{log.timestamp}</p></div>)}</div>
          </div>
        </div>
      </main>
      <footer className="border-t border-[#d6c4a8] mt-20"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center"><p className="text-sm text-[#7a6a5a]">Classtore Admin • © 2026 • All rights reserved</p></div></footer>
    </div>
  )
}