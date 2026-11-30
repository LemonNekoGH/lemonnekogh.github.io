<template>
  <div
    ref="root"
    class="ios-probe"
  >
    <div class="probe-diag">
      <span
        class="probe-pill"
        :class="rafFps !== null && rafFps >= 90 ? 'ok' : 'warn'"
      >
        rAF: <b>{{ rafFps !== null ? rafFps : '--' }} fps</b>
      </span>
      <span class="probe-pill">
        DPR: <b>{{ dpr !== null ? dpr : '--' }}</b>
      </span>
      <span
        class="probe-pill"
        :class="supportsLinear ? 'ok' : 'warn'"
      >
        linear(): <b>{{ supportsLinear ? '支持' : '不支持' }}</b>
      </span>
      <span
        class="probe-pill"
        :class="supportsSda ? 'ok' : 'warn'"
      >
        scroll(): <b>{{ supportsSda ? '支持' : '不支持' }}</b>
      </span>
    </div>

    <div
      v-if="rafFps !== null && rafFps >= 90"
      class="probe-env-note"
    >
      当前浏览器 rAF 已跑在 {{ rafFps }} fps（未触发 iOS 的 60fps 限制），四条轨道会一样顺滑；要肉眼看到红条与其他三条的反差，需在默认设置下的 120Hz iPhone / iPad Safari 中打开。
    </div>

    <div class="probe-tabs">
      <button
        type="button"
        class="probe-tab"
        :class="{ active: activeTab === 'overview' }"
        @click="selectTab('overview')"
      >
        1. 总览 &amp; 竞速
      </button>
      <button
        type="button"
        class="probe-tab"
        :class="{ active: activeTab === 'swipe' }"
        @click="selectTab('swipe')"
      >
        2. 横滑对比
      </button>
      <button
        type="button"
        class="probe-tab"
        :class="{ active: activeTab === 'sda' }"
        @click="selectTab('sda')"
      >
        3. 滚动驱动总览
      </button>
    </div>

    <div
      v-show="activeTab === 'overview'"
      class="probe-panel"
    >
      <div class="probe-box">
        <div class="probe-head">
          <span>A. 同屏竞速条（一眼分辨 60fps vs 120fps）</span>
          <button
            type="button"
            class="probe-btn"
            @click="toggleSlow"
          >
            {{ slowFactor === 1 ? '1x 正常' : '2.4x 慢放' }}
          </button>
        </div>
        <p class="probe-hint">
          盯着竖条纹边缘看：iOS 默认开启 60fps 限制时，红条（rAF）有明显重影/阶梯感，绿/黄/紫三条走 Core Animation 合成器则明显更锐利顺滑。
        </p>
        <div class="probe-tracks">
          <div class="probe-track-row">
            <div class="probe-track-label">
              <span>1. rAF 弹簧（60Hz 基准）</span>
              <span>主线程 rAF</span>
            </div>
            <div
              ref="raceTrack"
              class="probe-track"
            >
              <div
                ref="puckRaf"
                class="probe-puck raf"
              >
                rAF
              </div>
            </div>
          </div>
          <div class="probe-track-row">
            <div class="probe-track-label">
              <span>2. WAAPI CAKeyframeAnimation 弹簧</span>
              <span>Core Animation</span>
            </div>
            <div class="probe-track">
              <div
                ref="puckWaapi"
                class="probe-puck waapi"
              >
                WAAPI
              </div>
            </div>
          </div>
          <div class="probe-track-row">
            <div class="probe-track-label">
              <span>3. CSS transition + linear() 弹簧</span>
              <span>Core Animation</span>
            </div>
            <div class="probe-track">
              <div
                ref="puckTrans"
                class="probe-puck css-trans"
              >
                CSS
              </div>
            </div>
          </div>
          <div class="probe-track-row">
            <div class="probe-track-label">
              <span>4. 纯 CSS @keyframes 匀速往返</span>
              <span>Core Animation</span>
            </div>
            <div class="probe-track">
              <div class="probe-puck css-kf">
                KF
              </div>
            </div>
          </div>
        </div>
        <div class="probe-controls">
          <button
            type="button"
            class="probe-btn primary"
            @click="triggerRace"
          >
            同步弹一次
          </button>
          <button
            type="button"
            class="probe-btn"
            @click="toggleAuto"
          >
            {{ raceAuto ? '自动循环: 开' : '自动循环: 关' }}
          </button>
        </div>
      </div>

      <div class="probe-box">
        <div class="probe-head">
          <span>B. 模拟总览 3×2 卡片缩放</span>
          <button
            type="button"
            class="probe-btn primary"
            @click="toggleOverview"
          >
            {{ ovOpen ? '关闭总览' : '打开总览' }}
          </button>
        </div>
        <div class="probe-controls">
          <button
            type="button"
            class="probe-btn"
            :class="{ active: ovEngine === 'raf' }"
            @click="ovEngine = 'raf'"
          >
            引擎: rAF
          </button>
          <button
            type="button"
            class="probe-btn"
            :class="{ active: ovEngine === 'waapi' }"
            @click="ovEngine = 'waapi'"
          >
            引擎: WAAPI
          </button>
          <button
            type="button"
            class="probe-btn"
            :class="{ active: ovEngine === 'css' }"
            @click="ovEngine = 'css'"
          >
            引擎: CSS Transition
          </button>
        </div>
        <p class="probe-hint">
          切换引擎后反复点「打开/关闭总览」或直接点任意卡片，对比 6 张卡片同时缩放位移在默认 iOS Safari / WKWebView 下的流畅度。
        </p>
        <div
          ref="ovStage"
          class="probe-ov-stage"
        >
          <div
            v-for="(card, idx) in cards"
            :key="card.id"
            ref="ovCards"
            class="probe-ov-card"
            :class="{ 'is-active': idx === ovActive }"
            @click="selectOverviewCard(idx)"
          >
            <div class="probe-ov-head">
              <span>{{ card.title }}</span>
              <span class="probe-ov-sub">{{ card.sub }}</span>
            </div>
            <div class="probe-ov-body">
              <div class="probe-ov-line accent" />
              <div class="probe-ov-line" />
              <div class="probe-ov-line short" />
              <div class="probe-ov-line" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-show="activeTab === 'swipe'"
      class="probe-panel"
    >
      <div class="probe-box">
        <div class="probe-head">
          <span>A. 原生 scroll-snap 左右切页（120Hz）</span>
          <span class="probe-hint">{{ nativeIdx + 1 }} / {{ slides.length }}</span>
        </div>
        <div class="probe-swipe-demo">
          <div
            ref="nativePager"
            class="probe-native-pager"
            @scroll.passive="onNativeScroll"
          >
            <div
              v-for="slide in slides"
              :key="slide.title"
              class="probe-slide"
              :class="slide.cls"
            >
              <div>
                <b>{{ slide.title }}</b>
                <p class="probe-hint light">
                  左右轻划、快划、撞边缘回弹，由 iOS 合成器 UIScrollView 驱动
                </p>
              </div>
              <div class="probe-stripes" />
            </div>
          </div>
        </div>
      </div>

      <div class="probe-box">
        <div class="probe-head">
          <span>B. Pointer + rAF 弹簧横滑（60Hz 对照）</span>
          <span class="probe-hint">{{ jsIdx + 1 }} / {{ slides.length }}</span>
        </div>
        <div
          ref="jsViewport"
          class="probe-swipe-demo is-js"
          @pointerdown="onJsPointerDown"
          @pointermove="onJsPointerMove"
          @pointerup="onJsPointerEnd"
          @pointercancel="onJsPointerEnd"
        >
          <div
            ref="jsTrack"
            class="probe-js-track"
          >
            <div
              v-for="slide in slides"
              :key="slide.title"
              class="probe-slide"
              :class="slide.cls"
            >
              <div>
                <b>{{ slide.title }}</b>
                <p class="probe-hint light">
                  对比上方原生跟手延迟与竖条纹清晰度
                </p>
              </div>
              <div class="probe-stripes" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-show="activeTab === 'sda'"
      class="probe-panel"
    >
      <div class="probe-box">
        <div class="probe-head">
          <span>C. 原生滚动 + animation-timeline: scroll() 总览</span>
        </div>
        <p class="probe-hint">
          在下方区域手指上下滑动，或点按钮触发原生平滑滚动。支持 Threaded Scroll-driven Animations 的设备会直接由合成器驱动卡片变形。
        </p>
        <div class="probe-controls">
          <button
            type="button"
            class="probe-btn primary"
            @click="scrollSda('toggle')"
          >
            平滑滚动切换总览
          </button>
          <button
            type="button"
            class="probe-btn"
            @click="scrollSda('top')"
          >
            回全屏
          </button>
          <button
            type="button"
            class="probe-btn"
            @click="scrollSda('bottom')"
          >
            去总览
          </button>
        </div>
        <div class="probe-sda-shell">
          <div
            ref="sdaScroller"
            class="probe-sda-scroller"
          >
            <div class="probe-sda-sticky">
              <div
                ref="sdaStage"
                class="probe-sda-stage"
              >
                <div
                  v-for="(card, idx) in cards"
                  :key="card.id"
                  ref="sdaCards"
                  class="probe-sda-card"
                  :class="{ 'is-active': idx === 0 }"
                >
                  <div class="probe-ov-head">
                    <span>{{ card.title }}</span>
                    <span class="probe-ov-sub">scroll()</span>
                  </div>
                  <div class="probe-ov-body">
                    <div class="probe-ov-line accent" />
                    <div class="probe-ov-line" />
                    <div class="probe-ov-line short" />
                  </div>
                </div>
              </div>
            </div>
            <div class="probe-sda-snap" />
            <div class="probe-sda-snap" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface SpringOptions {
  duration?: number
  bounce?: number
  positionThreshold?: number
  velocityThreshold?: number
}

