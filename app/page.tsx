"use client"

import { useState, useEffect } from "react"
import { Moon, Sun, Plus, ArrowLeft, Calculator, Users, Target, BarChart3, Trash2, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import AHPMatrix from "./components/ahp-matrix"
import RadarChart from "./components/radar-chart"
import CandidateScoring from "./components/candidate-scoring"

// Types
interface Criteria {
  id: string
  name: string
  weight: number
}

interface Candidate {
  id: string
  vacancyId: string
  name: string
  email: string
  scores: { criteriaId: string; score: number }[]
  finalScore: number
}

interface Vacancy {
  id: string
  title: string
  description: string
  criteria: Criteria[]
  ahpMatrix: number[][]
  ahpConsistencyRatio: number
}

interface HirelyticsDB {
  vacancies: Vacancy[]
  candidates: Candidate[]
  settings: {
    theme: "dark" | "light"
  }
}

// Data management utilities
const getStorageData = (): HirelyticsDB => {
  if (typeof window === "undefined") return { vacancies: [], candidates: [], settings: { theme: "dark" } }

  const data = localStorage.getItem("hirelyticsDB")
  if (!data) {
    const initialData: HirelyticsDB = {
      vacancies: [],
      candidates: [],
      settings: { theme: "dark" },
    }
    localStorage.setItem("hirelyticsDB", JSON.stringify(initialData))
    return initialData
  }
  return JSON.parse(data)
}

const saveStorageData = (data: HirelyticsDB) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("hirelyticsDB", JSON.stringify(data))
  }
}

