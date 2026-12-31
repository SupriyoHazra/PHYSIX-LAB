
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
  const sceneData = useMemo(() => {
    const validExperiments = experiments.filter(
      (experiment) =>
        experiment.velocity > 0 &&
        experiment.gravity > 0 &&
        experiment.angle > 0 &&
        experiment.angle < 90,
    )

    const results = validExperiments.map((experiment) => {
      const angle = (experiment.angle * Math.PI) / 180
      const vx = experiment.velocity * Math.cos(angle)
      const vy = experiment.velocity * Math.sin(angle)

      const flightTime = (2 * vy) / experiment.gravity
      const range = vx * flightTime
      const height = (vy ** 2) / (2 * experiment.gravity)

      const apexTime = vy / experiment.gravity
      const apexX = vx * apexTime

      return {
        experiment,
        range,
        height,
        vx,
        vy,
        flightTime,
        apexX,
      }
    })

    const maximumRange = Math.max(
      1,
      ...results.map((item) => item.range),
    )

    const maximumHeight = Math.max(
      1,
      ...results.map((item) => item.height),
    )

    const scaleX = 10 / maximumRange
    const scaleY = 5 / maximumHeight

    const trajectories = results.map((item, index) => {
      const points: THREE.Vector3[] = []

      for (let i = 0; i <= 100; i++) {
        const time = (item.flightTime * i) / 100

        const x = item.vx * time
        const y =
          item.vy * time -
          0.5 * item.experiment.gravity * time * time

        points.push(
          new THREE.Vector3(
            x * scaleX,
            Math.max(0, y * scaleY),
            0,
          ),
        )
      }

      const landingX = item.range * scaleX
      const apexSceneX = item.apexX * scaleX
      const apexSceneY = item.height * scaleY

      return {
        id: item.experiment.id,
        name: item.experiment.name,
        color: TRAJECTORY_COLORS[index % TRAJECTORY_COLORS.length],
        points,
        landingX,
        apexSceneX,
        apexSceneY,
        actualRange: item.range,
        actualHeight: item.height,
      }
    })

    return {
      trajectories,
      maximumRange,
      maximumHeight,
    }
  }, [experiments])

  const { trajectories, maximumRange, maximumHeight } = sceneData

  const xStep = maximumRange / 5
  const yStep = maximumHeight / 5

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

      {/* X AXIS */}
      <Line
        points={[
          [0, 0, 0],
          [11, 0, 0],
        ]}
        color="#00e995"
        lineWidth={2}
      />

      {/* Y AXIS */}
      <Line
        points={[
          [0, 0, 0],
          [0, 6, 0],
        ]}
        color="#00e995"
        lineWidth={2}
      />

      {/* Z AXIS */}
      <Line
        points={[
          [0, 0, 0],
          [0, 0, -4],
        ]}
        color="#38a8ff"
        lineWidth={1.5}
      />

      {/* X AXIS NUMERICAL SCALE */}
      {Array.from({ length: 6 }, (_, index) => {
        const sceneX = index * 2
        const actualDistance = (index * xStep).toFixed(1)

        return (
          <group key={`x-tick-${index}`}>
            <Line
              points={[
                [sceneX, -0.08, 0],
                [sceneX, 0.08, 0],
              ]}
              color="#00e995"
              lineWidth={1.5}
            />

            <Text
              position={[sceneX, -0.28, 0.05]}
              fontSize={0.17}
              color="#b8e8cf"
              anchorX="center"
            >
              {actualDistance}
            </Text>
          </group>
        )
      })}

      {/* Y AXIS NUMERICAL SCALE */}
      {Array.from({ length: 6 }, (_, index) => {
        const sceneY = index
        const actualHeight = (index * yStep).toFixed(1)

        return (
          <group key={`y-tick-${index}`}>
            <Line
              points={[
                [-0.08, sceneY, 0],
                [0.08, sceneY, 0],
              ]}
              color="#00e995"
              lineWidth={1.5}
            />

            <Text
              position={[-0.38, sceneY, 0]}
              fontSize={0.17}
              color="#b8e8cf"
              anchorX="center"
            >
              {actualHeight}
            </Text>
          </group>
        )
      })}

      {/* AXIS TITLES */}
      <Text
        position={[5.5, -0.65, 0]}
        fontSize={0.25}
        color="#9cefc4"
        anchorX="center"
      >
        DISTANCE (m)
      </Text>

      <Text
        position={[-0.85, 3, 0]}
        fontSize={0.23}
        color="#9cefc4"
        rotation={[0, 0, Math.PI / 2]}
        anchorX="center"
      >
        HEIGHT (m)
      </Text>

      <Text
        position={[0, -0.35, -3.5]}
        fontSize={0.18}
        color="#78baff"
        anchorX="center"
      >
        DEPTH
      </Text>

      {/* PROJECTILE TRAJECTORIES AND MEASUREMENTS */}
      {trajectories.map((trajectory, index) => (
        <group key={trajectory.id}>

          {/* ACTUAL PROJECTILE PATH */}
          <Line
            points={trajectory.points}
            color={trajectory.color}
            lineWidth={3}
            transparent
            opacity={0.95}
          />

          {/* DASHED GROUND PROJECTION */}
          <Line
            points={trajectory.points.map(
              (point) =>
                new THREE.Vector3(
                  point.x,
                  0,
                  -0.55,
                ),
            )}
            color={trajectory.color}
            lineWidth={1.5}
            dashed
            dashSize={0.12}
            gapSize={0.08}
            transparent
            opacity={0.75}
          />

          {/* HORIZONTAL RANGE MEASUREMENT */}
          <Line
            points={[
              [0, 0.06, -0.55],
              [trajectory.landingX, 0.06, -0.55],
            ]}
            color={trajectory.color}
            lineWidth={2}
            transparent
            opacity={0.9}
          />

          {/* RANGE VALUE LABEL */}
          <Text
            position={[
              trajectory.landingX / 2,
              0.25 + index * 0.18,
              -0.55 + index * 0.04,
            ]}
            fontSize={0.2}
            color={trajectory.color}
            anchorX="center"
          >
            {`${trajectory.actualRange.toFixed(2)} m`}
          </Text>

          {/* MAXIMUM HEIGHT REFERENCE */}
          <Line
            points={[
              [trajectory.apexSceneX, 0, -0.55],
              [
                trajectory.apexSceneX,
                trajectory.apexSceneY,
                -0.55,
              ],
            ]}
            color={trajectory.color}
            lineWidth={1.5}
            dashed
            dashSize={0.12}
            gapSize={0.08}
            transparent
            opacity={0.85}
          />

          {/* MAXIMUM HEIGHT VALUE LABEL */}
          <Text
            position={[
              trajectory.apexSceneX + 0.25 + index * 0.12,
              trajectory.apexSceneY / 2 + index * 0.18,
              -0.55 + index * 0.04,
            ]}
            fontSize={0.2}
            color={trajectory.color}
            anchorX="left"
          >
            {`${trajectory.actualHeight.toFixed(2)} m`}
          </Text>

          {/* CONNECT APEX TO ACTUAL TRAJECTORY */}
          <Line
            points={[
              [
                trajectory.apexSceneX,
                trajectory.apexSceneY,
                -0.55,
              ],
              [
                trajectory.apexSceneX,
                trajectory.apexSceneY,
                0,
              ],
            ]}
            color={trajectory.color}
            lineWidth={1.5}
            transparent
            opacity={0.85}
          />

          {/* APEX MARKER */}
          <mesh
            position={[
              trajectory.apexSceneX,
              trajectory.apexSceneY,
              0,
            ]}
          >
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial
              color={trajectory.color}
              emissive={trajectory.color}
              emissiveIntensity={0.7}
            />
          </mesh>

          {/* LAUNCH MARKER */}
          <mesh position={trajectory.points[0]}>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial
              color={trajectory.color}
              emissive={trajectory.color}
              emissiveIntensity={0.5}
            />
          </mesh>

          {/* LANDING MARKER */}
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
            Solid lines: projectile paths · Dashed lines: ground projections
            · Drag to rotate · Scroll to zoom
          </p>
        </>
      )}
    </section>
  )
}

export default TrajectoryOverlay3D
