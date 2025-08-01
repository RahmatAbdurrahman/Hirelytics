"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { AppData, Job, Candidate } from "@/lib/types"

interface AppContextType {
  data: AppData
  loading: boolean
  setData: React.Dispatch<React.SetStateAction<AppData>>
  createJob: (job: Omit<Job, "id" | "createdAt">) => string
  updateJob: (id: string, updates: Partial<Job>) => void
  deleteJob: (id: string) => void
  addCandidate: (candidate: Omit<Candidate, "id" | "createdAt">) => string
  updateCandidate: (id: string, updates: Partial<Candidate>) => void
  deleteCandidate: (id: string) => void
  getJobById: (id: string) => Job | undefined
  getCandidatesByJobId: (jobId: string) => Candidate[]
  updateJobWeights: (jobId: string, weights: Record<string, number>) => void
  calculateSAWScores: (jobId: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const STORAGE_KEY = "hirelytics-data"

const initialData: AppData = {
  jobs: [
    {
      id: "job-1",
      title: "Senior Frontend Developer",
      department: "Engineering",
      criteria: [
        { id: "crit-1", name: "Pengalaman Kerja", type: "benefit" },
        { id: "crit-2", name: "Skill React/Next.js", type: "benefit" },
        { id: "crit-3", name: "Portfolio Quality", type: "benefit" },
        { id: "crit-4", name: "Expected Salary", type: "cost" },
      ],
      weights: { "crit-1": 0.4, "crit-2": 0.3, "crit-3": 0.2, "crit-4": 0.1 },
      createdAt: new Date().toISOString(),
      status: "active",
    },
  ],
  candidates: [
    {
      id: "cand-1",
      jobId: "job-1",
      name: "Budi Santoso",
      email: "budi@example.com",
      phone: "+62812345678",
      scores: { "crit-1": 8, "crit-2": 9, "crit-3": 7, "crit-4": 6 },
      createdAt: new Date().toISOString(),
    },
    {
      id: "cand-2",
      jobId: "job-1",
      name: "Sari Dewi",
      email: "sari@example.com",
      phone: "+62812345679",
      scores: { "crit-1": 7, "crit-2": 8, "crit-3": 9, "crit-4": 8 },
      createdAt: new Date().toISOString(),
    },
  ],
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(initialData)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load data from localStorage on app start
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsedData = JSON.parse(stored)
        setData(parsedData)
      }
    } catch (error) {
      console.error("Error loading data from localStorage:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Save data to localStorage whenever data changes
    if (!loading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      } catch (error) {
        console.error("Error saving data to localStorage:", error)
      }
    }
  }, [data, loading])

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  const createJob = (jobData: Omit<Job, "id" | "createdAt">): string => {
    const id = generateId()
    const newJob: Job = {
      ...jobData,
      id,
      createdAt: new Date().toISOString(),
    }

    setData((prev) => ({
      ...prev,
      jobs: [...prev.jobs, newJob],
    }))

    return id
  }

  const updateJob = (id: string, updates: Partial<Job>) => {
    setData((prev) => ({
      ...prev,
      jobs: prev.jobs.map((job) => (job.id === id ? { ...job, ...updates } : job)),
    }))
  }

  const deleteJob = (id: string) => {
    setData((prev) => ({
      ...prev,
      jobs: prev.jobs.filter((job) => job.id !== id),
      candidates: prev.candidates.filter((candidate) => candidate.jobId !== id),
    }))
  }

  const addCandidate = (candidateData: Omit<Candidate, "id" | "createdAt">): string => {
    const id = generateId()
    const newCandidate: Candidate = {
      ...candidateData,
      id,
      createdAt: new Date().toISOString(),
    }

    setData((prev) => ({
      ...prev,
      candidates: [...prev.candidates, newCandidate],
    }))

    return id
  }

  const updateCandidate = (id: string, updates: Partial<Candidate>) => {
    setData((prev) => ({
      ...prev,
      candidates: prev.candidates.map((candidate) => (candidate.id === id ? { ...candidate, ...updates } : candidate)),
    }))
  }

  const deleteCandidate = (id: string) => {
    setData((prev) => ({
      ...prev,
      candidates: prev.candidates.filter((candidate) => candidate.id !== id),
    }))
  }

  const getJobById = (id: string): Job | undefined => {
    return data.jobs.find((job) => job.id === id)
  }

  const getCandidatesByJobId = (jobId: string): Candidate[] => {
    return data.candidates.filter((candidate) => candidate.jobId === jobId)
  }

  const updateJobWeights = (jobId: string, weights: Record<string, number>) => {
    updateJob(jobId, { weights })
  }

  // Remove useCallback and dependencies to avoid infinite loop
  const calculateSAWScores = (jobId: string) => {
    setData((currentData) => {
      const job = currentData.jobs.find((j) => j.id === jobId)
      const jobCandidates = currentData.candidates.filter((c) => c.jobId === jobId)

      if (!job || jobCandidates.length === 0) return currentData

      // Normalize scores
      const normalizedCandidates = jobCandidates.map((candidate) => {
        const normalizedScores: Record<string, number> = {}

        job.criteria.forEach((criterion) => {
          const scores = jobCandidates.map((c) => c.scores[criterion.id] || 0)
          const maxScore = Math.max(...scores)
          const minScore = Math.min(...scores)

          if (criterion.type === "benefit") {
            normalizedScores[criterion.id] = maxScore > 0 ? (candidate.scores[criterion.id] || 0) / maxScore : 0
          } else {
            normalizedScores[criterion.id] = minScore > 0 ? minScore / (candidate.scores[criterion.id] || 1) : 0
          }
        })

        // Calculate final score
        const finalScore = job.criteria.reduce((sum, criterion) => {
          return sum + normalizedScores[criterion.id] * (job.weights[criterion.id] || 0)
        }, 0)

        return {
          ...candidate,
          finalScore,
        }
      })

      // Sort by final score and assign ranks
      const rankedCandidates = normalizedCandidates
        .sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0))
        .map((candidate, index) => ({
          ...candidate,
          rank: index + 1,
        }))

      // Update candidates in state
      return {
        ...currentData,
        candidates: currentData.candidates.map((candidate) => {
          const updated = rankedCandidates.find((rc) => rc.id === candidate.id)
          return updated || candidate
        }),
      }
    })
  }

  const value: AppContextType = {
    data,
    loading,
    setData,
    createJob,
    updateJob,
    deleteJob,
    addCandidate,
    updateCandidate,
    deleteCandidate,
    getJobById,
    getCandidatesByJobId,
    updateJobWeights,
    calculateSAWScores,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
