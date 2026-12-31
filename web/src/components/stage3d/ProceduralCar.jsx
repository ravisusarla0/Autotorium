import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'

// Chassis silhouettes. X is the car's length axis (front = +X), Z its width,
// Y up. One scene unit ≈ one metre, so the wheels sit at a believable radius.
const PROFILES = {
  Coupe: { length: 4.34, width: 1.84, bodyH: 0.6, bodyY: 0.5, cabinL: 1.5, cabinX: -0.3, cabinH: 0.42, cabinW: 0.84, wheelbase: 2.56, wheelR: 0.33, track: 1.6 },
  Sedan: { length: 4.5, width: 1.82, bodyH: 0.66, bodyY: 0.53, cabinL: 1.95, cabinX: -0.2, cabinH: 0.46, cabinW: 0.85, wheelbase: 2.66, wheelR: 0.33, track: 1.58 },
  Hatchback: { length: 3.92, width: 1.72, bodyH: 0.68, bodyY: 0.53, cabinL: 1.6, cabinX: -0.36, cabinH: 0.5, cabinW: 0.85, wheelbase: 2.36, wheelR: 0.31, track: 1.5 },
  SUV: { length: 4.62, width: 1.94, bodyH: 0.82, bodyY: 0.6, cabinL: 2.1, cabinX: -0.24, cabinH: 0.54, cabinW: 0.87, wheelbase: 2.72, wheelR: 0.37, track: 1.66 },
  Muscle: { length: 4.72, width: 1.98, bodyH: 0.62, bodyY: 0.51, cabinL: 1.42, cabinX: -0.5, cabinH: 0.4, cabinW: 0.82, wheelbase: 2.74, wheelR: 0.34, track: 1.7 },
  Roadster: { length: 4.12, width: 1.78, bodyH: 0.58, bodyY: 0.47, cabinL: 0.9, cabinX: -0.36, cabinH: 0.3, cabinW: 0.8, wheelbase: 2.4, wheelR: 0.32, track: 1.54 },
  Supercar: { length: 4.5, width: 2.02, bodyH: 0.52, bodyY: 0.42, cabinL: 1.28, cabinX: -0.24, cabinH: 0.36, cabinW: 0.78, wheelbase: 2.62, wheelR: 0.34, track: 1.74 },
}

const DEFAULT_PROFILE = PROFILES.Coupe
const CARBON = '#0c0f16'

/**
 * One face of a rim: face plate, spokes, caliper and hub cap. Rendered on both
 * sides of the wheel so the finish shows whichever side of the car is in view.
 */
function WheelFace({ side, wheel, caliperHex, rimR, tyreW }) {
  const y = side * tyreW * 0.42
  const spokeY = y + side * 0.03

  return (
    <group>
      <mesh position={[0, y, 0]}>
        <cylinderGeometry args={[rimR * 0.92, rimR * 0.92, 0.025, 28]} />
        <meshStandardMaterial color={wheel.rimHex} metalness={0.88} roughness={0.32} />
      </mesh>

      {Array.from({ length: wheel.spokes }, (_, index) => {
        const angle = (index / wheel.spokes) * Math.PI * 2
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * rimR * 0.5, spokeY, Math.sin(angle) * rimR * 0.5]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[rimR * 1.04, 0.055, rimR * 0.15]} />
            <meshStandardMaterial color={wheel.rimHex} metalness={0.95} roughness={0.22} />
          </mesh>
        )
      })}

      {/* caliper sits between the spokes, so its colour reads from outside */}
      <mesh
        position={[Math.cos(2.3) * rimR * 0.64, spokeY, Math.sin(2.3) * rimR * 0.64]}
        rotation={[0, -2.3, 0]}
      >
        <boxGeometry args={[rimR * 0.46, 0.11, rimR * 0.24]} />
        <meshStandardMaterial color={caliperHex} metalness={0.5} roughness={0.35} />
      </mesh>

      <mesh position={[0, spokeY + side * 0.02, 0]}>
        <cylinderGeometry args={[rimR * 0.17, rimR * 0.17, 0.06, 12]} />
        <meshStandardMaterial color="#2b313a" metalness={0.9} roughness={0.35} />
      </mesh>
    </group>
  )
}

