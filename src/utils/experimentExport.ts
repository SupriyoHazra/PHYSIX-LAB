
import { jsPDF } from 'jspdf'

interface ExperimentData {
  velocity: number
  angle: number
  gravity: number
  progress: number
}

const REPORT_VERSION = '2.1'

function generateExperimentId() {
  return `EXP-${Date.now().toString(36).toUpperCase()}`
}

function calculateExperiment(data: ExperimentData) {
  const { velocity, angle, gravity, progress } = data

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

  return {
    vx,
    vy,
    flightTime,
    range,
    maxHeight,
    currentTime,
    currentX,
    currentY,
  }
}

function downloadFile(content: Blob, filename: string) {
  const url = URL.createObjectURL(content)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportExperimentCSV(data: ExperimentData) {
  const results = calculateExperiment(data)

  const headers = [
    'Time (s)',
    'Horizontal Distance (m)',
    'Height (m)',
    'Horizontal Velocity (m/s)',
    'Vertical Velocity (m/s)',
    'Resultant Speed (m/s)',
  ]

  const rows = Array.from({ length: 101 }, (_, index) => {
    const time = (index / 100) * results.flightTime
    const x = results.vx * time
    const y = Math.max(
      0,
      results.vy * time - 0.5 * data.gravity * time ** 2,
    )

    const verticalVelocity = results.vy - data.gravity * time
    const speed = Math.sqrt(
      results.vx ** 2 + verticalVelocity ** 2,
    )

    return [
      time.toFixed(4),
      x.toFixed(4),
      y.toFixed(4),
      results.vx.toFixed(4),
      verticalVelocity.toFixed(4),
      speed.toFixed(4),
    ].join(',')
  })

  const csvContent = [headers.join(','), ...rows].join('\n')

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;',
  })

  downloadFile(blob, 'PHYSIX-LAB-Projectile-Experiment.csv')
}

