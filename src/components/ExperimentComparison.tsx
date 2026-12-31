
import { useMemo, useState } from 'react'
import TrajectoryOverlay3D from './TrajectoryOverlay3D'
import {
  GitCompareArrows,
  ChartLine,
  X,
  FlaskConical,
  Clock,
  Mountain,
  Ruler,
  Gauge,
} from 'lucide-react'

import type { SavedExperiment } from '../utils/experimentStorage'

interface ExperimentComparisonProps {
  experiments: SavedExperiment[]
}

interface ComparisonResult {
  experiment: SavedExperiment
  flightTime: number
  maxHeight: number
  range: number
}

function ExperimentComparison({
  experiments,
}: ExperimentComparisonProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const selectedExperiments = useMemo(
    () =>
      experiments.filter((experiment) =>
        selectedIds.includes(experiment.id),
      ),
    [experiments, selectedIds],
  )

  const comparisonResults = useMemo<ComparisonResult[]>(
    () =>
      selectedExperiments.map((experiment) => {
        const angleRadians =
          (experiment.angle * Math.PI) / 180

        const verticalVelocity =
          experiment.velocity * Math.sin(angleRadians)

        const horizontalVelocity =
          experiment.velocity * Math.cos(angleRadians)

        const flightTime =
          (2 * verticalVelocity) / experiment.gravity

        const maxHeight =
          (verticalVelocity ** 2) /
          (2 * experiment.gravity)

        const range =
          horizontalVelocity * flightTime

        return {
          experiment,
          flightTime,
          maxHeight,
          range,
        }
      }),
    [selectedExperiments],
  )

  const toggleExperiment = (id: string) => {
    setSelectedIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id)
      }

      if (previous.length >= 4) {
        return previous
      }

      return [...previous, id]
    })
  }

  const clearSelection = () => {
    setSelectedIds([])
  }

  const formatValue = (value: number) =>
    Number.isFinite(value) ? value.toFixed(3) : 'N/A'

  const getPercentageDifference = (
    value: number,
    reference: number,
  ) => {
    if (reference === 0) {
      return value === 0 ? '0.00%' : 'N/A'
    }

    const difference =
      ((value - reference) / Math.abs(reference)) * 100

    return `${difference > 0 ? '+' : ''}${difference.toFixed(2)}%`
  }

  const referenceResult = comparisonResults[0]

  return (
    <section className="simulation-panel experiment-comparison">
      <div className="panel-heading">
        <div>
          <GitCompareArrows size={17} />
          <span>EXPERIMENT COMPARISON</span>
        </div>

        <span className="live-label">
          {selectedExperiments.length}/4 SELECTED
        </span>
      </div>

      <div className="comparison-intro">
        <div className="comparison-icon">
          <FlaskConical size={22} />
        </div>

        <div>
          <h3>Compare scientific experiments</h3>

          <p>
            Select up to four saved experiments to compare
            their launch parameters and calculated results.
          </p>
        </div>
      </div>

      {experiments.length === 0 ? (
        <div className="experiment-empty">
          <ChartLine size={30} />

          <h3>No experiments available</h3>

          <p>
            Save some projectile simulations before comparing them.
          </p>
        </div>
      ) : (
        <div className="comparison-selection">
          <div className="comparison-selection-heading">
            <span>AVAILABLE EXPERIMENTS</span>

            <button
              className="secondary-button"
              onClick={clearSelection}
              disabled={selectedIds.length === 0}
            >
              <X size={14} />
              Clear
            </button>
          </div>

          <div className="comparison-options">
            {experiments.map((experiment) => {
              const selected = selectedIds.includes(experiment.id)

              return (
                <button
                  key={experiment.id}
                  className={`comparison-option ${
                    selected ? 'selected' : ''
                  }`}
                  onClick={() => toggleExperiment(experiment.id)}
                  aria-pressed={selected}
                >
                  <span className="comparison-checkbox">
                    {selected ? '✓' : ''}
                  </span>

                  <span className="comparison-option-info">
                    <strong>{experiment.name}</strong>

                    <small>
                      {experiment.velocity} m/s · {experiment.angle}°
                    </small>
                  </span>
                </button>
              )
            })}
          </div>

          {selectedIds.length >= 4 && (
            <p className="comparison-limit">
              Maximum of four experiments selected.
            </p>
          )}
        </div>
      )}

      {selectedExperiments.length > 0 && (
        <div className="comparison-preview">
          <h3>Selected experiments</h3>

          {selectedExperiments.map((experiment) => (
            <div
              className="comparison-preview-item"
              key={experiment.id}
            >
              <span>{experiment.name}</span>

              <span>
                {experiment.velocity} m/s · {experiment.angle}°
              </span>
            </div>
          ))}
        </div>
      )}

      {comparisonResults.length > 0 && (
        <div className="scientific-comparison-results">
          <div className="comparison-results-heading">
            <div>
              <h3>Scientific analysis</h3>
              <p>
                Calculated using ideal projectile motion.
              </p>
            </div>
      <TrajectoryOverlay3D
         experiments={selectedExperiments}
       />
            <span className="live-label">CALCULATED</span>
          </div>

          <div className="comparison-metric-cards">
            <div className="comparison-metric-card">
              <Clock size={18} />
              <span>Flight time</span>
              <strong>
                {formatValue(referenceResult.flightTime)} s
              </strong>
            </div>

            <div className="comparison-metric-card">
              <Mountain size={18} />
              <span>Maximum height</span>
              <strong>
                {formatValue(referenceResult.maxHeight)} m
              </strong>
            </div>

            <div className="comparison-metric-card">
              <Ruler size={18} />
              <span>Horizontal range</span>
              <strong>
                {formatValue(referenceResult.range)} m
              </strong>
            </div>
          </div>

          <div className="comparison-table-wrapper">
            <h3>Results comparison</h3>

            <table className="scientific-comparison-table">
              <thead>
                <tr>
                  <th>PARAMETER</th>

                  {comparisonResults.map((result) => (
                    <th key={result.experiment.id}>
                      {result.experiment.name}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>Launch velocity</td>

                  {comparisonResults.map((result) => (
                    <td key={result.experiment.id}>
                      {result.experiment.velocity} m/s
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Launch angle</td>

                  {comparisonResults.map((result) => (
                    <td key={result.experiment.id}>
                      {result.experiment.angle}°
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Gravity</td>

                  {comparisonResults.map((result) => (
                    <td key={result.experiment.id}>
                      {result.experiment.gravity.toFixed(2)} m/s²
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Flight time</td>

                  {comparisonResults.map((result) => (
                    <td key={result.experiment.id}>
                      {formatValue(result.flightTime)} s
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Maximum height</td>

                  {comparisonResults.map((result) => (
                    <td key={result.experiment.id}>
                      {formatValue(result.maxHeight)} m
                    </td>
                  ))}
                </tr>

                <tr>
                  <td>Horizontal range</td>

                  {comparisonResults.map((result) => (
                    <td key={result.experiment.id}>
                      {formatValue(result.range)} m
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {comparisonResults.length > 1 && (
            <div className="comparison-percentage-section">
              <h3>
                <Gauge size={16} />
                Relative difference
              </h3>

              <p>
                Compared with the first selected experiment.
                Positive values indicate higher results.
              </p>

              <div className="comparison-percentage-list">
                {comparisonResults.slice(1).map((result) => (
                  <div
                    className="comparison-percentage-item"
                    key={result.experiment.id}
                  >
                    <strong>{result.experiment.name}</strong>

                    <div>
                      <span>
                        Flight time:{' '}
                        {getPercentageDifference(
                          result.flightTime,
                          referenceResult.flightTime,
                        )}
                      </span>

                      <span>
                        Maximum height:{' '}
                        {getPercentageDifference(
                          result.maxHeight,
                          referenceResult.maxHeight,
                        )}
                      </span>

                      <span>
                        Range:{' '}
                        {getPercentageDifference(
                          result.range,
                          referenceResult.range,
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default ExperimentComparison
