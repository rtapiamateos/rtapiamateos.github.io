/**
 * WINAMP v97 // Motor French House 100% Web Audio API (0 KB de audio).
 * Bombo, palmas, hi-hats de ruido, línea de bajo y acordes "stab" pasan por un
 * filtro paso bajo con LFO (el clásico barrido filter-house) y un ducking tipo
 * sidechain en cada golpe de bombo. Programación con lookahead para timing estable.
 */

const BPM = 123
const STEPS = 16
const LOOKAHEAD_MS = 25
const SCHEDULE_AHEAD = 0.12

// Progresión Am7 – Fmaj7 – Cmaj7 – G6 (una por compás)
const PROGRESSION: { bass: number; chord: number[] }[] = [
  { bass: 55.0, chord: [220.0, 261.63, 329.63, 392.0] },
  { bass: 43.65, chord: [174.61, 220.0, 261.63, 329.63] },
  { bass: 65.41, chord: [261.63, 329.63, 392.0, 493.88] },
  { bass: 49.0, chord: [196.0, 246.94, 293.66, 329.63] },
]

// Patrones de 16 pasos
const KICK = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
const CLAP = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
const OPEN_HAT = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
const CLOSED_HAT = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1]
// bajo: 0 = silencio, 1 = raíz, 2 = octava
const BASS = [0, 0, 1, 0, 0, 2, 1, 0, 0, 0, 1, 0, 0, 2, 1, 2]
const STAB = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

export class FrenchHouseEngine {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private musicBus!: GainNode
  private duck!: GainNode
  private filter!: BiquadFilterNode
  private noise!: AudioBuffer
  private timer: number | null = null
  private nextTime = 0
  private step = 0
  private bar = 0
  analyser: AnalyserNode | null = null
  onStep?: (step: number, bar: number) => void

  get playing() {
    return this.timer !== null
  }

  private init() {
    const ctx = new AudioContext()
    this.ctx = ctx

    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    comp.attack.value = 0.003
    comp.release.value = 0.15

    this.master = ctx.createGain()
    this.master.gain.value = 0.6
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 128
    this.analyser.smoothingTimeConstant = 0.75

    this.master.connect(comp)
    comp.connect(this.analyser)
    this.analyser.connect(ctx.destination)

    // Bus musical (bajo + acordes) -> ducking -> filtro con LFO -> master
    this.musicBus = ctx.createGain()
    this.duck = ctx.createGain()
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 1400
    this.filter.Q.value = 7
    const lfo = ctx.createOscillator()
    const lfoDepth = ctx.createGain()
    lfo.frequency.value = BPM / 60 / 32 // un barrido cada 8 compases
    lfoDepth.gain.value = 1100
    lfo.connect(lfoDepth).connect(this.filter.frequency)
    lfo.start()
    this.musicBus.connect(this.duck).connect(this.filter).connect(this.master)

    // Buffer de ruido blanco para hats y palmas
    const len = ctx.sampleRate
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  }

  async start() {
    if (!this.ctx) this.init()
    const ctx = this.ctx!
    if (ctx.state === 'suspended') await ctx.resume()
    if (this.timer !== null) return
    this.step = 0
    this.bar = 0
    this.nextTime = ctx.currentTime + 0.06
    this.master.gain.cancelScheduledValues(ctx.currentTime)
    this.master.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.02)
    this.timer = window.setInterval(() => this.scheduler(), LOOKAHEAD_MS)
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    if (this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05)
      const ctx = this.ctx
      window.setTimeout(() => ctx.state === 'running' && this.timer === null && ctx.suspend(), 400)
    }
  }

  private volume = 0.6
  setVolume(v: number) {
    this.volume = v
    if (this.ctx && this.timer !== null) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03)
  }

  private scheduler() {
    const ctx = this.ctx!
    const stepDur = 60 / BPM / 4
    while (this.nextTime < ctx.currentTime + SCHEDULE_AHEAD) {
      this.playStep(this.step, this.bar, this.nextTime)
      const s = this.step
      const b = this.bar
      const delay = Math.max(0, (this.nextTime - ctx.currentTime) * 1000)
      window.setTimeout(() => this.onStep?.(s, b), delay)
      // ligero swing en los semicorcheas impares
      this.nextTime += stepDur * (this.step % 2 === 0 ? 1.08 : 0.92)
      this.step = (this.step + 1) % STEPS
      if (this.step === 0) this.bar = (this.bar + 1) % PROGRESSION.length
    }
  }

  private playStep(step: number, bar: number, t: number) {
    const { bass, chord } = PROGRESSION[bar]
    if (KICK[step]) this.kick(t)
    if (CLAP[step]) this.clap(t)
    if (OPEN_HAT[step]) this.hat(t, 0.16, 0.22)
    if (CLOSED_HAT[step]) this.hat(t, 0.035, 0.07)
    if (BASS[step]) this.bassNote(t, bass * BASS[step])
    if (STAB[step]) this.stab(t, chord)
  }

  private kick(t: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.setValueAtTime(160, t)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.11)
    g.gain.setValueAtTime(1.0, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
    o.connect(g).connect(this.master)
    o.start(t)
    o.stop(t + 0.4)
    // sidechain: hunde el bus musical y lo recupera
    this.duck.gain.cancelScheduledValues(t)
    this.duck.gain.setValueAtTime(0.25, t)
    this.duck.gain.linearRampToValueAtTime(1, t + 0.22)
  }

  private noiseSource(t: number, dur: number) {
    const src = this.ctx!.createBufferSource()
    src.buffer = this.noise
    src.start(t, Math.random() * 0.5, dur + 0.05)
    return src
  }

  private hat(t: number, decay: number, level: number) {
    const ctx = this.ctx!
    const src = this.noiseSource(t, decay)
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 7500
    const g = ctx.createGain()
    g.gain.setValueAtTime(level, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + decay)
    src.connect(hp).connect(g).connect(this.master)
  }

  private clap(t: number) {
    const ctx = this.ctx!
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1400
    bp.Q.value = 0.9
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    // tres micro-golpes + cola
    ;[0, 0.012, 0.024].forEach((o) => {
      g.gain.setValueAtTime(0.55, t + o)
      g.gain.exponentialRampToValueAtTime(0.08, t + o + 0.01)
    })
    g.gain.setValueAtTime(0.4, t + 0.036)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22)
    this.noiseSource(t, 0.25).connect(bp).connect(g).connect(this.master)
  }

  private bassNote(t: number, freq: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = freq
    const sub = ctx.createOscillator()
    sub.type = 'square'
    sub.frequency.value = freq / 2
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = 9
    lp.frequency.setValueAtTime(1800, t)
    lp.frequency.exponentialRampToValueAtTime(220, t + 0.16)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24)
    const subG = ctx.createGain()
    subG.gain.value = 0.35
    o.connect(lp)
    sub.connect(subG).connect(lp)
    lp.connect(g).connect(this.musicBus)
    o.start(t)
    sub.start(t)
    o.stop(t + 0.26)
    sub.stop(t + 0.26)
  }

  private stab(t: number, chord: number[]) {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.32)
    g.connect(this.musicBus)
    chord.forEach((f) => {
      ;[-7, 7].forEach((detune) => {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = f
        o.detune.value = detune
        o.connect(g)
        o.start(t)
        o.stop(t + 0.34)
      })
    })
  }
}
