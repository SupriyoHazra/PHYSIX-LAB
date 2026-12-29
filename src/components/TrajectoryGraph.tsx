
interface TrajectoryGraphProps {
  velocity: number
  angle: number
  gravity: number
  progress: number
}

function TrajectoryGraph({
  velocity,
  angle,
  gravity,
  progress,
}: TrajectoryGraphProps) {
  const radians = (angle * Math.PI) / 180

  const vx = velocity * Math.cos(radians)
  const vy = velocity * Math.sin(radians)

  const flightTime = (2 * vy) / gravity
  const range = vx * flightTime
  const maxHeight = (vy * vy) / (2 * gravity)

  const currentTime = (progress / 100) * flightTime
  const currentX = vx * currentTime

  const currentY = Math.max(
    0,
    vy * currentTime - 0.5 * gravity * currentTime ** 2,
  )

  // SVG GRAPH DIMENSIONS
  const width = 800
  const height = 380

  const left = 75
  const right = 35
  const top = 35
  const bottom = 65

  const plotWidth = width - left - right
  const plotHeight = height - top - bottom

  const maxX = Math.max(range * 1.1, 1)
  const maxY = Math.max(maxHeight * 1.2, 1)

  // CONVERT PHYSICS COORDINATES TO SVG COORDINATES
  const toSvgX = (x: number) =>
    left + (x / maxX) * plotWidth

  const toSvgY = (y: number) =>
    top + plotHeight - (y / maxY) * plotHeight

  // GENERATE PROJECTILE TRAJECTORY
  const points = Array.from({ length: 101 }, (_, index) => {
    const time = (index / 100) * flightTime

    const x = vx * time
    const y = Math.max(
      0,
      vy * time - 0.5 * gravity * time ** 2,
    )

    return `${index === 0 ? 'M' : 'L'} ${toSvgX(x)} ${toSvgY(y)}`
  }).join(' ')

  const apexX = range / 2
  const apexY = maxHeight

  // GRID LINES
  const gridLines = 5

  return (
    <section className="simulation-panel trajectory-panel">

      <div className="panel-heading">
        <div>
          <span>SCIENTIFIC TRAJECTORY ANALYSIS</span>
        </div>

        <span className="live-label">LIVE X-Y PLOT</span>
      </div>

      <div className="trajectory-chart">

        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height="100%"
          role="img"
          aria-label="Projectile trajectory graph showing height against horizontal distance"
        >

          <defs>
            <linearGradient
              id="trajectory-gradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#38f58a" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#38f58a" stopOpacity="0" />
            </linearGradient>

            <filter id="trajectory-glow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* BACKGROUND */}
          <rect
            x={left}
            y={top}
            width={plotWidth}
            height={plotHeight}
            fill="#07130c"
            rx="5"
          />

          {/* GRID */}
          {Array.from({ length: gridLines + 1 }, (_, index) => {
            const x = left + (index / gridLines) * plotWidth
            const y = top + (index / gridLines) * plotHeight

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
                  {(maxX * index / gridLines).toFixed(1)}
                </text>

                <text
                  x={left - 12}
                  y={y + 4}
                  textAnchor="end"
                  fill="#9bb6a5"
                  fontSize="11"
                >
                  {(maxY * (gridLines - index) / gridLines).toFixed(1)}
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
            HORIZONTAL DISTANCE (m)
          </text>

          <text
            x="17"
            y={top + plotHeight / 2}
            fill="#9bb6a5"
            textAnchor="middle"
            fontSize="12"
            transform={`rotate(-90 17 ${top + plotHeight / 2})`}
          >
            HEIGHT (m)
          </text>

          {/* TRAJECTORY AREA */}
          <path
            d={`${points} L ${toSvgX(range)} ${toSvgY(0)} L ${toSvgX(0)} ${toSvgY(0)} Z`}
            fill="url(#trajectory-gradient)"
          />

          {/* TRAJECTORY CURVE */}
          <path
            d={points}
            fill="none"
            stroke="#38f58a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#trajectory-glow)"
          />

          {/* APEX MARKER */}
          <circle
            cx={toSvgX(apexX)}
            cy={toSvgY(apexY)}
            r="6"
            fill="#f5d76e"
            stroke="#ffffff"
            strokeWidth="2"
          />

          <text
            x={toSvgX(apexX)}
            y={toSvgY(apexY) - 16}
            fill="#f5d76e"
            fontSize="12"
            textAnchor="middle"
            fontWeight="bold"
          >
            APEX
          </text>

          {/* CURRENT PROJECTILE POSITION */}
          <circle
            cx={toSvgX(currentX)}
            cy={toSvgY(currentY)}
            r="7"
            fill="#ffffff"
            stroke="#38f58a"
            strokeWidth="3"
          />

          {/* CURRENT POSITION GUIDE */}
          <line
            x1={toSvgX(currentX)}
            y1={toSvgY(currentY)}
            x2={toSvgX(currentX)}
            y2={toSvgY(0)}
            stroke="#8fffc0"
            strokeDasharray="4 5"
            opacity="0.6"
          />

        </svg>

      </div>

      {/* SCIENTIFIC SUMMARY */}
      <div className="trajectory-summary">
        <span>APEX: {maxHeight.toFixed(2)} m</span>
        <span>RANGE: {range.toFixed(2)} m</span>
        <span>CURRENT X: {currentX.toFixed(2)} m</span>
      </div>

    </section>
  )
}

export default TrajectoryGraph
