import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import StageScene from './stage3d/StageScene'
import { CAMERA_PRESETS, DEFAULT_PRESET_ID, getCameraPreset } from './stage3d/cameraPresets'
import { getStageSpec } from './stage3d/stageSpec'

/**
 * Cyberpunk bay stage for a vehicle.
 *
 * A real Three.js showroom: drag to orbit 360°, scroll to zoom, auto-rotate
 * toggle, and camera presets. The car is the chassis' `.glb` when the catalog
 * declares one, otherwise a procedural Three.js model shaped to the vehicle's
 * `type`. Selected parts drive the scene through `getStageSpec`, so paint,
 * aero, wheels, exhaust, ride height and brake calipers change live.
 */
export default function CarStage3D({ vehicle, activePaintHex, selectedParts = [], children }) {
  const [presetId, setPresetId] = useState(DEFAULT_PRESET_ID)
  const [autoRotate, setAutoRotate] = useState(true)

  const spec = useMemo(
    () => getStageSpec(selectedParts, vehicle, activePaintHex),
    [selectedParts, vehicle, activePaintHex],
  )

  // A different chassis rolls onto the stage: reset the camera framing.
  useEffect(() => {
    setPresetId(DEFAULT_PRESET_ID)
  }, [vehicle?.id])

  const startPosition = getCameraPreset(DEFAULT_PRESET_ID).position

  return (
    <div
      className="stage3d"
      data-stage={vehicle?.model3d ? 'gltf' : 'procedural'}
      data-vehicle-type={vehicle?.type ?? 'Coupe'}
      style={{ '--stage-tint': spec.bodyHex }}
    >
      <div className="stage3d-frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <p className="stage3d-hud">
        <span className="stage3d-hud-dot" aria-hidden="true" />
        <span className="stage3d-hud-label">360 BAY // DRAG TO ORBIT • SCROLL TO ZOOM</span>
        <button
          type="button"
          className={`stage3d-autorotate${autoRotate ? ' is-on' : ''}`}
          aria-pressed={autoRotate}
          onClick={() => setAutoRotate((on) => !on)}
          data-stage-autorotate
        >
          AUTO {autoRotate ? 'ON' : 'OFF'}
        </button>
      </p>

      <div className="stage3d-body">
        <Canvas
          className="stage3d-canvas"
          data-stage-canvas
          shadows
          dpr={[1, 1.8]}
          camera={{ position: startPosition, fov: 32 }}
          gl={{ antialias: true, alpha: true }}
        >
          <StageScene
            vehicle={vehicle}
            spec={spec}
            presetId={presetId}
            autoRotate={autoRotate}
          />
        </Canvas>

        {children}
      </div>

      <div className="stage3d-presets" role="group" aria-label="Camera angles">
        {CAMERA_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`stage3d-preset${presetId === preset.id ? ' is-active' : ''}`}
            aria-pressed={presetId === preset.id}
            onClick={() => setPresetId(preset.id)}
            data-camera-preset={preset.id}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  )
}
