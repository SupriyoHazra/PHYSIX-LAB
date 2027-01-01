
import { Canvas } from '@react-three/fiber'
import {
  Billboard,
  OrbitControls,
  PerspectiveCamera,
  Text,
} from '@react-three/drei'
import * as THREE from 'three'

interface InclinedPlaneSceneProps {
  angle: number
  progress: number
  mass: number
  gravity: number
  friction: number
}

interface ForceArrowProps {
  start: [number, number, number]
  direction: [number, number, number]
  length: number
  color: string
  label: string
  value: string
  labelOffset?: [number, number, number]
}

function ForceArrow({
  start,
  direction,
  length,
  color,
  label,
  value,
  labelOffset = [0, 0.3, 0],
}: ForceArrowProps) {
  const dir = new THREE.Vector3(...direction).normalize()

  const midpoint = new THREE.Vector3(...start).addScaledVector(
    dir,
    length * 0.72,
  )

  const labelPosition: [number, number, number] = [
    midpoint.x + labelOffset[0],
    midpoint.y + labelOffset[1],
    midpoint.z + labelOffset[2],
  ]

  return (
    <group>
      <arrowHelper
        args={[
          dir,
          new THREE.Vector3(...start),
          length,
          color,
          0.28,
          0.17,
        ]}
      />

      <Billboard position={labelPosition}>
        <Text
          fontSize={0.2}
          color={color}
          anchorX="center"
          anchorY="middle"
          depthOffset={-1}
          outlineWidth={0.015}
          outlineColor="#041009"
        >
          {label}
        </Text>

        <Text
          position={[0, -0.24, 0]}
          fontSize={0.15}
          color="#e5fff1"
          anchorX="center"
          anchorY="middle"
          depthOffset={-1}
          outlineWidth={0.012}
          outlineColor="#041009"
        >
          {value}
        </Text>
      </Billboard>
    </group>
  )
}

function InclinedPlane({
  angle,
  progress,
  mass,
  gravity,
  friction,
}: InclinedPlaneSceneProps) {
  const radians = (angle * Math.PI) / 180
  const planeLength = 6
  const blockPosition = -2.4 + progress * 4.8

  // Physics calculations
  const weight = mass * gravity
  const normal = weight * Math.cos(radians)
  const parallel = weight * Math.sin(radians)

  const canSlide = Math.tan(radians) > friction

  const frictionForce = canSlide
    ? friction * normal
    : parallel

  // Increased visual scale for clearer force vectors.
  const forceScale = 4.2 / Math.max(weight, 0.001)

  // World-space position of the block centre.
  const blockX =
    blockPosition * Math.cos(radians) +
    0.48 * Math.sin(radians)

  const blockY =
    -blockPosition * Math.sin(radians) +
    0.48 * Math.cos(radians)

  const downhill: [number, number, number] = [
    Math.cos(radians),
    -Math.sin(radians),
    0,
  ]

  const normalDirection: [number, number, number] = [
    Math.sin(radians),
    Math.cos(radians),
    0,
  ]

  return (
    <>
      <ambientLight intensity={1.2} />

      <directionalLight
        position={[4, 8, 5]}
        intensity={2}
        castShadow
      />

      {/* Ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.8, 0]}
        receiveShadow
      >
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#102019" />
      </mesh>

      {/* Inclined plane and block */}
      <group rotation={[0, 0, -radians]}>
        <mesh
          position={[0, -0.1, 0]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[planeLength, 0.2, 2.2]} />
          <meshStandardMaterial
            color="#174b35"
            metalness={0.35}
            roughness={0.45}
          />
        </mesh>

        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[0, 0.02, side * 1.12]}
          >
            <boxGeometry args={[planeLength, 0.08, 0.08]} />
            <meshStandardMaterial
              color="#00ff9d"
              emissive="#00ff9d"
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}

        {/* Moving block */}
        <mesh
          position={[blockPosition, 0.48, 0]}
          castShadow
        >
          <boxGeometry args={[0.85, 0.85, 0.85]} />
          <meshStandardMaterial
            color="#00ff9d"
            emissive="#00a866"
            emissiveIntensity={0.35}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>

        <mesh position={[blockPosition, 0.92, 0]}>
          <boxGeometry args={[0.5, 0.025, 0.5]} />
          <meshStandardMaterial
            color="#c4ffe4"
            emissive="#00ff9d"
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>

      {/* Free-body diagram attached to the block centre */}
      {/* Slightly forward in Z to keep vectors visible */}
      <group position={[blockX, blockY, 0.58]}>
        <mesh>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Weight: vertically downward */}
        <ForceArrow
          start={[0, 0, 0]}
          direction={[0, -1, 0]}
          length={weight * forceScale}
          color="#ff526c"
          label="Weight (mg)"
          value={`${weight.toFixed(2)} N`}
          labelOffset={[-0.65, -0.05, 0]}
        />

        {/* Normal reaction: perpendicular to plane */}
        <ForceArrow
          start={[0, 0, 0]}
          direction={normalDirection}
          length={normal * forceScale}
          color="#50b7ff"
          label="Normal (N)"
          value={`${normal.toFixed(2)} N`}
          labelOffset={[0.65, 0.15, 0]}
        />

        {/* Friction: up the inclined plane */}
        <ForceArrow
          start={[0, 0, 0]}
          direction={[-downhill[0], -downhill[1], 0]}
          length={frictionForce * forceScale}
          color="#ffbd59"
          label="Friction"
          value={`${frictionForce.toFixed(2)} N`}
          labelOffset={[-0.45, 0.35, 0]}
        />

        {/* Gravity component: down the inclined plane */}
        <ForceArrow
          start={[0, 0, 0]}
          direction={downhill}
          length={parallel * forceScale}
          color="#00ff9d"
          label="mg sin θ"
          value={`${parallel.toFixed(2)} N`}
          labelOffset={[0.65, -0.2, 0]}
        />
      </group>

      {/* Reference grid */}
      <gridHelper
        args={[16, 32, '#00ff9d', '#173b2b']}
        position={[0, -1.77, 0]}
      />
    </>
  )
}

export default function InclinedPlaneScene(
  props: InclinedPlaneSceneProps,
) {
  return (
    <div className="inclined-3d-scene">
      <Canvas shadows>
        <PerspectiveCamera
          makeDefault
          position={[7, 5, 9]}
          fov={45}
        />

        <InclinedPlane {...props} />

        {/* Full-sphere camera rotation */}
        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          enableDamping
          dampingFactor={0.08}
          minDistance={4}
          maxDistance={22}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
        />
      </Canvas>
    </div>
  )
}
