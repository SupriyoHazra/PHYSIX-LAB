
import { jsPDF } from 'jspdf'

interface ExperimentData {
  velocity: number
  angle: number
  gravity: number
  progress: number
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

  URL.revokeObjectURL(url)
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

export function exportExperimentPDF(data: ExperimentData) {
  const results = calculateExperiment(data)
  const pdf = new jsPDF()

  const date = new Date().toLocaleString()

  pdf.setFillColor(5, 20, 12)
  pdf.rect(0, 0, 210, 297, 'F')

  pdf.setTextColor(56, 245, 138)
  pdf.setFontSize(22)
  pdf.text('PHYSIX LAB', 20, 25)

  pdf.setFontSize(15)
  pdf.setTextColor(255, 255, 255)
  pdf.text('PROJECTILE MOTION EXPERIMENT REPORT', 20, 40)

  pdf.setFontSize(10)
  pdf.setTextColor(180, 200, 185)
  pdf.text(`Generated: ${date}`, 20, 52)

  pdf.setDrawColor(56, 245, 138)
  pdf.line(20, 60, 190, 60)

  pdf.setTextColor(56, 245, 138)
  pdf.setFontSize(13)
  pdf.text('1. EXPERIMENT PARAMETERS', 20, 75)

  pdf.setFontSize(11)
  pdf.setTextColor(255, 255, 255)

  const parameters = [
    `Initial velocity: ${data.velocity.toFixed(2)} m/s`,
    `Launch angle: ${data.angle.toFixed(2)} degrees`,
    `Gravitational acceleration: ${data.gravity.toFixed(2)} m/s^2`,
    `Simulation progress: ${data.progress.toFixed(1)}%`,
  ]

  parameters.forEach((item, index) => {
    pdf.text(item, 25, 88 + index * 9)
  })

  pdf.setTextColor(56, 245, 138)
  pdf.setFontSize(13)
  pdf.text('2. CALCULATED RESULTS', 20, 135)

  pdf.setFontSize(11)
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
    pdf.text(item, 25, 148 + index * 8)
  })

  pdf.setTextColor(56, 245, 138)
  pdf.setFontSize(13)
  pdf.text('3. GOVERNING EQUATIONS', 20, 220)

  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(10)

  const equations = [
    'Horizontal position: x = (u cos theta) t',
    'Vertical position: y = (u sin theta) t - 1/2 gt^2',
    'Maximum height: H = (u sin theta)^2 / 2g',
    'Horizontal range: R = u^2 sin(2 theta) / g',
    'Flight time: T = 2u sin(theta) / g',
  ]

  equations.forEach((item, index) => {
    pdf.text(item, 25, 233 + index * 7)
  })

  pdf.setTextColor(56, 245, 138)
  pdf.setFontSize(13)
  pdf.text('4. MODEL ASSUMPTIONS', 20, 276)

  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(9)
  pdf.text(
    'Ideal projectile motion; no air resistance; constant gravity; equal launch and landing heights.',
    20,
    284,
    { maxWidth: 170 },
  )

  pdf.save('PHYSIX-LAB-Projectile-Experiment-Report.pdf')
}
