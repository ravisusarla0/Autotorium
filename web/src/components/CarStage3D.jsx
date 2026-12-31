import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import '@google/model-viewer'
import VehiclePhoto from './VehiclePhoto'

// Quick camera angles — model-viewer orbit strings ("yaw pitch radius").
const CAMERA_PRESETS = [
  { id: 'front', label: 'FRONT 3/4', orbit: '32deg 78deg 105%' },
  { id: 'side', label: 'SIDE', orbit: '92deg 80deg 110%' },
  { id: 'rear', label: 'REAR 3/4', orbit: '212deg 78deg 105%' },
  { id: 'top', label: 'TOP', orbit: '38deg 22deg 118%' },
]

// Materials the exterior paint upgrade is allowed to re-tint.
const BODY_MATERIAL = /body|paint|carpaint|chassis|exterior/i

// How long a preset pauses the turntable so the chosen angle holds still.
const PRESET_HOLD_MS = 3500

function hexToRgb(hex) {
  const clean = String(hex ?? '').replace('#', '').trim()
  const full = clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean
  if (!/^[0-9a-f]{6}$/i.test(full)) return null
  return [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16) / 255)
}

// Re-paints the model's body materials. Returns how many materials were touched.
function paintModel(viewer, hex) {
  const rgb = hexToRgb(hex)
  const materials = viewer?.model?.materials
  if (!rgb || !materials?.length) return 0

  const named = materials.filter((material) => BODY_MATERIAL.test(material.name ?? ''))
  // Unnamed/oddly named models would otherwise ignore the paint upgrade entirely.
  const targets = named.length > 0 ? named : materials

  targets.forEach((material) => {
    const pbr = material.pbrMetallicRoughness
    if (!pbr) return
    if (typeof pbr.setBaseColorFactor === 'function') {
      pbr.setBaseColorFactor([rgb[0], rgb[1], rgb[2], 1])
    } else {
      pbr.color?.setRGB?.(rgb[0], rgb[1], rgb[2])
    }
  })

  return targets.length
}

/**
 * Cyberpunk bay stage for a vehicle.
 *
 * With `vehicle.model3d` it renders Google's <model-viewer> with camera
 * controls, auto-rotate and live body-paint tinting. Without one — or when the
 * model file is missing — it renders an interactive cursor-tilt studio card, so
 * every chassis feels three-dimensional.
 */
export default function CarStage3D({ vehicle, activePaintHex, children }) {
  const viewerRef = useRef(null)
  const cardRef = useRef(null)
  const holdTimer = useRef(null)
  const [modelState, setModelState] = useState('idle') // idle | loading | ready | error
  const [activePreset, setActivePreset] = useState(CAMERA_PRESETS[0].id)

  const modelUrl = vehicle?.model3d ?? null
  const tint = useMemo(
    () => activePaintHex || vehicle?.defaultPaintHex || vehicle?.accent || '#00f0ff',
    [activePaintHex, vehicle?.accent, vehicle?.defaultPaintHex],
  )
  const hasModel = Boolean(modelUrl) && modelState !== 'error'
  const showModel = hasModel && modelState === 'ready'

  // A different chassis (or model file) rolls onto the stage: reset the viewer.
  useEffect(() => {
    setModelState(modelUrl ? 'loading' : 'idle')
    setActivePreset(CAMERA_PRESETS[0].id)
  }, [modelUrl, vehicle?.id])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer || !hasModel) return undefined

    const handleLoad = () => setModelState('ready')
    const handleError = () => setModelState('error')

    viewer.addEventListener('load', handleLoad)
    viewer.addEventListener('error', handleError)
    if (viewer.loaded) setModelState('ready')

    return () => {
      viewer.removeEventListener('load', handleLoad)
      viewer.removeEventListener('error', handleError)
    }
  }, [hasModel, modelUrl, vehicle?.id])

  // Keep the body colour in step with the paint upgrade, on load and on change.
  useEffect(() => {
    if (modelState !== 'ready') return
    paintModel(viewerRef.current, tint)
  }, [modelState, tint])

  useEffect(
    () => () => {
      window.clearTimeout(holdTimer.current)
    },
    [],
  )

  const handlePreset = useCallback((preset) => {
    setActivePreset(preset.id)
    const viewer = viewerRef.current
    if (!viewer) return

    // Glide to the new angle, holding the turntable still for a moment.
    viewer.interpolationDecay = 120
    viewer.cameraOrbit = preset.orbit
    viewer.autoRotate = false
    window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => {
      if (viewerRef.current) viewerRef.current.autoRotate = true
    }, PRESET_HOLD_MS)
  }, [])

  // Fallback stage: parallax tilt + specular sheen that tracks the cursor.
  const handleTilt = useCallback((event) => {
    const card = cardRef.current
    if (!card) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    card.style.setProperty('--tilt-x', `${((0.5 - y) * 13).toFixed(2)}deg`)
    card.style.setProperty('--tilt-y', `${((x - 0.5) * 17).toFixed(2)}deg`)
    card.style.setProperty('--sheen-x', `${(x * 100).toFixed(1)}%`)
    card.style.setProperty('--sheen-y', `${(y * 100).toFixed(1)}%`)
  }, [])

  const resetTilt = useCallback(() => {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--tilt-x', '0deg')
    card.style.setProperty('--tilt-y', '0deg')
    card.style.setProperty('--sheen-x', '50%')
    card.style.setProperty('--sheen-y', '14%')
  }, [])

  const hud = hasModel
    ? '3D BAY // DRAG TO ORBIT • SCROLL TO ZOOM'
    : '3D STUDIO // MOVE TO TILT • PAINT LIVE'

  return (
    <div
      className="stage3d"
      data-stage={hasModel ? 'model' : 'tilt'}
      data-model-state={modelState}
      style={{ '--stage-tint': tint }}
    >
      <div className="stage3d-grid" aria-hidden="true" />
      <div className="stage3d-underglow" aria-hidden="true" />
      <div className="stage3d-frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <p className="stage3d-hud">
        <span className="stage3d-hud-dot" aria-hidden="true" />
        {hud}
      </p>

      <div className="stage3d-body">
        {hasModel && (
          <model-viewer
            ref={viewerRef}
            className={`stage3d-model${showModel ? ' is-ready' : ''}`}
            src={modelUrl}
            alt={`${vehicle.name} interactive 3D model`}
            camera-controls
            auto-rotate
            auto-rotate-delay="1200"
            shadow-intensity="1.2"
            exposure="1.05"
            environment-image="neutral"
            camera-orbit={CAMERA_PRESETS[0].orbit}
            touch-action="pan-y"
            loading="lazy"
            data-stage-model={vehicle.id}
          />
        )}

        {!showModel && (
          <div
            className="stage3d-tilt"
            onPointerMove={handleTilt}
            onPointerLeave={resetTilt}
            onPointerCancel={resetTilt}
          >
            <div className="stage3d-tilt-card" ref={cardRef}>
              <VehiclePhoto vehicle={vehicle} eager />
              <span className="stage3d-sheen" aria-hidden="true" />
            </div>
          </div>
        )}

        {children}
      </div>

      {hasModel && (
        <div className="stage3d-presets" role="group" aria-label="Camera angles">
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`stage3d-preset${activePreset === preset.id ? ' is-active' : ''}`}
              aria-pressed={activePreset === preset.id}
              onClick={() => handlePreset(preset)}
              data-camera-preset={preset.id}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
