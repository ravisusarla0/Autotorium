import { useCallback, useEffect, useState } from 'react'

// Autotorium cockpit SFX — every sound is synthesized with the Web Audio API,
// so the app ships no audio assets. Two voices are exposed:
//   playUiClick()  — a crisp, high-tech blip on interactive clicks
//   playBayLock()  — a hydraulic bay-lock: filtered noise hiss, a descending
//                    servo whine and a pneumatic thud + latch click
// Browsers only allow audio after a user gesture, so the AudioContext is built
// lazily on the first interaction and resumed whenever it fell asleep. Every
// call is wrapped so a blocked/unsupported context never throws.

const MUTE_KEY = 'autotorium_sfx_muted'

let audioContext = null
let masterGain = null
let noiseBuffer = null
let muted = readMuted()
const muteListeners = new Set()

function readMuted() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function isSfxMuted() {
  return muted
}

export function setSfxMuted(next) {
  muted = Boolean(next)
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // Storage can be unavailable (private mode / quotas). Muting still works this session.
  }
  if (audioContext && masterGain) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 1, audioContext.currentTime, 0.015)
  }
  muteListeners.forEach((listener) => listener(muted))
}

// Returns the state after the flip so callers can react to unmuting.
export function toggleSfxMuted() {
  setSfxMuted(!muted)
  return muted
}

export function subscribeSfxMuted(listener) {
  muteListeners.add(listener)
  return () => muteListeners.delete(listener)
}

// Lazily build the shared context + master bus. Returns null when Web Audio is
// unavailable or the browser refuses to start audio.
function getAudio() {
  if (typeof window === 'undefined') return null

  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext
    if (!AudioCtor) return null
    try {
      audioContext = new AudioCtor()
      masterGain = audioContext.createGain()
      masterGain.gain.value = muted ? 0 : 1
      masterGain.connect(audioContext.destination)
    } catch {
      audioContext = null
      masterGain = null
      return null
    }
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {})
  }

  return audioContext
}

// Call from a user gesture (first click) so the context is unlocked up front.
export function unlockAudio() {
  getAudio()
}

// One second of white noise, reused by every noise-based voice.
function noiseSource(ctx) {
  if (!noiseBuffer) {
    const length = Math.floor(ctx.sampleRate)
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let index = 0; index < length; index += 1) {
      data[index] = Math.random() * 2 - 1
    }
  }
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer
  source.loop = true
  return source
}

// Short, quiet UI chirp: a fast downward blip plus a noise transient.
export function playUiClick() {
  if (muted) return
  const ctx = getAudio()
  if (!ctx) return

  const now = ctx.currentTime

  const blip = ctx.createOscillator()
  const blipGain = ctx.createGain()
  blip.type = 'square'
  blip.frequency.setValueAtTime(2100, now)
  blip.frequency.exponentialRampToValueAtTime(900, now + 0.045)
  blipGain.gain.setValueAtTime(0.0001, now)
  blipGain.gain.exponentialRampToValueAtTime(0.055, now + 0.004)
  blipGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)
  blip.connect(blipGain).connect(masterGain)
  blip.start(now)
  blip.stop(now + 0.08)

  const tick = noiseSource(ctx)
  const tickFilter = ctx.createBiquadFilter()
  const tickGain = ctx.createGain()
  tickFilter.type = 'highpass'
  tickFilter.frequency.value = 3200
  tickGain.gain.setValueAtTime(0.05, now)
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)
  tick.connect(tickFilter).connect(tickGain).connect(masterGain)
  tick.start(now)
  tick.stop(now + 0.04)
}

// ~0.85s mechanical bay lock: car rolling onto the lift and clamping down.
export function playBayLock() {
  if (muted) return
  const ctx = getAudio()
  if (!ctx) return

  const now = ctx.currentTime

  // 1. Hydraulic hiss — noise through a band-pass sweeping open then closing.
  const hiss = noiseSource(ctx)
  const hissBand = ctx.createBiquadFilter()
  const hissGain = ctx.createGain()
  hissBand.type = 'bandpass'
  hissBand.Q.value = 1.1
  hissBand.frequency.setValueAtTime(620, now)
  hissBand.frequency.exponentialRampToValueAtTime(2600, now + 0.18)
  hissBand.frequency.exponentialRampToValueAtTime(760, now + 0.62)
  hissGain.gain.setValueAtTime(0.0001, now)
  hissGain.gain.exponentialRampToValueAtTime(0.2, now + 0.06)
  hissGain.gain.exponentialRampToValueAtTime(0.1, now + 0.4)
  hissGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.66)
  hiss.connect(hissBand).connect(hissGain).connect(masterGain)
  hiss.start(now)
  hiss.stop(now + 0.7)

  // 2. Descending metallic servo whine — the lift motor winding down.
  const servo = ctx.createOscillator()
  const servoFilter = ctx.createBiquadFilter()
  const servoGain = ctx.createGain()
  servo.type = 'sawtooth'
  servo.frequency.setValueAtTime(760, now + 0.04)
  servo.frequency.exponentialRampToValueAtTime(150, now + 0.58)
  servoFilter.type = 'lowpass'
  servoFilter.frequency.setValueAtTime(2600, now)
  servoFilter.frequency.exponentialRampToValueAtTime(700, now + 0.6)
  servoGain.gain.setValueAtTime(0.0001, now + 0.04)
  servoGain.gain.exponentialRampToValueAtTime(0.07, now + 0.1)
  servoGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6)
  servo.connect(servoFilter).connect(servoGain).connect(masterGain)
  servo.start(now + 0.04)
  servo.stop(now + 0.62)

  // 3. Heavy pneumatic thud — the clamp slamming home.
  const thud = ctx.createOscillator()
  const thudGain = ctx.createGain()
  thud.type = 'sine'
  thud.frequency.setValueAtTime(150, now + 0.56)
  thud.frequency.exponentialRampToValueAtTime(42, now + 0.86)
  thudGain.gain.setValueAtTime(0.0001, now + 0.56)
  thudGain.gain.exponentialRampToValueAtTime(0.45, now + 0.58)
  thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.88)
  thud.connect(thudGain).connect(masterGain)
  thud.start(now + 0.56)
  thud.stop(now + 0.9)

  // 4. Latch click riding on top of the thud.
  const latch = noiseSource(ctx)
  const latchFilter = ctx.createBiquadFilter()
  const latchGain = ctx.createGain()
  latchFilter.type = 'highpass'
  latchFilter.frequency.value = 1800
  latchGain.gain.setValueAtTime(0.15, now + 0.57)
  latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.64)
  latch.connect(latchFilter).connect(latchGain).connect(masterGain)
  latch.start(now + 0.57)
  latch.stop(now + 0.65)
}

// Shared mute state + voices for components.
export function useSoundEffects() {
  const [isMuted, setIsMuted] = useState(readMuted)

  useEffect(() => subscribeSfxMuted(setIsMuted), [])

  const toggleMuted = useCallback(() => toggleSfxMuted(), [])

  return { muted: isMuted, toggleMuted, playUiClick, playBayLock, unlockAudio }
}
