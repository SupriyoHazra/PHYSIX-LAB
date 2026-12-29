
export interface SavedExperiment {
  id: string
  name: string
  createdAt: string
  velocity: number
  angle: number
  gravity: number
  progress: number
  speed: number
}

const STORAGE_KEY = 'physix-lab-saved-experiments'

export const getSavedExperiments = (): SavedExperiment[] => {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY)

    if (!storedData) return []

    const experiments: unknown = JSON.parse(storedData)

    if (!Array.isArray(experiments)) return []

    return experiments
  } catch (error) {
    console.error('Unable to load experiments:', error)
    return []
  }
}

export const saveExperiment = (
  experiment: SavedExperiment,
): SavedExperiment[] => {
  const experiments = getSavedExperiments()

  const updatedExperiments = [
    experiment,
    ...experiments,
  ]

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedExperiments),
  )

  return updatedExperiments
}

export const deleteExperiment = (
  id: string,
): SavedExperiment[] => {
  const updatedExperiments = getSavedExperiments().filter(
    (experiment) => experiment.id !== id,
  )

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedExperiments),
  )

  return updatedExperiments
}
