
import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Grid, Line, OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'

interface ProjectileSceneProps {
  velocity: number
  angle: number
  gravity: number
  progress: number
}

function Projectile({
  velocity,
  angle,
  gravity,
  progress,
}: ProjectileSceneProps) {
  const ballRef = useRef<THREE.Mesh>(null)

  const radians = (angle * Math.PI) / 180
  const vx = velocity * Math.cos(radians)
  const vy = velocity * Math.sin(radians)

  const flightTime = Math.max((2 * vy) / gravity, 0.01)
  const maxHeight = (vy * vy) / (2 * gravity)
  const range = vx * flightTime

  // Fit the complete trajectory inside a consistent 3D viewing area.
  const scaleX = 12 / Math.max(range, 0.01)
  const scaleY = 4.8 / Math.max(maxHeight, 0.01)

  const points = useMemo(() => {
    const result: THREE.Vector3[] = []

    for (let i = 0; i <= 150; i++) {
      const t = (flightTime * i) / 150
      const x = vx * t
      const y = Math.max(0, vy * t - 0.5 * gravity * t * t)

      result.push(
        new THREE.Vector3(x * scaleX, y * scaleY, 0),
      )
    }

    return result
  }, [flightTime, vx, vy, gravity, scaleX, scaleY])

  const currentTime = (progress / 100) * flightTime
  const currentX = vx * currentTime * scaleX
  const currentY = Math.max(
    0,
    (vy * currentTime - 0.5 * gravity * currentTime ** 2) * scaleY,
  )

  useFrame((state) => {
    if (!ballRef.current) return

    ballRef.current.position.set(currentX, currentY, 0)

    const pulse =
      1 + Math.sin(state.clock.elapsedTime * 4) * 0.06

    ballRef.current.scale.setScalar(pulse)
  })

  return (
    <group>
      {/* Main trajectory */}
      <Line
        points={points}
        color="#00ff9d"
        lineWidth={3}
        transparent
        opacity={1}
      />

      {/* Outer trajectory glow */}
      <Line
        points={points}
        color="#00ff9d"
        lineWidth={10}
        transparent
        opacity={0.18}
      />

      {/* Projectile */}
      <mesh ref={ballRef} position={[0, 0, 0]}>
        <sphereGeometry args={[0.23, 40, 40]} />
        <meshStandardMaterial
          color="#eafff3"
          emissive="#00ff9d"
          emissiveIntensity={2.5}
          roughness={0.12}
          metalness={0.15}
        />
      </mesh>

      {/* Projectile light */}
      <pointLight
        position={[currentX, currentY, 0.5]}
        color="#00ff9d"
        intensity={8}
        distance={4}
      />

      {/* Launch marker */}
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshBasicMaterial color="#00ff9d" />
      </mesh>

      {/* Landing marker */}
      <mesh position={[12, 0.05, 0]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshBasicMaterial color="#00ff9d" />
      </mesh>

      {/* Maximum height reference */}
      <Line
        points={[
          new THREE.Vector3(6, 0, 0),
          new THREE.Vector3(6, 4.8, 0),
        ]}
        color="#4dffbd"
        lineWidth={1}
        transparent
        opacity={0.25}
        dashed
      />

      {/* Ground projection line */}
      <Line
        points={[
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(12, 0, 0),
        ]}
        color="#00ff9d"
        lineWidth={1}
        transparent
        opacity={0.35}
      />
    </group>
  )
}

function Environment() {
  return (
    <>
      <color attach="background" args={['#020906']} />

      <fog attach="fog" args={['#020906', 25, 55]} />

      <ambientLight intensity={0.8} />

      <directionalLight
        position={[5, 10, 12]}
        intensity={1.8}
        color="#d5ffe7"
      />

      <pointLight
        position={[6, 5, 5]}
        intensity={18}
        color="#00ff9d"
        distance={25}
      />

      {/* Ground surface */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[6, -0.08, 0]}
      >
        <planeGeometry args={[40, 30]} />
        <meshStandardMaterial
          color="#06130c"
          roughness={0.9}
          metalness={0.15}
        />
      </mesh>

      {/* 3D scientific floor grid */}
      <Grid
        position={[6, -0.06, 0]}
        args={[40, 30]}
        cellSize={1}
        cellThickness={0.8}
        cellColor="#155a38"
        sectionSize={5}
        sectionThickness={1.4}
        sectionColor="#00a866"
        fadeDistance={35}
        fadeStrength={1.5}
        infiniteGrid={false}
      />

      <Stars
        radius={60}
        depth={40}
        count={350}
        factor={2}
        saturation={0.3}
        fade
        speed={0.2}
      />
    </>
  )
}

export default function ProjectileScene({
  velocity,
  angle,
  gravity,
  progress,
}: ProjectileSceneProps) {
  return (
    <div className="projectile-3d-scene">
      <Canvas
        camera={{
          position: [6, 6, 18],
          fov: 35,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: false,
        }}
      >
        <Environment />

        <Projectile
          velocity={velocity}
          angle={angle}
          gravity={gravity}
          progress={progress}
        />

        <OrbitControls
          makeDefault
          target={[6, 2, 0]}
          enableDamping
          dampingFactor={0.06}
          minDistance={9}
          maxDistance={30}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </div>
  )
}
