"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Criteria {
  id: string
  name: string
  description: string
  type: "benefit" | "cost" // For SAW normalization
}

export default function CreateJob() {
  const [darkMode, setDarkMode] = useState(false)
  const [jobData, setJobData] = useState({
    title: "",
    department: "",
    description: "",
    deadline: "",
    status: "draft" as "draft" | "active",
  })
  const [criteria, setCriteria] = useState<Criteria[]>([
    { id: "1", name: "Pengalaman Kerja", description: "Tahun pengalaman relevan", type: "benefit" },
    { id: "2", name: "Pendidikan", description: "Tingkat pendidikan terakhir", type: "benefit" },
    { id: "3", name: "Keterampilan Teknis", description: "Kemampuan teknis sesuai posisi", type: "benefit" },
    { id: "4", name: "Kemampuan Komunikasi", description: "Soft skill komunikasi", type: "benefit" },
    { id: "5", name: "Sertifikasi", description: "Sertifikasi profesional relevan", type: "benefit" },
  ])
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    const savedTheme = localStorage.getItem("hirelytics-theme")
    if (savedTheme) {
      setDarkMode(savedTheme === "dark")
    }
  }, [])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [darkMode])

  const addCriteria = () => {
    const newCriteria: Criteria = {
      id: Date.now().toString(),
      name: "",
      description: "",
      type: "benefit",
    }
    setCriteria([...criteria, newCriteria])
  }

  const updateCriteria = (id: string, field: keyof Criteria, value: string) => {
    setCriteria(criteria.map((c) => (c.id === id ? { ...c, [field]: value } : c)))
  }

  const removeCriteria = (id: string) => {
    if (criteria.length > 1) {
      setCriteria(criteria.filter((c) => c.id !== id))
    } else {
      toast({
        title: "Error",
        description: "Minimal harus ada satu kriteria",
        variant: "destructive",
      })
    }
  }

  const saveJob = () => {
    if (!jobData.title.trim() || !jobData.department.trim()) {
      toast({
        title: "Error",
        description: "Judul dan departemen harus diisi",
        variant: "destructive",
      })
      return
    }

    const validCriteria = criteria.filter((c) => c.name.trim())
    if (validCriteria.length === 0) {
      toast({
        title: "Error",
        description: "Minimal harus ada satu kriteria yang valid",
        variant: "destructive",
      })
      return
    }

    const newJob = {
      id: Date.now().toString(),
      ...jobData,
      candidatesCount: 0,
      criteriaCount: validCriteria.length,
      createdAt: new Date().toISOString().split("T")[0],
      criteria: validCriteria,
    }

    // Save to localStorage
    const existingJobs = JSON.parse(localStorage.getItem("hirelytics-jobs") || "[]")
    const updatedJobs = [...existingJobs, newJob]
    localStorage.setItem("hirelytics-jobs", JSON.stringify(updatedJobs))
    localStorage.setItem(`hirelytics-job-${newJob.id}`, JSON.stringify(newJob))

    toast({
      title: "Berhasil",
      description: "Lowongan berhasil dibuat",
    })

    router.push(`/jobs/${newJob.id}`)
  }

  return (
    <div
      className={`min-h-screen transition-all duration-500 ${
        darkMode
          ? "bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"
          : "bg-gradient-to-br from-gray-50 to-white"
      }`}
    >
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button
                variant="outline"
                size="icon"
                className={`${
                  darkMode
                    ? "border-purple-400/50 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300"
                    : "border-gray-300 bg-white/80 hover:bg-gray-50 text-gray-700"
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>Buat Lowongan Baru</h1>
              <p className={`${darkMode ? "text-purple-200" : "text-gray-600"}`}>
                Definisikan posisi dan kriteria evaluasi
              </p>
            </div>
          </div>

          <Button
            onClick={saveJob}
            className={`${
              darkMode
                ? "bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            } text-white transition-all duration-300`}
          >
            <Save className="h-4 w-4 mr-2" />
            Simpan Lowongan
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Job Information */}
          <Card
            className={`${
              darkMode ? "bg-slate-800/50 border-purple-400/30 text-white" : "bg-white/90 border-gray-200"
            } backdrop-blur-sm`}
          >
            <CardHeader>
              <CardTitle>Informasi Lowongan</CardTitle>
              <CardDescription className={darkMode ? "text-purple-200" : "text-gray-600"}>
                Detail dasar tentang posisi yang dibuka
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Judul Posisi *</Label>
                <Input
                  id="title"
                  value={jobData.title}
                  onChange={(e) => setJobData({ ...jobData, title: e.target.value })}
                  placeholder="e.g. Senior Frontend Developer"
                  className={darkMode ? "bg-slate-700/50 border-purple-400/30" : ""}
                />
              </div>

              <div>
                <Label htmlFor="department">Departemen *</Label>
                <Select
                  value={jobData.department}
                  onValueChange={(value) => setJobData({ ...jobData, department: value })}
                >
                  <SelectTrigger className={darkMode ? "bg-slate-700/50 border-purple-400/30" : ""}>
                    <SelectValue placeholder="Pilih departemen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Product">Product</SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="HR">Human Resources</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Operations">Operations</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Deskripsi Posisi</Label>
                <Textarea
                  id="description"
                  value={jobData.description}
                  onChange={(e) => setJobData({ ...jobData, description: e.target.value })}
                  placeholder="Jelaskan tanggung jawab dan kualifikasi yang dibutuhkan..."
                  rows={4}
                  className={darkMode ? "bg-slate-700/50 border-purple-400/30" : ""}
                />
              </div>

              <div>
                <Label htmlFor="deadline">Deadline Aplikasi</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={jobData.deadline}
                  onChange={(e) => setJobData({ ...jobData, deadline: e.target.value })}
                  className={darkMode ? "bg-slate-700/50 border-purple-400/30" : ""}
                />
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={jobData.status}
                  onValueChange={(value: "draft" | "active") => setJobData({ ...jobData, status: value })}
                >
                  <SelectTrigger className={darkMode ? "bg-slate-700/50 border-purple-400/30" : ""}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="active">Aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Criteria Definition */}
          <Card
            className={`${
              darkMode ? "bg-slate-800/50 border-purple-400/30 text-white" : "bg-white/90 border-gray-200"
            } backdrop-blur-sm`}
          >
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Kriteria Evaluasi</span>
                <Button
                  onClick={addCriteria}
                  size="sm"
                  className={`${
                    darkMode ? "bg-purple-600 hover:bg-purple-700" : "bg-cyan-600 hover:bg-cyan-700"
                  } text-white`}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Tambah
                </Button>
              </CardTitle>
              <CardDescription className={darkMode ? "text-purple-200" : "text-gray-600"}>
                Definisikan kriteria yang akan digunakan untuk evaluasi kandidat
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {criteria.map((criterion, index) => (
                <div
                  key={criterion.id}
                  className={`p-4 rounded-lg border ${
                    darkMode ? "bg-slate-700/30 border-slate-600/50" : "bg-gray-50/50 border-gray-300/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium">Kriteria {index + 1}</span>
                    {criteria.length > 1 && (
                      <Button
                        onClick={() => removeCriteria(criterion.id)}
                        variant="outline"
                        size="sm"
                        className="border-red-400/50 bg-red-500/20 hover:bg-red-500/30 text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <Label>Nama Kriteria</Label>
                      <Input
                        value={criterion.name}
                        onChange={(e) => updateCriteria(criterion.id, "name", e.target.value)}
                        placeholder="e.g. Pengalaman Kerja"
                        className={darkMode ? "bg-slate-600/50 border-purple-400/30" : ""}
                      />
                    </div>

                    <div>
                      <Label>Deskripsi</Label>
                      <Input
                        value={criterion.description}
                        onChange={(e) => updateCriteria(criterion.id, "description", e.target.value)}
                        placeholder="Jelaskan kriteria ini..."
                        className={darkMode ? "bg-slate-600/50 border-purple-400/30" : ""}
                      />
                    </div>

                    <div>
                      <Label>Tipe Kriteria</Label>
                      <Select
                        value={criterion.type}
                        onValueChange={(value: "benefit" | "cost") => updateCriteria(criterion.id, "type", value)}
                      >
                        <SelectTrigger className={darkMode ? "bg-slate-600/50 border-purple-400/30" : ""}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="benefit">Benefit (semakin tinggi semakin baik)</SelectItem>
                          <SelectItem value="cost">Cost (semakin rendah semakin baik)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
