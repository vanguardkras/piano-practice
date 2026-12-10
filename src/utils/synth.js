let audioContext = null

/** Plays a short soft tone for a key (used for on-screen and computer-keyboard input). */
export function playTone(midi) {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    const now = audioContext.currentTime
    oscillator.type = 'triangle'
    oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12)
    gain.gain.setValueAtTime(0.25, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8)
    oscillator.connect(gain).connect(audioContext.destination)
    oscillator.start()
    oscillator.stop(now + 0.8)
  } catch {
    // no audio available
  }
}
