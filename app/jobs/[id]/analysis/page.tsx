"use client"

import { useParams, useRouter } from "next/navigation"
import { useApp } from "@/contexts/app-context"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Download, Trophy, TrendingUp, BarChart3, Users } from "lucide-react"
import { useEffect, useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export default function SAWAnalysis() {
  const params = useParams()
  const router = useRouter()
  const { getJobById, getCandidatesByJobId, calculateSAWScores } = useApp()

  const jobId = params.id as string
  const job = getJobById(jobId)
  const candidates = getCandidatesByJobId(jobId)

  const [hasCalculated, setHasCalculated] = useState(false)
  const [rankedCandidates, setRankedCandidates] = useState([])
  const [chartData, setChartData] = useState([])
  const [radarData, setRadarData] = useState([])
  const [pieData, setPieData] = useState([])

  // Memoize the check for whether calculation is needed
  const needsCalculation = !candidates.length
    ? false
    : candidates.some((c) => c.finalScore === undefined || c.rank === undefined)

  useEffect(() => {
    if (job && candidates.length > 0 && needsCalculation && !hasCalculated) {
      calculateSAWScores(jobId)
      setHasCalculated(true)
    }
  }, [job, candidates.length, needsCalculation, hasCalculated, jobId, calculateSAWScores])

  const recalculateScores = () => {
    calculateSAWScores(jobId)
    setHasCalculated(true)
  }

  useEffect(() => {
    const ranked = candidates
      .filter((c) => c.finalScore !== undefined)
      .sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0))
    setRankedCandidates(ranked)

    const chart = ranked.map((candidate) => ({
      name: candidate.name.split(" ")[0],
      score: Number((candidate.finalScore || 0).toFixed(3)),
      rank: candidate.rank,
    }))
    setChartData(chart)

    const radar = job.criteria.map((criterion) => ({
      criterion: criterion.name.split(" ")[0],
      weight: job.weights[criterion.id] * 100,
      ...ranked.slice(0, 3).reduce(
        (acc, candidate, index) => {
          acc[`candidate${index + 1}`] = candidate.scores[criterion.id] || 0
          return acc
        },
        {} as Record<string, number>,
      ),
    }))
    setRadarData(radar)

    const pie = job.criteria.map((criterion, index) => ({
      name: criterion.name,
      value: job.weights[criterion.id] * 100,
      color: `hsl(${(index * 360) / job.criteria.length}, 70%, 50%)`,
    }))
    setPieData(pie)
  }, [candidates, job])

  const exportReport = () => {
    const reportData = {
      job: job.title,
      department: job.department,
      criteria: job.criteria,
      weights: job.weights,
      candidates: rankedCandidates,
      generatedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${job.title.replace(/\s+/g, "_")}_analysis_report.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Lowongan tidak ditemukan</h1>
            <Button onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Dashboard
            </Button>
          </div>
        </main>
      </div>
    )
  }

  if (candidates.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-4">Belum ada kandidat</h1>
            <p className="text-muted-foreground mb-6">
              Tambahkan kandidat terlebih dahulu untuk melakukan analisis SAW
            </p>
            <Button onClick={() => router.push(`/jobs/${jobId}`)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Detail Lowongan
            </Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />

      <main className="container mx-auto px-4 py-4 lg:py-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 lg:mb-8 space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push(`/jobs/${jobId}`)} className="shrink-0">
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Kembali</span>
            </Button>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                Analisis SAW
              </h1>
              <p className="text-sm lg:text-base text-muted-foreground">{job.title}</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button onClick={recalculateScores} variant="outline" className="bg-transparent">
              <TrendingUp className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Hitung Ulang</span>
              <span className="sm:hidden">Hitung</span>
            </Button>
            <Button
              onClick={exportReport}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            >
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Export Laporan</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card className="gradient-card-light dark:gradient-card-dark border-0 shadow-lg">
            <CardContent className="p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Kandidat</p>
                  <p className="text-xl lg:text-2xl font-bold">{candidates.length}</p>
                </div>
                <Users className="h-6 w-6 lg:h-8 lg:w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-card-light dark:gradient-card-dark border-0 shadow-lg">
            <CardContent className="p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Kriteria</p>
                  <p className="text-xl lg:text-2xl font-bold">{job.criteria.length}</p>
                </div>
                <BarChart3 className="h-6 w-6 lg:h-8 lg:w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-card-light dark:gradient-card-dark border-0 shadow-lg">
            <CardContent className="p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Skor Tertinggi</p>
                  <p className="text-xl lg:text-2xl font-bold">
                    {rankedCandidates.length > 0 ? (rankedCandidates[0].finalScore || 0).toFixed(3) : "0.000"}
                  </p>
                </div>
                <Trophy className="h-6 w-6 lg:h-8 lg:w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-card-light dark:gradient-card-dark border-0 shadow-lg">
            <CardContent className="p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <p className="text-xl lg:text-2xl font-bold">{rankedCandidates.length > 0 ? "✓" : "⏳"}</p>
                </div>
                <TrendingUp className="h-6 w-6 lg:h-8 lg:w-8 text-cyan-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Ranking Table */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="h-5 w-5 mr-2" />
                  Peringkat Kandidat
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rankedCandidates.map((candidate, index) => (
                    <div
                      key={candidate.id}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-all hover:shadow-md ${
                        index === 0
                          ? "bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-200 dark:border-yellow-800"
                          : index === 1
                            ? "bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 border-gray-200 dark:border-gray-800"
                            : index === 2
                              ? "bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-800"
                              : "bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full font-bold text-white ${
                            index === 0
                              ? "bg-gradient-to-r from-yellow-400 to-amber-500"
                              : index === 1
                                ? "bg-gradient-to-r from-gray-400 to-slate-500"
                                : index === 2
                                  ? "bg-gradient-to-r from-orange-400 to-red-500"
                                  : "bg-gradient-to-r from-cyan-500 to-blue-500"
                          }`}
                        >
                          #{candidate.rank}
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm lg:text-base">{candidate.name}</h4>
                          <p className="text-xs lg:text-sm text-muted-foreground">{candidate.email}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-lg lg:text-xl font-bold">{(candidate.finalScore || 0).toFixed(3)}</div>
                        <div className="text-xs text-muted-foreground">Final Score</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Score Comparison Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Perbandingan Skor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 lg:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" fontSize={12} tick={{ fontSize: 12 }} />
                      <YAxis fontSize={12} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="score" fill="url(#colorGradient)" radius={[4, 4, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.8} />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="space-y-6">
            {/* Criteria Weights Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bobot Kriteria</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48 lg:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [`${value.toFixed(1)}%`, "Bobot"]}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {pieData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="truncate">{item.name}</span>
                      </div>
                      <span className="font-medium">{item.value.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top 3 Radar Chart */}
            {rankedCandidates.length >= 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Top 3 Kandidat</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48 lg:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="criterion" fontSize={10} tick={{ fontSize: 10 }} />
                        <PolarRadiusAxis angle={90} domain={[0, 10]} fontSize={8} tick={{ fontSize: 8 }} />
                        <Radar
                          name={rankedCandidates[0]?.name.split(" ")[0]}
                          dataKey="candidate1"
                          stroke="#06b6d4"
                          fill="#06b6d4"
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                        <Radar
                          name={rankedCandidates[1]?.name.split(" ")[0]}
                          dataKey="candidate2"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                        <Radar
                          name={rankedCandidates[2]?.name.split(" ")[0]}
                          dataKey="candidate3"
                          stroke="#8b5cf6"
                          fill="#8b5cf6"
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Detailed Scores */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Detail Skor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {job.criteria.map((criterion) => (
                    <div key={criterion.id}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium truncate">{criterion.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {(job.weights[criterion.id] * 100).toFixed(1)}%
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        {rankedCandidates.slice(0, 3).map((candidate) => (
                          <div key={candidate.id} className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground truncate">{candidate.name.split(" ")[0]}</span>
                            <span className="font-medium">{candidate.scores[criterion.id] || 0}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
