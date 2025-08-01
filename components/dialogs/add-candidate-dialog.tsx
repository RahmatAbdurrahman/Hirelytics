"use client"

import type React from "react"

import { useState } from "react"
import { useApp } from "@/contexts/app-context"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Criterion } from "@/lib/types"

interface AddCandidateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: string
  criteria: Criterion[]
}

export function AddCandidateDialog({ open, onOpenChange, jobId, criteria }: AddCandidateDialogProps) {
  const { addCandidate } = useApp()

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  })

  const [scores, setScores] = useState<Record<string, number>>({})

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email) {
      return
    }

    // Validate all scores are provided
    const hasAllScores = criteria.every(
      (criterion) => scores[criterion.id] !== undefined && scores[criterion.id] >= 1 && scores[criterion.id] <= 10,
    )

    if (!hasAllScores) {
      alert("Mohon isi semua skor dengan nilai 1-10")
      return
    }

    addCandidate({
      jobId,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      scores,
    })

    // Reset form
    setFormData({ name: "", email: "", phone: "" })
    setScores({})
    onOpenChange(false)
  }

  const handleScoreChange = (criterionId: string, value: string) => {
    const numValue = Number.parseFloat(value)
    if (!isNaN(numValue) && numValue >= 1 && numValue <= 10) {
      setScores({ ...scores, [criterionId]: numValue })
    } else if (value === "") {
      const newScores = { ...scores }
      delete newScores[criterionId]
      setScores(newScores)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
        <DialogHeader>
          <DialogTitle>Tambah Kandidat Baru</DialogTitle>
          <DialogDescription>Isi data kandidat dan berikan skor untuk setiap kriteria penilaian</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {/* Personal Info */}
          <div className="space-y-4">
            <h3 className="font-semibold">Informasi Personal</h3>

            <div>
              <Label htmlFor="name">Nama Lengkap *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. John Doe"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. john@example.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Nomor Telepon</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. +62812345678"
              />
            </div>
          </div>

          {/* Scores */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">Penilaian Kriteria</h3>
              <p className="text-sm text-muted-foreground">
                Berikan skor 1-10 untuk setiap kriteria (1 = sangat buruk, 10 = sangat baik)
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {criteria.map((criterion) => (
                <div key={criterion.id}>
                  <Label htmlFor={criterion.id}>
                    {criterion.name} *
                    <span className="text-xs text-muted-foreground ml-2">
                      ({criterion.type === "benefit" ? "Benefit" : "Cost"})
                    </span>
                  </Label>
                  <Input
                    id={criterion.id}
                    type="number"
                    min="1"
                    max="10"
                    step="0.1"
                    value={scores[criterion.id] || ""}
                    onChange={(e) => handleScoreChange(criterion.id, e.target.value)}
                    placeholder="1-10"
                    required
                  />
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">
              <strong>Benefit:</strong> Semakin tinggi skor semakin baik
              <br />
              <strong>Cost:</strong> Semakin rendah skor semakin baik (tapi tetap input nilai aktual, sistem akan
              menormalisasi otomatis)
            </p>
          </div>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              Batal
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 w-full sm:w-auto"
            >
              Tambah Kandidat
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
