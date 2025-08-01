"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Calculator, CheckCircle, AlertTriangle } from "lucide-react"

interface Criteria {
  id: string
  name: string
  weight: number
}

interface AHPMatrixProps {
  criteria: Criteria[]
  onWeightsCalculated: (weights: number[], consistencyRatio: number, matrix: number[][]) => void
  existingMatrix?: number[][]
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export default function AHPMatrix({
  criteria,
  onWeightsCalculated,
  existingMatrix,
  isLoading,
  setIsLoading,
}: AHPMatrixProps) {
  const [matrix, setMatrix] = useState<number[][]>([])
  const [weights, setWeights] = useState<number[]>([])
  const [consistencyRatio, setConsistencyRatio] = useState<number>(0)
  const [isCalculated, setIsCalculated] = useState(false)

  // AHP scale values
  const scaleValues = [
    { value: 1 / 9, label: "1/9", description: "Extremely less important" },
    { value: 1 / 7, label: "1/7", description: "Very strongly less important" },
    { value: 1 / 5, label: "1/5", description: "Strongly less important" },
    { value: 1 / 3, label: "1/3", description: "Moderately less important" },
    { value: 1, label: "1", description: "Equal importance" },
    { value: 3, label: "3", description: "Moderately more important" },
    { value: 5, label: "5", description: "Strongly more important" },
    { value: 7, label: "7", description: "Very strongly more important" },
    { value: 9, label: "9", description: "Extremely more important" },
  ]

  useEffect(() => {
    // Initialize matrix
    const n = criteria.length
    const newMatrix = Array(n)
      .fill(null)
      .map(() => Array(n).fill(1))

    if (existingMatrix && existingMatrix.length === n) {
      setMatrix(existingMatrix)
    } else {
      setMatrix(newMatrix)
    }
  }, [criteria, existingMatrix])

  const updateMatrixValue = (i: number, j: number, value: number) => {
    const newMatrix = [...matrix]
    newMatrix[i][j] = value
    newMatrix[j][i] = 1 / value // Reciprocal
    setMatrix(newMatrix)
    setIsCalculated(false)
  }

  const calculateAHP = async () => {
    setIsLoading(true)

    // Simulate calculation delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 1000))

    try {
      const n = criteria.length

      // Step 1: Normalize the matrix
      const normalizedMatrix = Array(n)
        .fill(null)
        .map(() => Array(n).fill(0))
      const columnSums = Array(n).fill(0)

      // Calculate column sums
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          columnSums[j] += matrix[i][j]
        }
      }

      // Normalize each element
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          normalizedMatrix[i][j] = matrix[i][j] / columnSums[j]
        }
      }

      // Step 2: Calculate priority weights (row averages)
      const priorityWeights = Array(n).fill(0)
      for (let i = 0; i < n; i++) {
        let sum = 0
        for (let j = 0; j < n; j++) {
          sum += normalizedMatrix[i][j]
        }
        priorityWeights[i] = sum / n
      }

      // Step 3: Calculate consistency ratio
      // Calculate weighted sum vector
      const weightedSum = Array(n).fill(0)
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          weightedSum[i] += matrix[i][j] * priorityWeights[j]
        }
      }

      // Calculate consistency vector
      const consistencyVector = Array(n).fill(0)
      for (let i = 0; i < n; i++) {
        consistencyVector[i] = weightedSum[i] / priorityWeights[i]
      }

      // Calculate lambda max
      const lambdaMax = consistencyVector.reduce((sum, val) => sum + val, 0) / n

      // Calculate consistency index
      const ci = (lambdaMax - n) / (n - 1)

      // Random index values for different matrix sizes
      const randomIndex = [0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49]
      const ri = randomIndex[n] || 1.49

      // Calculate consistency ratio
      const cr = ci / ri

      setWeights(priorityWeights)
      setConsistencyRatio(cr)
      setIsCalculated(true)

      onWeightsCalculated(priorityWeights, cr, matrix)
    } catch (error) {
      console.error("AHP calculation error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getScaleIndex = (value: number) => {
    return scaleValues.findIndex((scale) => Math.abs(scale.value - value) < 0.01)
  }

  const getScaleFromIndex = (index: number) => {
    return scaleValues[index]?.value || 1
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-white mb-2">AHP Pairwise Comparison Matrix</h3>
        <p className="text-gray-400 mb-4">
          Compare each pair of criteria to determine their relative importance. Use the scale where 1 means equal
          importance, and higher values indicate greater importance.
        </p>
      </div>

      {/* Matrix */}
      <Card className="bg-gray-800/30 border-gray-600">
        <CardHeader>
          <CardTitle className="text-white text-lg">Comparison Matrix</CardTitle>
          <CardDescription>
            Compare criteria pairwise. The matrix is automatically filled with reciprocal values.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-2 text-left text-gray-400 text-sm">Criteria</th>
                  {criteria.map((criteria, index) => (
                    <th key={criteria.id} className="p-2 text-center text-gray-400 text-sm min-w-[120px]">
                      C{index + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {criteria.map((rowCriteria, i) => (
                  <tr key={rowCriteria.id} className="border-t border-gray-700">
                    <td className="p-2 text-white text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <span className="text-cyan-400">C{i + 1}</span>
                        <span className="truncate max-w-[100px]">{rowCriteria.name}</span>
                      </div>
                    </td>
                    {criteria.map((colCriteria, j) => (
                      <td key={colCriteria.id} className="p-2">
                        {i === j ? (
                          <div className="text-center text-white font-bold">1</div>
                        ) : i < j ? (
                          <div className="space-y-2">
                            <Slider
                              value={[getScaleIndex(matrix[i]?.[j] || 1)]}
                              onValueChange={([value]) => {
                                updateMatrixValue(i, j, getScaleFromIndex(value))
                              }}
                              max={8}
                              min={0}
                              step={1}
                              className="w-full"
                            />
                            <div className="text-center text-xs text-cyan-400">
                              {scaleValues[getScaleIndex(matrix[i]?.[j] || 1)]?.label || "1"}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-400 text-sm">
                            {matrix[i]?.[j]
                              ? matrix[i][j] < 1
                                ? `1/${Math.round(1 / matrix[i][j])}`
                                : matrix[i][j].toString()
                              : "1"}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Scale Reference */}
      <Card className="bg-gray-800/30 border-gray-600">
        <CardHeader>
          <CardTitle className="text-white text-sm">AHP Scale Reference</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            {scaleValues
              .filter((scale) => scale.value >= 1)
              .map((scale) => (
                <div key={scale.value} className="flex justify-between text-gray-300">
                  <span className="text-cyan-400 font-mono">{scale.label}</span>
                  <span>{scale.description}</span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Calculate Button */}
      <div className="flex justify-center">
        <Button
          onClick={calculateAHP}
          disabled={isLoading}
          className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:from-cyan-600 hover:to-fuchsia-600 text-white px-8 py-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Calculating...
            </>
          ) : (
            <>
              <Calculator className="w-4 h-4 mr-2" />
              Calculate Weights & Consistency
            </>
          )}
        </Button>
      </div>

      {/* Results */}
      {isCalculated && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Weights */}
          <Card className="bg-gray-800/30 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                Calculated Weights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {criteria.map((criteria, index) => (
                <div key={criteria.id} className="flex items-center justify-between">
                  <span className="text-white">{criteria.name}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 h-2 rounded-full"
                        style={{ width: `${(weights[index] || 0) * 100}%` }}
                      />
                    </div>
                    <span className="text-cyan-400 font-mono text-sm min-w-[50px]">
                      {((weights[index] || 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Consistency */}
          <Card className="bg-gray-800/30 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center">
                {consistencyRatio <= 0.1 ? (
                  <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                ) : (
                  <AlertTriangle className="w-5 h-5 mr-2 text-red-400" />
                )}
                Consistency Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className={`text-3xl font-bold ${consistencyRatio <= 0.1 ? "text-green-400" : "text-red-400"}`}>
                  {consistencyRatio.toFixed(3)}
                </div>
                <div className="text-gray-400 text-sm">Consistency Ratio</div>
              </div>

              <div
                className={`p-3 rounded-lg ${consistencyRatio <= 0.1 ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"}`}
              >
                <div className={`text-sm ${consistencyRatio <= 0.1 ? "text-green-400" : "text-red-400"}`}>
                  {consistencyRatio <= 0.1 ? (
                    <>
                      <strong>✓ Consistent</strong>
                      <br />
                      Your comparisons are consistent and reliable. The weights can be used for decision making.
                    </>
                  ) : (
                    <>
                      <strong>⚠ Inconsistent</strong>
                      <br />
                      Your comparisons show inconsistency. Consider reviewing and adjusting your pairwise comparisons.
                    </>
                  )}
                </div>
              </div>

              <div className="text-xs text-gray-400">
                <strong>Rule:</strong> CR ≤ 0.1 is acceptable for consistent judgments
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
