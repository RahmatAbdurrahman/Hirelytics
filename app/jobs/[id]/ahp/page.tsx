"use client"

import { useParams, useRouter } from "next/navigation"
import { useApp } from "@/contexts/app-context"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Calculator, CheckCircle, AlertCircle } from "lucide-react"
import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { AHPMatrix } from "@/lib/types"

export default function AHPWeighting() {
  const params = useParams()
  const router = useRouter()
  const { getJobById, updateJobWeights } = useApp()

  const jobId = params.id as string
  const job = getJobById(jobId)

  const [matrix, setMatrix] = useState<AHPMatrix>({})
  const [weights, setWeights] = useState<Record<string, number>>({})
  const [consistencyRatio, setConsistencyRatio] = useState<number>(0)
  const [isConsistent, setIsConsistent] = useState<boolean>(true)

  useEffect(() => {
    if (job) {
      // Initialize matrix with default values
      const initialMatrix: AHPMatrix = {}
      job.criteria.forEach((criterion1) => {
        initialMatrix[criterion1.id] = {}
        job.criteria.forEach((criterion2) => {
          if (criterion1.id === criterion2.id) {
            initialMatrix[criterion1.id][criterion2.id] = 1
          } else {
            initialMatrix[criterion1.id][criterion2.id] = 1
          }
        })
      })
      setMatrix(initialMatrix)
    }
  }, [job])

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

  const updateMatrixValue = (row: string, col: string, value: number) => {
    const newMatrix = { ...matrix }
    newMatrix[row][col] = value
    newMatrix[col][row] = 1 / value // Reciprocal value
    setMatrix(newMatrix)
  }

  const calculateWeights = () => {
    const n = job.criteria.length
    const matrixArray: number[][] = []

    // Convert matrix to 2D array
    job.criteria.forEach((criterion1) => {
      const row: number[] = []
      job.criteria.forEach((criterion2) => {
        row.push(matrix[criterion1.id][criterion2.id])
      })
      matrixArray.push(row)
    })

    // Calculate column sums
    const columnSums: number[] = []
    for (let j = 0; j < n; j++) {
      let sum = 0
      for (let i = 0; i < n; i++) {
        sum += matrixArray[i][j]
      }
      columnSums.push(sum)
    }

    // Normalize matrix
    const normalizedMatrix: number[][] = []
    for (let i = 0; i < n; i++) {
      const row: number[] = []
      for (let j = 0; j < n; j++) {
        row.push(matrixArray[i][j] / columnSums[j])
      }
      normalizedMatrix.push(row)
    }

    // Calculate weights (row averages)
    const calculatedWeights: Record<string, number> = {}
    job.criteria.forEach((criterion, index) => {
      let sum = 0
      for (let j = 0; j < n; j++) {
        sum += normalizedMatrix[index][j]
      }
      calculatedWeights[criterion.id] = sum / n
    })

    // Calculate consistency
    const lambdaMax = calculateLambdaMax(matrixArray, calculatedWeights)
    const ci = (lambdaMax - n) / (n - 1)
    const ri = getRandomIndex(n)
    const cr = ci / ri

    setWeights(calculatedWeights)
    setConsistencyRatio(cr)
    setIsConsistent(cr <= 0.1)
  }

  const calculateLambdaMax = (matrixArray: number[][], weights: Record<string, number>): number => {
    const n = job.criteria.length
    let lambdaMax = 0

    for (let i = 0; i < n; i++) {
      let sum = 0
      for (let j = 0; j < n; j++) {
        sum += matrixArray[i][j] * weights[job.criteria[j].id]
      }
      lambdaMax += sum / weights[job.criteria[i].id]
    }

    return lambdaMax / n
  }

  const getRandomIndex = (n: number): number => {
    const riValues: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0.58,
      4: 0.9,
      5: 1.12,
      6: 1.24,
      7: 1.32,
      8: 1.41,
      9: 1.45,
      10: 1.49,
    }
    return riValues[n] || 1.49
  }

  const saveWeights = () => {
    updateJobWeights(jobId, weights)
    router.push(`/jobs/${jobId}`)
  }

  const ahpScale = [
    { value: 1, label: "Sama penting" },
    { value: 3, label: "Sedikit lebih penting" },
    { value: 5, label: "Lebih penting" },
    { value: 7, label: "Sangat lebih penting" },
    { value: 9, label: "Mutlak lebih penting" },
  ]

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
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                Pembobotan AHP
              </h1>
              <p className="text-sm lg:text-base text-muted-foreground">{job.title}</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button onClick={calculateWeights} variant="outline" className="flex-1 sm:flex-none bg-transparent">
              <Calculator className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Hitung</span>
              <span className="sm:hidden">Hitung</span>
            </Button>
            <Button
              onClick={saveWeights}
              disabled={Object.keys(weights).length === 0 || !isConsistent}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white flex-1 sm:flex-none"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Simpan</span>
              <span className="sm:hidden">Simpan</span>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* AHP Scale Reference */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Skala AHP</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {ahpScale.map((scale) => (
                  <div key={scale.value} className="flex justify-between items-center text-sm">
                    <span className="font-medium">{scale.value}</span>
                    <span className="text-muted-foreground text-right">{scale.label}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Results */}
            {Object.keys(weights).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Hasil Pembobotan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {job.criteria.map((criterion) => (
                      <div key={criterion.id} className="flex justify-between items-center">
                        <span className="text-sm font-medium truncate mr-2">{criterion.name}</span>
                        <Badge variant="outline">{(weights[criterion.id] * 100).toFixed(1)}%</Badge>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Consistency Ratio</span>
                      <Badge variant={isConsistent ? "default" : "destructive"}>
                        {(consistencyRatio * 100).toFixed(1)}%
                      </Badge>
                    </div>

                    <Alert variant={isConsistent ? "default" : "destructive"}>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        {isConsistent
                          ? "Matriks konsisten (CR ≤ 10%)"
                          : "Matriks tidak konsisten (CR > 10%). Silakan revisi perbandingan."}
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Pairwise Comparison Matrix */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Matriks Perbandingan Berpasangan</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Bandingkan setiap kriteria. Nilai &gt; 1 berarti kriteria baris lebih penting dari kriteria kolom.
                </p>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <div className="min-w-full">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th className="p-2 text-left font-medium text-sm border-b">Kriteria</th>
                          {job.criteria.map((criterion) => (
                            <th
                              key={criterion.id}
                              className="p-2 text-center font-medium text-xs border-b min-w-[80px]"
                            >
                              <div className="truncate" title={criterion.name}>
                                {criterion.name.split(" ")[0]}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {job.criteria.map((criterion1, i) => (
                          <tr key={criterion1.id}>
                            <td className="p-2 font-medium text-sm border-b">
                              <div className="truncate max-w-[120px]" title={criterion1.name}>
                                {criterion1.name}
                              </div>
                            </td>
                            {job.criteria.map((criterion2, j) => (
                              <td key={criterion2.id} className="p-1 border-b">
                                {i === j ? (
                                  <div className="w-16 h-8 flex items-center justify-center bg-muted rounded text-sm font-medium">
                                    1
                                  </div>
                                ) : i < j ? (
                                  <Input
                                    type="number"
                                    min="0.1"
                                    max="9"
                                    step="0.1"
                                    value={matrix[criterion1.id]?.[criterion2.id] || 1}
                                    onChange={(e) =>
                                      updateMatrixValue(
                                        criterion1.id,
                                        criterion2.id,
                                        Number.parseFloat(e.target.value) || 1,
                                      )
                                    }
                                    className="w-16 h-8 text-center text-sm"
                                  />
                                ) : (
                                  <div className="w-16 h-8 flex items-center justify-center bg-muted/50 rounded text-sm">
                                    {(matrix[criterion2.id]?.[criterion1.id]
                                      ? 1 / matrix[criterion2.id][criterion1.id]
                                      : 1
                                    ).toFixed(2)}
                                  </div>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-4 text-xs text-muted-foreground">
                  <p>• Nilai abu-abu adalah kebalikan otomatis dari nilai yang diinput</p>
                  <p>• Gunakan nilai desimal untuk perbandingan yang lebih presisi (contoh: 2.5)</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
