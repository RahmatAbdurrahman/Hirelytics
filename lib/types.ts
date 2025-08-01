export interface Criterion {
  id: string
  name: string
  type: "benefit" | "cost"
}

export interface Job {
  id: string
  title: string
  department: string
  criteria: Criterion[]
  weights: Record<string, number>
  createdAt: string
  status: "active" | "closed"
}

export interface Candidate {
  id: string
  jobId: string
  name: string
  email: string
  phone?: string
  scores: Record<string, number>
  finalScore?: number
  rank?: number
  createdAt: string
}

export interface AppData {
  jobs: Job[]
  candidates: Candidate[]
}

export interface AHPMatrix {
  [key: string]: {
    [key: string]: number
  }
}