function Wheel({ position, radius, wheel, caliperHex, rolling }) {
  const hubRef = useRef(null)
  // Rim size only changes how much of the wheel is metal — the tyre's outer
  // radius stays put, so a bigger rim never lifts the car off the floor.
  const rimR = radius * (0.56 + (wheel.rimSize - 15) * 0.035)
  const tyreW = radius * 0.8

  useFrame((_, delta) => {
    if (rolling && hubRef.current) hubRef.current.rotation.y += delta * 1.1
  })

  return (
    // Rotated so the wheel's axle (local Y) points along the car's width.
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[(radius + rimR) / 2, (radius - rimR) / 2, 10, 32]} />
        <meshStandardMaterial color="#0e1116" metalness={0.2} roughness={0.88} />
      </mesh>

      <group ref={hubRef}>
        <mesh>
          <cylinderGeometry args={[rimR * 0.88, rimR * 0.88, tyreW * 0.62, 24]} />
          <meshStandardMaterial color={wheel.rimHex} metalness={0.85} roughness={0.36} />
        </mesh>
        <WheelFace side={1} wheel={wheel} caliperHex={caliperHex} rimR={rimR} tyreW={tyreW} />
        <WheelFace side={-1} wheel={wheel} caliperHex={caliperHex} rimR={rimR} tyreW={tyreW} />
      </group>
    </group>
  )
}

function Exhaust({ p, titanium }) {
  const tips = titanium ? [-0.26, 0.26] : [0.24]
  const radius = titanium ? 0.075 : 0.05

  return (
    <group>
      {tips.map((z) => (
        <mesh
          key={z}
          position={[-p.length / 2 - 0.02, 0.22, p.width * z]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[radius, radius, 0.2, 20]} />
          <meshStandardMaterial
            color={titanium ? '#c8ccd4' : '#6e737b'}
            metalness={1}
            roughness={titanium ? 0.22 : 0.45}
            emissive={titanium ? '#2b1d4a' : '#000000'}
            emissiveIntensity={titanium ? 0.9 : 0}
          />
        </mesh>
      ))}
    </group>
  )
}

