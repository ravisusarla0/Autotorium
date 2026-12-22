import { useEffect } from 'react'
import { playUiClick, unlockAudio } from '../utils/soundEffects'

// Every interactive surface that flashes the neon glitch and chirps on click.
const FX_SELECTOR = 'button, .part-card, .platform-card, [data-glitch]'

// Match the 200ms animation plus a little slack.
const GLITCH_MS = 260

// One timer per element, so rapid clicks restart the animation instead of
// stacking classes.
const glitchTimers = new WeakMap()

function flashGlitch(element) {
  element.classList.remove('is-glitching')
  // Force a reflow so the same animation can retrigger on the next click.
  void element.offsetWidth
  element.classList.add('is-glitching')

  // A click that changes state makes React rewrite className (e.g. a part card
  // turning "is-selected"), which would drop the class before the first frame.
  // Keep re-asserting it across the start of the animation.
  const deadline = performance.now() + 80
  const reassert = () => {
    if (!element.isConnected || performance.now() > deadline) return
    if (!element.classList.contains('is-glitching')) element.classList.add('is-glitching')
    window.requestAnimationFrame(reassert)
  }
  window.requestAnimationFrame(reassert)

  window.clearTimeout(glitchTimers.get(element))
  glitchTimers.set(
    element,
    window.setTimeout(() => {
      element.classList.remove('is-glitching')
      glitchTimers.delete(element)
    }, GLITCH_MS),
  )
}

// Global interaction feedback: neon glitch flash + tactile UI chirp on any
// click of a button, part card or vehicle card. Listening once on the document
// keeps every component free of per-element handlers.
export default function useClickFx() {
  useEffect(() => {
    const handleClick = (event) => {
      // The first gesture of the session unlocks the audio context.
      unlockAudio()

      const target =
        event.target instanceof Element ? event.target.closest(FX_SELECTOR) : null
      if (!target || target.matches(':disabled, [aria-disabled="true"]')) return

      playUiClick()
      flashGlitch(target)
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])
}