interface ScalarSpring {
  readonly position: number
  readonly velocity: number
  readonly target: number
  readonly isActive: boolean
  setTarget: (value: number) => void
  setVelocity: (value: number) => void
  jump: (value: number) => void
  advance: (dt: number) => number
}

interface OverviewCardState {
  sx: ScalarSpring
  sy: ScalarSpring
  ss: ScalarSpring
  cur: { x: number, y: number, s: number }
  anim: Animation | null
  startedAt: number
}

function createSpring(initial: number, options: SpringOptions = {}): ScalarSpring {
  const duration = options.duration ?? 0.5
  const bounce = options.bounce ?? 0.16
  const positionThreshold = options.positionThreshold ?? 0.01
  const velocityThreshold = options.velocityThreshold ?? 0.05
  const omega = (2 * Math.PI) / duration
  const zeta = 1 - bounce
  const maxStep = Math.min(1 / 120, 0.1 / omega)
  let position = initial
  let velocity = 0
  let target = initial
  let active = false

  return {
    get position() { return position },
    get velocity() { return velocity },
    get target() { return target },
    get isActive() { return active },
    setTarget(value: number) {
      target = value
      active = position !== target || velocity !== 0
    },
    setVelocity(value: number) {
      velocity = value
      active = velocity !== 0 || position !== target
    },
    jump(value: number) {
      position = value
      target = value
      velocity = 0
      active = false
    },
    advance(deltaSeconds: number) {
      if (!active || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return position
      }
      let remaining = deltaSeconds
      while (remaining > 0 && active) {
        const dt = Math.min(remaining, maxStep)
        const acc = -2 * zeta * omega * velocity - omega * omega * (position - target)
        velocity += acc * dt
        position += velocity * dt
        if (Math.abs(velocity) <= velocityThreshold && Math.abs(position - target) <= positionThreshold) {
          position = target
          velocity = 0
          active = false
        }
        remaining -= dt
      }
      return position
    },
  }
}

