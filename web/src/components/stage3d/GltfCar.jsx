import { Component, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'

// Materials the exterior paint upgrade is allowed to re-tint.
const BODY_MATERIAL = /body|paint|carpaint|chassis|exterior/i

/** Loads a `.glb` chassis and re-tints its body materials to the active paint. */
function GltfCar({ url, bodyHex, rideHeight }) {
  const { scene } = useGLTF(url)
  const model = useMemo(() => scene.clone(true), [scene])

  useEffect(() => {
    const materials = new Set()
    model.traverse((object) => {
      if (!object.isMesh) return
      const list = Array.isArray(object.material) ? object.material : [object.material]
      list.forEach((material) => material && materials.add(material))
    })

    const all = [...materials]
    const named = all.filter((material) => BODY_MATERIAL.test(material.name ?? ''))
    // Unnamed/oddly named models would otherwise ignore the paint upgrade.
    const targets = named.length > 0 ? named : all

    targets.forEach((material) => {
      if (!material.color) return
      material.color.set(bodyHex)
      if ('metalness' in material) material.metalness = 0.7
      if ('roughness' in material) material.roughness = 0.28
    })
  }, [model, bodyHex])

  return <primitive object={model} position={[0, -rideHeight, 0]} />
}

/** Falls back to the procedural car when a `.glb` is missing or broken. */
export class ModelBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.url !== this.props.url && this.state.failed) this.setState({ failed: false })
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default GltfCar
