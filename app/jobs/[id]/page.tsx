"use client"

import { useParams, useRouter } from "next/navigation"
import { useApp } from "@/contexts/app-context"
import { Header } from "@/components/layout/header"
import { JobDetailSkeleton } from "@/components/loading-skeleton"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Users, BarChart3, Plus, Settings, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { AddCandidateDialog } from "@/components/dialogs/add-candidate-dialog"

export default function JobDetail() {
  const params = useParams()
  const router = useRouter()
  const { data, loading, getJobById, getCandidatesByJobId } = useApp()
  const [showAddCandidate, setShowAddCandidate] = useState(false)

  const jobId = params.id as string
  const job = getJobById(jobId)
  const candidates = getCandidatesByJobId(jobId)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <JobDetailSkeleton />
        </main>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Lowongan tidak ditemukan</h1>
            <p className="text-muted-foreground mb-6">Lowongan yang Anda cari tidak ada atau telah dihapus.</p>
            <Button onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Dashboard
            </Button>
          </div>
        </main>
      </div>
    )
  }

  const rankedCandidates = candidates
    .filter((c) => c.finalScore !== undefined)
    .sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />

      <main className="container mx-auto px-4 py-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                {job.title}
              </h1>
              <p className="text-muted-foreground">{job.department}</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <Link href={`/jobs/${jobId}/ahp`}>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Atur Bobot AHP
              </Button>
            </Link>
            <Link href={`/jobs/${jobId}/analysis`}>
              <Button className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white">
                <TrendingUp className="h-4 w-4 mr-2" />
                Analisis SAW
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Job Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Kriteria Penilaian
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {job.criteria.map((criterion) => (
                  <div key={criterion.id} className="flex items-center justify-between">
                    <span className="font-medium">{criterion.name}</span>
                    <div className="flex items-center space-x-2">
                      <Badge variant={criterion.type === "benefit" ? "default" : "secondary"}>
                        {criterion.type === "benefit" ? "Benefit" : "Cost"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {(job.weights[criterion.id] * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistik</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Total Kandidat</span>
                  <span className="font-semibold">{candidates.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sudah Dianalisis</span>
                  <span className="font-semibold">{rankedCandidates.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <Badge variant={job.status === "active" ? "default" : "secondary"}>
                    {job.status === "active" ? "Aktif" : "Ditutup"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Candidates */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Daftar Kandidat
                  </CardTitle>
                  <Button
                    onClick={() => setShowAddCandidate(true)}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Kandidat
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {candidates.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Belum ada kandidat</h3>
                    <p className="text-muted-foreground mb-4">
                      Mulai dengan menambahkan kandidat pertama untuk lowongan ini
                    </p>
                    <Button
                      onClick={() => setShowAddCandidate(true)}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Kandidat
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {candidates.map((candidate, index) => (
                      <div
                        key={candidate.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold">
                            {candidate.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-semibold">{candidate.name}</h4>
                            <p className="text-sm text-muted-foreground">{candidate.email}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          {candidate.finalScore !== undefined && (
                            <div className="text-right">
                              <div className="text-sm font-semibold">Rank #{candidate.rank}</div>
                              <div className="text-xs text-muted-foreground">
                                Score: {candidate.finalScore.toFixed(3)}
                              </div>
                            </div>
                          )}

                          <div className="flex space-x-1">
                            {job.criteria.map((criterion) => (
                              <div key={criterion.id} className="text-center">
                                <div className="text-xs text-muted-foreground">{criterion.name.split(" ")[0]}</div>
                                <div className="text-sm font-medium">{candidate.scores[criterion.id] || "-"}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <AddCandidateDialog
        open={showAddCandidate}
        onOpenChange={setShowAddCandidate}
        jobId={jobId}
        criteria={job.criteria}
      />
    </div>
  )
}