function sampleKeyframes(
  springs: { x: ScalarSpring, y: ScalarSpring, s: ScalarSpring },
  options: { duration: number, bounce: number },
): { durationMs: number, keyframes: Keyframe[] } {
  const step = 1 / 60
  const cx = createSpring(springs.x.position, { duration: options.duration, bounce: options.bounce, positionThreshold: 0.2, velocityThreshold: 2 })
  const cy = createSpring(springs.y.position, { duration: options.duration, bounce: options.bounce, positionThreshold: 0.2, velocityThreshold: 2 })
  const cs = createSpring(springs.s.position, { duration: options.duration, bounce: options.bounce, positionThreshold: 0.0005, velocityThreshold: 0.005 })
  cx.setVelocity(springs.x.velocity)
  cx.setTarget(springs.x.target)
  cy.setVelocity(springs.y.velocity)
  cy.setTarget(springs.y.target)
  cs.setVelocity(springs.s.velocity)
  cs.setTarget(springs.s.target)

  const raw: Array<{ time: number, transform: string }> = [
    { time: 0, transform: `translate3d(${cx.position}px, ${cy.position}px, 0) scale(${cs.position})` },
  ]
  let elapsed = 0
  while (elapsed < 6 && (cx.isActive || cy.isActive || cs.isActive)) {
    elapsed += step
    cx.advance(step)
    cy.advance(step)
    cs.advance(step)
    raw.push({ time: elapsed, transform: `translate3d(${cx.position}px, ${cy.position}px, 0) scale(${cs.position})` })
  }
  const finalTransform = `translate3d(${springs.x.target}px, ${springs.y.target}px, 0) scale(${springs.s.target})`
  if (raw.length > 1) {
    raw[raw.length - 1] = { time: elapsed, transform: finalTransform }
  }
  const total = Math.max(step, elapsed)
  const stride = Math.max(1, Math.ceil((raw.length - 1) / 119))
  const keyframes: Keyframe[] = []
  for (let i = 0; i < raw.length; i += stride) {
    const sample = raw[i]!
    keyframes.push({ offset: Math.min(1, sample.time / total), transform: sample.transform })
  }
  if (keyframes[keyframes.length - 1]?.offset !== 1) {
    keyframes.push({ offset: 1, transform: finalTransform })
  }
  else {
    keyframes[keyframes.length - 1] = { offset: 1, transform: finalTransform }
  }
  return { durationMs: Math.round(total * 1000), keyframes }
}

const cards = [
  { id: 'chat', title: 'Chat', sub: 'Session' },
  { id: 'changes', title: 'Changes', sub: '12 files' },
  { id: 'desktops', title: 'Desktops', sub: 'MacBook' },
  { id: 'term', title: 'Terminal', sub: 'zsh' },
  { id: 'preview', title: 'Preview', sub: 'localhost' },
  { id: 'github', title: 'GitHub', sub: 'PR #482' },
]

const slides = [
  { title: 'Chat', cls: 'slide-0' },
  { title: 'Changes', cls: 'slide-1' },
  { title: 'Desktops', cls: 'slide-2' },
  { title: 'Terminal', cls: 'slide-3' },
]

const root = useTemplateRef<HTMLElement>('root')
const raceTrack = useTemplateRef<HTMLElement>('raceTrack')
const puckRaf = useTemplateRef<HTMLElement>('puckRaf')
const puckWaapi = useTemplateRef<HTMLElement>('puckWaapi')
const puckTrans = useTemplateRef<HTMLElement>('puckTrans')
const ovStage = useTemplateRef<HTMLElement>('ovStage')
const ovCards = useTemplateRef<HTMLElement[]>('ovCards')
const nativePager = useTemplateRef<HTMLElement>('nativePager')
const jsViewport = useTemplateRef<HTMLElement>('jsViewport')
const jsTrack = useTemplateRef<HTMLElement>('jsTrack')
const sdaScroller = useTemplateRef<HTMLElement>('sdaScroller')
const sdaStage = useTemplateRef<HTMLElement>('sdaStage')
const sdaCards = useTemplateRef<HTMLElement[]>('sdaCards')

const activeTab = ref<'overview' | 'swipe' | 'sda'>('overview')
const rafFps = ref<number | null>(null)
const dpr = ref<number | null>(null)
const supportsLinear = ref(false)
const supportsSda = ref(false)
const slowFactor = ref(1)
const raceAuto = ref(true)
const ovOpen = ref(false)
const ovActive = ref(0)
const ovEngine = ref<'raf' | 'waapi' | 'css'>('waapi')
const nativeIdx = ref(0)
const jsIdx = ref(0)

