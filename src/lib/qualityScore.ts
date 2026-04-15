interface ScoreInput {
  diagnosis: string
  history: string
  treatment: string
  goals: string
  requests: string
  patientMessage: string
}

interface FieldScore {
  field: string
  label: string
  maxPoints: number
  earned: number
}

interface QualityResult {
  total: number
  breakdown: FieldScore[]
}

function fieldScore(value: string, maxPoints: number, threshold: number): number {
  const len = value.trim().length
  if (len === 0) return 0
  if (len >= threshold) return maxPoints
  if (len >= threshold / 2) return Math.round(maxPoints * 0.5)
  return Math.round(maxPoints * 0.25)
}

export function calculateQualityScore(input: ScoreInput): QualityResult {
  const breakdown: FieldScore[] = [
    { field: 'diagnosis', label: 'Primary Diagnosis', maxPoints: 20, earned: fieldScore(input.diagnosis, 20, 10) },
    { field: 'history', label: 'Relevant History', maxPoints: 15, earned: fieldScore(input.history, 15, 20) },
    { field: 'treatment', label: 'Current Treatment', maxPoints: 15, earned: fieldScore(input.treatment, 15, 15) },
    { field: 'goals', label: 'Referral Goals', maxPoints: 15, earned: fieldScore(input.goals, 15, 15) },
    { field: 'requests', label: 'Specific Requests', maxPoints: 10, earned: fieldScore(input.requests, 10, 10) },
    { field: 'patientMessage', label: 'Personal Message', maxPoints: 25, earned: fieldScore(input.patientMessage, 25, 30) },
  ]
  const total = breakdown.reduce((sum, f) => sum + f.earned, 0)
  return { total, breakdown }
}

export function getScoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600'
  if (score >= 70) return 'text-green-500'
  if (score >= 40) return 'text-amber-500'
  return 'text-red-500'
}

export function getScoreRingColor(score: number): string {
  if (score >= 90) return '#059669'
  if (score >= 70) return '#22c55e'
  if (score >= 40) return '#f59e0b'
  return '#ef4444'
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 40) return 'Fair'
  return 'Needs Detail'
}
