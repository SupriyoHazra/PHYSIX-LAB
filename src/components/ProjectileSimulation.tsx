
import { useEffect, useState } from 'react'
import {
  Activity,
  RotateCcw,
  Play,
  Pause,
  Gauge,
} from 'lucide-react'

import ProjectileScene from './ProjectileScene'

function ProjectileSimulation() {
  const [velocity, setVelocity] = useState(30)
  const [angle, setAngle] = useState(45)
  const [gravity, setGravity] = useState(9.81)
  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)

  const radians = (angle * Math.PI) / 180
  const vx = velocity * Math.cos(radians)
  const vy = velocity * Math.sin(radians)

  const flightTime = (2 * vy) / gravity
  const maxHeight = (vy * vy) / (2 * gravity)
  const range = vx * flightTime

  const currentTime = (progress / 100) * flightTime
  const currentX = vx * currentTime
  const currentY = Math.max(
    0,
    vy * currentTime - 0.5 * gravity * currentTime ** 2,
  )

  useEffect(() => {
    if (!running) return

    let frameId = 0
    let previousTime: number | null = null

    const animate = (timestamp: number) => {
      if (previousTime === null) previousTime = timestamp

      const delta = timestamp - previousTime
      previousTime = timestamp

      setProgress((previous) => {
        const next = previous + (delta / (flightTime * 1000)) * 100 * speed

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

  const resetSimulation = () => {
    setRunning(false)
    setProgress(0)
  }

  const updateParameter = (setter: (value: number) => void, value: number) => {
    setter(value)
    setRunning(false)
    setProgress(0)
  }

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
        <div className="simulation-main">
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

            <div className="simulation-controls">
              <button
                className="primary-button"
                onClick={togglePlay}
              >
                {running ? <Pause size={15} /> : <Play size={15} />}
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
          </div>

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

          <div className="results-grid">
            <div className="result-card">
              <small>CURRENT POSITION X</small>
              <strong>{currentX.toFixed(2)} <span>m</span></strong>
            </div>

            <div className="result-card">
              <small>CURRENT POSITION Y</small>
              <strong>{currentY.toFixed(2)} <span>m</span></strong>
            </div>

            <div className="result-card">
              <small>SIMULATION PROGRESS</small>
              <strong>{progress.toFixed(0)} <span>%</span></strong>
            </div>
          </div>
        </div>

        <aside className="parameter-panel">
          <div className="parameter-heading">
            <h3>Model parameters</h3>
            <span>INPUTS</span>
          </div>

          <div className="parameter-control">
            <div className="parameter-label">
              <label htmlFor="velocity">Initial velocity</label>
              <strong>{velocity} m/s</strong>
            </div>

            <input
              id="velocity"
              type="range"
              min="1"
              max="100"
              value={velocity}
              onChange={(event) =>
                updateParameter(setVelocity, Number(event.target.value))
              }
            />

            <div className="range-labels">
              <span>1 m/s</span>
              <span>100 m/s</span>
            </div>
          </div>

          <div className="parameter-control">
            <div className="parameter-label">
              <label htmlFor="angle">Launch angle</label>
              <strong>{angle}°</strong>
            </div>

            <input
              id="angle"
              type="range"
              min="1"
              max="89"
              value={angle}
              onChange={(event) =>
                updateParameter(setAngle, Number(event.target.value))
              }
            />

            <div className="range-labels">
              <span>1°</span>
              <span>89°</span>
            </div>
          </div>

          <div className="parameter-control">
            <div className="parameter-label">
              <label htmlFor="gravity">Gravity</label>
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
                updateParameter(setGravity, Number(event.target.value))
              }
            />

            <div className="range-labels">
              <span>1 m/s²</span>
              <span>25 m/s²</span>
            </div>
          </div>

          <div className="equation-card">
            <div className="eyebrow">PHYSICS MODEL</div>

            <p>Horizontal motion</p>
            <code>x = v₀ cos(θ) × t</code>

            <p>Vertical motion</p>
            <code>y = v₀ sin(θ)t − ½gt²</code>

            <p>Maximum height</p>
            <code>H = v₀² sin²(θ) / 2g</code>

            <p>Horizontal range</p>
            <code>R = v₀² sin(2θ) / g</code>
          </div>

          <div className="assumption-note">
            <strong>MODEL ASSUMPTIONS</strong>

            <p>
              Ideal projectile motion. Air resistance and Earth's
              curvature are neglected. Launch and landing heights
              are equal.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default ProjectileSimulation
