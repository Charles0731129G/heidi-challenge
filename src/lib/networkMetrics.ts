import type { Referral } from '@/types'

const STATUS_ORDER = ['draft', 'sent', 'viewed', 'booked', 'confirmed', 'completed', 'feedback_sent']

// Demo comparison benchmarks (would be computed from real data in production)
const NETWORK_AVG_BOOKING_RATE = 71
const NETWORK_AVG_FEEDBACK_RATE = 34

function isAtLeast(status: string, target: string): boolean {
  return STATUS_ORDER.indexOf(status) >= STATUS_ORDER.indexOf(target)
}

export function getReferringMetrics(referrals: Referral[], referringPracId: string) {
  const mine = referrals.filter((r) => r.referringPractitionerId === referringPracId)
  const uniqueReceivers = [...new Set(mine.map((r) => r.receivingPractitionerId))]
  const booked = mine.filter((r) => isAtLeast(r.status, 'booked')).length
  const avgBookingRate = mine.length > 0 ? Math.round((booked / mine.length) * 100) : 0

  return {
    totalReferrals: mine.length,
    networkSize: uniqueReceivers.length,
    practitioners: uniqueReceivers,
    avgBookingRate,
    networkAvgBookingRate: NETWORK_AVG_BOOKING_RATE,
  }
}

export function getReceivingMetrics(referrals: Referral[], receivingPracId: string) {
  const mine = referrals.filter((r) => r.receivingPractitionerId === receivingPracId)
  const uniqueReferrers = [...new Set(mine.map((r) => r.referringPractitionerId))]
  const completed = mine.filter((r) => isAtLeast(r.status, 'completed'))
  const withFeedback = completed.filter((r) => r.feedbackToReferrer)
  const feedbackRate = completed.length > 0 ? Math.round((withFeedback.length / completed.length) * 100) : 0
  const pendingFeedback = completed.length - withFeedback.length

  return {
    referralsThisMonth: mine.length,
    uniqueReferrers: uniqueReferrers.length,
    feedbackRate,
    pendingFeedback,
    avgFeedbackRate: NETWORK_AVG_FEEDBACK_RATE,
  }
}
