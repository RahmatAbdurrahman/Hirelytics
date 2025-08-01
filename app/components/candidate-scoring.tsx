"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Save, User } from "lucide-react"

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

interface CandidateScoringProps {
  candidate: Candidate
  criteria: Criteria[]
  onScoresUpdated: (candidateId: string, scores: { criteriaId: string; score: number }[]) => void
}

export default function CandidateScoring({ candidate, criteria, onScoresUpdated }: CandidateScoringProps) {
  const [scores, setScores] = useState<{ criteriaId: string; score: number }[]>([])
  const [hasChanges, setHasChanges] = useState(false)

  const updateScore = (criteriaId: string, score: number) => {
    const newScores = scores.map((s) => (s.criteriaId === criteriaId ? { ...s, score } : s))
    setScores(newScores)
    setHasChanges(true)
  }

  const saveScores = () => {
    onScoresUpdated(candidate.id, scores)
    setHasChanges(false)
  }

  const calculatePreviewScore = () => {
    return scores.reduce((total, score) => {
      const criterion = criteria.find((c) => c.id === score.criteriaId)
      return total + score.score * (criterion?.weight || 0)
    }, 0)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400"
    if (score >= 60) return "text-yellow-400"
    if (score >= 40) return "text-orange-400"
    return "text-red-400"
  }

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "from-green-500 to-emerald-500"
    if (score >= 60) return "from-yellow-500 to-amber-500"
    if (score >= 40) return "from-orange-500 to-red-500"
    return "from-red-500 to-red-600"
  }

  useEffect(() => {
    // Initialize scores from candidate data
    const initialScores = criteria.map((c) => {
      const existingScore = candidate.scores.find((s) => s.criteriaId === c.id)
      return {
        criteriaId: c.id,
        score: existingScore?.score || 0,
      }
    })
    setScores(initialScores)
    setHasChanges(false)
  }, [candidate, criteria])

  return (
    <div className="space-y-6">
      {/* Candidate Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">{candidate.name}</h3>
            <p className="text-gray-400">{candidate.email}</p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm text-gray-400">Current Score</div>
          <div className={`text-2xl font-bold ${getScoreColor(candidate.finalScore)}`}>
            {candidate.finalScore.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Scoring Interface */}
      <Card className="bg-gray-800/30 border-gray-600">
        <CardHeader>
          <CardTitle className="text-white">Score Evaluation</CardTitle>
          <CardDescription>Rate the candidate on each criteria using a scale of 0-100</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {criteria.map((criterion) => {
            const score = scores.find((s) => s.criteriaId === criterion.id)?.score || 0

            return (
              <div key={criterion.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">{criterion.name}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-400">
                      <span>Weight: {(criterion.weight * 100).toFixed(1)}%</span>
                      <span>•</span>
                      <span>Contribution: {(score * criterion.weight).toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${getScoreColor(score)}`}>{score}</div>
                    <div className="text-xs text-gray-400">Score</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Slider
                    value={[score]}
                    onValueChange={([value]) => updateScore(criterion.id, value)}
                    max={100}
                    min={0}
                    step={1}
                    className="w-full"
                  />

                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Poor (0)</span>
                    <span>Average (50)</span>
                    <span>Excellent (100)</span>
                  </div>
                </div>

                {/* Visual Score Bar */}
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`bg-gradient-to-r ${getScoreGradient(score)} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Preview & Save */}
      <Card className="bg-gray-800/30 border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            Score Preview
            {hasChanges && (
              <Badge variant="outline" className="border-yellow-500/50 text-yellow-400">
                Unsaved Changes
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm text-gray-400">Current Final Score</div>
              <div className={`text-3xl font-bold ${getScoreColor(candidate.finalScore)}`}>
                {candidate.finalScore.toFixed(1)}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm text-gray-400">Preview Score</div>
              <div className={`text-3xl font-bold ${getScoreColor(calculatePreviewScore())}`}>
                {calculatePreviewScore().toFixed(1)}
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={saveScores}
              disabled={!hasChanges}
              className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:from-cyan-600 hover:to-fuchsia-600 text-white px-8 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Scores
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
