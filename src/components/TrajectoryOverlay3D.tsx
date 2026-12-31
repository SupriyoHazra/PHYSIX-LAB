
import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  OrbitControls,
  Line,
  Text,
  PerspectiveCamera,
  Grid,
} from '@react-three/drei'
import * as THREE from 'three'

import type { SavedExperiment } from '../utils/experimentStorage'

interface TrajectoryOverlay3DProps {
  experiments: SavedExperiment[]
}

const TRAJECTORY_COLORS = [
  '#00f5a0',
  '#38a8ff',
  '#ffb547',
  '#ff5c87',
]

function TrajectoryScene({
  experiments,
}: TrajectoryOverlay3DProps) {
  const trajectories = useMemo(() => {
    const validExperiments = experiments.filter(
      (experiment) =>
        experiment.velocity > 0 &&
        experiment.gravity > 0,
    )

    const maximumRange = Math.max(
      1,
      ...validExperiments.map((experiment) => {
        const angle = (experiment.angle * Math.PI) / 180

        return (
          (experiment.velocity ** 2 *
            Math.sin(2 * angle)) /
          experiment.gravity
        )
      }),
    )

    const maximumHeight = Math.max(
      1,
      ...validExperiments.map((experiment) => {
        const angle = (experiment.angle * Math.PI) / 180
        const verticalVelocity =
          experiment.velocity * Math.sin(angle)

        return (
          verticalVelocity ** 2 /
          (2 * experiment.gravity)
        )
      }),
    )

    const scaleX = 10 / maximumRange
    const scaleY = 5 / maximumHeight

    return validExperiments.map((experiment, index) => {
      const angle = (experiment.angle * Math.PI) / 180

      const vx = experiment.velocity * Math.cos(angle)
      const vy = experiment.velocity * Math.sin(angle)

      const flightTime = (2 * vy) / experiment.gravity

      const points: THREE.Vector3[] = []

      for (let i = 0; i <= 100; i++) {
        const time = (flightTime * i) / 100

        const x = vx * time
        const y =
          vy * time -
          0.5 * experiment.gravity * time * time

        points.push(
          new THREE.Vector3(
            x * scaleX,
            Math.max(0, y * scaleY),
            0,
          ),
        )
      }

      return {
        id: experiment.id,
        name: experiment.name,
        color: TRAJECTORY_COLORS[index % TRAJECTORY_COLORS.length],
        points,
      }
    })
  }, [experiments])

  return (
    <>
      <ambientLight intensity={1.5} />

      <directionalLight
        position={[5, 10, 8]}
        intensity={2}
      />

      <PerspectiveCamera
        makeDefault
        position={[11, 8, 15]}
        fov={42}
      />

      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        minDistance={7}
        maxDistance={30}
        target={[5, 2, 0]}
      />

      <Grid
        position={[5, -0.04, 0]}
        args={[12, 8]}
        cellSize={1}
        cellThickness={0.7}
        cellColor="#174b35"
        sectionSize={2}
        sectionThickness={1.2}
        sectionColor="#087c50"
        fadeDistance={25}
        infiniteGrid={false}
      />

      <Line
        points={[
          [0, 0, 0],
          [11, 0, 0],
        ]}
        color="#00e995"
        lineWidth={2}
      />

      <Line
        points={[
          [0, 0, 0],
          [0, 6, 0],
        ]}
        color="#00e995"
        lineWidth={2}
      />

      <Line
        points={[
          [0, 0, 0],
          [0, 0, -4],
        ]}
        color="#38a8ff"
        lineWidth={1.5}
      />

      <Text
        position={[5.5, -0.55, 0]}
        fontSize={0.28}
        color="#9cefc4"
        anchorX="center"
      >
        HORIZONTAL DISTANCE
      </Text>

      <Text
        position={[-0.65, 3, 0]}
        fontSize={0.25}
        color="#9cefc4"
        rotation={[0, 0, Math.PI / 2]}
        anchorX="center"
      >
        HEIGHT
      </Text>

      {trajectories.map((trajectory) => (
        <group key={trajectory.id}>
          <Line
            points={trajectory.points}
            color={trajectory.color}
            lineWidth={3}
            transparent
            opacity={0.95}
          />

          <mesh
            position={trajectory.points[0]}
          >
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial
              color={trajectory.color}
              emissive={trajectory.color}
              emissiveIntensity={0.5}
            />
          </mesh>

          <mesh
            position={
              trajectory.points[trajectory.points.length - 1]
            }
          >
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial
              color={trajectory.color}
              emissive={trajectory.color}
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}



function TrajectoryOverlay3D({
  experiments,
}: TrajectoryOverlay3DProps) {
  return (
    <section className="trajectory-overlay-3d">
      <div className="trajectory-3d-heading">
        <div>
          <h3>3D TRAJECTORY VISUALIZATION</h3>
          <p>
            Interactive spatial comparison of projectile paths.
          </p>
        </div>

        <span>3D ACTIVE</span>
      </div>

      {experiments.length === 0 ? (
        <div className="experiment-empty">
          <p>Select experiments to display their trajectories.</p>
        </div>
      ) : (
        <>
          <div className="trajectory-3d-canvas">
            <Canvas>
              <TrajectoryScene experiments={experiments} />
            </Canvas>
          </div>

          <div className="trajectory-3d-legend">
            {experiments.map((experiment, index) => (
              <div key={experiment.id}>
                <span
                  style={{
                    background:
                      TRAJECTORY_COLORS[
                        index % TRAJECTORY_COLORS.length
                      ],
                  }}
                />

                {experiment.name}
              </div>
            ))}
          </div>

          <p className="trajectory-3d-hint">
            Drag to rotate · Scroll to zoom · Right-click and drag to pan
          </p>
        </>
      )}
    </section>
  )
}

export default TrajectoryOverlay3D
