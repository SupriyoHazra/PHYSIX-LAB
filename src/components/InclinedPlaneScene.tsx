
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'

interface InclinedPlaneSceneProps {
  angle: number
  progress: number
}

function InclinedPlane({
  angle,
  progress,
}: InclinedPlaneSceneProps) {
  const radians = (angle * Math.PI) / 180
  const planeLength = 6
  const blockPosition = -2.4 + progress * 4.8

  return (
    <>
      {/* Lighting */}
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

      {/* Inclined plane */}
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

        {/* Ramp edge highlights */}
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
          position={[
            blockPosition,
            0.48,
            0,
          ]}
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

        {/* Block top highlight */}
        <mesh
          position={[blockPosition, 0.92, 0]}
        >
          <boxGeometry args={[0.5, 0.025, 0.5]} />
          <meshStandardMaterial
            color="#c4ffe4"
            emissive="#00ff9d"
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>

      {/* Reference grid */}
      <gridHelper
        args={[16, 32, '#00ff9d', '#173b2b']}
        position={[0, -1.77, 0]}
      />

      {/* Angle reference */}
      <mesh
        position={[-2.5, -1.68, 0.2]}
        rotation={[0, 0, radians / 2]}
      >
        <boxGeometry args={[1.1, 0.025, 0.025]} />
        <meshStandardMaterial
          color="#a3ffd0"
          emissive="#00ff9d"
          emissiveIntensity={0.5}
        />
      </mesh>
    </>
  )
}

export default function InclinedPlaneScene(
  props: InclinedPlaneSceneProps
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

        <OrbitControls
          enablePan
          enableZoom
          minDistance={5}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </div>
  )
}
