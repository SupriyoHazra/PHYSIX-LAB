
import { useEffect, useState } from 'react'
import {
  Activity,
  RotateCcw,
  Play,
  Pause,
  Gauge,
  Move3D,
  FileSpreadsheet,
  FileText,
  Save,
} from 'lucide-react'

import ProjectileScene from './ProjectileScene'
import TrajectoryGraph from './TrajectoryGraph'
import ExperimentHistory from './ExperimentHistory'
import ExperimentComparison from './ExperimentComparison'

import {
  exportExperimentCSV,
  exportExperimentPDF,
} from '../utils/experimentExport'

import {
  getSavedExperiments,
  saveExperiment,
  deleteExperiment,
  type SavedExperiment,
} from '../utils/experimentStorage'

function ProjectileSimulation() {
  const [velocity, setVelocity] = useState(30)
  const [angle, setAngle] = useState(45)
  const [gravity, setGravity] = useState(9.81)
  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)

  // SAVED EXPERIMENT HISTORY
  const [savedExperiments, setSavedExperiments] = useState<SavedExperiment[]>(
    () => getSavedExperiments(),
  )

  // INITIAL VELOCITY COMPONENTS
  const radians = (angle * Math.PI) / 180
  const vx = velocity * Math.cos(radians)
  const vy = velocity * Math.sin(radians)

  // TOTAL FLIGHT CHARACTERISTICS
  const flightTime = (2 * vy) / gravity
  const maxHeight = (vy * vy) / (2 * gravity)
  const range = vx * flightTime

  // CURRENT SIMULATION STATE
  const currentTime = (progress / 100) * flightTime
  const currentX = vx * currentTime

  const currentY = Math.max(
    0,
    vy * currentTime - 0.5 * gravity * currentTime ** 2,
  )

  // LIVE PHYSICS TELEMETRY
  const currentVx = vx
  const currentVy = vy - gravity * currentTime

  const currentSpeed = Math.sqrt(
    currentVx ** 2 + currentVy ** 2,
  )

  const currentAccelerationX = 0
  const currentAccelerationY = -gravity

  // EXPERIMENT DATA FOR EXPORT
  const experimentData = {
    velocity,
    angle,
    gravity,
    progress,
  }

  // SAVE CURRENT EXPERIMENT
  const handleSaveExperiment = () => {
    const experimentName = window.prompt(
      'Enter a name for this experiment:',
      `Projectile Experiment ${savedExperiments.length + 1}`,
    )

    if (!experimentName || !experimentName.trim()) {
      return
    }

    const newExperiment: SavedExperiment = {
      id: crypto.randomUUID(),
      name: experimentName.trim(),
      createdAt: new Date().toISOString(),
      velocity,
      angle,
      gravity,
      progress,
      speed,
    }

    try {
      const updatedExperiments = saveExperiment(newExperiment)
      setSavedExperiments(updatedExperiments)

      window.alert('Experiment saved successfully!')
    } catch (error) {
      console.error('Unable to save experiment:', error)
      window.alert('Unable to save experiment. Please try again.')
    }
  }

  // LOAD SAVED EXPERIMENT
  const handleLoadExperiment = (experiment: SavedExperiment) => {
    setRunning(false)

    setVelocity(experiment.velocity)
    setAngle(experiment.angle)
    setGravity(experiment.gravity)
    setSpeed(experiment.speed)
    setProgress(experiment.progress)

    window.alert(
      `Experiment "${experiment.name}" loaded successfully!`,
    )
  }

  // DELETE SAVED EXPERIMENT
  const handleDeleteExperiment = (id: string) => {
    try {
      const updatedExperiments = deleteExperiment(id)
      setSavedExperiments(updatedExperiments)
    } catch (error) {
      console.error('Unable to delete experiment:', error)
      window.alert('Unable to delete experiment.')
    }
  }

  // EXPORT CSV
  const handleExportCSV = () => {
    exportExperimentCSV(experimentData)
  }

  // EXPORT PDF
  const handleExportPDF = () => {
    exportExperimentPDF(experimentData)
  }

  // ANIMATION ENGINE
  useEffect(() => {
    if (!running) return

    let frameId = 0
    let previousTime: number | null = null

    const animate = (timestamp: number) => {
      if (previousTime === null) previousTime = timestamp

      const delta = timestamp - previousTime
      previousTime = timestamp

      setProgress((previous) => {
        const next =
          previous +
          (delta / (flightTime * 1000)) * 100 * speed

        if (next >= 100) {
          setRunning(false)
          return 100
        }

        return next
      })

      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frameId)
  }, [running, flightTime, speed])

  // RESET SIMULATION
  const resetSimulation = () => {
    setRunning(false)
    setProgress(0)
  }

  // UPDATE MODEL PARAMETERS
  const updateParameter = (
    setter: (value: number) => void,
    value: number,
  ) => {
    setter(value)
    setRunning(false)
    setProgress(0)
  }

  // PLAY / PAUSE
  const togglePlay = () => {
    if (running) {
      setRunning(false)
      return
    }

    if (progress >= 100) setProgress(0)

    setRunning(true)
  }

  return (
    <section className="projectile-lab">

      {/* SIMULATOR HEADER */}
      <div className="simulator-heading">
        <div>
          <div className="eyebrow">
            CLASSICAL MECHANICS / 3D SIMULATION 001
          </div>

          <h2>Projectile Motion</h2>

          <p>
            Explore two-dimensional motion through an immersive
            three-dimensional physics environment.
          </p>
        </div>

        <div className="simulation-status">
          <span />
          {running ? 'SIMULATION RUNNING' : 'ENGINE READY'}
        </div>
      </div>

      <div className="projectile-layout">

        {/* MAIN SIMULATION AREA */}
        <div className="simulation-main">

          {/* 3D ENVIRONMENT */}
          <div className="simulation-panel">

            <div className="panel-heading">
              <div>
                <Activity size={17} />
                <span>3D PHYSICS ENVIRONMENT</span>
              </div>

              <span className="live-label">
                WEBGL / THREE.JS
              </span>
            </div>

            <div
              style={{
                height: 'min(62vh, 560px)',
                minHeight: '360px',
                width: '100%',
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '12px',
                background: '#030a06',
              }}
            >
              <ProjectileScene
                velocity={velocity}
                angle={angle}
                gravity={gravity}
                progress={progress}
              />

              <div
                style={{
                  position: 'absolute',
                  top: 16,
                  left: 16,
                  pointerEvents: 'none',
                  color: '#8fffc0',
                  fontSize: 10,
                  letterSpacing: 2,
                }}
              >
                LIVE 3D TRAJECTORY
              </div>

              <div
                style={{
                  position: 'absolute',
                  right: 16,
                  bottom: 16,
                  pointerEvents: 'none',
                  color: '#8fffc0',
                  fontSize: 10,
                  letterSpacing: 1,
                }}
              >
                DRAG TO ROTATE · SCROLL TO ZOOM
              </div>
            </div>

            {/* SIMULATION CONTROLS */}
            <div className="simulation-controls">

              <button
                className="primary-button"
                onClick={togglePlay}
              >
                {running ? (
                  <Pause size={15} />
                ) : (
                  <Play size={15} />
                )}

                {running ? 'Pause' : 'Play'}
              </button>

              <button
                className="secondary-button"
                onClick={resetSimulation}
              >
                <RotateCcw size={15} />
                Reset
              </button>

              <div className="progress-control">
                <label htmlFor="progress">
                  SIMULATION TIME — {currentTime.toFixed(2)} s
                </label>

                <input
                  id="progress"
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={progress}
                  onChange={(event) => {
                    setProgress(Number(event.target.value))
                    setRunning(false)
                  }}
                />
              </div>
            </div>

            {/* PLAYBACK SPEED */}
            <div className="simulation-controls">
              <Gauge size={16} />

              <span>PLAYBACK SPEED</span>

              {[0.5, 1, 2, 4].map((value) => (
                <button
                  key={value}
                  className={
                    speed === value
                      ? 'primary-button'
                      : 'secondary-button'
                  }
                  onClick={() => setSpeed(value)}
                >
                  {value}x
                </button>
              ))}
            </div>

            {/* EXPERIMENT SAVE AND EXPORT */}
            <div className="simulation-controls export-controls">

              <button
                className="primary-button"
                onClick={handleSaveExperiment}
                title="Save current experiment configuration"
              >
                <Save size={16} />
                Save Experiment
              </button>

              <button
                className="secondary-button"
                onClick={handleExportCSV}
                title="Download experiment trajectory data as CSV"
              >
                <FileSpreadsheet size={16} />
                Export CSV
              </button>

              <button
                className="primary-button"
                onClick={handleExportPDF}
                title="Download the scientific experiment report as PDF"
              >
                <FileText size={16} />
                Download PDF Report
              </button>

            </div>

            {/* SAVED EXPERIMENT COUNTER */}
            <div className="simulation-controls">
              <Activity size={16} />

              <span>
                SAVED EXPERIMENTS: {savedExperiments.length}
              </span>
            </div>

          </div>

          {/* EXPERIMENT HISTORY */}
          <ExperimentHistory
            experiments={savedExperiments}
            onLoad={handleLoadExperiment}
            onDelete={handleDeleteExperiment}
          />
          <ExperimentComparison
             experiments={savedExperiments}
          />
          {/* OVERALL RESULTS */}
          <div className="results-grid">

            <div className="result-card">
              <small>HORIZONTAL RANGE</small>
              <strong>
                {range.toFixed(2)} <span>m</span>
              </strong>
            </div>

            <div className="result-card">
              <small>MAXIMUM HEIGHT</small>
              <strong>
                {maxHeight.toFixed(2)} <span>m</span>
              </strong>
            </div>

            <div className="result-card">
              <small>FLIGHT TIME</small>
              <strong>
                {flightTime.toFixed(2)} <span>s</span>
              </strong>
            </div>

          </div>

          {/* CURRENT POSITION */}
          <div className="results-grid">

            <div className="result-card">
              <small>CURRENT POSITION X</small>
              <strong>
                {currentX.toFixed(2)} <span>m</span>
              </strong>
            </div>

            <div className="result-card">
              <small>CURRENT POSITION Y</small>
              <strong>
                {currentY.toFixed(2)} <span>m</span>
              </strong>
            </div>

            <div className="result-card">
              <small>SIMULATION PROGRESS</small>
              <strong>
                {progress.toFixed(0)} <span>%</span>
              </strong>
            </div>

          </div>

          {/* SCIENTIFIC TRAJECTORY GRAPH */}
          <TrajectoryGraph
            velocity={velocity}
            angle={angle}
            gravity={gravity}
            progress={progress}
          />

          {/* LIVE SCIENTIFIC TELEMETRY */}
          <div className="simulation-panel">

            <div className="panel-heading">
              <div>
                <Activity size={17} />
                <span>LIVE SCIENTIFIC TELEMETRY</span>
              </div>

              <span className="live-label">
                REAL-TIME DATA
              </span>
            </div>

            <div className="results-grid">

              <div className="result-card">
                <small>
                  <Move3D size={13} /> HORIZONTAL VELOCITY
                </small>

                <strong>
                  {currentVx.toFixed(2)} <span>m/s</span>
                </strong>
              </div>

              <div className="result-card">
                <small>VERTICAL VELOCITY</small>

                <strong>
                  {currentVy.toFixed(2)} <span>m/s</span>
                </strong>
              </div>

              <div className="result-card">
                <small>RESULTANT SPEED</small>

                <strong>
                  {currentSpeed.toFixed(2)} <span>m/s</span>
                </strong>
              </div>

            </div>

            <div className="results-grid">

              <div className="result-card">
                <small>HORIZONTAL ACCELERATION</small>

                <strong>
                  {currentAccelerationX.toFixed(2)} <span>m/s²</span>
                </strong>
              </div>

              <div className="result-card">
                <small>VERTICAL ACCELERATION</small>

                <strong>
                  {currentAccelerationY.toFixed(2)} <span>m/s²</span>
                </strong>
              </div>

              <div className="result-card">
                <small>CURRENT TIME</small>

                <strong>
                  {currentTime.toFixed(2)} <span>s</span>
                </strong>
              </div>

            </div>
          </div>

        </div>

        {/* MODEL PARAMETERS */}
        <aside className="parameter-panel">

          <div className="parameter-heading">
            <h3>Model parameters</h3>
            <span>INPUTS</span>
          </div>

          {/* INITIAL VELOCITY */}
          <div className="parameter-control">

            <div className="parameter-label">
              <label htmlFor="velocity">
                Initial velocity
              </label>

              <strong>{velocity} m/s</strong>
            </div>

            <input
              id="velocity"
              type="range"
              min="1"
              max="100"
              value={velocity}
              onChange={(event) =>
                updateParameter(
                  setVelocity,
                  Number(event.target.value),
                )
              }
            />

            <div className="range-labels">
              <span>1 m/s</span>
              <span>100 m/s</span>
            </div>
          </div>

          {/* LAUNCH ANGLE */}
          <div className="parameter-control">

            <div className="parameter-label">
              <label htmlFor="angle">
                Launch angle
              </label>

              <strong>{angle}°</strong>
            </div>

            <input
              id="angle"
              type="range"
              min="1"
              max="89"
              value={angle}
              onChange={(event) =>
                updateParameter(
                  setAngle,
                  Number(event.target.value),
                )
              }
            />

            <div className="range-labels">
              <span>1°</span>
              <span>89°</span>
            </div>
          </div>

          {/* GRAVITY */}
          <div className="parameter-control">

            <div className="parameter-label">
              <label htmlFor="gravity">
                Gravity
              </label>

              <strong>{gravity.toFixed(2)} m/s²</strong>
            </div>

            <input
              id="gravity"
              type="range"
              min="1"
              max="25"
              step="0.01"
              value={gravity}
              onChange={(event) =>
                updateParameter(
                  setGravity,
                  Number(event.target.value),
                )
              }
            />

            <div className="range-labels">
              <span>1 m/s²</span>
              <span>25 m/s²</span>
            </div>
          </div>

          {/* PHYSICS EQUATIONS */}
          <div className="equation-card">

            <div className="eyebrow">
              PHYSICS MODEL
            </div>

            <p>Horizontal motion</p>
            <code>x = v₀ cos(θ) × t</code>

            <p>Vertical motion</p>
            <code>y = v₀ sin(θ)t − ½gt²</code>

            <p>Maximum height</p>
            <code>H = v₀² sin²(θ) / 2g</code>

            <p>Horizontal range</p>
            <code>R = v₀² sin(2θ) / g</code>

            <p>Vertical velocity</p>
            <code>vᵧ = v₀ sin(θ) − gt</code>

            <p>Resultant speed</p>
            <code>v = √(vₓ² + vᵧ²)</code>

          </div>

          {/* MODEL ASSUMPTIONS */}
          <div className="assumption-note">

            <strong>MODEL ASSUMPTIONS</strong>

            <p>
              Ideal projectile motion. Air resistance and Earth's
              curvature are neglected. Launch and landing heights
              are equal. Gravitational acceleration is constant.
            </p>

          </div>

        </aside>
      </div>
    </section>
  )
}

export default ProjectileSimulation
