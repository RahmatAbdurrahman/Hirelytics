"use client"

import { useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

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

interface RadarChartProps {
  candidate: Candidate
  criteria: Criteria[]
}

export default function RadarChart({ candidate, criteria }: RadarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const size = 300
    canvas.width = size
    canvas.height = size

    // Clear canvas
    ctx.clearRect(0, 0, size, size)

    // Chart configuration
    const centerX = size / 2
    const centerY = size / 2
    const maxRadius = size / 2 - 60
    const levels = 5

    // Colors
    const gridColor = "#374151"
    const axisColor = "#6B7280"
    const dataColor = "#00F6FF"
    const fillColor = "rgba(0, 246, 255, 0.1)"
    const textColor = "#D1D5DB"

    // Draw grid circles
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 1
    for (let i = 1; i <= levels; i++) {
      const radius = (maxRadius / levels) * i
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
      ctx.stroke()
    }

    // Draw axes and labels
    const angleStep = (2 * Math.PI) / criteria.length

    criteria.forEach((criterion, index) => {
      const angle = index * angleStep - Math.PI / 2
      const x = centerX + Math.cos(angle) * maxRadius
      const y = centerY + Math.sin(angle) * maxRadius

      // Draw axis line
      ctx.strokeStyle = axisColor
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(x, y)
      ctx.stroke()

      // Draw label
      ctx.fillStyle = textColor
      ctx.font = "12px Inter, sans-serif"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      const labelX = centerX + Math.cos(angle) * (maxRadius + 20)
      const labelY = centerY + Math.sin(angle) * (maxRadius + 20)

      // Wrap long text
      const maxWidth = 80
      const words = criterion.name.split(" ")
      let line = ""
      const lines = []

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " "
        const metrics = ctx.measureText(testLine)
        const testWidth = metrics.width

        if (testWidth > maxWidth && n > 0) {
          lines.push(line)
          line = words[n] + " "
        } else {
          line = testLine
        }
      }
      lines.push(line)

      // Draw text lines
      lines.forEach((textLine, lineIndex) => {
        const lineY = labelY + (lineIndex - (lines.length - 1) / 2) * 14
        ctx.fillText(textLine.trim(), labelX, lineY)
      })
    })

    // Draw data polygon
    if (candidate.scores.length > 0) {
      const dataPoints: { x: number; y: number }[] = []

      criteria.forEach((criterion, index) => {
        const score = candidate.scores.find((s) => s.criteriaId === criterion.id)?.score || 0
        const normalizedScore = score / 100 // Normalize to 0-1
        const radius = maxRadius * normalizedScore
        const angle = index * angleStep - Math.PI / 2

        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        dataPoints.push({ x, y })
      })

      // Fill area
      ctx.fillStyle = fillColor
      ctx.beginPath()
      dataPoints.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y)
        } else {
          ctx.lineTo(point.x, point.y)
        }
      })
      ctx.closePath()
      ctx.fill()

      // Draw outline
      ctx.strokeStyle = dataColor
      ctx.lineWidth = 2
      ctx.beginPath()
      dataPoints.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y)
        } else {
          ctx.lineTo(point.x, point.y)
        }
      })
      ctx.closePath()
      ctx.stroke()

      // Draw data points
      ctx.fillStyle = dataColor
      dataPoints.forEach((point) => {
        ctx.beginPath()
        ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI)
        ctx.fill()
      })
    }

    // Draw scale labels
    ctx.fillStyle = "#9CA3AF"
    ctx.font = "10px Inter, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    for (let i = 1; i <= levels; i++) {
      const value = (100 / levels) * i
      const radius = (maxRadius / levels) * i
      ctx.fillText(value.toString(), centerX + radius + 5, centerY - 5)
    }
  }, [candidate, criteria])

  return (
    <Card className="bg-gray-800/30 border-gray-600">
      <CardHeader>
        <CardTitle className="text-white">Performance Radar</CardTitle>
        <CardDescription>Visual representation of candidate scores across all criteria</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto"
          style={{ filter: "drop-shadow(0 0 10px rgba(0, 246, 255, 0.3))" }}
        />
      </CardContent>
    </Card>
  )
}