let raceTravel = 240
let raceSide = 0
let raceRafId = 0
let raceRafLast = 0
let raceRafSpring = createSpring(0, { duration: 0.5, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
let raceWaapiSpring = createSpring(0, { duration: 0.5, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
let raceWaapiAnim: Animation | null = null
let raceWaapiStarted = 0
let raceTimer: ReturnType<typeof setInterval> | null = null
let fpsRafId = 0
let springCurve: { durationMs: number, easing: string } | null = null

let ovRafId = 0
let ovRafLast = 0
const ovState: OverviewCardState[] = cards.map(() => ({
  sx: createSpring(0, { positionThreshold: 0.2, velocityThreshold: 2 }),
  sy: createSpring(0, { positionThreshold: 0.2, velocityThreshold: 2 }),
  ss: createSpring(1, { positionThreshold: 0.0005, velocityThreshold: 0.005 }),
  cur: { x: 0, y: 0, s: 1 },
  anim: null,
  startedAt: 0,
}))

let jsDragging = false
let jsStartX = 0
let jsStartOffset = 0
const jsSpring = createSpring(0, { duration: 0.45, bounce: 0.14, positionThreshold: 0.2, velocityThreshold: 2 })
let jsRafId = 0
let jsRafLast = 0

function buildSpringLinear(duration: number, bounce: number) {
  const sp = createSpring(0, { duration, bounce, positionThreshold: 0.0005, velocityThreshold: 0.002 })
  sp.setTarget(1)
  const dt = 1 / 240
  const points = [0]
  let elapsed = 0
  while (sp.isActive && elapsed < duration * 4) {
    sp.advance(dt)
    elapsed += dt
    points.push(sp.position)
  }
  const durationMs = Math.max(100, Math.round(elapsed * 1000))
  const out: string[] = []
  for (let i = 0; i <= 64; i++) {
    const idx = Math.min(points.length - 1, Math.round((i / 64) * (points.length - 1)))
    out.push(points[idx]!.toFixed(4))
  }
  return {
    durationMs,
    easing: supportsLinear.value ? `linear(${out.join(',')})` : 'cubic-bezier(0.22, 1, 0.36, 1)',
  }
}

function refreshCurves() {
  springCurve = buildSpringLinear(0.5 * slowFactor.value, 0.16)
  if (root.value) {
    root.value.style.setProperty('--sweep-dur', `${1.1 * slowFactor.value}s`)
  }
}

function layoutRace() {
  if (!raceTrack.value || !raceTrack.value.clientWidth) return
  raceTravel = Math.max(80, raceTrack.value.clientWidth - 64)
  if (root.value) {
    root.value.style.setProperty('--travel', `${raceTravel}px`)
  }
}

function triggerRace() {
  layoutRace()
  raceSide = raceSide ? 0 : 1
  const targetX = raceSide * raceTravel
  const dur = 0.5 * slowFactor.value

  // 1. rAF spring
  const curPos = raceRafSpring.position
  const curVel = raceRafSpring.velocity
  raceRafSpring = createSpring(curPos, { duration: dur, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
  raceRafSpring.setVelocity(curVel)
  raceRafSpring.setTarget(targetX)
  if (!raceRafId) {
    raceRafLast = performance.now()
    const step = (now: number) => {
      raceRafId = 0
      const dt = Math.min(0.05, (now - raceRafLast) / 1000)
      raceRafLast = now
      raceRafSpring.advance(dt)
      if (puckRaf.value) {
        puckRaf.value.style.transform = `translate3d(${raceRafSpring.position}px, 0, 0)`
      }
      if (raceRafSpring.isActive) {
        raceRafId = requestAnimationFrame(step)
      }
    }
    raceRafId = requestAnimationFrame(step)
  }

  // 2. WAAPI CAKeyframeAnimation
  if (puckWaapi.value) {
    if (raceWaapiAnim) {
      const rawTime = typeof raceWaapiAnim.currentTime === 'number' && raceWaapiAnim.currentTime > 0
        ? raceWaapiAnim.currentTime
        : Math.max(0, performance.now() - raceWaapiStarted)
      const ct = rawTime < 8 ? 0 : rawTime
      raceWaapiAnim.onfinish = null
      raceWaapiAnim.cancel()
      raceWaapiAnim = null
      if (ct > 0) {
        raceWaapiSpring.advance(ct / 1000)
      }
    }
    const wPos = raceWaapiSpring.position
    const wVel = raceWaapiSpring.velocity
    raceWaapiSpring = createSpring(wPos, { duration: dur, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
    raceWaapiSpring.setVelocity(wVel)
    raceWaapiSpring.setTarget(targetX)
    const sampled = sampleKeyframes({ x: raceWaapiSpring, y: createSpring(0), s: createSpring(1) }, { duration: dur, bounce: 0.16 })
    if (typeof puckWaapi.value.animate === 'function') {
      const anim = puckWaapi.value.animate(sampled.keyframes, { duration: sampled.durationMs, easing: 'linear', fill: 'forwards' })
      anim.finished?.catch(() => {})
      raceWaapiAnim = anim
      raceWaapiStarted = performance.now()
      anim.onfinish = () => {
        if (raceWaapiAnim !== anim) return
        raceWaapiAnim = null
        raceWaapiSpring.jump(targetX)
        if (puckWaapi.value) {
          puckWaapi.value.style.transform = `translate3d(${targetX}px, 0, 0)`
        }
        anim.cancel()
      }
    }
    else {
      puckWaapi.value.style.transform = `translate3d(${targetX}px, 0, 0)`
    }
  }

  // 3. CSS transition + linear()
  if (puckTrans.value && springCurve) {
    puckTrans.value.style.transition = `transform ${springCurve.durationMs}ms ${springCurve.easing}`
    puckTrans.value.style.transform = `translate3d(${targetX}px, 0, 0)`
  }
}

function scheduleRaceLoop() {
  if (raceTimer) {
    clearInterval(raceTimer)
    raceTimer = null
  }
  if (raceAuto.value) {
    raceTimer = setInterval(() => {
      if (activeTab.value === 'overview') {
        triggerRace()
      }
    }, Math.round(1150 * slowFactor.value))
  }
}

function toggleSlow() {
  slowFactor.value = slowFactor.value === 1 ? 2.4 : 1
  refreshCurves()
  scheduleRaceLoop()
}

function toggleAuto() {
  raceAuto.value = !raceAuto.value
  scheduleRaceLoop()
}

function cardTarget(index: number, open: boolean, activeIndex: number, width: number, height: number) {
  if (!open) {
    return { x: (index - activeIndex) * width, y: 0, s: 1 }
  }
  const pad = 12
  const gap = 10
  const cardW = (width - pad * 2 - gap * 2) / 3
  const scale = width > 0 ? cardW / width : 1
  const cardH = height * scale
  return {
    x: pad + (index % 3) * (cardW + gap),
    y: 16 + Math.floor(index / 3) * (cardH + 14),
    s: scale,
  }
}

function applyOverview(animate: boolean) {
  const cardEls = ovCards.value ?? []
  const width = ovStage.value?.clientWidth || 340
  const height = ovStage.value?.clientHeight || 300
  const dur = 0.5 * slowFactor.value

  ovState.forEach((node, idx) => {
    const el = cardEls[idx]
    if (!el) return
    el.style.width = `${width}px`
    el.style.height = `${height}px`
    const target = cardTarget(idx, ovOpen.value, ovActive.value, width, height)
    const toTransform = `translate3d(${target.x}px, ${target.y}px, 0) scale(${target.s})`

    if (!animate) {
      if (ovRafId) {
        cancelAnimationFrame(ovRafId)
        ovRafId = 0
      }
      if (node.anim) {
        node.anim.onfinish = null
        node.anim.cancel()
        node.anim = null
      }
      el.style.transition = 'none'
      node.sx.jump(target.x)
      node.sy.jump(target.y)
      node.ss.jump(target.s)
      node.cur = target
      el.style.transform = toTransform
      return
    }

    if (ovEngine.value === 'raf') {
      if (node.anim) {
        node.anim.onfinish = null
        node.anim.cancel()
        node.anim = null
      }
      el.style.transition = 'none'
      const vx = node.sx.velocity
      const vy = node.sy.velocity
      const vs = node.ss.velocity
      node.sx = createSpring(node.cur.x, { duration: dur, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
      node.sy = createSpring(node.cur.y, { duration: dur, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
      node.ss = createSpring(node.cur.s, { duration: dur, bounce: 0.16, positionThreshold: 0.0005, velocityThreshold: 0.005 })
      node.sx.setVelocity(vx)
      node.sy.setVelocity(vy)
      node.ss.setVelocity(vs)
      node.sx.setTarget(target.x)
      node.sy.setTarget(target.y)
      node.ss.setTarget(target.s)
      if (!ovRafId) {
        ovRafLast = performance.now()
        const stepOv = (now: number) => {
          ovRafId = 0
          const dt = Math.min(0.05, (now - ovRafLast) / 1000)
          ovRafLast = now
          let anyActive = false
          const els = ovCards.value ?? []
          ovState.forEach((n, i) => {
            n.sx.advance(dt)
            n.sy.advance(dt)
            n.ss.advance(dt)
            n.cur = { x: n.sx.position, y: n.sy.position, s: n.ss.position }
            const cEl = els[i]
            if (cEl) {
              cEl.style.transform = `translate3d(${n.cur.x}px, ${n.cur.y}px, 0) scale(${n.cur.s})`
            }
            if (n.sx.isActive || n.sy.isActive || n.ss.isActive) {
              anyActive = true
            }
          })
          if (anyActive) {
            ovRafId = requestAnimationFrame(stepOv)
          }
        }
        ovRafId = requestAnimationFrame(stepOv)
      }
    }
    else if (ovEngine.value === 'waapi') {
      if (ovRafId) {
        cancelAnimationFrame(ovRafId)
        ovRafId = 0
      }
      el.style.transition = 'none'
      if (node.anim) {
        const rawTime = typeof node.anim.currentTime === 'number' && node.anim.currentTime > 0
          ? node.anim.currentTime
          : Math.max(0, performance.now() - node.startedAt)
        const ct = rawTime < 8 ? 0 : rawTime
        node.anim.onfinish = null
        node.anim.cancel()
        node.anim = null
        if (ct > 0) {
          node.sx.advance(ct / 1000)
          node.sy.advance(ct / 1000)
          node.ss.advance(ct / 1000)
        }
        node.cur = { x: node.sx.position, y: node.sy.position, s: node.ss.position }
        el.style.transform = `translate3d(${node.cur.x}px, ${node.cur.y}px, 0) scale(${node.cur.s})`
      }
      const vx = node.sx.velocity
      const vy = node.sy.velocity
      const vs = node.ss.velocity
      node.sx = createSpring(node.cur.x, { duration: dur, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
      node.sy = createSpring(node.cur.y, { duration: dur, bounce: 0.16, positionThreshold: 0.2, velocityThreshold: 2 })
      node.ss = createSpring(node.cur.s, { duration: dur, bounce: 0.16, positionThreshold: 0.0005, velocityThreshold: 0.005 })
      node.sx.setVelocity(vx)
      node.sy.setVelocity(vy)
      node.ss.setVelocity(vs)
      node.sx.setTarget(target.x)
      node.sy.setTarget(target.y)
      node.ss.setTarget(target.s)
      const sampled = sampleKeyframes({ x: node.sx, y: node.sy, s: node.ss }, { duration: dur, bounce: 0.16 })
      if (typeof el.animate === 'function') {
        const anim = el.animate(sampled.keyframes, { duration: sampled.durationMs, easing: 'linear', fill: 'forwards' })
        anim.finished?.catch(() => {})
        node.anim = anim
        node.startedAt = performance.now()
        anim.onfinish = () => {
          if (node.anim !== anim) return
          node.anim = null
          node.sx.jump(target.x)
          node.sy.jump(target.y)
          node.ss.jump(target.s)
          node.cur = target
          el.style.transform = toTransform
          anim.cancel()
        }
      }
      else {
        node.cur = target
        el.style.transform = toTransform
      }
    }
    else {
      if (ovRafId) {
        cancelAnimationFrame(ovRafId)
        ovRafId = 0
      }
      if (node.anim) {
        node.anim.onfinish = null
        node.anim.cancel()
        node.anim = null
      }
      if (springCurve) {
        el.style.transition = `transform ${springCurve.durationMs}ms ${springCurve.easing}`
      }
      el.style.transform = toTransform
      node.sx.jump(target.x)
      node.sy.jump(target.y)
      node.ss.jump(target.s)
      node.cur = target
    }
  })
}

function toggleOverview() {
  ovOpen.value = !ovOpen.value
  applyOverview(true)
}

function selectOverviewCard(index: number) {
  if (!ovOpen.value) return
  ovActive.value = index
  ovOpen.value = false
  applyOverview(true)
}

function onNativeScroll() {
  const el = nativePager.value
  if (!el || !el.clientWidth) return
  nativeIdx.value = Math.round(el.scrollLeft / el.clientWidth)
}

function onJsPointerDown(event: PointerEvent) {
  jsDragging = true
  jsStartX = event.clientX
  jsStartOffset = jsSpring.position
  if (jsViewport.value && typeof jsViewport.value.setPointerCapture === 'function') {
    jsViewport.value.setPointerCapture(event.pointerId)
  }
  if (jsRafId) {
    cancelAnimationFrame(jsRafId)
    jsRafId = 0
  }
}

function onJsPointerMove(event: PointerEvent) {
  if (!jsDragging || !jsViewport.value) return
  const width = jsViewport.value.clientWidth || 1
  let next = jsStartOffset + (event.clientX - jsStartX)
  const min = -(slides.length - 1) * width
  if (next > 0) next *= 0.35
  if (next < min) next = min + (next - min) * 0.35
  jsSpring.jump(next)
  if (jsTrack.value) {
    jsTrack.value.style.transform = `translate3d(${next}px, 0, 0)`
  }
}

function onJsPointerEnd() {
  if (!jsDragging || !jsViewport.value) return
  jsDragging = false
  const width = jsViewport.value.clientWidth || 1
  jsIdx.value = Math.max(0, Math.min(slides.length - 1, Math.round(-jsSpring.position / width)))
  jsSpring.setTarget(-jsIdx.value * width)
  jsRafLast = performance.now()
  const step = (now: number) => {
    jsRafId = 0
    const dt = Math.min(0.05, (now - jsRafLast) / 1000)
    jsRafLast = now
    jsSpring.advance(dt)
    if (jsTrack.value) {
      jsTrack.value.style.transform = `translate3d(${jsSpring.position}px, 0, 0)`
    }
    if (jsSpring.isActive) {
      jsRafId = requestAnimationFrame(step)
    }
  }
  jsRafId = requestAnimationFrame(step)
}

function layoutSwipe() {
  if (nativePager.value && nativePager.value.clientWidth) {
    nativePager.value.scrollLeft = nativeIdx.value * nativePager.value.clientWidth
  }
  if (jsViewport.value && jsViewport.value.clientWidth && jsTrack.value && !jsDragging) {
    if (jsRafId) {
      cancelAnimationFrame(jsRafId)
      jsRafId = 0
    }
    const offset = -jsIdx.value * jsViewport.value.clientWidth
    jsSpring.jump(offset)
    jsTrack.value.style.transform = `translate3d(${offset}px, 0, 0)`
  }
}

function layoutSda() {
  const cardEls = sdaCards.value ?? []
  const width = sdaStage.value?.clientWidth || 340
  const height = sdaStage.value?.clientHeight || 340
  cardEls.forEach((el, idx) => {
    const from = cardTarget(idx, false, 0, width, height)
    const to = cardTarget(idx, true, 0, width, height)
    el.style.setProperty('--from-x', `${from.x}px`)
    el.style.setProperty('--from-y', `${from.y}px`)
    el.style.setProperty('--to-x', `${to.x}px`)
    el.style.setProperty('--to-y', `${to.y}px`)
    el.style.setProperty('--to-scale', `${to.s}`)
  })
}

function scrollSda(mode: 'toggle' | 'top' | 'bottom') {
  const el = sdaScroller.value
  if (!el) return
  const max = el.scrollHeight - el.clientHeight
  const top = mode === 'top' ? 0 : mode === 'bottom' ? max : (el.scrollTop > max / 2 ? 0 : max)
  el.scrollTo({ top, behavior: 'smooth' })
}

function selectTab(tab: 'overview' | 'swipe' | 'sda') {
  activeTab.value = tab
  nextTick(() => {
    layoutRace()
    applyOverview(false)
    layoutSwipe()
    layoutSda()
  })
}

function onResize() {
  layoutRace()
  applyOverview(false)
  layoutSwipe()
  layoutSda()
}

onMounted(() => {
  dpr.value = window.devicePixelRatio
  supportsLinear.value = typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', 'linear(0, 0.5, 1)')
  supportsSda.value = typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()')

  let frames = 0
  let lastStamp = performance.now()
  const measureFps = (now: number) => {
    frames++
    const elapsed = now - lastStamp
    if (elapsed >= 500) {
      rafFps.value = Math.round((frames * 1000) / elapsed)
      frames = 0
      lastStamp = now
    }
    fpsRafId = requestAnimationFrame(measureFps)
  }
  fpsRafId = requestAnimationFrame(measureFps)

  window.addEventListener('resize', onResize)
  refreshCurves()
  layoutRace()
  applyOverview(false)
  layoutSwipe()
  layoutSda()
  scheduleRaceLoop()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (fpsRafId) cancelAnimationFrame(fpsRafId)
  if (raceRafId) cancelAnimationFrame(raceRafId)
  if (ovRafId) cancelAnimationFrame(ovRafId)
  if (jsRafId) cancelAnimationFrame(jsRafId)
  if (raceTimer) clearInterval(raceTimer)
  if (raceWaapiAnim) {
    raceWaapiAnim.onfinish = null
    raceWaapiAnim.cancel()
  }
  ovState.forEach((node) => {
    if (node.anim) {
      node.anim.onfinish = null
      node.anim.cancel()
    }
  })
})
</script>

<style scoped>
.ios-probe,
.ios-probe * {
  box-sizing: border-box;
}
.ios-probe {
  --p-bg: #ffffff;
  --p-surface: #fafafa;
  --p-surface-2: #f3f3f3;
  --p-border: #000000;
  --p-text: #111111;
  --p-muted: #555555;
  --p-accent: #ff8a65;
  --p-accent-dark: #ef832d;
  border: 2px solid var(--p-border);
  border-radius: 0;
  background: var(--p-bg);
  color: var(--p-text);
  overflow: hidden;
  margin: 24px 0;
  font-family: inherit;
}
.probe-diag {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 16px;
  background: var(--p-surface);
  border-bottom: 2px solid var(--p-border);
  font-size: 12px;
}
.probe-pill {
  padding: 3px 9px;
  border-radius: 0;
  background: #ffffff;
  border: 2px solid var(--p-border);
  color: var(--p-muted);
  font-variant-numeric: tabular-nums;
}
.probe-pill b {
  color: var(--p-text);
  font-weight: 700;
}
.probe-pill.ok {
  background: #f0fdf4;
  border-color: #15803d;
  color: #166534;
}
.probe-pill.ok b {
  color: #15803d;
}
.probe-pill.warn {
  background: #fffbeb;
  border-color: #d97706;
  color: #92400e;
}
.probe-pill.warn b {
  color: #b45309;
}
.probe-env-note {
  padding: 10px 16px;
  background: #fffbeb;
  border-bottom: 2px solid var(--p-border);
  color: #92400e;
  font-size: 12px;
  line-height: 1.55;
}

.probe-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
  padding: 0;
  background: #ffffff;
  border-bottom: 2px solid var(--p-border);
}
.probe-tab {
  appearance: none;
  border: 0;
  border-right: 2px solid var(--p-border);
  background: #ffffff;
  color: var(--p-text);
  border-radius: 0;
  padding: 10px 8px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease;
}
.probe-tab:last-child {
  border-right: 0;
}
.probe-tab:hover {
  background: var(--p-surface-2);
}
.probe-tab.active {
  background: #000000;
  color: #ffffff;
}

.probe-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: #ffffff;
}
.probe-box {
  background: #ffffff;
  border: 2px solid var(--p-border);
  border-radius: 0;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.probe-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #000000;
}
.probe-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--p-muted);
}
.probe-hint.light {
  color: #333333;
}
.probe-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.probe-btn {
  appearance: none;
  border: 2px solid var(--p-border);
  background: #ffffff;
  color: #000000;
  border-radius: 0;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease, transform 150ms ease, border-color 200ms ease;
}
.probe-btn:hover {
  background: #000000;
  color: #ffffff;
}
.probe-btn:active {
  transform: scale(0.95);
}
.probe-btn.primary {
  background: #000000;
  border-color: #000000;
  color: #ffffff;
}
.probe-btn.primary:hover {
  background: var(--p-accent);
  border-color: #000000;
  color: #000000;
}
.probe-btn.active {
  background: var(--p-accent);
  border-color: #000000;
  color: #000000;
}

.probe-tracks {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.probe-track-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.probe-track-label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--p-muted);
}
.probe-track {
  position: relative;
  height: 38px;
  border-radius: 0;
  background: repeating-linear-gradient(90deg, #fafafa 0 23px, #eaeaea 23px 24px);
  border: 2px solid var(--p-border);
  overflow: hidden;
}
.probe-puck {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 56px;
  height: 26px;
  border-radius: 0;
  border: 2px solid #000000;
  will-change: transform;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 800;
  color: #000000;
  text-shadow: 0 0 3px #ffffff, 0 0 3px #ffffff, 0 0 3px #ffffff;
}
.probe-puck.raf {
  background: repeating-linear-gradient(90deg, #ffffff 0 6px, #ef4444 6px 12px);
}
.probe-puck.waapi {
  background: repeating-linear-gradient(90deg, #ffffff 0 6px, #16a34a 6px 12px);
}
.probe-puck.css-trans {
  background: repeating-linear-gradient(90deg, #ffffff 0 6px, #f59e0b 6px 12px);
}
.probe-puck.css-kf {
  background: repeating-linear-gradient(90deg, #ffffff 0 6px, #9333ea 6px 12px);
  animation: probe-kf-sweep var(--sweep-dur, 1.1s) linear infinite alternate;
}
@keyframes probe-kf-sweep {
  from { transform: translate3d(0px, 0, 0); }
  to { transform: translate3d(var(--travel, 240px), 0, 0); }
}

.probe-ov-stage {
  position: relative;
  width: 100%;
  height: 300px;
  border-radius: 0;
  background: #f3f3f3;
  border: 2px solid var(--p-border);
  overflow: hidden;
  contain: layout paint;
}
.probe-ov-card,
.probe-sda-card {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: top left;
  will-change: transform;
  backface-visibility: hidden;
  border-radius: 0;
  overflow: hidden;
  border: 2px solid #000000;
  background: #ffffff;
  color: #111111;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}
.probe-ov-card.is-active,
.probe-sda-card.is-active {
  border-color: var(--p-accent-dark);
  z-index: 2;
}
.probe-ov-head {
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 700;
  background: var(--p-surface);
  color: #000000;
  border-bottom: 2px solid #000000;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.probe-ov-card.is-active .probe-ov-head,
.probe-sda-card.is-active .probe-ov-head {
  background: #000000;
  color: #ffffff;
}
.probe-ov-sub {
  font-size: 11px;
  color: var(--p-muted);
  font-weight: 600;
}
.probe-ov-card.is-active .probe-ov-sub,
.probe-sda-card.is-active .probe-ov-sub {
  color: var(--p-accent);
}
.probe-ov-body {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.probe-ov-line {
  height: 10px;
  border-radius: 0;
  background: #e5e5e5;
}
.probe-ov-line.short {
  width: 58%;
}
.probe-ov-line.accent {
  background: var(--p-accent);
  width: 78%;
}

.probe-swipe-demo {
  position: relative;
  height: 164px;
  border-radius: 0;
  border: 2px solid var(--p-border);
  overflow: hidden;
  background: #ffffff;
}
.probe-swipe-demo.is-js {
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}
.probe-native-pager {
  display: flex;
  width: 100%;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}
.probe-native-pager::-webkit-scrollbar {
  display: none;
}
.probe-js-track {
  display: flex;
  width: 100%;
  height: 100%;
  will-change: transform;
  touch-action: pan-y;
}
.probe-slide {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #111111;
  border-left: 8px solid #000000;
}
.probe-slide b {
  font-size: 16px;
  color: #000000;
}
.slide-0 {
  background: #ffffff;
  border-left-color: #000000;
}
.slide-1 {
  background: #fff6f2;
  border-left-color: #ff8a65;
}
.slide-2 {
  background: #f0faff;
  border-left-color: #5bcefa;
}
.slide-3 {
  background: #fff2f6;
  border-left-color: #fc7299;
}
.probe-stripes {
  height: 16px;
  border-radius: 0;
  border: 2px solid #000000;
  background: repeating-linear-gradient(90deg, #000000 0 8px, #ffffff 8px 16px);
}

.probe-sda-shell {
  position: relative;
  height: 340px;
  border-radius: 0;
  border: 2px solid var(--p-border);
  overflow: hidden;
  background: #f3f3f3;
}
.probe-sda-scroller {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  scroll-snap-type: y mandatory;
  overscroll-behavior: contain;
}
.probe-sda-sticky {
  position: sticky;
  top: 0;
  height: 0;
  overflow: visible;
  pointer-events: none;
  z-index: 2;
}
.probe-sda-stage {
  position: relative;
  width: 100%;
  height: 340px;
  overflow: hidden;
}
.probe-sda-card {
  width: 100%;
  height: 100%;
  cursor: default;
}
.probe-sda-snap {
  height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
}
@supports (animation-timeline: scroll()) {
  .probe-sda-card {
    animation: probe-sda-morph 1s linear both;
    animation-timeline: scroll(nearest block);
    animation-range: 0% 100%;
  }
  @keyframes probe-sda-morph {
    from { transform: translate3d(var(--from-x, 0px), var(--from-y, 0px), 0) scale(1); }
    to { transform: translate3d(var(--to-x, 0px), var(--to-y, 0px), 0) scale(var(--to-scale, 0.3)); }
  }
}

@media screen and (max-width: 600px) {
  .probe-panel {
    padding: 12px;
    gap: 12px;
  }
  .probe-box {
    padding: 12px;
  }
  .probe-tab {
    font-size: 12px;
    padding: 9px 4px;
  }
}
</style>
