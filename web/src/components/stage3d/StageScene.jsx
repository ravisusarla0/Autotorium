import { useEffect, useRef, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Grid, Lightformer, MeshReflectorMaterial, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import ProceduralCar from './ProceduralCar'
import GltfCar, { ModelBoundary } from './GltfCar'
import { getCameraPreset } from './cameraPresets'

const ORBIT_TARGET = [0, 0.55, 0]

/** Glides the orbit camera to the selected preset until the user grabs it. */
function CameraRig({ presetId, animRef }) {
  useEffect(() => {
    animRef.current = new THREE.Vector3(...getCameraPreset(presetId).position)
  }, [presetId, animRef])

  useFrame((state, delta) => {
    const target = animRef.current
    if (!target) return
    const alpha = 1 - Math.pow(0.0015, Math.min(delta, 0.12))
    state.camera.position.lerp(target, Math.min(1, alpha))
    if (state.camera.position.distanceTo(target) < 0.02) animRef.current = null
  })

  return null
}

/** Dark reflective cyber-grid floor with a neon pool under the car. */
function BayFloor({ tint }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[44, 44]} />
        <MeshReflectorMaterial
          color="#070514"
          resolution={512}
          blur={[280, 90]}
          mixBlur={1}
          mixStrength={9}
          mirror={0.5}
          roughness={0.85}
          metalness={0.55}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
        />
      </mesh>

      {/* glowing cyan cyber grid above the reflective floor */}
      <Grid
        position={[0, 0.004, 0]}
        args={[10, 10]}
        cellSize={0.55}
        cellThickness={0.7}
        cellColor="#00f0ff"
        sectionSize={2.75}
        sectionThickness={1.1}
        sectionColor="#00f0ff"
        fadeDistance={26}
        fadeStrength={1.4}
        infiniteGrid
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[3.1, 1.7, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial
          color={tint}
          transparent
          opacity={0.24}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export default function StageScene({ vehicle, spec, presetId, autoRotate }) {
  const animRef = useRef(null)
  const controlsRef = useRef(null)
  const procedural = <ProceduralCar type={vehicle?.type} spec={spec} rolling={autoRotate} />

  return (
    <>
      <fog attach="fog" args={['#05030f', 9, 24]} />

      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={2.3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* cyan + magenta rim lights so the bodywork catches an edge */}
      <pointLight position={[-4.6, 2.2, -3.4]} color="#00f0ff" intensity={38} distance={16} decay={2} />
      <pointLight position={[4.6, 2.2, 3.4]} color="#ff2a85" intensity={38} distance={16} decay={2} />
      <pointLight position={[0, 0.3, 0]} color={spec.bodyHex} intensity={7} distance={5} decay={2} />

      {/* local studio env map — no network fetch, clean reflections on the paint */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.6} position={[0, 5, 0]} scale={[10, 10, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={2.2} color="#00f0ff" position={[-6, 2, -4]} scale={[6, 3, 1]} />
        <Lightformer intensity={2.2} color="#ff2a85" position={[6, 2, 4]} scale={[6, 3, 1]} />
        <Lightformer intensity={1.1} position={[0, 1.2, 8]} scale={[8, 2, 1]} />
      </Environment>

      <BayFloor tint={spec.bodyHex} />

      {vehicle?.model3d ? (
        <ModelBoundary url={vehicle.model3d} fallback={procedural}>
          <Suspense fallback={procedural}>
            <GltfCar url={vehicle.model3d} bodyHex={spec.bodyHex} rideHeight={spec.rideHeight} />
          </Suspense>
        </ModelBoundary>
      ) : (
        procedural
      )}

      <CameraRig presetId={presetId} animRef={animRef} />

      <OrbitControls
        ref={controlsRef}
        target={ORBIT_TARGET}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={9.5}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI / 2 - 0.05}
        autoRotate={autoRotate}
        autoRotateSpeed={0.7}
        onStart={() => {
          animRef.current = null
        }}
      />
    </>
  )
}
