// Camera angles the preset buttons glide the orbit camera to.
// `position` is in scene units (1 unit ≈ 1 metre); the orbit target stays on
// the car's centre of mass.
export const CAMERA_PRESETS = [
  { id: 'front', label: 'FRONT 3/4', position: [3.4, 1.6, 3.8] },
  { id: 'side', label: 'SIDE', position: [0.35, 1.3, 5.4] },
  { id: 'rear', label: 'REAR', position: [-3.5, 1.7, -3.6] },
  { id: 'top', label: 'TOP', position: [0.7, 5.6, 2.2] },
  { id: 'reset', label: 'RESET', position: [3.7, 1.8, 4.1] },
]

export const DEFAULT_PRESET_ID = 'reset'

export const getCameraPreset = (id) =>
  CAMERA_PRESETS.find((preset) => preset.id === id) ?? CAMERA_PRESETS[CAMERA_PRESETS.length - 1]
