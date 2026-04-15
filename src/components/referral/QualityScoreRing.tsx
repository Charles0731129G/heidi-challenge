import { getScoreRingColor, getScoreLabel, getScoreColor } from '@/lib/qualityScore'
import { cn } from '@/lib/utils'

interface Props {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  /** When true, the ring animates from 0 to the score value via CSS transition */
  animated?: boolean
  className?: string
}

const sizes = {
  sm: { dim: 40, stroke: 4, fontSize: 11, labelSize: 0 },
  md: { dim: 64, stroke: 5, fontSize: 16, labelSize: 9 },
  lg: { dim: 100, stroke: 6, fontSize: 24, labelSize: 11 },
}

export function QualityScoreRing({ score, size = 'md', showLabel = false, animated = false, className }: Props) {
  const { dim, stroke, fontSize, labelSize } = sizes[size]
  const radius = (dim - stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (circumference * Math.min(score, 100)) / 100
  const color = getScoreRingColor(score)

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <svg
        width={dim}
        height={dim}
        viewBox={`0 0 ${dim} ${dim}`}
        role="img"
        aria-label={`Quality score: ${score} out of 100 — ${getScoreLabel(score)}`}
      >
        {/* Background track */}
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={stroke}
        />
        {/* Score arc */}
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animated ? offset : circumference}
          className={animated ? 'score-ring-track' : undefined}
          style={!animated ? { strokeDashoffset: offset } : undefined}
          transform={`rotate(-90 ${dim / 2} ${dim / 2})`}
        />
        {/* Score number */}
        <text
          x={dim / 2}
          y={dim / 2 + fontSize / 3}
          textAnchor="middle"
          fill={color}
          fontSize={fontSize}
          fontWeight="700"
        >
          {score}
        </text>
      </svg>
      {showLabel && labelSize > 0 && (
        <span className={cn('font-semibold', getScoreColor(score))} style={{ fontSize: `${labelSize}px` }}>
          {getScoreLabel(score)}
        </span>
      )}
    </div>
  )
}
