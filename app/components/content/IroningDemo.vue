<template>
  <section
    class="ironing-demo"
    aria-label="顶面熨烫原理交互演示"
  >
    <div class="iron-diag">
      <span
        class="iron-pill"
        :class="stagePillClass"
      >
        当前阶段：<b>{{ stageLabel }}</b>
      </span>
      <span class="iron-pill">
        喷嘴高度：<b>{{ nozzleZLabel }}</b>
      </span>
      <span class="iron-pill">
        走线间距：<b>{{ spacingLabel }}</b>
      </span>
      <span
        class="iron-pill"
        :class="flowPillClass"
      >
        熨烫流量：<b>{{ flowBadgeLabel }}</b>
      </span>
      <span
        v-if="showPinhole"
        class="iron-pill danger"
      >
        深孔对比：<b>0.20 mm 孔 vs 0.0165 mm 膜</b>
      </span>
    </div>

    <div class="iron-toolbar">
      <div class="iron-control-group">
        <span class="iron-group-label">演示阶段</span>
        <div class="iron-btn-row">
          <button
            type="button"
            class="iron-btn primary"
            @click="togglePlay"
          >
            {{ isPlaying ? '暂停' : progress >= 100 ? '重新播放' : '播放动画' }}
          </button>
          <button
            type="button"
            class="iron-btn"
            @click="resetDemo"
          >
            重置
          </button>
          <button
            type="button"
            class="iron-btn"
            :class="{ active: presetStage === 'printed' }"
            @click="jumpTo(45)"
          >
            普通顶面完成
          </button>
          <button
            type="button"
            class="iron-btn"
            :class="{ active: presetStage === 'ironing' }"
            @click="jumpTo(74)"
          >
            熨烫过程中
          </button>
          <button
            type="button"
            class="iron-btn"
            :class="{ active: presetStage === 'done' }"
            @click="jumpTo(100)"
          >
            熨烫完成
          </button>
        </div>
      </div>

      <div class="iron-scrubber-wrap">
        <div class="iron-scrubber-labels">
          <span>0% 起点</span>
          <span :class="{ 'is-hot': progress < 45 }">阶段 1：普通顶面（0.42 mm）</span>
          <span class="iron-phase-mark">45% 开始熨烫</span>
          <span :class="{ 'is-hot': progress >= 45 }">阶段 2：顶面熨烫（0.15 mm · ΔZ=0）</span>
          <span>{{ Math.round(progress) }}%</span>
        </div>
        <div class="iron-range-track">
          <div
            class="iron-range-split"
            aria-hidden="true"
          />
          <input
            v-model.number="progress"
            type="range"
            min="0"
            max="100"
            step="0.5"
            class="iron-range"
            aria-label="打印与熨烫进度"
            @input="onScrub"
          >
        </div>
      </div>

      <div class="iron-split-controls">
        <div class="iron-control-group">
          <span class="iron-group-label">熨烫流量档位</span>
          <div class="iron-btn-row">
            <button
              v-for="opt in flowOptions"
              :key="opt.id"
              type="button"
              class="iron-btn"
              :class="{ active: flowMode === opt.id }"
              @click="selectFlow(opt.id)"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="iron-control-group">
          <span class="iron-group-label">对照实验（呼应下文排坑）</span>
          <div class="iron-btn-row">
            <button
              type="button"
              class="iron-btn"
              :class="{ 'active-danger': showPinhole }"
              :aria-pressed="showPinhole"
              @click="togglePinhole"
            >
              {{ showPinhole ? '✓ 遇到 0.20 mm 深孔洞（已开启）' : '遇到 0.20 mm 深孔洞时' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="iron-views">
      <div class="iron-panel">
        <div class="iron-panel-head">
          <span>视角 1：横截面微观剖面（纵向放大）</span>
          <span class="iron-panel-sub">喷嘴平底始终紧贴 Z = 3.80 mm</span>
        </div>
        <div class="iron-svg-frame">
          <svg
            viewBox="0 0 420 248"
            class="iron-svg"
            role="img"
            aria-label="3D 打印顶面与熨烫横截面示意图"
          >
            <defs>
              <clipPath :id="`${uid}-iron-clip`">
                <rect
                  x="44"
                  y="90"
                  :width="Math.max(0, ironClipX - 44)"
                  height="112"
                />
              </clipPath>
              <clipPath :id="`${uid}-uniron-clip`">
                <rect
                  :x="ironClipX"
                  y="90"
                  :width="Math.max(0, 380 - ironClipX)"
                  height="112"
                />
              </clipPath>
              <linearGradient
                :id="`${uid}-heat-glow`"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stop-color="#ff8a65"
                  stop-opacity="0.72"
                />
                <stop
                  offset="100%"
                  stop-color="#ff8a65"
                  stop-opacity="0"
                />
              </linearGradient>
              <pattern
                :id="`${uid}-grid`"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#ececec"
                  stroke-width="1"
                />
              </pattern>
            </defs>

            <rect
              x="0"
              y="0"
              width="420"
              height="248"
              fill="#ffffff"
            />
            <rect
              x="0"
              y="0"
              width="420"
              height="248"
              :fill="`url(#${uid}-grid)`"
            />

            <!-- Previous layer substrate -->
            <rect
              x="44"
              y="186"
              width="332"
              height="40"
              fill="#1e3a5f"
              stroke="#000000"
              stroke-width="2"
            />
            <text
              x="210"
              y="210"
              text-anchor="middle"
              class="svg-label-inv"
            >
              下层实体（深蓝底板 / Z = 3.60 mm）
            </text>

            <!-- Reference line for Z = 3.80 mm -->
            <line
              x1="28"
              y1="122"
              x2="404"
              y2="122"
              stroke="#b45309"
              stroke-width="1.2"
              stroke-dasharray="5 4"
            />
            <text
              x="398"
              y="116"
              text-anchor="end"
              class="svg-dim-warn"
            >
              Z = 3.80 mm（ΔZ = 0）
            </text>

            <!-- Un-ironed beads (Phase 1 printed rounded beads) -->
            <g :clip-path="isIroningPhase ? `url(#${uid}-uniron-clip)` : undefined">
              <template
                v-for="(bead, idx) in beads"
                :key="bead.id"
              >
                <g v-if="beadVisible(idx)">
                  <rect
                    :x="bead.x"
                    :y="beadTopY(idx)"
                    :width="bead.w"
                    :height="186 - beadTopY(idx)"
                    rx="15"
                    ry="15"
                    :fill="bead.isWall ? '#5fa7b5' : '#88c4d0'"
                    stroke="#0f2440"
                    stroke-width="1.6"
                  />
                  <!-- Squared bottom so beads sit flat on lower layer -->
                  <rect
                    :x="bead.x + 0.8"
                    y="168"
                    :width="bead.w - 1.6"
                    height="17.2"
                    :fill="bead.isWall ? '#5fa7b5' : '#88c4d0'"
                  />
                  <!-- Specular ridge highlight -->
                  <path
                    :d="`M ${bead.x + 12} ${beadTopY(idx) + 6} Q ${bead.x + bead.w / 2} ${beadTopY(idx) + 2} ${bead.x + bead.w - 12} ${beadTopY(idx) + 6}`"
                    fill="none"
                    stroke="#e0f4f8"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </g>
              </template>
            </g>

            <!-- Deep pinhole void marker when enabled -->
            <g v-if="showPinhole && printedBeadCount >= 3">
              <rect
                :x="pinholeRect.x"
                y="122"
                :width="pinholeRect.w"
                height="64"
                fill="#0f2440"
                fill-opacity="0.12"
              />
              <!-- Vertical depth dimension arrow inside cavity -->
              <line
                :x1="pinholeRect.cx"
                y1="126"
                :x2="pinholeRect.cx"
                y2="182"
                stroke="#dc2626"
                stroke-width="1.6"
              />
              <path
                :d="`M ${pinholeRect.cx - 4} 131 L ${pinholeRect.cx} 125 L ${pinholeRect.cx + 4} 131 M ${pinholeRect.cx - 4} 177 L ${pinholeRect.cx} 183 L ${pinholeRect.cx + 4} 177`"
                fill="none"
                stroke="#dc2626"
                stroke-width="1.5"
              />
              <rect
                :x="pinholeRect.cx - 28"
                y="145"
                width="56"
                height="18"
                fill="#fef2f2"
                stroke="#dc2626"
                stroke-width="1.2"
              />
              <text
                :x="pinholeRect.cx"
                y="157"
                text-anchor="middle"
                class="svg-dim-danger"
              >
                0.20 mm
              </text>
            </g>

            <!-- Ironed surface region (clipped behind nozzle during Phase 2) -->
            <g
              v-if="isIroningPhase"
              :clip-path="`url(#${uid}-iron-clip)`"
            >
              <!-- Base solid fused body behind nozzle -->
              <template
                v-for="seg in ironedSegments"
                :key="seg.id"
              >
                <!-- Optimal 20%: flat fused surface + 0.0165 mm top film -->
                <g v-if="flowMode === 'optimal'">
                  <rect
                    :x="seg.x"
                    y="122"
                    :width="seg.w"
                    height="64"
                    fill="#88c4d0"
                    stroke="#0f2440"
                    stroke-width="1.5"
                  />
                  <!-- Faint internal fusion boundaries -->
                  <line
                    v-for="gx in seg.grooveXs"
                    :key="gx"
                    :x1="gx"
                    y1="132"
                    :x2="gx"
                    y2="185"
                    stroke="#5a9aa8"
                    stroke-width="1"
                    stroke-dasharray="3 3"
                  />
                  <!-- 0.0165 mm molten filler film -->
                  <rect
                    :x="seg.x"
                    y="122"
                    :width="seg.w"
                    height="6.5"
                    fill="#5bcefa"
                    fill-opacity="0.72"
                  />
                  <line
                    :x1="seg.x"
                    y1="122"
                    :x2="seg.x + seg.w"
                    y2="122"
                    stroke="#000000"
                    stroke-width="2"
                  />
                </g>

                <!-- Dry 0%: flattened tops, jagged tears, grooves still open -->
                <g v-else-if="flowMode === 'dry'">
                  <template
                    v-for="bead in seg.beads"
                    :key="bead.id"
                  >
                    <path
                      :d="dryBeadPath(bead.x, bead.w)"
                      :fill="bead.isWall ? '#5fa7b5' : '#88c4d0'"
                      stroke="#0f2440"
                      stroke-width="1.5"
                    />
                  </template>
                  <!-- Dry fuzz / scratch burrs -->
                  <path
                    :d="dryFuzzPath(seg.x, seg.w)"
                    fill="none"
                    stroke="#d97706"
                    stroke-width="1.6"
                    stroke-linecap="round"
                  />
                </g>

                <!-- Over 40%: excess plastic squeezing upward into overflow ridges -->
                <g v-else>
                  <rect
                    :x="seg.x"
                    y="122"
                    :width="seg.w"
                    height="64"
                    fill="#88c4d0"
                    stroke="#0f2440"
                    stroke-width="1.5"
                  />
                  <path
                    :d="overflowRidgePath(seg.x, seg.w)"
                    fill="#ff8a65"
                    fill-opacity="0.78"
                    stroke="#9a3412"
                    stroke-width="1.6"
                  />
                </g>
              </template>

              <!-- What happens over the 0.20 mm deep pinhole during ironing -->
              <g v-if="showPinhole && ironClipX > pinholeRect.x">
                <!-- Thin drooping film lips that cannot bridge/fill the 0.20 mm chasm -->
                <path
                  v-if="flowMode === 'optimal'"
                  :d="`M ${pinholeRect.x} 122 L ${pinholeRect.x + 8} 124 L ${pinholeRect.x + 5} 131 L ${pinholeRect.x} 128 Z M ${pinholeRect.x + pinholeRect.w} 122 L ${pinholeRect.x + pinholeRect.w - 8} 124 L ${pinholeRect.x + pinholeRect.w - 5} 131 L ${pinholeRect.x + pinholeRect.w} 128 Z`"
                  fill="#5bcefa"
                  stroke="#0f2440"
                  stroke-width="1.1"
                />
                <path
                  v-else-if="flowMode === 'over'"
                  :d="`M ${pinholeRect.x} 118 Q ${pinholeRect.x + 12} 122 ${pinholeRect.x + 11} 136 L ${pinholeRect.x} 132 Z M ${pinholeRect.x + pinholeRect.w} 118 Q ${pinholeRect.x + pinholeRect.w - 12} 122 ${pinholeRect.x + pinholeRect.w - 11} 136 L ${pinholeRect.x + pinholeRect.w} 132 Z`"
                  fill="#ff8a65"
                  stroke="#9a3412"
                  stroke-width="1.2"
                />
              </g>
            </g>

            <!-- Groove callout during Phase 1 / un-ironed state -->
            <g v-if="printedBeadCount >= 2 && (!isIroningPhase || ironClipX < 120)">
              <line
                x1="102"
                y1="104"
                x2="102"
                y2="132"
                stroke="#111111"
                stroke-width="1.2"
              />
              <circle
                cx="102"
                cy="133"
                r="2.5"
                fill="#111111"
              />
              <rect
                x="52"
                y="88"
                width="104"
                height="18"
                fill="#ffffff"
                stroke="#000000"
                stroke-width="1.3"
              />
              <text
                x="104"
                y="100"
                text-anchor="middle"
                class="svg-dim"
              >
                0.42 mm 线间微沟槽
              </text>
            </g>

            <!-- Film thickness callout once optimal ironing passes left section -->
            <g v-if="isIroningPhase && flowMode === 'optimal' && ironClipX > 158">
              <line
                x1="104"
                y1="105"
                x2="104"
                y2="124"
                stroke="#0369a1"
                stroke-width="1.3"
              />
              <rect
                x="48"
                y="88"
                width="116"
                height="18"
                fill="#f0f9ff"
                stroke="#0369a1"
                stroke-width="1.3"
              />
              <text
                x="106"
                y="100"
                text-anchor="middle"
                class="svg-dim-blue"
              >
                0.0165 mm 平滑熨烫膜
              </text>
            </g>

            <!-- Defect callout for dry / over modes -->
            <g v-if="isIroningPhase && flowMode === 'dry' && ironClipX > 158">
              <rect
                x="48"
                y="88"
                width="118"
                height="18"
                fill="#fffbeb"
                stroke="#d97706"
                stroke-width="1.3"
              />
              <text
                x="107"
                y="100"
                text-anchor="middle"
                class="svg-dim-warn"
              >
                干刮起毛 · 沟槽未填满
              </text>
            </g>
            <g v-if="isIroningPhase && flowMode === 'over' && ironClipX > 158">
              <rect
                x="48"
                y="88"
                width="122"
                height="18"
                fill="#fef2f2"
                stroke="#dc2626"
                stroke-width="1.3"
              />
              <text
                x="109"
                y="100"
                text-anchor="middle"
                class="svg-dim-danger"
              >
                溢料被刮刀挤起堆楞
              </text>
            </g>

            <!-- 220C Nozzle assembly -->
            <g :transform="`translate(${crossNozzleX}, 0)`">
              <!-- Heat radiation under nozzle flat during ironing -->
              <rect
                v-if="isIroningPhase"
                x="-26"
                y="122"
                width="52"
                height="16"
                :fill="`url(#${uid}-heat-glow)`"
              />
              <!-- Extrusion stream during Phase 1 or ironing -->
              <rect
                v-if="!isIroningPhase && progress > 0 && progress < 45"
                x="-7"
                y="122"
                width="14"
                height="14"
                fill="#88c4d0"
              />
              <rect
                v-else-if="isIroningPhase && flowMode !== 'dry' && progress < 100"
                x="-5"
                y="121"
                width="10"
                :height="flowMode === 'over' ? 8 : 5"
                :fill="flowMode === 'over' ? '#ff8a65' : '#5bcefa'"
              />
              <!-- Upper heater block -->
              <rect
                x="-28"
                y="16"
                width="56"
                height="30"
                fill="#222222"
                stroke="#000000"
                stroke-width="2"
              />
              <!-- Hot glow band -->
              <rect
                x="-26"
                y="38"
                width="52"
                height="6"
                fill="#ff8a65"
              />
              <text
                x="0"
                y="33"
                text-anchor="middle"
                class="svg-nozzle-temp"
              >
                220°C
              </text>
              <!-- Nozzle cone with wide flat ironing bottom -->
              <path
                d="M -22 46 L 22 46 L 22 76 L 14 122 L -14 122 L -22 76 Z"
                fill="#d4a259"
                stroke="#000000"
                stroke-width="2"
                stroke-linejoin="miter"
              />
              <!-- Center 0.4 mm bore channel -->
              <rect
                x="-4"
                y="46"
                width="8"
                height="76"
                fill="#1e293b"
                fill-opacity="0.22"
              />
              <!-- Flat tip highlight bar -->
              <line
                x1="-14"
                y1="122"
                x2="14"
                y2="122"
                stroke="#ef4444"
                stroke-width="2.5"
              />
            </g>

            <!-- Bottom scale indicator -->
            <g transform="translate(44, 232)">
              <line
                x1="0"
                y1="5"
                x2="54"
                y2="5"
                stroke="#000000"
                stroke-width="1.5"
              />
              <line
                x1="0"
                y1="1"
                x2="0"
                y2="9"
                stroke="#000000"
                stroke-width="1.5"
              />
              <line
                x1="54"
                y1="1"
                x2="54"
                y2="9"
                stroke="#000000"
                stroke-width="1.5"
              />
              <text
                x="62"
                y="9"
                class="svg-scale"
              >
                0.42 mm（单条顶面线宽） · 熨烫间距 0.15 mm（密 2.8 倍）
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div class="iron-panel">
        <div class="iron-panel-head">
          <span>视角 2：俯视走线对比（冰蓝窄角区域）</span>
          <span class="iron-panel-sub">{{ topViewSubLabel }}</span>
        </div>
        <div class="iron-svg-frame">
          <svg
            viewBox="0 0 360 248"
            class="iron-svg"
            role="img"
            aria-label="3D 打印顶面普通走线与熨烫密排走线俯视图"
          >
            <defs>
              <clipPath :id="`${uid}-patch-clip`">
                <polygon :points="patchPoints" />
              </clipPath>
              <clipPath :id="`${uid}-top-iron-clip`">
                <rect
                  x="30"
                  y="20"
                  :width="Math.max(0, topSweepX - 30)"
                  height="210"
                />
              </clipPath>
              <pattern
                :id="`${uid}-base-lines`"
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect
                  width="10"
                  height="10"
                  fill="#173052"
                />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="10"
                  stroke="#0f223d"
                  stroke-width="2"
                />
              </pattern>
            </defs>

            <!-- Deep blue background layer (like Bambu Studio preview) -->
            <rect
              x="0"
              y="0"
              width="360"
              height="248"
              :fill="`url(#${uid}-base-lines)`"
            />

            <!-- Subtle patch outline guide -->
            <polygon
              :points="patchPoints"
              fill="#0c1b30"
              fill-opacity="0.55"
              stroke="#5bcefa"
              stroke-width="1"
              stroke-dasharray="4 4"
            />

            <!-- Phase 1: 0.42 mm diagonal printed infill lines -->
            <g :clip-path="`url(#${uid}-patch-clip)`">
              <g
                v-for="(line, idx) in printRasterLines"
                :key="line.id"
              >
                <line
                  v-if="idx < visiblePrintLines"
                  :x1="line.x1"
                  :y1="line.y1"
                  :x2="line.x2"
                  :y2="line.y2"
                  stroke="#88c4d0"
                  stroke-width="11"
                  stroke-linecap="round"
                />
                <!-- Groove shadow between 0.42 mm lines -->
                <line
                  v-if="idx < visiblePrintLines"
                  :x1="line.x1"
                  :y1="line.y1"
                  :x2="line.x2"
                  :y2="line.y2"
                  stroke="#4c8c9a"
                  stroke-width="1.4"
                  transform="translate(5.6, 5.6)"
                />
              </g>

              <!-- Outer perimeter wall -->
              <polygon
                v-if="progress > 1"
                :points="patchPoints"
                fill="none"
                stroke="#76bac8"
                stroke-width="11"
                stroke-linejoin="round"
              />
              <polygon
                v-if="progress > 1"
                :points="patchPoints"
                fill="none"
                stroke="#3d7482"
                stroke-width="1.4"
                stroke-linejoin="round"
              />

              <!-- When pinhole mode is ON: 2nd inner wall squeezing out the top tip -->
              <g v-if="showPinhole && progress > 6">
                <!-- Deep exposed navy cavity at the narrow tip -->
                <polygon
                  points="166,46 196,86 156,102 132,88"
                  fill="#0b1f3a"
                  stroke="#051124"
                  stroke-width="1.5"
                />
                <!-- Inner wall diamond (matches actual Bambu Studio layer 18 screenshot) -->
                <polygon
                  points="158,106 206,96 244,158 192,184 114,178"
                  fill="none"
                  stroke="#66aebc"
                  stroke-width="8.5"
                  stroke-linejoin="round"
                />
                <polygon
                  points="158,106 206,96 244,158 192,184 114,178"
                  fill="none"
                  stroke="#2b5864"
                  stroke-width="1.2"
                  stroke-linejoin="round"
                />
              </g>

              <!-- Phase 2: Ironing ultra-dense 0.15 mm passes clipped behind sweepX -->
              <g
                v-if="isIroningPhase"
                :clip-path="`url(#${uid}-top-iron-clip)`"
              >
                <!-- Optimal 20%: silky smooth uniform surface + dense 0.15 mm tracks -->
                <g v-if="flowMode === 'optimal'">
                  <polygon
                    :points="patchPoints"
                    fill="#9ad5e0"
                  />
                  <line
                    v-for="il in ironRasterLines"
                    :key="il.id"
                    :x1="il.x1"
                    :y1="il.y1"
                    :x2="il.x2"
                    :y2="il.y2"
                    stroke="#bce8f0"
                    stroke-width="1.1"
                    stroke-opacity="0.72"
                  />
                  <polygon
                    :points="patchPoints"
                    fill="none"
                    stroke="#5595a3"
                    stroke-width="2"
                  />
                </g>

                <!-- Dry 0%: coarse ridges still faintly visible + dry scuff streaks -->
                <g v-else-if="flowMode === 'dry'">
                  <polygon
                    :points="patchPoints"
                    fill="#7fb6c2"
                    fill-opacity="0.45"
                  />
                  <line
                    v-for="il in ironRasterLines"
                    :key="il.id"
                    :x1="il.x1"
                    :y1="il.y1"
                    :x2="il.x2"
                    :y2="il.y2"
                    stroke="#f59e0b"
                    stroke-width="1.1"
                    stroke-dasharray="3 5"
                    stroke-opacity="0.85"
                  />
                </g>

                <!-- Over 40%: messy overflow ripples and bright orange-tinted streaks -->
                <g v-else>
                  <polygon
                    :points="patchPoints"
                    fill="#95ccd6"
                  />
                  <line
                    v-for="(il, idx) in ironRasterLines"
                    :key="il.id"
                    :x1="il.x1"
                    :y1="il.y1"
                    :x2="il.x2"
                    :y2="il.y2"
                    :stroke="idx % 2 === 0 ? '#ff8a65' : '#fdba74'"
                    :stroke-width="idx % 2 === 0 ? 2.4 : 1.5"
                    stroke-opacity="0.76"
                  />
                </g>

                <!-- Deep pinhole STILL remains exposed after ironing sweeps over it! -->
                <polygon
                  v-if="showPinhole"
                  points="166,46 196,86 156,102 132,88"
                  fill="#0b1f3a"
                  stroke="#ef4444"
                  stroke-width="1.8"
                />
              </g>
            </g>

            <!-- Ironing sweep guide line -->
            <line
              v-if="isIroningPhase && progress < 100"
              :x1="topSweepX"
              y1="26"
              :x2="topSweepX"
              y2="218"
              stroke="#ff8a65"
              stroke-width="1.6"
              stroke-dasharray="4 3"
            />

            <!-- Live Nozzle head indicator in Top-Down view -->
            <g
              v-if="progress > 0 && progress < 100"
              :transform="`translate(${topNozzlePos.x}, ${topNozzlePos.y})`"
            >
              <circle
                r="10"
                fill="#ff8a65"
                fill-opacity="0.28"
                stroke="#ff8a65"
                stroke-width="1.8"
              />
              <circle
                r="3.2"
                fill="#000000"
                stroke="#ffffff"
                stroke-width="1.2"
              />
            </g>

            <!-- Pinhole callout badge in Top-Down view -->
            <g v-if="showPinhole && progress > 12">
              <circle
                cx="164"
                cy="78"
                r="18"
                fill="none"
                stroke="#ef4444"
                stroke-width="2"
                stroke-dasharray="4 3"
              />
              <line
                x1="181"
                y1="72"
                x2="220"
                y2="52"
                stroke="#ef4444"
                stroke-width="1.6"
              />
              <rect
                x="218"
                y="34"
                width="132"
                height="34"
                fill="#fef2f2"
                stroke="#dc2626"
                stroke-width="1.6"
              />
              <text
                x="284"
                y="48"
                text-anchor="middle"
                class="svg-dim-danger"
              >
                2 圈墙挤出 0.20 mm 深孔
              </text>
              <text
                x="284"
                y="62"
                text-anchor="middle"
                class="svg-dim-danger-sub"
              >
                {{ isIroningPhase && topSweepX > 175 ? '熨烫扫过依然填不满！' : '顶面填充被内壁顶没了' }}
              </text>
            </g>

            <!-- Legend bar at bottom of Top-Down view -->
            <rect
              x="10"
              y="218"
              width="340"
              height="22"
              fill="#ffffff"
              stroke="#000000"
              stroke-width="1.5"
            />
            <text
              x="180"
              y="233"
              text-anchor="middle"
              class="svg-scale"
            >
              斜线 = 普通顶面 0.42 mm · 密竖线 = 熨烫 0.15 mm（约密 3 倍）
            </text>
          </svg>
        </div>
      </div>
    </div>

    <div
      class="iron-takeaway"
      :class="takeawayClass"
    >
      <div class="iron-takeaway-title">
        {{ takeawayTitle }}
      </div>
      <p class="iron-takeaway-body">
        {{ takeawayBody }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
type FlowMode = 'dry' | 'optimal' | 'over'

interface BeadDef {
  id: number
  x: number
  w: number
  isWall: boolean
}

interface IronSegment {
  id: string
  x: number
  w: number
  grooveXs: number[]
  beads: BeadDef[]
}

const uid = useId()

const flowOptions: Array<{ id: FlowMode, label: string }> = [
  { id: 'dry', label: '0% 干刮起毛' },
  { id: 'optimal', label: '20% 最佳平滑' },
  { id: 'over', label: '40% 溢料堆楞' },
]

const progress = ref(76)
const isPlaying = ref(false)
const flowMode = ref<FlowMode>('optimal')
const showPinhole = ref(false)

let rafId = 0
let lastTs = 0

// 6 beads across x = [48, 372], each 54px wide (representing 0.42 mm)
const allBeads: BeadDef[] = [
  { id: 0, x: 48, w: 54, isWall: true },
  { id: 1, x: 102, w: 54, isWall: false },
  { id: 2, x: 156, w: 54, isWall: true },
  { id: 3, x: 210, w: 54, isWall: false },
  { id: 4, x: 264, w: 54, isWall: true },
  { id: 5, x: 318, w: 54, isWall: true },
]

// When showPinhole is enabled, bead #3 (x = 210..264) is missing (deep 0.20 mm void between walls!)
const beads = computed<BeadDef[]>(() => {
  if (!showPinhole.value) {
    return allBeads.map(b => ({ ...b, isWall: b.id === 0 || b.id === 5 }))
  }
  return allBeads.filter(b => b.id !== 3)
})

const pinholeRect = {
  x: 210,
  w: 54,
  cx: 237,
}

const isIroningPhase = computed(() => progress.value >= 45)

const ironRatio = computed(() => {
  if (progress.value <= 45) return 0
  return Math.min(1, (progress.value - 45) / 55)
})

const printedBeadCount = computed(() => {
  if (progress.value >= 45) return 6
  return Math.ceil((progress.value / 45) * 6)
})

const presetStage = computed<'printed' | 'ironing' | 'done' | null>(() => {
  if (Math.abs(progress.value - 45) < 1.5) return 'printed'
  if (progress.value > 46 && progress.value < 98) return 'ironing'
  if (progress.value >= 99.5) return 'done'
  return null
})

function beadVisible(idx: number): boolean {
  const bead = beads.value[idx]
  if (!bead) return false
  return bead.id < printedBeadCount.value
}

function beadTopY(idx: number): number {
  const bead = beads.value[idx]
  if (!bead) return 122
  if (progress.value >= 45) return 122
  const slotStart = (bead.id / 6) * 45
  const slotEnd = ((bead.id + 1) / 6) * 45
  if (progress.value >= slotEnd) return 122
  const local = Math.max(0, Math.min(1, (progress.value - slotStart) / (slotEnd - slotStart)))
  return 186 - local * 64
}

const ironClipX = computed(() => 48 + ironRatio.value * 324)

const crossNozzleX = computed(() => {
  if (progress.value <= 0) return 75
  if (progress.value < 45) {
    const t = progress.value / 45
    return 75 + t * (345 - 75)
  }
  return ironClipX.value
})

const ironedSegments = computed<IronSegment[]>(() => {
  if (!showPinhole.value) {
    return [
      {
        id: 'full',
        x: 48,
        w: 324,
        grooveXs: [102, 156, 210, 264, 318],
        beads: beads.value,
      },
    ]
  }
  return [
    {
      id: 'left',
      x: 48,
      w: 162,
      grooveXs: [102, 156],
      beads: beads.value.filter(b => b.id < 3),
    },
    {
      id: 'right',
      x: 264,
      w: 108,
      grooveXs: [318],
      beads: beads.value.filter(b => b.id > 3),
    },
  ]
})

function dryBeadPath(x: number, w: number): string {
  const r = 10
  return `M ${x} 186 L ${x} ${124 + r} Q ${x} 124 ${x + r} 124 L ${x + w - r} 124 Q ${x + w} 124 ${x + w} ${124 + r} L ${x + w} 186 Z`
}

function dryFuzzPath(x: number, w: number): string {
  const parts: string[] = []
  const step = 12
  for (let cx = x + 6; cx < x + w - 6; cx += step) {
    const h = (cx % 24 === 6) ? 6 : 4
    parts.push(`M ${cx} 124 L ${cx + 3} ${124 - h} L ${cx + 6} 124`)
  }
  return parts.join(' ')
}

function overflowRidgePath(x: number, w: number): string {
  const pts: string[] = [`M ${x} 122`]
  const wave = 18
  for (let cx = x; cx < x + w; cx += wave) {
    const mid = Math.min(x + w, cx + wave / 2)
    const end = Math.min(x + w, cx + wave)
    pts.push(`Q ${mid} 110 ${end} 120`)
  }
  pts.push(`L ${x + w} 127 L ${x} 127 Z`)
  return pts.join(' ')
}

// Top-down view geometry (narrow angled ice-blue triangle patch)
const patchPoints = '56,196 168,36 312,150 242,204'

const printRasterLines = Array.from({ length: 18 }, (_, i) => {
  const offset = -40 + i * 20
  return {
    id: `p-${i}`,
    x1: 30 + offset,
    y1: 220,
    x2: 220 + offset,
    y2: 30,
  }
})

const ironRasterLines = Array.from({ length: 48 }, (_, i) => {
  const x = 44 + i * 5.8
  return {
    id: `i-${i}`,
    x1: x,
    y1: 30,
    x2: x,
    y2: 212,
  }
})

const visiblePrintLines = computed(() => {
  if (progress.value >= 45) return printRasterLines.length
  if (progress.value <= 8) return 0
  const t = (progress.value - 8) / 37
  return Math.ceil(t * printRasterLines.length)
})

const topSweepX = computed(() => 48 + ironRatio.value * 272)

const topNozzlePos = computed(() => {
  if (progress.value < 45) {
    const t = progress.value / 45
    const x = 68 + t * 224
    const zigzag = Math.sin(t * Math.PI * 16) * 44
    return {
      x,
      y: Math.max(54, Math.min(194, 130 + zigzag)),
    }
  }
  const t = ironRatio.value
  const x = topSweepX.value
  const zigzag = Math.sin(t * Math.PI * 28) * 58
  return {
    x,
    y: Math.max(52, Math.min(196, 128 + zigzag)),
  }
})

// Status bar pills & teaching copy
const stageLabel = computed(() => {
  if (progress.value < 45) return '1. 普通顶面打印'
  if (progress.value < 99.5) return '2. 顶面熨烫中'
  return '熨烫完成'
})

const stagePillClass = computed(() => {
  if (progress.value < 45) return ''
  return flowMode.value === 'optimal' && !showPinhole.value ? 'ok' : 'warn'
})

const nozzleZLabel = computed(() => {
  return progress.value < 45 ? '3.80 mm（正常挤出）' : '3.80 mm（ΔZ = 0 不抬升）'
})

const spacingLabel = computed(() => {
  return progress.value < 45 ? '0.42 mm' : '0.15 mm（密 2.8×）'
})

const flowBadgeLabel = computed(() => {
  if (flowMode.value === 'dry') return '0% 干刮'
  if (flowMode.value === 'optimal') return '20% · 膜厚 ~0.0165 mm'
  return '40% 溢料'
})

const flowPillClass = computed(() => {
  if (flowMode.value === 'optimal') return 'ok'
  if (flowMode.value === 'dry') return 'warn'
  return 'danger'
})

const topViewSubLabel = computed(() => {
  if (progress.value < 45) return '45° 单调填充 · 0.42 mm 间距'
  return '二次极密扫描 · 0.15 mm 间距'
})

const takeawayClass = computed(() => {
  if (showPinhole.value) return 'is-danger'
  if (!isIroningPhase.value) return ''
  if (flowMode.value === 'optimal') return 'is-ok'
  if (flowMode.value === 'dry') return 'is-warn'
  return 'is-danger'
})

const takeawayTitle = computed(() => {
  if (showPinhole.value) {
    return '关键结论：0.0165 mm 的熨烫膜，填不满 0.20 mm 深的孔洞'
  }
  if (!isIroningPhase.value) {
    return '阶段 1：普通顶面（0.42 mm 线距）天然留有微米级沟槽'
  }
  if (flowMode.value === 'optimal') {
    return '20% 最佳流量：热熔压平凸棱 + 微量熔料填平沟槽'
  }
  if (flowMode.value === 'dry') {
    return '0% 流量（干刮）：缺少熔料补缝，哑光 PLA 极易起毛发白'
  }
  return '40% 过高流量：多余熔料无处可去，被喷嘴平底挤成堆楞'
})

const takeawayBody = computed(() => {
  if (showPinhole.value) {
    return '当窄色块因为「顶部区域阈值 = 200%」被强塞进第 2 圈内壁时，尖角处会空出整整一层（0.20 mm）深的大洞——深度是熨烫膜（0.0165 mm）的 12 倍。开熨烫不仅填不满大孔，还会让 36 枚满盘多花 1.5 小时；把阈值改成 0% 恢复单层墙才是治本。'
  }
  if (!isIroningPhase.value) {
    return '0.4 mm 喷嘴并排挤出圆顶状线条，线与线之间存在约 0.03~0.04 mm 的微沟槽。拖动进度条跨过 45%，观察喷嘴如何在不抬升 Z 轴的情况下二次扫过平面。'
  }
  if (flowMode.value === 'optimal') {
    return '220°C 喷嘴平底贴着 Z = 3.80 mm 以 0.15 mm 密排滑过，将圆顶凸棱烫软压平，同时挤出约 20% 微量熔料恰好填满线间微沟槽，形成平整顺滑的表面。'
  }
  if (flowMode.value === 'dry') {
    return '流量过低时几乎没有新熔料填进沟槽，高温金属平底反复干磨已经冷却的顶面，不仅沟槽还在，还容易把哑光 PLA 刮出毛刺和划痕。'
  }
  return '熨烫间隙极小，40% 的过量熔料挤不进微沟槽，会被喷嘴边缘像推土机一样挤到两侧堆出粗糙的波纹楞和边角溢料疙瘩。'
})

function stopLoop() {
  isPlaying.value = false
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function tick(now: number) {
  if (!isPlaying.value) return
  if (!lastTs) lastTs = now
  const dt = Math.min(0.05, (now - lastTs) / 1000)
  lastTs = now
  // Full 0 -> 100% playback takes ~7.5s
  const next = progress.value + dt * 13.5
  if (next >= 100) {
    progress.value = 100
    stopLoop()
    return
  }
  progress.value = next
  rafId = requestAnimationFrame(tick)
}

function togglePlay() {
  if (isPlaying.value) {
    stopLoop()
    return
  }
  if (progress.value >= 100) {
    progress.value = 0
  }
  isPlaying.value = true
  lastTs = 0
  rafId = requestAnimationFrame(tick)
}

function resetDemo() {
  stopLoop()
  progress.value = 0
}

function jumpTo(target: number) {
  stopLoop()
  progress.value = target
}

function onScrub() {
  stopLoop()
}

function selectFlow(mode: FlowMode) {
  flowMode.value = mode
  if (progress.value < 50) {
    stopLoop()
    progress.value = 82
  }
}

function togglePinhole() {
  showPinhole.value = !showPinhole.value
  if (showPinhole.value && progress.value < 50) {
    stopLoop()
    progress.value = 92
  }
}

onBeforeUnmount(() => {
  stopLoop()
})
</script>

<style scoped>
.ironing-demo,
.ironing-demo * {
  box-sizing: border-box;
}

.ironing-demo {
  --i-bg: #ffffff;
  --i-surface: #fafafa;
  --i-surface-2: #f3f3f3;
  --i-border: #000000;
  --i-text: #111111;
  --i-muted: #555555;
  --i-accent: #ff8a65;
  --i-accent-text: #b45309;
  border: 2px solid var(--i-border);
  border-radius: 0;
  background: var(--i-bg);
  color: var(--i-text);
  margin: 24px 0;
  overflow: hidden;
  font-family: inherit;
}

.iron-diag {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 16px;
  background: var(--i-surface);
  border-bottom: 2px solid var(--i-border);
  font-size: 12px;
}

.iron-pill {
  padding: 3px 9px;
  border-radius: 0;
  background: #ffffff;
  border: 2px solid var(--i-border);
  color: var(--i-muted);
  font-variant-numeric: tabular-nums;
}

.iron-pill b {
  color: var(--i-text);
  font-weight: 700;
}

.iron-pill.ok {
  background: #f0fdf4;
  border-color: #15803d;
  color: #166534;
}

.iron-pill.ok b {
  color: #15803d;
}

.iron-pill.warn {
  background: #fffbeb;
  border-color: #d97706;
  color: #92400e;
}

.iron-pill.warn b {
  color: #b45309;
}

.iron-pill.danger {
  background: #fef2f2;
  border-color: #dc2626;
  color: #991b1b;
}

.iron-pill.danger b {
  color: #dc2626;
}

.iron-toolbar {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 16px;
  border-bottom: 2px solid var(--i-border);
  background: #ffffff;
}

.iron-split-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: flex-start;
  justify-content: space-between;
}

.iron-control-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.iron-group-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--i-muted);
}

.iron-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.iron-btn {
  appearance: none;
  border: 2px solid var(--i-border);
  background: #ffffff;
  color: #000000;
  border-radius: 0;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease, transform 120ms ease;
}

.iron-btn:hover {
  background: #000000;
  color: #ffffff;
}

.iron-btn:active {
  transform: scale(0.96);
}

.iron-btn:focus-visible {
  outline: 2px solid var(--i-accent-text);
  outline-offset: 2px;
}

.iron-btn.primary {
  background: #000000;
  color: #ffffff;
}

.iron-btn.primary:hover {
  background: var(--i-accent);
  color: #000000;
}

.iron-btn.active {
  background: var(--i-accent);
  color: #000000;
}

.iron-btn.active-danger {
  background: #dc2626;
  border-color: #000000;
  color: #ffffff;
}

.iron-btn.active-danger:hover {
  background: #b91c1c;
  color: #ffffff;
}

.iron-scrubber-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.iron-scrubber-labels {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  color: var(--i-muted);
  font-variant-numeric: tabular-nums;
}

.iron-scrubber-labels .is-hot {
  color: #000000;
  font-weight: 700;
}

.iron-phase-mark {
  color: var(--i-accent-text);
  font-weight: 700;
}

.iron-range-track {
  position: relative;
  display: flex;
  align-items: center;
  height: 24px;
}

.iron-range-split {
  position: absolute;
  left: 45%;
  top: 2px;
  bottom: 2px;
  width: 2px;
  background: var(--i-accent-text);
  pointer-events: none;
  z-index: 1;
}

.iron-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 10px;
  margin: 0;
  background: linear-gradient(90deg, #e5e7eb 0 45%, #ffedd5 45% 100%);
  border: 2px solid #000000;
  border-radius: 0;
  cursor: pointer;
}

.iron-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 22px;
  background: #000000;
  border: 2px solid #000000;
  border-radius: 0;
  cursor: grab;
}

