
import { useState } from 'react'

interface TrajectoryGraphProps {
  velocity: number
  angle: number
  gravity: number
  progress: number
}

type GraphMode = 'trajectory' | 'position' | 'velocity' | 'acceleration'

interface DataPoint {
  time: number
  x: number
  y: number
  vx: number
  vy: number
  ax: number
  ay: number
}

const GRAPH_MODES: { id: GraphMode; label: string }[] = [
  { id: 'trajectory', label: 'Trajectory' },
  { id: 'position', label: 'Position' },
  { id: 'velocity', label: 'Velocity' },
  { id: 'acceleration', label: 'Acceleration' },
]

function TrajectoryGraph({
  velocity,
  angle,
  gravity,
  progress,
}: TrajectoryGraphProps) {
  const [mode, setMode] = useState<GraphMode>('trajectory')

  const radians = (angle * Math.PI) / 180
  const vx0 = velocity * Math.cos(radians)
  const vy0 = velocity * Math.sin(radians)

  const safeGravity = Math.max(gravity, 0.000001)
  const flightTime = Math.max((2 * vy0) / safeGravity, 0)
  const range = vx0 * flightTime
  const maxHeight = (vy0 * vy0) / (2 * safeGravity)

  const currentTime =
    (Math.min(100, Math.max(0, progress)) / 100) * flightTime

  const generatePoint = (time: number): DataPoint => ({
    time,
    x: vx0 * time,
    y: Math.max(0, vy0 * time - 0.5 * safeGravity * time ** 2),
    vx: vx0,
    vy: vy0 - safeGravity * time,
    ax: 0,
    ay: -safeGravity,
  })

  const samples = Array.from({ length: 101 }, (_, index) =>
    generatePoint((index / 100) * flightTime),
  )

  const current = generatePoint(currentTime)

  const width = 800
  const height = 380
  const left = 78
  const right = 30
  const top = 32
  const bottom = 65

  const plotWidth = width - left - right
  const plotHeight = height - top - bottom

  let xValues: number[] = []
  let primaryValues: number[] = []
  let secondaryValues: number[] = []
  let primaryLabel = ''
  let secondaryLabel = ''
  let xLabel = ''
  let primaryUnit = ''

  if (mode === 'trajectory') {
    xValues = samples.map((point) => point.x)
    primaryValues = samples.map((point) => point.y)
    xLabel = 'HORIZONTAL DISTANCE (m)'
    primaryLabel = 'HEIGHT'
    primaryUnit = 'm'
  } else if (mode === 'position') {
    xValues = samples.map((point) => point.time)
    primaryValues = samples.map((point) => point.x)
    secondaryValues = samples.map((point) => point.y)
    xLabel = 'TIME (s)'
    primaryLabel = 'HORIZONTAL POSITION'
    secondaryLabel = 'VERTICAL POSITION'
    primaryUnit = 'm'
  } else if (mode === 'velocity') {
    xValues = samples.map((point) => point.time)
    primaryValues = samples.map((point) => point.vx)
    secondaryValues = samples.map((point) => point.vy)
    xLabel = 'TIME (s)'
    primaryLabel = 'HORIZONTAL VELOCITY'
    secondaryLabel = 'VERTICAL VELOCITY'
    primaryUnit = 'm/s'
  } else {
    xValues = samples.map((point) => point.time)
    primaryValues = samples.map((point) => point.ax)
    secondaryValues = samples.map((point) => point.ay)
    xLabel = 'TIME (s)'
    primaryLabel = 'HORIZONTAL ACCELERATION'
    secondaryLabel = 'VERTICAL ACCELERATION'
    primaryUnit = 'm/s²'
  }

  const allYValues = [...primaryValues, ...secondaryValues]

  let minY = Math.min(0, ...allYValues)
  let maxY = Math.max(0, ...allYValues)

  if (mode === 'trajectory') {
    minY = 0
  }

  if (maxY === minY) {
    maxY = minY + 1
  }

  const yPadding = (maxY - minY) * 0.12 || 1

  minY -= mode === 'trajectory' ? 0 : yPadding
  maxY += yPadding

  const maxX = Math.max(...xValues, 0.001)

  const toSvgX = (value: number) =>
    left + (value / maxX) * plotWidth

  const toSvgY = (value: number) =>
    top + plotHeight -
    ((value - minY) / (maxY - minY)) * plotHeight

  const createPath = (values: number[]) =>
    values
      .map((value, index) => {
        const x = toSvgX(xValues[index])
        const y = toSvgY(value)

        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
      })
      .join(' ')

  const primaryPath = createPath(primaryValues)

  const secondaryPath = secondaryValues.length
    ? createPath(secondaryValues)
    : ''

  const currentX =
    mode === 'trajectory' ? current.x : currentTime

  const currentPrimary =
    mode === 'trajectory'
      ? current.y
      : mode === 'position'
        ? current.x
        : mode === 'velocity'
          ? current.vx
          : current.ax

  const currentSecondary =
    mode === 'position'
      ? current.y
      : mode === 'velocity'
        ? current.vy
        : current.ay

  const formatValue = (value: number) =>
    Math.abs(value) < 0.0001 ? '0.00' : value.toFixed(2)

  return (
    <section className="simulation-panel trajectory-panel">

      <div className="panel-heading">
        <div>
          <span>SCIENTIFIC DATA VISUALIZATION</span>
        </div>

        <span className="live-label">LIVE ANALYSIS</span>
      </div>

      <div className="scientific-graph-controls">
        {GRAPH_MODES.map((graph) => (
          <button
            key={graph.id}
            type="button"
            className={`graph-mode-button ${
              mode === graph.id ? 'active' : ''
            }`}
            onClick={() => setMode(graph.id)}
            aria-pressed={mode === graph.id}
          >
            {graph.label}
          </button>
        ))}
      </div>

      <div className="trajectory-chart">

        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height="100%"
          role="img"
          aria-label={`${mode} scientific graph for projectile motion`}
        >

          <defs>
            <linearGradient
              id="trajectory-gradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#38f58a" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#38f58a" stopOpacity="0" />
            </linearGradient>

            <filter id="trajectory-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* GRAPH BACKGROUND */}
          <rect
            x={left}
            y={top}
            width={plotWidth}
            height={plotHeight}
            fill="#07130c"
            rx="5"
          />

          {/* SCIENTIFIC GRID */}
          {Array.from({ length: 6 }, (_, index) => {
            const x = left + (index / 5) * plotWidth
            const y = top + (index / 5) * plotHeight
            const yValue = maxY - (index / 5) * (maxY - minY)

            return (
              <g key={index}>
                <line
                  x1={x}
                  y1={top}
                  x2={x}
                  y2={top + plotHeight}
                  stroke="#234332"
                  strokeDasharray="4 6"
                />

                <line
                  x1={left}
                  y1={y}
                  x2={left + plotWidth}
                  y2={y}
                  stroke="#234332"
                  strokeDasharray="4 6"
                />

                <text
                  x={x}
                  y={top + plotHeight + 20}
                  textAnchor="middle"
                  fill="#9bb6a5"
                  fontSize="11"
                >
                  {formatValue((maxX * index) / 5)}
                </text>

                <text
                  x={left - 12}
                  y={y + 4}
                  textAnchor="end"
                  fill="#9bb6a5"
                  fontSize="11"
                >
                  {formatValue(yValue)}
                </text>
              </g>
            )
          })}

          {/* AXES */}
          <line
            x1={left}
            y1={top + plotHeight}
            x2={left + plotWidth}
            y2={top + plotHeight}
            stroke="#5c9271"
            strokeWidth="1.5"
          />

          <line
            x1={left}
            y1={top}
            x2={left}
            y2={top + plotHeight}
            stroke="#5c9271"
            strokeWidth="1.5"
          />

          {/* AXIS LABELS */}
          <text
            x={left + plotWidth / 2}
            y={height - 10}
            fill="#9bb6a5"
            textAnchor="middle"
            fontSize="12"
          >
            {xLabel}
          </text>

          <text
            x="17"
            y={top + plotHeight / 2}
            fill="#9bb6a5"
            textAnchor="middle"
            fontSize="11"
            transform={`rotate(-90 17 ${top + plotHeight / 2})`}
          >
            {mode === 'trajectory'
              ? 'HEIGHT (m)'
              : `${primaryLabel} (${primaryUnit})`}
          </text>

          {/* ZERO REFERENCE LINE */}
          {minY < 0 && maxY > 0 && (
            <line
              x1={left}
              y1={toSvgY(0)}
              x2={left + plotWidth}
              y2={toSvgY(0)}
              stroke="#668d75"
              strokeDasharray="5 5"
              opacity="0.7"
            />
          )}

          {/* TRAJECTORY AREA */}
          {mode === 'trajectory' && (
            <path
              d={`${primaryPath} L ${toSvgX(range)} ${toSvgY(0)} L ${toSvgX(0)} ${toSvgY(0)} Z`}
              fill="url(#trajectory-gradient)"
            />
          )}

          {/* PRIMARY DATA SERIES */}
          <path
            d={primaryPath}
            fill="none"
            stroke="#38f58a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#trajectory-glow)"
          />

          {/* SECONDARY DATA SERIES */}
          {secondaryPath && (
            <path
              d={secondaryPath}
              fill="none"
              stroke="#55baff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* CURRENT POSITION GUIDE */}
          <line
            x1={toSvgX(currentX)}
            y1={top}
            x2={toSvgX(currentX)}
            y2={top + plotHeight}
            stroke="#d8ffe7"
            strokeDasharray="4 5"
            opacity="0.45"
          />

          {/* CURRENT PRIMARY MARKER */}
          <circle
            cx={toSvgX(currentX)}
            cy={toSvgY(currentPrimary)}
            r="6"
            fill="#ffffff"
            stroke="#38f58a"
            strokeWidth="3"
          />

          {/* CURRENT SECONDARY MARKER */}
          {secondaryValues.length > 0 && (
            <circle
              cx={toSvgX(currentX)}
              cy={toSvgY(currentSecondary)}
              r="5"
              fill="#ffffff"
              stroke="#55baff"
              strokeWidth="2.5"
            />
          )}

          {/* APEX MARKER */}
          {mode === 'trajectory' && (
            <>
              <circle
                cx={toSvgX(range / 2)}
                cy={toSvgY(maxHeight)}
                r="6"
                fill="#f5d76e"
                stroke="#ffffff"
                strokeWidth="2"
              />

              <text
                x={toSvgX(range / 2)}
                y={toSvgY(maxHeight) - 15}
                fill="#f5d76e"
                fontSize="12"
                textAnchor="middle"
                fontWeight="bold"
              >
                APEX
              </text>
            </>
          )}

        </svg>

      </div>

      {/* GRAPH LEGEND */}
      <div className="scientific-graph-legend">
        <span>
          <i className="legend-dot primary" />
          {primaryLabel}
        </span>

        {secondaryLabel && (
          <span>
            <i className="legend-dot secondary" />
            {secondaryLabel}
          </span>
        )}
      </div>

      {/* LIVE SCIENTIFIC DATA */}
      <div className="trajectory-summary">

        <span>
          TIME: {currentTime.toFixed(2)} s
        </span>

        {mode === 'trajectory' && (
          <>
            <span>APEX: {maxHeight.toFixed(2)} m</span>
            <span>RANGE: {range.toFixed(2)} m</span>
            <span>CURRENT X: {current.x.toFixed(2)} m</span>
          </>
        )}

        {mode === 'position' && (
          <>
            <span>X: {current.x.toFixed(2)} m</span>
            <span>Y: {current.y.toFixed(2)} m</span>
          </>
        )}

        {mode === 'velocity' && (
          <>
            <span>Vx: {current.vx.toFixed(2)} m/s</span>
            <span>Vy: {current.vy.toFixed(2)} m/s</span>
            <span>
              SPEED: {Math.hypot(current.vx, current.vy).toFixed(2)} m/s
            </span>
          </>
        )}

        {mode === 'acceleration' && (
          <>
            <span>Ax: {current.ax.toFixed(2)} m/s²</span>
            <span>Ay: {current.ay.toFixed(2)} m/s²</span>
          </>
        )}

      </div>

    </section>
  )
}

export default TrajectoryGraph
