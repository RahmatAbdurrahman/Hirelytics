"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/contexts/app-context"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, X } from "lucide-react"
import type { Criterion } from "@/lib/types"

interface CreateJobDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateJobDialog({ open, onOpenChange }: CreateJobDialogProps) {
  const { createJob } = useApp()
  const router = useRouter()

  const [formData, setFormData] = useState({
    title: "",
    department: "",
  })

  const [criteria, setCriteria] = useState<Omit<Criterion, "id">[]>([
    { name: "Pengalaman Kerja", type: "benefit" },
    { name: "Kemampuan Teknis", type: "benefit" },
    { name: "Soft Skills", type: "benefit" },
  ])

  const [newCriterion, setNewCriterion] = useState({
    name: "",
    type: "benefit" as "benefit" | "cost",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.department || criteria.length === 0) {
      return
    }

    const criteriaWithIds: Criterion[] = criteria.map((criterion, index) => ({
      ...criterion,
      id: `crit-${Date.now()}-${index}`,
    }))

    const weights = criteriaWithIds.reduce(
      (acc, criterion) => {
        acc[criterion.id] = 1 / criteriaWithIds.length // Equal weights initially
        return acc
      },
      {} as Record<string, number>,
    )

    const jobId = createJob({
      title: formData.title,
      department: formData.department,
      criteria: criteriaWithIds,
      weights,
      status: "active",
    })

    // Reset form
    setFormData({ title: "", department: "" })
    setCriteria([
      { name: "Pengalaman Kerja", type: "benefit" },
      { name: "Kemampuan Teknis", type: "benefit" },
      { name: "Soft Skills", type: "benefit" },
    ])
    setNewCriterion({ name: "", type: "benefit" })

    onOpenChange(false)
    router.push(`/jobs/${jobId}`)
  }

  const addCriterion = () => {
    if (newCriterion.name.trim()) {
      setCriteria([...criteria, { ...newCriterion }])
      setNewCriterion({ name: "", type: "benefit" })
    }
  }

  const removeCriterion = (index: number) => {
    setCriteria(criteria.filter((_, i) => i !== index))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
        <DialogHeader>
          <DialogTitle>Buat Lowongan Baru</DialogTitle>
          <DialogDescription>Isi detail lowongan dan tentukan kriteria penilaian kandidat</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Judul Lowongan</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Senior Frontend Developer"
                required
              />
            </div>

            <div>
              <Label htmlFor="department">Departemen</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Engineering"
                required
              />
            </div>
          </div>

          {/* Criteria Section */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold">Kriteria Penilaian</Label>
              <p className="text-sm text-muted-foreground">
                Tentukan kriteria yang akan digunakan untuk menilai kandidat
              </p>
            </div>

            {/* Existing Criteria */}
            <div className="space-y-2">
              {criteria.map((criterion, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium">{criterion.name}</span>
                    <Badge variant={criterion.type === "benefit" ? "default" : "secondary"}>
                      {criterion.type === "benefit" ? "Benefit" : "Cost"}
                    </Badge>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeCriterion(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add New Criterion */}
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <Input
                value={newCriterion.name}
                onChange={(e) => setNewCriterion({ ...newCriterion, name: e.target.value })}
                placeholder="Nama kriteria baru"
                className="flex-1"
              />
              <Select
                value={newCriterion.type}
                onValueChange={(value: "benefit" | "cost") => setNewCriterion({ ...newCriterion, type: value })}
              >
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="benefit">Benefit</SelectItem>
                  <SelectItem value="cost">Cost</SelectItem>
                </SelectContent>
              </Select>
              <Button type="button" onClick={addCriterion} size="icon" className="w-full sm:w-auto">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              <strong>Benefit:</strong> Semakin tinggi nilai semakin baik (e.g. Pengalaman, Skill)
              <br />
              <strong>Cost:</strong> Semakin rendah nilai semakin baik (e.g. Expected Salary)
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
              disabled={!formData.title || !formData.department || criteria.length === 0}
            >
              Buat Lowongan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
