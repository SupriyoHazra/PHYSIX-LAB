
import {
  History,
  FolderOpen,
  Trash2,
  Clock,
  Gauge,
} from 'lucide-react'

import type { SavedExperiment } from '../utils/experimentStorage'

interface ExperimentHistoryProps {
  experiments: SavedExperiment[]
  onLoad: (experiment: SavedExperiment) => void
  onDelete: (id: string) => void
}

function ExperimentHistory({
  experiments,
  onLoad,
  onDelete,
}: ExperimentHistoryProps) {
  const formatDate = (date: string) => {
    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleString()
  }

  return (
    <section className="simulation-panel experiment-history">
      <div className="panel-heading">
        <div>
          <History size={17} />
          <span>EXPERIMENT HISTORY</span>
        </div>

        <span className="live-label">
          {experiments.length} SAVED
        </span>
      </div>

      {experiments.length === 0 ? (
        <div className="experiment-empty">
          <FolderOpen size={30} />

          <h3>No saved experiments</h3>

          <p>
            Save a simulation to build your experiment history.
          </p>
        </div>
      ) : (
        <div className="experiment-list">
          {experiments.map((experiment) => (
            <article
              className="experiment-item"
              key={experiment.id}
            >
              <div className="experiment-info">
                <h3>{experiment.name}</h3>

                <p className="experiment-date">
                  <Clock size={13} />
                  {formatDate(experiment.createdAt)}
                </p>

                <div className="experiment-details">
                  <span>{experiment.velocity} m/s</span>
                  <span>{experiment.angle}°</span>
                  <span>{experiment.gravity.toFixed(2)} m/s²</span>
                </div>

                <p className="experiment-progress">
                  <Gauge size={13} />
                  Progress: {experiment.progress.toFixed(0)}%
                  {' · '}
                  Speed: {experiment.speed}x
                </p>
              </div>

              <div className="experiment-actions">
                <button
                  className="primary-button"
                  onClick={() => onLoad(experiment)}
                  title="Load this experiment"
                >
                  <FolderOpen size={15} />
                  Load
                </button>

                <button
                  className="secondary-button"
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Delete "${experiment.name}"?`,
                    )

                    if (confirmed) {
                      onDelete(experiment.id)
                    }
                  }}
                  title="Delete this experiment"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default ExperimentHistory