.iron-range::-webkit-slider-thumb:hover {
  background: var(--i-accent);
}

.iron-range::-moz-range-thumb {
  width: 18px;
  height: 22px;
  background: #000000;
  border: 2px solid #000000;
  border-radius: 0;
  cursor: grab;
}

.iron-views {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 16px;
  padding: 16px;
  background: var(--i-surface-2);
}

.iron-panel {
  background: #ffffff;
  border: 2px solid var(--i-border);
  display: flex;
  flex-direction: column;
}

.iron-panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 10px 12px;
  background: var(--i-surface);
  border-bottom: 2px solid var(--i-border);
  font-size: 13px;
  font-weight: 700;
  color: #000000;
}

.iron-panel-sub {
  font-size: 11px;
  font-weight: 600;
  color: var(--i-muted);
}

.iron-svg-frame {
  padding: 10px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.iron-svg {
  width: 100%;
  height: auto;
  display: block;
}

.svg-label-inv {
  font-size: 11px;
  font-weight: 700;
  fill: #ffffff;
}

.svg-nozzle-temp {
  font-size: 11px;
  font-weight: 800;
  fill: #ffffff;
  font-variant-numeric: tabular-nums;
}

.svg-dim {
  font-size: 10px;
  font-weight: 700;
  fill: #111111;
}

.svg-dim-blue {
  font-size: 10px;
  font-weight: 700;
  fill: #0369a1;
}

.svg-dim-warn {
  font-size: 10px;
  font-weight: 700;
  fill: #b45309;
}

.svg-dim-danger {
  font-size: 10px;
  font-weight: 800;
  fill: #dc2626;
}

.svg-dim-danger-sub {
  font-size: 9.5px;
  font-weight: 700;
  fill: #991b1b;
}

.svg-scale {
  font-size: 10.5px;
  font-weight: 700;
  fill: #333333;
}

.iron-takeaway {
  padding: 12px 16px;
  border-top: 2px solid var(--i-border);
  background: var(--i-surface);
}

.iron-takeaway.is-ok {
  background: #f0fdf4;
}

.iron-takeaway.is-warn {
  background: #fffbeb;
}

.iron-takeaway.is-danger {
  background: #fef2f2;
}

.iron-takeaway-title {
  font-size: 13px;
  font-weight: 800;
  color: #000000;
  margin-bottom: 4px;
}

.iron-takeaway.is-ok .iron-takeaway-title {
  color: #166534;
}

.iron-takeaway.is-warn .iron-takeaway-title {
  color: #92400e;
}

.iron-takeaway.is-danger .iron-takeaway-title {
  color: #991b1b;
}

.iron-takeaway-body {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: #222222;
}

@media screen and (max-width: 780px) {
  .iron-views {
    grid-template-columns: 1fr;
    padding: 12px;
    gap: 12px;
  }

  .iron-toolbar,
  .iron-diag,
  .iron-takeaway {
    padding: 12px;
  }
}
</style>
