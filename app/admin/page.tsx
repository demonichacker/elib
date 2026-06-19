'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { getCourses, getMaterials, getLecturers, getActivityLogs, Course, Material, Lecturer, ActivityLog, saveCourses, saveMaterials, saveLecturers, logActivity } from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import { Sun, Moon, LogOut, Trash2, Upload, Eye, BellRing, UsersRound, FileText, Activity } from 'lucide-react'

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

  useEffect(() => { const savedAuth = sessionStorage.getItem('notify_admin_auth'); if (savedAuth === 'true') { setIsLoggedIn(true); refreshData() } }, [])
  const handleSignIn = (e: React.FormEvent) => { e.preventDefault(); if (email === 'admin@notify.com' && password === 'admin123') { setIsLoggedIn(true); sessionStorage.setItem('notify_admin_auth', 'true'); logActivity('Admin Login', 'Admin console accessed'); refreshData(); showNotification('Welcome, Admin!') } else { showNotification('Invalid credentials', 'error') } }
  const handleSignOut = () => { setIsLoggedIn(false); sessionStorage.removeItem('notify_admin_auth') }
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
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950">
        <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
          <div className="text-center space-y-4 mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500 rounded-2xl"><BellRing className="h-8 w-8 text-white" /></div>
            <h1 className="text-2xl font-bold text-white">Notify</h1>
            <p className="text-sm text-purple-200">Admin Console</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-purple-200 mb-8 space-y-2"><p>admin@notify.com</p><p>admin123</p></div>
          <form onSubmit={handleSignIn} className="space-y-4">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
            <button type="submit" className="w-full py-3 font-medium text-sm bg-purple-500 text-white rounded-2xl hover:bg-purple-600 transition-colors">Sign In</button>
          </form>
          <div className="text-center mt-6"><Link href="/" className="text-sm text-purple-200 hover:text-white transition-colors">← Back to Notify</Link></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950">
      <header className="sticky top-0 z-40 bg-indigo-950/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 bg-purple-500 rounded-2xl"><BellRing className="h-6 w-6 text-white" /></div>
              <div><h1 className="text-xl font-bold text-white">Notify</h1><p className="text-xs text-purple-200">Admin Console</p></div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/" className="px-4 py-2 text-sm font-medium bg-white/10 hover:bg-white/20 rounded-xl transition-colors">Dashboard</Link>
              <button onClick={toggleTheme} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors">{theme === 'light' ? <Moon className="h-5 w-5 text-white" /> : <Sun className="h-5 w-5 text-white" />}</button>
              <button onClick={handleSignOut} className="px-4 py-2 text-sm font-medium bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors">Logout</button>
            </div>
          </div>
        </div>
      </header>
      {notification && <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-2xl font-medium text-sm shadow-lg ${notification.type === 'success' ? 'bg-purple-500 text-white' : 'bg-red-500 text-white'}`}>{notification.message}</div>}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl"><FileText className="h-5 w-5 text-purple-300 mb-3" /><div className="text-2xl font-bold text-white">{materials.length}</div><div className="text-sm text-purple-200">Materials</div></div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl"><BellRing className="h-5 w-5 text-purple-300 mb-3" /><div className="text-2xl font-bold text-white">{courses.length}</div><div className="text-sm text-purple-200">Courses</div></div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl"><UsersRound className="h-5 w-5 text-purple-300 mb-3" /><div className="text-2xl font-bold text-white">{lecturers.length}</div><div className="text-sm text-purple-200">Lecturers</div></div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl"><Activity className="h-5 w-5 text-purple-300 mb-3" /><div className="text-2xl font-bold text-white">{logs.length}</div><div className="text-sm text-purple-200">Activity Logs</div></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <h2 className="text-lg font-semibold mb-6 text-white">Materials</h2>
            <form onSubmit={handleAddMaterial} className="space-y-4 mb-8 pb-8 border-b border-white/10">
              <input type="text" value={newMaterial.title} onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})} placeholder="Material title" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
              <select value={newMaterial.courseId} onChange={(e) => setNewMaterial({...newMaterial, courseId: e.target.value})} className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"><option value="">Select course</option>{courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}</select>
              <input type="text" value={newMaterial.description} onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})} placeholder="Description" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
              <label className="block w-full px-4 py-3 border-2 border-dashed border-white/10 rounded-2xl cursor-pointer text-center hover:border-purple-500 transition-colors">{uploadedFile ? uploadedFile.name : '+ Upload PDF'}<input type="file" accept=".pdf" onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} className="hidden" /></label>
              <button type="submit" className="w-full py-3 font-medium text-sm bg-purple-500 text-white rounded-2xl hover:bg-purple-600 transition-colors">Add Material</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">{materials.map(m => <div key={m.id} className="flex items-center justify-between bg-white/5 p-3 border border-white/10 rounded-xl"><div className="flex-1 min-w-0"><p className="font-medium text-sm text-white truncate">{m.title}</p><p className="text-xs text-purple-200">{m.fileName}</p></div><button onClick={() => handleDeleteMaterial(m.id)} className="ml-2 p-2 hover:bg-red-500/10 transition-colors rounded-lg"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <h2 className="text-lg font-semibold mb-6 text-white">Courses</h2>
            <form onSubmit={handleAddCourse} className="space-y-4 mb-8 pb-8 border-b border-white/10">
              <input type="text" value={newCourse.code} onChange={(e) => setNewCourse({...newCourse, code: e.target.value})} placeholder="Course code" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
              <input type="text" value={newCourse.name} onChange={(e) => setNewCourse({...newCourse, name: e.target.value})} placeholder="Course name" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
              <button type="submit" className="w-full py-3 font-medium text-sm bg-purple-500 text-white rounded-2xl hover:bg-purple-600 transition-colors">Add Course</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">{courses.map(c => <div key={c.id} className="flex items-center justify-between bg-white/5 p-3 border border-white/10 rounded-xl"><div><p className="font-medium text-sm text-white">{c.code}</p><p className="text-xs text-purple-200">{c.name}</p></div><button onClick={() => handleDeleteCourse(c.id)} className="p-2 hover:bg-red-500/10 transition-colors rounded-lg"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <h2 className="text-lg font-semibold mb-6 text-white">Lecturers</h2>
            <form onSubmit={handleAddLecturer} className="space-y-4 mb-8 pb-8 border-b border-white/10">
              <input type="text" value={newLecturer.name} onChange={(e) => setNewLecturer({...newLecturer, name: e.target.value})} placeholder="Name" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
              <input type="email" value={newLecturer.email} onChange={(e) => setNewLecturer({...newLecturer, email: e.target.value})} placeholder="Email" className="w-full px-4 py-3 border border-white/10 rounded-2xl bg-white/5 text-white placeholder:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
              <button type="submit" className="w-full py-3 font-medium text-sm bg-purple-500 text-white rounded-2xl hover:bg-purple-600 transition-colors">Add Lecturer</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">{lecturers.map(l => <div key={l.id} className="flex items-center justify-between bg-white/5 p-3 border border-white/10 rounded-xl"><div><p className="font-medium text-sm text-white">{l.name}</p><p className="text-xs text-purple-200">{l.email}</p></div><button onClick={() => handleDeleteLecturer(l.id)} className="p-2 hover:bg-red-500/10 transition-colors rounded-lg"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <h2 className="text-lg font-semibold mb-6 text-white">Activity Logs</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">{logs.map(log => <div key={log.id} className="bg-white/5 p-3 border border-white/10 rounded-xl"><p className="font-medium text-sm text-white">{log.action}</p><p className="text-xs text-purple-200">{log.details}</p><p className="text-xs text-purple-200 mt-1">{log.timestamp}</p></div>)}</div>
          </div>
        </div>
      </main>
      <footer className="border-t border-white/10 mt-20"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center"><p className="text-sm text-purple-200">Notify Admin • © 2026 • All rights reserved</p></div></footer>
    </div>
  )
}