// Generate a scientific SVG trajectory graph.
function createTrajectorySVG(data: ExperimentData) {
  const results = calculateExperiment(data)

  const width = 1200
  const height = 600

  const left = 100
  const right = 50
  const top = 55
  const bottom = 90

  const plotWidth = width - left - right
  const plotHeight = height - top - bottom

  const maxX = Math.max(results.range * 1.1, 1)
  const maxY = Math.max(results.maxHeight * 1.2, 1)

  const toSvgX = (x: number) =>
    left + (x / maxX) * plotWidth

  const toSvgY = (y: number) =>
    top + plotHeight - (y / maxY) * plotHeight

  const points = Array.from({ length: 101 }, (_, index) => {
    const time = (index / 100) * results.flightTime

    const x = results.vx * time
    const y = Math.max(
      0,
      results.vy * time - 0.5 * data.gravity * time ** 2,
    )

    return `${index === 0 ? 'M' : 'L'} ${toSvgX(x)} ${toSvgY(y)}`
  }).join(' ')

  const gridLines = 5

  const grid = Array.from({ length: gridLines + 1 }, (_, index) => {
    const x = left + (index / gridLines) * plotWidth
    const y = top + (index / gridLines) * plotHeight

    const xValue = (maxX * index) / gridLines
    const yValue = (maxY * (gridLines - index)) / gridLines

    return `
      <line x1="${x}" y1="${top}" x2="${x}" y2="${top + plotHeight}"
        stroke="#234332" stroke-dasharray="5 7"/>

      <line x1="${left}" y1="${y}" x2="${left + plotWidth}" y2="${y}"
        stroke="#234332" stroke-dasharray="5 7"/>

      <text x="${x}" y="${top + plotHeight + 28}"
        text-anchor="middle" fill="#a7c4b2" font-size="17">
        ${xValue.toFixed(1)}
      </text>

      <text x="${left - 15}" y="${y + 6}"
        text-anchor="end" fill="#a7c4b2" font-size="17">
        ${yValue.toFixed(1)}
      </text>
    `
  }).join('')

  const apexX = toSvgX(results.range / 2)
  const apexY = toSvgY(results.maxHeight)

  const currentX = toSvgX(results.currentX)
  const currentY = toSvgY(results.currentY)

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="${width}" height="${height}"
      viewBox="0 0 ${width} ${height}">

      <defs>
        <linearGradient id="trajectoryFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38f58a" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#38f58a" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <rect width="${width}" height="${height}" fill="#07130c"/>

      <rect x="${left}" y="${top}"
        width="${plotWidth}" height="${plotHeight}"
        fill="#091b11" rx="8"/>

      ${grid}

      <line x1="${left}" y1="${top + plotHeight}"
        x2="${left + plotWidth}" y2="${top + plotHeight}"
        stroke="#8fffc0" stroke-width="2"/>

      <line x1="${left}" y1="${top}"
        x2="${left}" y2="${top + plotHeight}"
        stroke="#8fffc0" stroke-width="2"/>

      <text x="${left + plotWidth / 2}" y="${height - 20}"
        fill="#c5dfd0" text-anchor="middle" font-size="19">
        HORIZONTAL DISTANCE (m)
      </text>

      <text x="25" y="${top + plotHeight / 2}"
        fill="#c5dfd0" text-anchor="middle" font-size="19"
        transform="rotate(-90 25 ${top + plotHeight / 2})">
        HEIGHT (m)
      </text>

      <path
        d="${points} L ${toSvgX(results.range)} ${toSvgY(0)}
        L ${toSvgX(0)} ${toSvgY(0)} Z"
        fill="url(#trajectoryFill)"
      />

      <path d="${points}"
        fill="none" stroke="#38f58a"
        stroke-width="5" stroke-linecap="round"/>

      <circle cx="${apexX}" cy="${apexY}" r="9"
        fill="#f5d76e" stroke="#ffffff" stroke-width="2"/>

      <text x="${apexX}" y="${apexY - 20}"
        fill="#f5d76e" font-size="19"
        text-anchor="middle" font-weight="bold">
        APEX
      </text>

      <line x1="${currentX}" y1="${currentY}"
        x2="${currentX}" y2="${toSvgY(0)}"
        stroke="#8fffc0" stroke-dasharray="7 7" opacity="0.8"/>

      <circle cx="${currentX}" cy="${currentY}" r="10"
        fill="#ffffff" stroke="#38f58a" stroke-width="4"/>

      <text x="${left}" y="32"
        fill="#38f58a" font-size="20" font-weight="bold">
        PROJECTILE TRAJECTORY ANALYSIS
      </text>
    </svg>
  `
}

// Convert SVG into a PNG image for embedding in jsPDF.
function svgToPNG(svg: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svg], {
      type: 'image/svg+xml;charset=utf-8',
    })

    const url = URL.createObjectURL(svgBlob)
    const image = new Image()

    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')

        canvas.width = 2400
        canvas.height = 1200

        const context = canvas.getContext('2d')

        if (!context) {
          throw new Error('Could not create canvas context.')
        }

        context.fillStyle = '#07130c'
        context.fillRect(0, 0, canvas.width, canvas.height)

        context.drawImage(image, 0, 0, canvas.width, canvas.height)

        const pngData = canvas.toDataURL('image/png')

        URL.revokeObjectURL(url)
        resolve(pngData)
      } catch (error) {
        URL.revokeObjectURL(url)
        reject(error)
      }
    }

    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to render the trajectory graph.'))
    }

    image.src = url
  })
}

function addFooter(
  pdf: jsPDF,
  experimentId: string,
  pageNumber: number,
) {
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  pdf.setDrawColor(56, 245, 138)
  pdf.line(20, pageHeight - 20, pageWidth - 20, pageHeight - 20)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8)
  pdf.setTextColor(180, 200, 185)

  pdf.text('PHYSIX LAB | Scientific Simulation Platform', 20, pageHeight - 12)

  pdf.text(
    `ID: ${experimentId} | Page ${pageNumber} of 2`,
    pageWidth - 20,
    pageHeight - 12,
    { align: 'right' },
  )
}

export async function exportExperimentPDF(data: ExperimentData) {
  const results = calculateExperiment(data)

  const pdf = new jsPDF()
  const experimentId = generateExperimentId()
  const date = new Date().toLocaleString()

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  // PAGE 1: EXPERIMENT REPORT

  pdf.setFillColor(5, 20, 12)
  pdf.rect(0, 0, pageWidth, pageHeight, 'F')

  pdf.setTextColor(56, 245, 138)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(24)
  pdf.text('PHYSIX LAB', 20, 25)

  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(14)
  pdf.text('PROJECTILE MOTION EXPERIMENT REPORT', 20, 40)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(180, 200, 185)

  pdf.text(`Generated: ${date}`, 20, 52)
  pdf.text(`Experiment ID: ${experimentId}`, 20, 59)
  pdf.text(`Report Version: ${REPORT_VERSION}`, 20, 66)

  pdf.setDrawColor(56, 245, 138)
  pdf.line(20, 73, 190, 73)

  // PARAMETERS
  pdf.setTextColor(56, 245, 138)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(13)
  pdf.text('1. EXPERIMENT PARAMETERS', 20, 87)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(255, 255, 255)

  const parameters = [
    `Initial velocity: ${data.velocity.toFixed(2)} m/s`,
    `Launch angle: ${data.angle.toFixed(2)} degrees`,
    `Gravitational acceleration: ${data.gravity.toFixed(2)} m/s^2`,
    `Simulation progress: ${data.progress.toFixed(1)}%`,
  ]

  parameters.forEach((item, index) => {
    pdf.text(item, 25, 101 + index * 8)
  })

  // RESULTS
  pdf.setTextColor(56, 245, 138)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(13)
  pdf.text('2. CALCULATED RESULTS', 20, 145)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(255, 255, 255)

  const calculatedResults = [
    `Horizontal velocity: ${results.vx.toFixed(3)} m/s`,
    `Initial vertical velocity: ${results.vy.toFixed(3)} m/s`,
    `Maximum height: ${results.maxHeight.toFixed(3)} m`,
    `Horizontal range: ${results.range.toFixed(3)} m`,
    `Total flight time: ${results.flightTime.toFixed(3)} s`,
    `Current time: ${results.currentTime.toFixed(3)} s`,
    `Current horizontal position: ${results.currentX.toFixed(3)} m`,
    `Current vertical position: ${results.currentY.toFixed(3)} m`,
  ]

  calculatedResults.forEach((item, index) => {
    pdf.text(item, 25, 159 + index * 8)
  })

  // EQUATIONS
  pdf.setTextColor(56, 245, 138)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(13)
  pdf.text('3. GOVERNING EQUATIONS', 20, 235)

  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(9)

  const equations = [
    'Horizontal position: x = (u cos theta) t',
    'Vertical position: y = (u sin theta) t - 1/2 gt^2',
    'Maximum height: H = (u sin theta)^2 / 2g',
    'Horizontal range: R = u^2 sin(2 theta) / g',
    'Flight time: T = 2u sin(theta) / g',
  ]

  equations.forEach((item, index) => {
    pdf.text(item, 25, 247 + index * 6)
  })

  addFooter(pdf, experimentId, 1)

  // PAGE 2: TRAJECTORY GRAPH

  pdf.addPage()

  pdf.setFillColor(5, 20, 12)
  pdf.rect(0, 0, pageWidth, pageHeight, 'F')

  pdf.setTextColor(56, 245, 138)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(20)
  pdf.text('SCIENTIFIC TRAJECTORY ANALYSIS', 20, 27)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(180, 200, 185)
  pdf.text(`Experiment ID: ${experimentId}`, 20, 38)

  pdf.setDrawColor(56, 245, 138)
  pdf.line(20, 45, 190, 45)

  // Render and embed trajectory graph.
  const svg = createTrajectorySVG(data)
  const graphPNG = await svgToPNG(svg)

  pdf.addImage(
    graphPNG,
    'PNG',
    15,
    58,
    180,
    90,
  )

  // GRAPH SUMMARY
  pdf.setTextColor(56, 245, 138)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(13)
  pdf.text('4. TRAJECTORY SUMMARY', 20, 165)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(255, 255, 255)

  const summary = [
    `Maximum height (apex): ${results.maxHeight.toFixed(3)} m`,
    `Horizontal range: ${results.range.toFixed(3)} m`,
    `Total flight time: ${results.flightTime.toFixed(3)} s`,
    `Current horizontal position: ${results.currentX.toFixed(3)} m`,
    `Current vertical position: ${results.currentY.toFixed(3)} m`,
    `Current simulation time: ${results.currentTime.toFixed(3)} s`,
  ]

  summary.forEach((item, index) => {
    pdf.text(item, 25, 180 + index * 9)
  })

  // MODEL ASSUMPTIONS
pdf.setTextColor(56, 245, 138)
pdf.setFont('helvetica', 'bold')
pdf.setFontSize(13)
pdf.text('5. MODEL ASSUMPTIONS', 20, 235)

pdf.setFont('helvetica', 'normal')
pdf.setTextColor(255, 255, 255)
pdf.setFontSize(9)

const assumptions = [
  'Ideal projectile motion.',
  'Air resistance and wind effects are neglected.',
  'Gravitational acceleration is constant.',
  'Launch and landing heights are equal.',
  'Earth curvature and rotation are neglected.',
]

assumptions.forEach((item, index) => {
  pdf.text(`- ${item}`, 25, 248 + index * 5)
})
  addFooter(pdf, experimentId, 2)

  // PDF METADATA
  pdf.setProperties({
    title: `Projectile Motion Report - ${experimentId}`,
    subject: 'Scientific Projectile Motion Experiment',
    author: 'PHYSIX LAB',
    creator: 'PHYSIX LAB Scientific Simulation Platform',
  })

  pdf.save(`PHYSIX-LAB-${experimentId}-Report.pdf`)
}