function RearWing({ p, topY }) {
  const zOffset = p.width * 0.3

  return (
    <group position={[-p.length / 2 + 0.4, topY, 0]}>
      {[-zOffset, zOffset].map((z) => (
        <mesh key={z} position={[0, 0.14, z]} castShadow>
          <boxGeometry args={[0.1, 0.3, 0.05]} />
          <meshStandardMaterial color={CARBON} metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
      <RoundedBox args={[0.44, 0.05, p.width * 0.94]} radius={0.02} smoothness={3} position={[0, 0.3, 0]} castShadow>
        <meshStandardMaterial color={CARBON} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      {[-p.width * 0.47, p.width * 0.47].map((z) => (
        <mesh key={z} position={[0, 0.3, z]} castShadow>
          <boxGeometry args={[0.4, 0.14, 0.03]} />
          <meshStandardMaterial color={CARBON} metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Detailed procedural car built from Three.js primitives — used for every
 * chassis without a `.glb`, and as the fallback when a model fails to load.
 * Everything the configurator can change (paint, wing, wheels, exhaust, ride
 * height, calipers) is read from the `spec` prop.
 */
export default function ProceduralCar({ type, spec, rolling = false }) {
  const p = PROFILES[type] ?? DEFAULT_PROFILE
  const halfL = p.length / 2
  const halfW = p.width / 2
  const topY = p.bodyY + p.bodyH / 2
  const cabinTop = topY + p.cabinH
  const openTop = type === 'Roadster'
  const wheelZ = halfW - 0.06

  const paint = {
    color: spec.bodyHex,
    metalness: 0.62,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.15,
  }

  return (
    <group>
      {/* body drops toward the floor with a coilover set fitted */}
      <group position={[0, -spec.rideHeight, 0]}>
        <RoundedBox
          args={[p.length, p.bodyH, p.width]}
          radius={0.16}
          smoothness={4}
          position={[0, p.bodyY, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial {...paint} />
        </RoundedBox>

        {/* greenhouse: tinted glass with a painted roof panel on top */}
        <RoundedBox
          args={[p.cabinL, p.cabinH, p.width * p.cabinW]}
          radius={0.1}
          smoothness={4}
          position={[p.cabinX, topY + p.cabinH / 2 - 0.03, 0]}
          castShadow
        >
          <meshPhysicalMaterial
            color="#0b1b2b"
            metalness={0.4}
            roughness={0.08}
            transparent
            opacity={0.92}
            envMapIntensity={1.4}
          />
        </RoundedBox>

        {!openTop && (
          <RoundedBox
            args={[p.cabinL * 0.66, 0.07, p.width * p.cabinW * 0.96]}
            radius={0.03}
            smoothness={3}
            position={[p.cabinX - p.cabinL * 0.04, cabinTop - 0.02, 0]}
            castShadow
          >
            <meshPhysicalMaterial {...paint} />
          </RoundedBox>
        )}

        {/* headlights */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[halfL - 0.04, p.bodyY + p.bodyH * 0.18, side * halfW * 0.6]}>
            <boxGeometry args={[0.08, 0.1, p.width * 0.22]} />
            <meshStandardMaterial color="#eaf7ff" emissive="#bfe9ff" emissiveIntensity={2.2} toneMapped={false} />
          </mesh>
        ))}

        {/* taillights */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[-halfL + 0.03, p.bodyY + p.bodyH * 0.2, side * halfW * 0.58]}>
            <boxGeometry args={[0.07, 0.09, p.width * 0.26]} />
            <meshStandardMaterial color="#ff2a55" emissive="#ff2a55" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
        ))}

        {/* front splitter + side skirts + rear diffuser grow with an aero kit */}
        <mesh position={[halfL - (spec.aero ? 0.16 : 0.1), spec.aero ? 0.1 : 0.13, 0]} castShadow>
          <boxGeometry args={[spec.aero ? 0.56 : 0.3, spec.aero ? 0.06 : 0.05, p.width * (spec.aero ? 1.0 : 0.9)]} />
          <meshStandardMaterial color={spec.aero ? CARBON : '#161a21'} metalness={0.4} roughness={0.55} />
        </mesh>

        {[-1, 1].map((side) => (
          <mesh key={side} position={[0, spec.aero ? 0.16 : 0.13, side * (halfW - 0.01)]} castShadow>
            <boxGeometry args={[p.wheelbase * 0.68, spec.aero ? 0.11 : 0.06, 0.09]} />
            <meshStandardMaterial color={spec.aero ? CARBON : '#161a21'} metalness={0.4} roughness={0.55} />
          </mesh>
        ))}

        <mesh position={[-halfL + 0.12, 0.12, 0]}>
          <boxGeometry args={[spec.aero ? 0.42 : 0.24, 0.05, p.width * 0.78]} />
          <meshStandardMaterial color={CARBON} metalness={0.4} roughness={0.6} />
        </mesh>

        {spec.aero ? (
          <RearWing p={p} topY={topY} />
        ) : (
          <RoundedBox
            args={[0.2, 0.05, p.width * 0.74]}
            radius={0.02}
            smoothness={3}
            position={[-halfL + 0.1, topY + 0.02, 0]}
          >
            <meshPhysicalMaterial {...paint} />
          </RoundedBox>
        )}

        <Exhaust p={p} titanium={spec.exhaust === 'titanium'} />
      </group>

      {[-1, 1].map((xSide) =>
        [-1, 1].map((zSide) => (
          <Wheel
            key={`${xSide}-${zSide}`}
            position={[(p.wheelbase / 2) * xSide, p.wheelR, wheelZ * zSide]}
            radius={p.wheelR}
            wheel={spec.wheel}
            caliperHex={spec.caliperHex}
            rolling={rolling}
          />
        )),
      )}
    </group>
  )
}
