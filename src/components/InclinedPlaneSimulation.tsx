
import { useEffect, useState } from 'react'
import {
  Activity,
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Move3D,
} from 'lucide-react'

import InclinedPlaneScene from './InclinedPlaneScene'

export default function InclinedPlaneSimulation() {
  const [angle, setAngle] = useState(30)
  const [mass, setMass] = useState(5)
  const [friction, setFriction] = useState(0.2)
  const [gravity, setGravity] = useState(9.81)

  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)

  const rampLength = 10
  const radians = (angle * Math.PI) / 180

  const gravityAlongSlope = gravity * Math.sin(radians)
  const normalForce = mass * gravity * Math.cos(radians)
  const frictionForce = friction * normalForce

  // Static-friction threshold.
  const canSlide = Math.tan(radians) > friction

  const acceleration = canSlide
    ? gravityAlongSlope - friction * gravity * Math.cos(radians)
    : 0

  const finalTime = acceleration > 0
    ? Math.sqrt((2 * rampLength) / acceleration)
    : 0

  const displacement = Math.min(
    rampLength,
    0.5 * acceleration * elapsedTime * elapsedTime,
  )

  const velocity = acceleration * elapsedTime

  const actualDisplacement = running || progress > 0
    ? progress * rampLength
    : 0

  const actualSpeed = acceleration > 0
    ? Math.sqrt(2 * acceleration * actualDisplacement)
    : 0

  const handleReset = () => {
    setRunning(false)
    setProgress(0)
    setElapsedTime(0)
  }

  useEffect(() => {
    if (!running || !canSlide || finalTime <= 0) return

    let animationFrame = 0
    let previousTime = 0

    const animate = (timestamp: number) => {
      if (!previousTime) previousTime = timestamp

      const delta = Math.min(
        (timestamp - previousTime) / 1000,
        0.05,
      )

      previousTime = timestamp

      setElapsedTime((previous) => {
        const next = Math.min(previous + delta, finalTime)

        if (next >= finalTime) {
          setRunning(false)
        }

        return next
      })

      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(animationFrame)
  }, [running, canSlide, finalTime])

  useEffect(() => {
    if (finalTime > 0) {
      setProgress(Math.min(elapsedTime / finalTime, 1))
    } else {
      setProgress(0)
    }
  }, [elapsedTime, finalTime])

  const handlePlay = () => {
    if (!canSlide) return

    if (progress >= 1) {
      setElapsedTime(0)
      setProgress(0)
    }

    setRunning(true)
  }

  const format = (value: number) => value.toFixed(2)

  return (
    <div className="incline-lab">

      {/* Experiment heading */}
      <div className="incline-heading">
        <div>
          <div className="incline-eyebrow">
            CLASSICAL MECHANICS / EXPERIMENT 002
          </div>

          <h1>Inclined Plane Motion</h1>

          <p>
            Investigate motion, friction and force components
            on an inclined surface.
          </p>
        </div>

        <div className="incline-status">
          <span />
          {running ? 'SIMULATION RUNNING' : 'EXPERIMENT READY'}
        </div>
      </div>

      <div className="incline-layout">

        <main className="incline-main">

          {/* 3D environment and experiment controls */}
          <section className="incline-panel">

            <div className="incline-panel-heading">
              <div>
                <h2>3D Experimental Environment</h2>
                <p>Interactive inclined plane with live force vectors</p>
              </div>

              <Move3D size={20} />
            </div>

            {/* Dynamic 3D Free-Body Diagram */}
            <InclinedPlaneScene
              angle={angle}
              progress={progress}
              mass={mass}
              gravity={gravity}
              friction={friction}
            />

            {/* Experiment playback controls */}
            <div className="incline-playback">
              <button
                className="incline-primary-button"
                onClick={running ? () => setRunning(false) : handlePlay}
                disabled={!canSlide}
              >
                {running ? <Pause size={17} /> : <Play size={17} />}
                {running ? 'Pause' : 'Start Experiment'}
              </button>

              <button
                className="incline-secondary-button"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                Reset
              </button>
            </div>

            <div className="incline-progress">
              <div>
                <span>Ramp displacement</span>
                <strong>
                  {format(actualDisplacement)} m / {rampLength} m
                </strong>
              </div>

              <div className="incline-progress-track">
                <div
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
            </div>

            {!canSlide && (
              <div className="incline-warning">
                The block remains at rest because the available
                friction is sufficient to prevent sliding.
              </div>
            )}

          </section>

          {/* Live results */}
          <section className="incline-results">

            <div className="incline-result-card">
              <span>Acceleration</span>
              <strong>
                {format(acceleration)} <small>m/s²</small>
              </strong>
            </div>

            <div className="incline-result-card">
              <span>Velocity</span>
              <strong>
                {format(actualSpeed)} <small>m/s</small>
              </strong>
            </div>

            <div className="incline-result-card">
              <span>Normal force</span>
              <strong>
                {format(normalForce)} <small>N</small>
              </strong>
            </div>

            <div className="incline-result-card">
              <span>Friction force</span>
              <strong>
                {format(frictionForce)} <small>N</small>
              </strong>
            </div>

          </section>

          {/* Scientific equations */}
          <section className="incline-panel incline-equations">

            <h2>
              <Activity size={18} />
              Scientific Analysis
            </h2>

            <div className="incline-equation">
              <span>Acceleration along the plane</span>
              <strong>a = g(sin θ − μ cos θ)</strong>
              <p>{format(acceleration)} m/s²</p>
            </div>

            <div className="incline-equation">
              <span>Normal reaction</span>
              <strong>N = mg cos θ</strong>
              <p>{format(normalForce)} N</p>
            </div>

            <div className="incline-equation">
              <span>Friction force</span>
              <strong>F = μN</strong>
              <p>{format(frictionForce)} N</p>
            </div>

            <div className="incline-equation">
              <span>Time to reach bottom</span>
              <strong>t = √(2L/a)</strong>
              <p>
                {canSlide
                  ? `${format(finalTime)} seconds`
                  : 'No sliding'}
              </p>
            </div>

          </section>

        </main>

        {/* Experiment parameter controls */}
        <aside className="incline-parameter-panel">

          <div className="incline-parameter-heading">
            <Gauge size={19} />
            <h2>Experiment Parameters</h2>
          </div>

          {/* Inclination angle */}
          <div className="incline-control">
            <label>
              <span>Inclination angle (θ)</span>
              <strong>{angle}°</strong>
            </label>

            <input
              type="range"
              min="5"
              max="60"
              value={angle}
              onChange={(e) => {
                handleReset()
                setAngle(Number(e.target.value))
              }}
            />

            <div className="incline-range-labels">
              <span>5°</span>
              <span>60°</span>
            </div>
          </div>

          {/* Block mass */}
          <div className="incline-control">
            <label>
              <span>Block mass (m)</span>
              <strong>{mass} kg</strong>
            </label>

            <input
              type="range"
              min="1"
              max="50"
              step="1"
              value={mass}
              onChange={(e) => {
                handleReset()
                setMass(Number(e.target.value))
              }}
            />

            <div className="incline-range-labels">
              <span>1 kg</span>
              <span>50 kg</span>
            </div>
          </div>

          {/* Friction coefficient */}
          <div className="incline-control">
            <label>
              <span>Friction coefficient (μ)</span>
              <strong>{friction.toFixed(2)}</strong>
            </label>

            <input
              type="range"
              min="0"
              max="0.8"
              step="0.01"
              value={friction}
              onChange={(e) => {
                handleReset()
                setFriction(Number(e.target.value))
              }}
            />

            <div className="incline-range-labels">
              <span>0</span>
              <span>0.8</span>
            </div>
          </div>

          {/* Gravitational acceleration */}
          <div className="incline-control">
            <label>
              <span>Gravitational acceleration (g)</span>
              <strong>{gravity.toFixed(2)} m/s²</strong>
            </label>

            <input
              type="range"
              min="1"
              max="25"
              step="0.01"
              value={gravity}
              onChange={(e) => {
                handleReset()
                setGravity(Number(e.target.value))
              }}
            />

            <div className="incline-range-labels">
              <span>1 m/s²</span>
              <span>25 m/s²</span>
            </div>
          </div>

          {/* Live telemetry */}
          <div className="incline-live-data">
            <h3>Live Telemetry</h3>

            <div>
              <span>Elapsed time</span>
              <strong>{format(elapsedTime)} s</strong>
            </div>

            <div>
              <span>Displacement</span>
              <strong>{format(displacement)} m</strong>
            </div>

            <div>
              <span>Velocity</span>
              <strong>{format(velocity)} m/s</strong>
            </div>

            <div>
              <span>Gravity component</span>
              <strong>
                {format(mass * gravityAlongSlope)} N
              </strong>
            </div>
          </div>

          {/* Model assumptions */}
          <div className="incline-assumption">
            <strong>Model assumptions</strong>
            <p>
              Rigid block, straight fixed ramp, constant gravity,
              Coulomb friction and release from rest. The friction
              coefficient is used as the static threshold and,
              once sliding begins, as the kinetic coefficient.
            </p>
          </div>

        </aside>

      </div>
    </div>
  )
}