export default function HirelyticsApp() {
  const [data, setData] = useState<HirelyticsDB>({ vacancies: [], candidates: [], settings: { theme: "dark" } })
  const [currentView, setCurrentView] = useState<"dashboard" | "vacancy">("dashboard")
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null)
  const [workspaceMode, setWorkspaceMode] = useState<"criteria" | "ahp" | "candidates" | "ranking" | "profile">(
    "criteria",
  )
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  // Form states
  const [newVacancy, setNewVacancy] = useState({ title: "", description: "" })
  const [newCriteria, setNewCriteria] = useState("")
  const [newCandidate, setNewCandidate] = useState({ name: "", email: "" })
  const [showVacancyDialog, setShowVacancyDialog] = useState(false)
  const [showCandidateDialog, setShowCandidateDialog] = useState(false)

  useEffect(() => {
    const loadedData = getStorageData()
    setData(loadedData)

    // Apply theme
    if (loadedData.settings.theme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = data.settings.theme === "dark" ? "light" : "dark"
    const updatedData = {
      ...data,
      settings: { ...data.settings, theme: newTheme },
    }
    setData(updatedData)
    saveStorageData(updatedData)

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }

    toast({
      title: "Theme Updated",
      description: `Switched to ${newTheme} mode`,
    })
  }

  const createVacancy = () => {
    if (!newVacancy.title.trim()) return

    const vacancy: Vacancy = {
      id: `vac-${Date.now()}`,
      title: newVacancy.title,
      description: newVacancy.description,
      criteria: [],
      ahpMatrix: [],
      ahpConsistencyRatio: 0,
    }

    const updatedData = {
      ...data,
      vacancies: [...data.vacancies, vacancy],
    }
    setData(updatedData)
    saveStorageData(updatedData)
    setNewVacancy({ title: "", description: "" })
    setShowVacancyDialog(false)

    toast({
      title: "Vacancy Created",
      description: `${vacancy.title} has been added successfully`,
    })
  }

  const addCriteria = () => {
    if (!selectedVacancy || !newCriteria.trim()) return

    const criteria: Criteria = {
      id: `crit-${Date.now()}`,
      name: newCriteria,
      weight: 0,
    }

    const updatedVacancy = {
      ...selectedVacancy,
      criteria: [...selectedVacancy.criteria, criteria],
    }

    const updatedData = {
      ...data,
      vacancies: data.vacancies.map((v) => (v.id === selectedVacancy.id ? updatedVacancy : v)),
    }

    setData(updatedData)
    saveStorageData(updatedData)
    setSelectedVacancy(updatedVacancy)
    setNewCriteria("")

    toast({
      title: "Criteria Added",
      description: `${criteria.name} has been added to criteria list`,
    })
  }

  const removeCriteria = (criteriaId: string) => {
    if (!selectedVacancy) return

    const updatedVacancy = {
      ...selectedVacancy,
      criteria: selectedVacancy.criteria.filter((c) => c.id !== criteriaId),
    }

    const updatedData = {
      ...data,
      vacancies: data.vacancies.map((v) => (v.id === selectedVacancy.id ? updatedVacancy : v)),
      candidates: data.candidates.map((c) => ({
        ...c,
        scores: c.scores.filter((s) => s.criteriaId !== criteriaId),
      })),
    }

    setData(updatedData)
    saveStorageData(updatedData)
    setSelectedVacancy(updatedVacancy)

    toast({
      title: "Criteria Removed",
      description: "Criteria has been removed from the list",
    })
  }

  const addCandidate = () => {
    if (!selectedVacancy || !newCandidate.name.trim()) return

    const candidate: Candidate = {
      id: `cand-${Date.now()}`,
      vacancyId: selectedVacancy.id,
      name: newCandidate.name,
      email: newCandidate.email,
      scores: selectedVacancy.criteria.map((c) => ({ criteriaId: c.id, score: 0 })),
      finalScore: 0,
    }

    const updatedData = {
      ...data,
      candidates: [...data.candidates, candidate],
    }

    setData(updatedData)
    saveStorageData(updatedData)
    setNewCandidate({ name: "", email: "" })
    setShowCandidateDialog(false)

    toast({
      title: "Candidate Added",
      description: `${candidate.name} has been added to the candidate pool`,
    })
  }

  const updateVacancyWeights = (weights: number[], consistencyRatio: number, matrix: number[][]) => {
    if (!selectedVacancy) return

    const updatedCriteria = selectedVacancy.criteria.map((c, index) => ({
      ...c,
      weight: weights[index] || 0,
    }))

    const updatedVacancy = {
      ...selectedVacancy,
      criteria: updatedCriteria,
      ahpMatrix: matrix,
      ahpConsistencyRatio: consistencyRatio,
    }

    const updatedData = {
      ...data,
      vacancies: data.vacancies.map((v) => (v.id === selectedVacancy.id ? updatedVacancy : v)),
    }

    setData(updatedData)
    saveStorageData(updatedData)
    setSelectedVacancy(updatedVacancy)

    toast({
      title: "Weights Updated",
      description: `AHP calculation completed with CR: ${consistencyRatio.toFixed(3)}`,
    })
  }

  const updateCandidateScores = (candidateId: string, scores: { criteriaId: string; score: number }[]) => {
    if (!selectedVacancy) return

    // Calculate final score using SAW method
    const finalScore = scores.reduce((total, score) => {
      const criteria = selectedVacancy.criteria.find((c) => c.id === score.criteriaId)
      return total + score.score * (criteria?.weight || 0)
    }, 0)

    const updatedData = {
      ...data,
      candidates: data.candidates.map((c) => (c.id === candidateId ? { ...c, scores, finalScore } : c)),
    }

    setData(updatedData)
    saveStorageData(updatedData)

    toast({
      title: "Scores Updated",
      description: `Final score calculated: ${finalScore.toFixed(1)}`,
    })
  }

  const resetAllData = () => {
    const initialData: HirelyticsDB = {
      vacancies: [],
      candidates: [],
      settings: { theme: data.settings.theme },
    }
    setData(initialData)
    saveStorageData(initialData)
    setCurrentView("dashboard")
    setSelectedVacancy(null)

    toast({
      title: "Data Reset",
      description: "All data has been cleared from storage",
    })
  }

  const vacancyCandidates = selectedVacancy
    ? data.candidates.filter((c) => c.vacancyId === selectedVacancy.id).sort((a, b) => b.finalScore - a.finalScore)
    : []

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#0d0f21] to-gray-900 dark:from-gray-900 dark:via-[#0d0f21] dark:to-gray-900 text-gray-200 dark:text-gray-200 transition-all duration-500">
      {/* Header */}
      <header className="border-b border-cyan-500/20 bg-black/20 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {currentView === "vacancy" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView("dashboard")}
                className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            )}
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-fuchsia-500 bg-clip-text text-transparent">
              Hirelytics
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10"
            >
              {data.settings.theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-red-400 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gray-900/95 backdrop-blur-md border-red-500/20">
                <DialogHeader>
                  <DialogTitle className="text-red-400">Reset All Data</DialogTitle>
                  <DialogDescription>
                    This will permanently delete all vacancies, candidates, and scores. This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex justify-end space-x-2 mt-4">
                  <Button variant="ghost" className="text-gray-400">
                    Cancel
                  </Button>
                  <Button onClick={resetAllData} className="bg-red-600 hover:bg-red-700 text-white">
                    Reset All Data
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {currentView === "dashboard" ? (
          /* Dashboard View */
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Recruitment Dashboard</h2>
                <p className="text-gray-400">Manage your vacancies and track candidate progress</p>
              </div>

              <Dialog open={showVacancyDialog} onOpenChange={setShowVacancyDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:from-cyan-600 hover:to-fuchsia-600 text-white shadow-lg shadow-cyan-500/25">
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Vacancy
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-gray-900/95 backdrop-blur-md border-cyan-500/20">
                  <DialogHeader>
                    <DialogTitle className="text-cyan-400">Create New Vacancy</DialogTitle>
                    <DialogDescription>Add a new job vacancy to start the recruitment process</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title" className="text-gray-300">
                        Job Title
                      </Label>
                      <Input
                        id="title"
                        value={newVacancy.title}
                        onChange={(e) => setNewVacancy({ ...newVacancy, title: e.target.value })}
                        className="bg-gray-800/50 border-gray-600 text-white"
                        placeholder="e.g., UX Engineer"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description" className="text-gray-300">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={newVacancy.description}
                        onChange={(e) => setNewVacancy({ ...newVacancy, description: e.target.value })}
                        className="bg-gray-800/50 border-gray-600 text-white"
                        placeholder="Job description and requirements..."
                        rows={3}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" onClick={() => setShowVacancyDialog(false)}>
                        Cancel
                      </Button>
                      <Button onClick={createVacancy} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                        Create Vacancy
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {data.vacancies.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-cyan-500/20 to-fuchsia-500/20 flex items-center justify-center">
                  <Target className="w-12 h-12 text-cyan-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Start Your First Recruitment</h3>
                <p className="text-gray-400 mb-6">
                  Create a vacancy to begin using Hirelytics' advanced decision-making tools
                </p>
                <Button
                  onClick={() => setShowVacancyDialog(true)}
                  className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:from-cyan-600 hover:to-fuchsia-600 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Vacancy
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.vacancies.map((vacancy) => {
                  const candidateCount = data.candidates.filter((c) => c.vacancyId === vacancy.id).length
                  const hasWeights = vacancy.criteria.some((c) => c.weight > 0)

                  return (
                    <Card
                      key={vacancy.id}
                      className="bg-white/5 backdrop-blur-md border-cyan-500/20 hover:border-cyan-400/40 transition-all duration-300 cursor-pointer hover:shadow-lg hover:shadow-cyan-500/10"
                      onClick={() => {
                        setSelectedVacancy(vacancy)
                        setCurrentView("vacancy")
                        setWorkspaceMode("criteria")
                      }}
                    >
                      <CardHeader>
                        <CardTitle className="text-white flex items-center justify-between">
                          {vacancy.title}
                          <Badge variant="secondary" className="bg-cyan-500/20 text-cyan-400">
                            {candidateCount} candidates
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                          {vacancy.description || "No description provided"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-4">
                            <span className="text-gray-400">{vacancy.criteria.length} criteria</span>
                            {hasWeights && (
                              <Badge
                                variant="outline"
                                className={`border-${vacancy.ahpConsistencyRatio <= 0.1 ? "green" : "red"}-500/50 text-${vacancy.ahpConsistencyRatio <= 0.1 ? "green" : "red"}-400`}
                              >
                                CR: {vacancy.ahpConsistencyRatio.toFixed(3)}
                              </Badge>
                            )}
                          </div>
                          <div className="flex space-x-1">
                            <Calculator className="w-4 h-4 text-cyan-400" />
                            <Users className="w-4 h-4 text-fuchsia-400" />
                            <BarChart3 className="w-4 h-4 text-green-400" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          /* Vacancy Detail View */
          selectedVacancy && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-200px)]">
              {/* Left Column - Reference Panel */}
              <div className="space-y-6">
                {/* Vacancy Info */}
                <Card className="bg-white/5 backdrop-blur-md border-cyan-500/20">
                  <CardHeader>
                    <CardTitle className="text-white text-lg">{selectedVacancy.title}</CardTitle>
                    <CardDescription className="text-gray-400">{selectedVacancy.description}</CardDescription>
                  </CardHeader>
                </Card>

                {/* Criteria List */}
                <Card className="bg-white/5 backdrop-blur-md border-cyan-500/20">
                  <CardHeader>
                    <CardTitle className="text-white text-lg flex items-center justify-between">
                      Criteria
                      <Button
                        size="sm"
                        onClick={() => setWorkspaceMode("ahp")}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white"
                      >
                        <Calculator className="w-4 h-4 mr-1" />
                        AHP
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {selectedVacancy.criteria.map((criteria) => (
                      <div key={criteria.id} className="flex items-center justify-between p-2 rounded bg-gray-800/30">
                        <div>
                          <span className="text-white text-sm">{criteria.name}</span>
                          {criteria.weight > 0 && (
                            <div className="text-xs text-cyan-400">Weight: {(criteria.weight * 100).toFixed(1)}%</div>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeCriteria(criteria.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}

                    <div className="flex space-x-2">
                      <Input
                        value={newCriteria}
                        onChange={(e) => setNewCriteria(e.target.value)}
                        placeholder="Add new criteria..."
                        className="bg-gray-800/50 border-gray-600 text-white text-sm"
                        onKeyPress={(e) => e.key === "Enter" && addCriteria()}
                      />
                      <Button
                        size="sm"
                        onClick={addCriteria}
                        className="bg-fuchsia-600 hover:bg-fuchsia-700 text-white"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Candidates List */}
                <Card className="bg-white/5 backdrop-blur-md border-cyan-500/20">
                  <CardHeader>
                    <CardTitle className="text-white text-lg flex items-center justify-between">
                      Candidates
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => setWorkspaceMode("ranking")}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <BarChart3 className="w-4 h-4 mr-1" />
                          Rank
                        </Button>
                        <Dialog open={showCandidateDialog} onOpenChange={setShowCandidateDialog}>
                          <DialogTrigger asChild>
                            <Button size="sm" className="bg-fuchsia-600 hover:bg-fuchsia-700 text-white">
                              <Plus className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-gray-900/95 backdrop-blur-md border-cyan-500/20">
                            <DialogHeader>
                              <DialogTitle className="text-cyan-400">Add New Candidate</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="name" className="text-gray-300">
                                  Full Name
                                </Label>
                                <Input
                                  id="name"
                                  value={newCandidate.name}
                                  onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })}
                                  className="bg-gray-800/50 border-gray-600 text-white"
                                />
                              </div>
                              <div>
                                <Label htmlFor="email" className="text-gray-300">
                                  Email
                                </Label>
                                <Input
                                  id="email"
                                  type="email"
                                  value={newCandidate.email}
                                  onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                                  className="bg-gray-800/50 border-gray-600 text-white"
                                />
                              </div>
                              <div className="flex justify-end space-x-2">
                                <Button variant="ghost" onClick={() => setShowCandidateDialog(false)}>
                                  Cancel
                                </Button>
                                <Button onClick={addCandidate} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                                  Add Candidate
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 max-h-64 overflow-y-auto">
                    {vacancyCandidates.map((candidate) => (
                      <div
                        key={candidate.id}
                        className="flex items-center justify-between p-2 rounded bg-gray-800/30 hover:bg-gray-700/30 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedCandidate(candidate)
                          setWorkspaceMode("profile")
                        }}
                      >
                        <div>
                          <div className="text-white text-sm">{candidate.name}</div>
                          <div className="text-xs text-gray-400">{candidate.email}</div>
                          {candidate.finalScore > 0 && (
                            <div className="text-xs text-green-400">Score: {candidate.finalScore.toFixed(1)}</div>
                          )}
                        </div>
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedCandidate(candidate)
                            setWorkspaceMode("candidates")
                          }}
                          className="bg-cyan-600 hover:bg-cyan-700 text-white"
                        >
                          Score
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Workspace */}
              <div className="lg:col-span-2">
                <Card className="bg-white/5 backdrop-blur-md border-cyan-500/20 h-full">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <Button
                        variant={workspaceMode === "criteria" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setWorkspaceMode("criteria")}
                        className={
                          workspaceMode === "criteria" ? "bg-cyan-600 text-white" : "text-gray-400 hover:text-cyan-400"
                        }
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Setup
                      </Button>
                      <Button
                        variant={workspaceMode === "ahp" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setWorkspaceMode("ahp")}
                        className={
                          workspaceMode === "ahp" ? "bg-cyan-600 text-white" : "text-gray-400 hover:text-cyan-400"
                        }
                        disabled={selectedVacancy.criteria.length < 2}
                      >
                        <Calculator className="w-4 h-4 mr-2" />
                        AHP Matrix
                      </Button>
                      <Button
                        variant={workspaceMode === "ranking" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setWorkspaceMode("ranking")}
                        className={
                          workspaceMode === "ranking" ? "bg-cyan-600 text-white" : "text-gray-400 hover:text-cyan-400"
                        }
                      >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Ranking
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="h-[calc(100%-80px)] overflow-y-auto">
                    {workspaceMode === "criteria" && (
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-xl font-semibold text-white mb-4">Vacancy Setup</h3>
                          <p className="text-gray-400 mb-6">
                            Define the criteria that will be used to evaluate candidates for this position. You need at
                            least 2 criteria to proceed with AHP weighting.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                            <h4 className="text-cyan-400 font-semibold mb-2">Current Status</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-400">Criteria Count:</span>
                                <span className="text-white">{selectedVacancy.criteria.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Candidates:</span>
                                <span className="text-white">{vacancyCandidates.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">AHP Status:</span>
                                <span
                                  className={
                                    selectedVacancy.criteria.some((c) => c.weight > 0)
                                      ? "text-green-400"
                                      : "text-yellow-400"
                                  }
                                >
                                  {selectedVacancy.criteria.some((c) => c.weight > 0) ? "Completed" : "Pending"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/20">
                            <h4 className="text-fuchsia-400 font-semibold mb-2">Next Steps</h4>
                            <div className="space-y-2 text-sm text-gray-300">
                              {selectedVacancy.criteria.length < 2 ? (
                                <p>Add at least 2 criteria to enable AHP weighting</p>
                              ) : !selectedVacancy.criteria.some((c) => c.weight > 0) ? (
                                <p>Complete AHP matrix to calculate criteria weights</p>
                              ) : vacancyCandidates.length === 0 ? (
                                <p>Add candidates to start the evaluation process</p>
                              ) : (
                                <p>Score candidates and view rankings</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {workspaceMode === "ahp" && selectedVacancy.criteria.length >= 2 && (
                      <AHPMatrix
                        criteria={selectedVacancy.criteria}
                        onWeightsCalculated={updateVacancyWeights}
                        existingMatrix={selectedVacancy.ahpMatrix}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                      />
                    )}

                    {workspaceMode === "candidates" && selectedCandidate && (
                      <CandidateScoring
                        candidate={selectedCandidate}
                        criteria={selectedVacancy.criteria}
                        onScoresUpdated={updateCandidateScores}
                      />
                    )}

                    {workspaceMode === "ranking" && (
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-xl font-semibold text-white mb-2">Candidate Rankings</h3>
                          <p className="text-gray-400">
                            Candidates ranked by their final SAW scores (higher is better)
                          </p>
                        </div>

                        {vacancyCandidates.length === 0 ? (
                          <div className="text-center py-8">
                            <Users className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                            <p className="text-gray-400">No candidates added yet</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {vacancyCandidates.map((candidate, index) => (
                              <div
                                key={candidate.id}
                                className="flex items-center justify-between p-4 rounded-lg bg-gray-800/30 hover:bg-gray-700/30 cursor-pointer transition-colors"
                                onClick={() => {
                                  setSelectedCandidate(candidate)
                                  setWorkspaceMode("profile")
                                }}
                              >
                                <div className="flex items-center space-x-4">
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                      index === 0
                                        ? "bg-yellow-500 text-black"
                                        : index === 1
                                          ? "bg-gray-400 text-black"
                                          : index === 2
                                            ? "bg-amber-600 text-white"
                                            : "bg-gray-600 text-white"
                                    }`}
                                  >
                                    {index + 1}
                                  </div>
                                  <div>
                                    <div className="text-white font-medium">{candidate.name}</div>
                                    <div className="text-gray-400 text-sm">{candidate.email}</div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-bold text-cyan-400">
                                    {candidate.finalScore.toFixed(1)}
                                  </div>
                                  <div className="text-xs text-gray-400">Final Score</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {workspaceMode === "profile" && selectedCandidate && (
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-xl font-semibold text-white mb-2">{selectedCandidate.name}</h3>
                          <p className="text-gray-400">{selectedCandidate.email}</p>
                          <div className="mt-2">
                            <Badge className="bg-cyan-500/20 text-cyan-400">
                              Final Score: {selectedCandidate.finalScore.toFixed(1)}
                            </Badge>
                          </div>
                        </div>

                        <RadarChart candidate={selectedCandidate} criteria={selectedVacancy.criteria} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedCandidate.scores.map((score) => {
                            const criteria = selectedVacancy.criteria.find((c) => c.id === score.criteriaId)
                            if (!criteria) return null

                            return (
                              <div key={score.criteriaId} className="p-4 rounded-lg bg-gray-800/30">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-white font-medium">{criteria.name}</span>
                                  <span className="text-cyan-400 font-bold">{score.score}</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                  <div
                                    className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${score.score}%` }}
                                  />
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                  Weight: {(criteria.weight * 100).toFixed(1)}% • Contribution:{" "}
                                  {(score.score * criteria.weight).toFixed(1)}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )
        )}
      </main>

      <Toaster />
    </div>
  )
}
