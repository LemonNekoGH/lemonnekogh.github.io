<template>
  <section
    class="surface my-6 overflow-hidden text-ink"
    aria-label="顶面熨烫原理交互演示"
  >
    <!-- Status metadata strip -->
    <div class="flex flex-wrap items-center gap-2 border-b-2 border-solid border-ink bg-subtle px-4 py-3 text-xs tabular-nums">
      <span
        class="border-2 border-solid px-2.5 py-0.5"
        :class="showPinhole ? 'border-warning bg-warning-bg text-warning-text' : 'border-ink bg-surface text-muted'"
      >
        阶段：<b class="font-bold text-ink">{{ stageLabel }}</b>
      </span>
      <span class="border-2 border-solid border-ink bg-surface px-2.5 py-0.5 text-muted">
        喷嘴高度：<b class="font-bold text-ink">{{ nozzleZLabel }}</b>
      </span>
      <span class="border-2 border-solid border-ink bg-surface px-2.5 py-0.5 text-muted">
        线距：<b class="font-bold text-ink">{{ spacingLabel }}</b>
      </span>
      <span
        v-if="showPinhole"
        class="border-2 border-solid border-warning bg-warning-bg px-2.5 py-0.5 font-bold text-warning-text"
      >
        0.20 mm 深孔 vs 0.0165 mm 熨烫膜
      </span>
    </div>

    <!-- Controls toolbar using BaseButton & system typography/spacing -->
    <div class="flex flex-col gap-3 border-b-2 border-solid border-ink bg-surface p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <BaseButton
            size="sm"
            variant="default"
            @click="togglePlay"
          >
            {{ isPlaying ? '暂停' : progress >= 100 ? '重新播放' : '播放动画' }}
          </BaseButton>
          <BaseButton
            size="sm"
            variant="ghost"
            @click="resetDemo"
          >
            重置
          </BaseButton>
          <span
            class="mx-1 h-5 w-0.5 bg-line"
            aria-hidden="true"
          />
          <BaseButton
            size="sm"
            :variant="presetStage === 'printed' ? 'default' : 'ghost'"
            :aria-pressed="presetStage === 'printed'"
            @click="jumpTo(45)"
          >
            普通顶面
          </BaseButton>
          <BaseButton
            size="sm"
            :variant="presetStage === 'ironing' ? 'default' : 'ghost'"
            :aria-pressed="presetStage === 'ironing'"
            @click="jumpTo(76)"
          >
            熨烫中
          </BaseButton>
          <BaseButton
            size="sm"
            :variant="presetStage === 'done' ? 'default' : 'ghost'"
            :aria-pressed="presetStage === 'done'"
            @click="jumpTo(100)"
          >
            熨烫完成
          </BaseButton>
        </div>

        <BaseButton
          size="sm"
          :variant="showPinhole ? 'default' : 'ghost'"
          :aria-pressed="showPinhole"
          @click="togglePinhole"
        >
          {{ showPinhole ? '✓ 遇到 0.20 mm 深孔洞' : '遇到 0.20 mm 深孔洞时' }}
        </BaseButton>
      </div>

      <!-- Progress scrubber -->
      <div class="flex flex-col gap-1.5">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted tabular-nums">
          <span :class="progress < 45 ? 'font-bold text-ink' : ''">
            阶段 1：普通顶面（0.42 mm）
          </span>
          <span class="font-bold text-accent-text">
            45% 开始熨烫
          </span>
          <span :class="progress >= 45 ? 'font-bold text-ink' : ''">
            阶段 2：原高度密排熨烫（0.15 mm）
          </span>
          <span class="font-bold text-ink">
            {{ Math.round(progress) }}%
          </span>
        </div>
        <div class="relative flex h-7 items-center">
          <div
            class="pointer-events-none absolute bottom-1 left-[45%] top-1 z-1 w-0.5 bg-accent-text"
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
    </div>

    <!-- Dual synchronized views -->
    <div class="grid grid-cols-1 gap-4 bg-subtle p-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <!-- View 1: Cross-Section View -->
      <div class="surface flex flex-col">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-solid border-ink bg-subtle px-3 py-2 text-sm font-bold text-ink">
          <span>横截面剖面（纵向放大）</span>
          <span class="text-xs font-normal text-muted">热喷嘴平底紧贴原顶面滑过</span>
        </div>
        <div class="flex items-center justify-center bg-surface p-2.5">
          <svg
            viewBox="0 0 420 248"
            class="block h-auto w-full"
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

            <!-- Reference line for Z = 3.80 mm (flips opposite nozzle to avoid overlap) -->
            <line
              x1="28"
              y1="122"
              x2="404"
              y2="122"
              stroke="#b45309"
              stroke-width="1.2"
              stroke-dasharray="5 4"
            />
            <line
              :x1="zLabelOnLeft ? 34 : 394"
              y1="26"
              :x2="zLabelOnLeft ? 34 : 394"
              y2="122"
              stroke="#b45309"
              stroke-width="1"
              stroke-dasharray="3 3"
              stroke-opacity="0.7"
            />
            <circle
              :cx="zLabelOnLeft ? 34 : 394"
              cy="122"
              r="2.5"
              fill="#b45309"
            />
            <rect
              :x="zLabelOnLeft ? 10 : 292"
              y="8"
              width="118"
              height="18"
              fill="#fffbeb"
              stroke="#d97706"
              stroke-width="1.2"
            />
            <text
              :x="zLabelOnLeft ? 69 : 351"
              y="20"
              text-anchor="middle"
              class="svg-dim-warn"
            >
              Z = 3.80 mm（不抬升）
            </text>

            <!-- Un-ironed beads (Phase 1 printed rounded beads) -->
            <g :clip-path="isIroningSweeping ? `url(#${uid}-uniron-clip)` : undefined">
              <template
                v-for="item in crossBeadStates"
                :key="item.bead.id"
              >
                <g v-if="item.fill > 0.01">
                  <rect
                    :x="item.drawX"
                    y="122"
                    :width="item.drawW"
                    height="64"
                    :rx="Math.min(15, item.drawW * 0.34)"
                    :ry="15"
                    :fill="item.bead.isWall ? '#5fa7b5' : '#88c4d0'"
                    stroke="#0f2440"
                    stroke-width="1.6"
                  />
                  <rect
                    :x="item.drawX + 0.8"
                    y="168"
                    :width="Math.max(0, item.drawW - 1.6)"
                    height="17.2"
                    :fill="item.bead.isWall ? '#5fa7b5' : '#88c4d0'"
                  />
                  <path
                    v-if="item.drawW > 26"
                    :d="`M ${item.drawX + 10} 128 Q ${item.bead.cx} 124 ${item.drawX + item.drawW - 10} 128`"
                    fill="none"
                    stroke="#e0f4f8"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                  <g
                    v-if="item.isActive"
                    :transform="`translate(${item.bead.cx}, 156)`"
                  >
                    <circle
                      r="8"
                      fill="#ffffff"
                      fill-opacity="0.88"
                      stroke="#0f2440"
                      stroke-width="1.4"
                    />
                    <circle
                      v-if="item.passOutOfPage"
                      r="2.4"
                      fill="#0f2440"
                    />
                    <path
                      v-else
                      d="M -3.8 -3.8 L 3.8 3.8 M 3.8 -3.8 L -3.8 3.8"
                      stroke="#0f2440"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                  </g>
                </g>
              </template>
            </g>

            <!-- Deep 0.20 mm pinhole cavity when toggled ON -->
            <g v-if="showPinhole && pinholeRevealedInCross">
              <rect
                :x="pinholeRect.x"
                y="122"
                :width="pinholeRect.w"
                height="64"
                fill="#0f2440"
                fill-opacity="0.12"
              />
              <line
                :x1="pinholeRect.cx"
                y1="126"
                :x2="pinholeRect.cx"
                y2="182"
                stroke="#b45309"
                stroke-width="1.6"
              />
              <path
                :d="`M ${pinholeRect.cx - 4} 131 L ${pinholeRect.cx} 125 L ${pinholeRect.cx + 4} 131 M ${pinholeRect.cx - 4} 177 L ${pinholeRect.cx} 183 L ${pinholeRect.cx + 4} 177`"
                fill="none"
                stroke="#b45309"
                stroke-width="1.5"
              />
              <rect
                :x="pinholeRect.cx - 28"
                y="145"
                width="56"
                height="18"
                fill="#fffbeb"
                stroke="#d97706"
                stroke-width="1.2"
              />
              <text
                :x="pinholeRect.cx"
                y="157"
                text-anchor="middle"
                class="svg-dim-warn"
              >
                0.20 mm
              </text>
            </g>

            <!-- Ironed smooth surface strictly trailing behind the nozzle -->
            <g
              v-if="isIroningSweeping"
              :clip-path="`url(#${uid}-iron-clip)`"
            >
              <g
                v-for="seg in ironedSegments"
                :key="seg.id"
              >
                <rect
                  :x="seg.x"
                  y="122"
                  :width="seg.w"
                  height="64"
                  fill="#88c4d0"
                  stroke="#0f2440"
                  stroke-width="1.5"
                />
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

              <!-- Thin ironing lip drooping at the rim of the 0.20 mm cavity -->
              <path
                v-if="showPinhole && ironClipX > pinholeRect.x"
                :d="`M ${pinholeRect.x} 122 L ${pinholeRect.x + 8} 124 L ${pinholeRect.x + 5} 131 L ${pinholeRect.x} 128 Z M ${pinholeRect.x + pinholeRect.w} 122 L ${pinholeRect.x + pinholeRect.w - 8} 124 L ${pinholeRect.x + pinholeRect.w - 5} 131 L ${pinholeRect.x + pinholeRect.w} 128 Z`"
                fill="#5bcefa"
                stroke="#0f2440"
                stroke-width="1.1"
              />
            </g>

            <!-- Groove callout before ironing -->
            <g v-if="completedCrossBeadCount >= 2 && (!isIroningSweeping || ironClipX < 120)">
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

            <!-- Ironed film callout after nozzle sweeps past -->
            <g v-if="isIroningSweeping && ironClipX > 158">
              <line
                x1="104"
                y1="105"
                x2="104"
                y2="124"
                stroke="#000000"
                stroke-width="1.3"
              />
              <rect
                x="48"
                y="88"
                width="116"
                height="18"
                fill="#ffffff"
                stroke="#000000"
                stroke-width="1.3"
              />
              <text
                x="106"
                y="100"
                text-anchor="middle"
                class="svg-dim"
              >
                0.0165 mm 平滑熨烫膜
              </text>
            </g>

            <!-- 220C Nozzle assembly -->
            <g :transform="`translate(${crossNozzleState.x}, ${crossNozzleState.yOffset})`">
              <g
                v-if="crossNozzleState.moveDir !== 0"
                :transform="crossNozzleState.moveDir > 0 ? 'translate(34, 62)' : 'translate(-34, 62)'"
              >
                <path
                  :d="crossNozzleState.moveDir > 0 ? 'M -8 0 L 8 0 M 3 -4 L 8 0 L 3 4' : 'M 8 0 L -8 0 M -3 -4 L -8 0 L -3 4'"
                  fill="none"
                  :stroke="crossNozzleState.isTravel ? '#555555' : '#b45309'"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </g>

              <rect
                v-if="isIroningSweeping && progress < 100"
                x="-26"
                y="122"
                width="52"
                height="16"
                :fill="`url(#${uid}-heat-glow)`"
              />

              <rect
                v-if="crossNozzleState.extrudingPhase1"
                x="-7"
                y="122"
                width="14"
                height="16"
                fill="#88c4d0"
              />
              <rect
                v-else-if="crossNozzleState.extrudingIron"
                x="-5"
                y="121"
                width="10"
                :height="crossNozzleState.overPinhole ? 11 : 5"
                fill="#5bcefa"
              />

              <rect
                x="-28"
                y="16"
                width="56"
                height="30"
                fill="#111111"
                stroke="#000000"
                stroke-width="2"
              />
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
              <path
                d="M -22 46 L 22 46 L 22 76 L 14 122 L -14 122 L -22 76 Z"
                fill="#d4a259"
                stroke="#000000"
                stroke-width="2"
                stroke-linejoin="miter"
              />
              <rect
                x="-4"
                y="46"
                width="8"
                height="76"
                fill="#1e293b"
                fill-opacity="0.22"
              />
              <line
                x1="-14"
                y1="122"
                x2="14"
                y2="122"
                stroke="#b45309"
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
                0.42 mm 普通线宽 · 0.15 mm 熨烫线距（密近 3 倍）
              </text>
            </g>
          </svg>
        </div>
      </div>

      <!-- View 2: Top-Down Toolpath View -->
      <div class="surface flex flex-col">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-solid border-ink bg-subtle px-3 py-2 text-sm font-bold text-ink">
          <span>俯视走线（冰蓝窄角区域）</span>
          <span class="text-xs font-normal text-muted">{{ topViewSubLabel }}</span>
        </div>
        <div class="flex items-center justify-center bg-surface p-2.5">
          <svg
            viewBox="0 0 360 248"
            class="block h-auto w-full"
            role="img"
            aria-label="3D 打印顶面普通走线与熨烫密排走线俯视图"
          >
            <defs>
              <clipPath :id="`${uid}-patch-clip`">
                <polygon :points="patchPointsStr" />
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

            <rect
              x="0"
              y="0"
              width="360"
              height="248"
              :fill="`url(#${uid}-base-lines)`"
            />

            <polygon
              :points="patchPointsStr"
              fill="#0c1b30"
              fill-opacity="0.52"
              stroke="#5bcefa"
              stroke-opacity="0.7"
              stroke-width="1"
              stroke-dasharray="4 4"
            />

            <g
              v-if="progress < 45"
              :clip-path="`url(#${uid}-patch-clip)`"
              opacity="0.2"
            >
              <line
                v-for="seg in phase1Plan.segments"
                :key="`ghost-${seg.id}`"
                :x1="seg.from.x"
                :y1="seg.from.y"
                :x2="seg.to.x"
                :y2="seg.to.y"
                stroke="#9ad5e0"
                stroke-width="1"
                stroke-dasharray="2 3"
              />
            </g>

            <!-- Phase 1 true extrusion history -->
            <g :clip-path="`url(#${uid}-patch-clip)`">
              <template
                v-for="seg in phase1Drawn"
                :key="seg.id"
              >
                <g v-if="seg.kind !== 'travel'">
                  <line
                    :x1="seg.from.x"
                    :y1="seg.from.y"
                    :x2="seg.to.x"
                    :y2="seg.to.y"
                    :stroke="seg.kind === 'infill' ? '#3d7482' : '#285664'"
                    :stroke-width="seg.kind === 'infill' ? 11.4 : 11"
                    stroke-linecap="round"
                  />
                  <line
                    :x1="seg.from.x"
                    :y1="seg.from.y"
                    :x2="seg.to.x"
                    :y2="seg.to.y"
                    :stroke="seg.kind === 'inner-wall' ? '#63a9b8' : seg.kind === 'outer-wall' ? '#74b8c6' : '#8bc7d4'"
                    :stroke-width="seg.kind === 'infill' ? 9.2 : 8.6"
                    stroke-linecap="round"
                  />
                  <line
                    :x1="seg.from.x"
                    :y1="seg.from.y"
                    :x2="seg.to.x"
                    :y2="seg.to.y"
                    stroke="#cfeef4"
                    stroke-opacity="0.55"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </g>
              </template>

              <!-- Phase 2 true ironing history -->
              <g v-if="isIroningSweeping">
                <g
                  v-for="seg in phase2Drawn"
                  :key="seg.id"
                >
                  <line
                    :x1="seg.from.x"
                    :y1="seg.from.y"
                    :x2="seg.to.x"
                    :y2="seg.to.y"
                    stroke="#9cd7e2"
                    stroke-width="6.4"
                    stroke-linecap="round"
                  />
                  <line
                    :x1="seg.from.x"
                    :y1="seg.from.y"
                    :x2="seg.to.x"
                    :y2="seg.to.y"
                    stroke="#c9eff6"
                    stroke-opacity="0.72"
                    stroke-width="1.2"
                    stroke-linecap="round"
                  />
                </g>
              </g>

              <!-- Deep 0.20 mm pinhole stays exposed after ironing passes over it -->
              <polygon
                v-if="showPinhole && pinholeFormedInTop"
                :points="pinholePointsStr"
                fill="#0b1f3a"
                :stroke="isIroningSweeping && topNozzle.x > 165 ? '#d97706' : '#051124'"
                stroke-width="1.8"
              />
            </g>

            <!-- Travel line returning to ironing start -->
            <line
              v-if="isReturningToStart"
              :x1="phase1EndPt.x"
              :y1="phase1EndPt.y"
              :x2="topNozzle.x"
              :y2="topNozzle.y"
              stroke="#ff8a65"
              stroke-width="1.6"
              stroke-dasharray="4 3"
            />

            <!-- Live nozzle marker with exact velocity direction arrow -->
            <g
              v-if="progress > 0 && progress < 100"
              :transform="`translate(${topNozzle.x}, ${topNozzle.y})`"
            >
              <circle
                r="10"
                :fill="topNozzle.isTravel ? '#fffbeb' : '#ff8a65'"
                fill-opacity="0.34"
                :stroke="topNozzle.isTravel ? '#d97706' : '#ff8a65'"
                stroke-width="1.8"
              />
              <g :transform="`rotate(${topNozzle.angleDeg})`">
                <path
                  d="M -6 0 L 8 0 M 3 -4 L 8 0 L 3 4"
                  fill="none"
                  stroke="#ffffff"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M -6 0 L 8 0 M 3 -4 L 8 0 L 3 4"
                  fill="none"
                  stroke="#000000"
                  stroke-width="1.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </g>
            </g>

            <!-- Pinhole callout badge -->
            <g v-if="showPinhole && pinholeFormedInTop">
              <circle
                cx="166"
                cy="78"
                r="18"
                fill="none"
                stroke="#d97706"
                stroke-width="2"
                stroke-dasharray="4 3"
              />
              <line
                x1="183"
                y1="72"
                x2="218"
                y2="52"
                stroke="#d97706"
                stroke-width="1.6"
              />
              <rect
                x="216"
                y="34"
                width="134"
                height="34"
                fill="#fffbeb"
                stroke="#d97706"
                stroke-width="1.6"
              />
              <text
                x="283"
                y="48"
                text-anchor="middle"
                class="svg-dim-warn"
              >
                2 圈墙挤出 0.20 mm 深孔
              </text>
              <text
                x="283"
                y="62"
                text-anchor="middle"
                class="svg-dim-warn-sub"
              >
                {{ isIroningSweeping && topNozzle.x > 178 ? '熨烫扫过依然填不满！' : '内壁封死尖角 · 填充进不去' }}
              </text>
            </g>

            <!-- Bottom legend -->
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
              45° 粗线 = 普通顶面 0.42 mm · 密竖线 = 二次熨烫 0.15 mm
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Bottom explanation strip strictly using system surfaces & warning role -->
    <div
      class="border-t-2 border-solid border-ink px-4 py-3"
      :class="showPinhole ? 'bg-warning-bg' : 'bg-[var(--color-blockquote-bg)]'"
    >
      <div
        class="text-sm font-bold"
        :class="showPinhole ? 'text-warning-text' : 'text-ink'"
      >
        {{ takeawayTitle }}
      </div>
      <p class="!m-0 !mt-1 text-sm text-ink">
        {{ takeawayBody }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
interface Pt {
  x: number
  y: number
}

interface ToolSegment {
  id: string
  kind: 'outer-wall' | 'inner-wall' | 'infill' | 'travel' | 'iron'
  from: Pt
  to: Pt
  length: number
  cumStart: number
  cumEnd: number
  passIndex: number
}

interface ToolpathPlan {
  segments: ToolSegment[]
  totalLength: number
}

interface BeadDef {
  id: number
  x: number
  w: number
  cx: number
  isWall: boolean
}

interface CrossBeadState {
  bead: BeadDef
  fill: number
  drawX: number
  drawW: number
  isActive: boolean
  passOutOfPage: boolean
}

interface IronSegment {
  id: string
  x: number
  w: number
  grooveXs: number[]
}

const uid = useId()

const PHASE1_END = 45
const IRON_START = 48

const progress = ref(76)
const isPlaying = ref(false)
const showPinhole = ref(false)

let rafId = 0
let lastTs = 0

// Clockwise in SVG Y-down coordinates
const PATCH_POLY: Pt[] = [
  { x: 52, y: 196 },
  { x: 168, y: 34 },
  { x: 312, y: 148 },
  { x: 242, y: 204 },
]

const INNER_DIAMOND_POLY: Pt[] = [
  { x: 96, y: 184 },
  { x: 146, y: 112 },
  { x: 204, y: 100 },
  { x: 266, y: 152 },
  { x: 230, y: 190 },
]

const PINHOLE_POLY: Pt[] = [
  { x: 168, y: 48 },
  { x: 200, y: 88 },
  { x: 148, y: 100 },
  { x: 134, y: 88 },
]

const patchPointsStr = PATCH_POLY.map(p => `${p.x},${p.y}`).join(' ')
const pinholePointsStr = PINHOLE_POLY.map(p => `${p.x},${p.y}`).join(' ')

function dist(a: Pt, b: Pt): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  }
}

function insetConvexPoly(poly: Pt[], offset: number): Pt[] {
  const n = poly.length
  const lines: Array<{ p: Pt, d: Pt }> = []
  for (let i = 0; i < n; i++) {
    const a = poly[i]!
    const b = poly[(i + 1) % n]!
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    lines.push({
      p: { x: a.x + nx * offset, y: a.y + ny * offset },
      d: { x: dx, y: dy },
    })
  }
  const out: Pt[] = []
  for (let i = 0; i < n; i++) {
    const l1 = lines[i]!
    const l2 = lines[(i + 1) % n]!
    const denom = l1.d.x * l2.d.y - l1.d.y * l2.d.x
    if (Math.abs(denom) < 1e-6) {
      out.push(l1.p)
    }
    else {
      const rx = l2.p.x - l1.p.x
      const ry = l2.p.y - l1.p.y
      const t = (rx * l2.d.y - ry * l2.d.x) / denom
      out.push({
        x: l1.p.x + t * l1.d.x,
        y: l1.p.y + t * l1.d.y,
      })
    }
  }
  return out
}

function clipRayToConvexPoly(origin: Pt, dir: Pt, poly: Pt[]): [Pt, Pt] | null {
  let tMin = -1e9
  let tMax = 1e9
  const n = poly.length
  for (let i = 0; i < n; i++) {
    const a = poly[i]!
    const b = poly[(i + 1) % n]!
    const nx = -(b.y - a.y)
    const ny = b.x - a.x
    const num = (a.x - origin.x) * nx + (a.y - origin.y) * ny
    const den = dir.x * nx + dir.y * ny
    if (Math.abs(den) < 1e-9) {
      if (num > 0) return null
    }
    else if (den > 0) {
      tMin = Math.max(tMin, num / den)
    }
    else {
      tMax = Math.min(tMax, num / den)
    }
  }
  if (tMax <= tMin + 2) return null
  return [
    { x: origin.x + tMin * dir.x, y: origin.y + tMin * dir.y },
    { x: origin.x + tMax * dir.x, y: origin.y + tMax * dir.y },
  ]
}

function buildPlan(raw: Array<{ id: string, kind: ToolSegment['kind'], from: Pt, to: Pt, passIndex: number }>): ToolpathPlan {
  const segments: ToolSegment[] = []
  let cum = 0
  for (const item of raw) {
    const length = dist(item.from, item.to)
    if (length < 0.5) continue
    segments.push({
      ...item,
      length,
      cumStart: cum,
      cumEnd: cum + length,
    })
    cum += length
  }
  return { segments, totalLength: cum }
}

function buildPhase1Plan(withPinhole: boolean): ToolpathPlan {
  const raw: Array<{ id: string, kind: ToolSegment['kind'], from: Pt, to: Pt, passIndex: number }> = []
  const outerTrace = insetConvexPoly(PATCH_POLY, 4.5)
  for (let i = 0; i < outerTrace.length; i++) {
    raw.push({
      id: `ow-${i}`,
      kind: 'outer-wall',
      from: outerTrace[i]!,
      to: outerTrace[(i + 1) % outerTrace.length]!,
      passIndex: 0,
    })
  }
  let cursor = outerTrace[0]!

  let infillPoly = insetConvexPoly(PATCH_POLY, 9)
  if (withPinhole) {
    raw.push({
      id: 'tr-inner',
      kind: 'travel',
      from: cursor,
      to: INNER_DIAMOND_POLY[0]!,
      passIndex: 0,
    })
    for (let i = 0; i < INNER_DIAMOND_POLY.length; i++) {
      raw.push({
        id: `iw-${i}`,
        kind: 'inner-wall',
        from: INNER_DIAMOND_POLY[i]!,
        to: INNER_DIAMOND_POLY[(i + 1) % INNER_DIAMOND_POLY.length]!,
        passIndex: 0,
      })
    }
    cursor = INNER_DIAMOND_POLY[0]!
    infillPoly = insetConvexPoly(INNER_DIAMOND_POLY, 6)
  }

  const dir: Pt = { x: Math.SQRT1_2, y: -Math.SQRT1_2 }
  const norm: Pt = { x: Math.SQRT1_2, y: Math.SQRT1_2 }
  const spacing = 12.2
  const infillLines: Array<[Pt, Pt]> = []

  for (let s = 120; s <= 360; s += spacing) {
    const origin: Pt = { x: norm.x * s, y: norm.y * s }
    const clipped = clipRayToConvexPoly(origin, dir, infillPoly)
    if (clipped) {
      infillLines.push(clipped)
    }
  }

  infillLines.forEach((pair, idx) => {
    const from = idx % 2 === 0 ? pair[0] : pair[1]
    const to = idx % 2 === 0 ? pair[1] : pair[0]
    raw.push({
      id: `conn-${idx}`,
      kind: idx === 0 ? 'travel' : 'infill',
      from: cursor,
      to: from,
      passIndex: idx,
    })
    raw.push({
      id: `inf-${idx}`,
      kind: 'infill',
      from,
      to,
      passIndex: idx,
    })
    cursor = to
  })

  return buildPlan(raw)
}

function buildPhase2Plan(): ToolpathPlan {
  const raw: Array<{ id: string, kind: ToolSegment['kind'], from: Pt, to: Pt, passIndex: number }> = []
  const ironPoly = insetConvexPoly(PATCH_POLY, 2.5)
  const dir: Pt = { x: 0, y: 1 }
  const spacing = 4.5
  let passIdx = 0
  let cursor: Pt | null = null

  for (let x = 56; x <= 308; x += spacing) {
    const clipped = clipRayToConvexPoly({ x, y: 0 }, dir, ironPoly)
    if (!clipped) continue
    const from = passIdx % 2 === 0 ? clipped[0] : clipped[1]
    const to = passIdx % 2 === 0 ? clipped[1] : clipped[0]
    if (cursor) {
      raw.push({
        id: `ir-step-${passIdx}`,
        kind: 'iron',
        from: cursor,
        to: from,
        passIndex: passIdx,
      })
    }
    raw.push({
      id: `ir-${passIdx}`,
      kind: 'iron',
      from,
      to,
      passIndex: passIdx,
    })
    cursor = to
    passIdx++
  }

  return buildPlan(raw)
}

const phase1NormalPlan = buildPhase1Plan(false)
const phase1PinholePlan = buildPhase1Plan(true)
const phase2Plan = buildPhase2Plan()

const phase1Plan = computed(() => (showPinhole.value ? phase1PinholePlan : phase1NormalPlan))

function sampleToolpath(plan: ToolpathPlan, ratio: number) {
  const clamped = Math.max(0, Math.min(1, ratio))
  const targetLen = clamped * plan.totalLength
  const drawn: ToolSegment[] = []
  const lastSeg = plan.segments[plan.segments.length - 1]
  let nozzlePt: Pt = plan.segments[0]?.from ?? { x: 56, y: 196 }
  let angleDeg = 0
  let activeKind: ToolSegment['kind'] = 'outer-wall'

  for (const seg of plan.segments) {
    if (seg.cumEnd <= targetLen) {
      drawn.push(seg)
      nozzlePt = seg.to
      angleDeg = (Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x) * 180) / Math.PI
      activeKind = seg.kind
    }
    else if (seg.cumStart < targetLen) {
      const localT = (targetLen - seg.cumStart) / seg.length
      const endPt = lerpPt(seg.from, seg.to, localT)
      drawn.push({
        ...seg,
        to: endPt,
        length: seg.length * localT,
      })
      nozzlePt = endPt
      angleDeg = (Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x) * 180) / Math.PI
      activeKind = seg.kind
      break
    }
    else {
      break
    }
  }

  if (clamped >= 1 && lastSeg) {
    nozzlePt = lastSeg.to
    angleDeg = (Math.atan2(lastSeg.to.y - lastSeg.from.y, lastSeg.to.x - lastSeg.from.x) * 180) / Math.PI
  }

  return { drawn, nozzlePt, angleDeg, activeKind }
}

const isReturningToStart = computed(() => progress.value > PHASE1_END && progress.value < IRON_START)
const isIroningSweeping = computed(() => progress.value >= IRON_START)

const phase1Ratio = computed(() => Math.max(0, Math.min(1, progress.value / PHASE1_END)))
const phase2Ratio = computed(() => {
  if (progress.value <= IRON_START) return 0
  return Math.max(0, Math.min(1, (progress.value - IRON_START) / (100 - IRON_START)))
})

const phase1Sample = computed(() => sampleToolpath(phase1Plan.value, phase1Ratio.value))
const phase2Sample = computed(() => sampleToolpath(phase2Plan, phase2Ratio.value))

const phase1Drawn = computed(() => phase1Sample.value.drawn)
const phase2Drawn = computed(() => (isIroningSweeping.value ? phase2Sample.value.drawn : []))

const phase1EndPt = computed<Pt>(() => {
  const segs = phase1Plan.value.segments
  return segs[segs.length - 1]?.to ?? { x: 240, y: 180 }
})

const phase2StartPt: Pt = phase2Plan.segments[0]?.from ?? { x: 56, y: 192 }

const topNozzle = computed(() => {
  if (progress.value <= PHASE1_END) {
    const s = phase1Sample.value
    return {
      x: s.nozzlePt.x,
      y: s.nozzlePt.y,
      angleDeg: s.angleDeg,
      isTravel: s.activeKind === 'travel',
    }
  }
  if (isReturningToStart.value) {
    const t = (progress.value - PHASE1_END) / (IRON_START - PHASE1_END)
    const pt = lerpPt(phase1EndPt.value, phase2StartPt, t)
    const angleDeg = (Math.atan2(phase2StartPt.y - phase1EndPt.value.y, phase2StartPt.x - phase1EndPt.value.x) * 180) / Math.PI
    return {
      x: pt.x,
      y: pt.y,
      angleDeg,
      isTravel: true,
    }
  }
  const s = phase2Sample.value
  return {
    x: s.nozzlePt.x,
    y: s.nozzlePt.y,
    angleDeg: s.angleDeg,
    isTravel: false,
  }
})

const pinholeFormedInTop = computed(() => {
  if (!showPinhole.value) return false
  if (progress.value >= PHASE1_END) return true
  return phase1Drawn.value.some(seg => seg.id === 'iw-3')
})

// Cross-Section beads
const allBeads: BeadDef[] = [
  { id: 0, x: 48, w: 54, cx: 75, isWall: true },
  { id: 1, x: 102, w: 54, cx: 129, isWall: false },
  { id: 2, x: 156, w: 54, cx: 183, isWall: true },
  { id: 3, x: 210, w: 54, cx: 237, isWall: false },
  { id: 4, x: 264, w: 54, cx: 291, isWall: true },
  { id: 5, x: 318, w: 54, cx: 345, isWall: true },
]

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

const crossPhase1State = computed(() => {
  const list = beads.value
  const count = list.length
  const t = phase1Ratio.value
  if (t <= 0) {
    return { nozzleX: list[0]!.cx, isTravel: true, moveDir: 0, activeIdx: -1, activeFill: 0, completedCount: 0 }
  }
  if (t >= 1) {
    return { nozzleX: list[count - 1]!.cx, isTravel: false, moveDir: 0, activeIdx: -1, activeFill: 1, completedCount: count }
  }

  const slotSize = 1 / count
  const idx = Math.min(count - 1, Math.floor(t / slotSize))
  const local = (t - idx * slotSize) / slotSize
  const travelFrac = idx === 0 ? 0 : 0.24

  if (idx > 0 && local < travelFrac) {
    const travelT = local / travelFrac
    const prevX = list[idx - 1]!.cx
    const nextX = list[idx]!.cx
    return {
      nozzleX: prevX + (nextX - prevX) * travelT,
      isTravel: true,
      moveDir: 1,
      activeIdx: -1,
      activeFill: 0,
      completedCount: idx,
    }
  }

  const depT = (local - travelFrac) / (1 - travelFrac)
  return {
    nozzleX: list[idx]!.cx,
    isTravel: false,
    moveDir: 0,
    activeIdx: idx,
    activeFill: Math.max(0, Math.min(1, depT)),
    completedCount: idx,
  }
})

const crossBeadStates = computed<CrossBeadState[]>(() => {
  const list = beads.value
  const st = crossPhase1State.value
  return list.map((bead, idx) => {
    let fill = 0
    let isActive = false
    if (progress.value >= PHASE1_END || idx < st.completedCount) {
      fill = 1
    }
    else if (idx === st.activeIdx) {
      fill = st.activeFill
      isActive = true
    }
    const drawW = fill > 0 ? 14 + (bead.w - 14) * fill : 0
    return {
      bead,
      fill,
      drawX: bead.cx - drawW / 2,
      drawW,
      isActive,
      passOutOfPage: idx % 2 === 0,
    }
  })
})

const completedCrossBeadCount = computed(() => {
  if (progress.value >= PHASE1_END) return beads.value.length
  return crossPhase1State.value.completedCount
})

const pinholeRevealedInCross = computed(() => {
  if (!showPinhole.value) return false
  if (progress.value >= PHASE1_END) return true
  return crossPhase1State.value.completedCount >= 3
})

const ironXNorm = computed(() => {
  if (!isIroningSweeping.value) return 0
  if (progress.value >= 100) return 1
  return Math.max(0, Math.min(1, (phase2Sample.value.nozzlePt.x - 56) / (308 - 56)))
})

const ironClipX = computed(() => 48 + ironXNorm.value * 324)

const crossNozzleState = computed(() => {
  if (progress.value <= PHASE1_END) {
    const st = crossPhase1State.value
    return {
      x: st.nozzleX,
      yOffset: st.isTravel && progress.value > 0 ? -4 : 0,
      moveDir: st.moveDir,
      isTravel: st.isTravel,
      extrudingPhase1: !st.isTravel && progress.value > 0 && progress.value < PHASE1_END,
      extrudingIron: false,
      overPinhole: false,
    }
  }
  if (isReturningToStart.value) {
    const t = (progress.value - PHASE1_END) / (IRON_START - PHASE1_END)
    const startX = beads.value[beads.value.length - 1]!.cx
    return {
      x: startX + (48 - startX) * t,
      yOffset: -6,
      moveDir: -1,
      isTravel: true,
      extrudingPhase1: false,
      extrudingIron: false,
      overPinhole: false,
    }
  }
  const x = ironClipX.value
  const overPinhole = showPinhole.value && x >= pinholeRect.x + 6 && x <= pinholeRect.x + pinholeRect.w - 6
  return {
    x,
    yOffset: 0,
    moveDir: progress.value < 100 ? 1 : 0,
    isTravel: false,
    extrudingPhase1: false,
    extrudingIron: progress.value < 100,
    overPinhole,
  }
})

const zLabelOnLeft = computed(() => crossNozzleState.value.x >= 210)

const ironedSegments = computed<IronSegment[]>(() => {
  if (!showPinhole.value) {
    return [{ id: 'full', x: 48, w: 324, grooveXs: [102, 156, 210, 264, 318] }]
  }
  return [
    { id: 'left', x: 48, w: 162, grooveXs: [102, 156] },
    { id: 'right', x: 264, w: 108, grooveXs: [318] },
  ]
})

// Status & simple explanation copy
const presetStage = computed<'printed' | 'ironing' | 'done' | null>(() => {
  if (Math.abs(progress.value - PHASE1_END) < 1.5) return 'printed'
  if (progress.value >= IRON_START && progress.value < 98.5) return 'ironing'
  if (progress.value >= 99.5) return 'done'
  return null
})

const stageLabel = computed(() => {
  if (progress.value < PHASE1_END) return '1. 普通顶面打印'
  if (isReturningToStart.value) return '回位起烫点'
  if (progress.value < 99.5) return '2. 顶面熨烫中'
  return '熨烫完成'
})

const nozzleZLabel = computed(() => {
  return progress.value < IRON_START ? '3.80 mm' : '3.80 mm（不抬升）'
})

const spacingLabel = computed(() => {
  return progress.value < IRON_START ? '0.42 mm' : '0.15 mm（密近 3 倍）'
})

const topViewSubLabel = computed(() => {
  if (progress.value < PHASE1_END) return '外墙 → 45° 往复填充（0.42 mm）'
  if (isReturningToStart.value) return '空驶回左侧起烫点'
  return '二次极密往复熨烫（0.15 mm）'
})

const takeawayTitle = computed(() => {
  if (showPinhole.value) {
    return '为什么熨烫救不了 0.20 mm 的大针孔？'
  }
  if (!isIroningSweeping.value) {
    return '普通顶面（0.42 mm 线距）天然会留下微米级沟槽'
  }
  return '顶面熨烫：原高度不抬升，用 220°C 喷嘴平底二次抹平'
})

const takeawayBody = computed(() => {
  if (showPinhole.value) {
    return '熨烫抹出的平滑膜厚度只有 0.0165 mm，只能填平线条之间的微沟槽；遇到 2 圈墙挤出来的一整层（0.20 mm）深洞时，深度是熨烫膜的 12 倍，喷嘴扫过去也填不满。'
  }
  if (!isIroningSweeping.value) {
    return '0.4 mm 喷嘴并排挤出圆顶状塑料丝，线条之间留有细微凹槽。点「播放动画」或把进度条拖过 45%，看喷嘴如何原高度再扫一遍。'
  }
  return '顶面刚打完时喷嘴不抬高，以密近 3 倍的 0.15 mm 间距再次扫过平面：220°C 的金属平底把凸棱微微烫软压平，顺手带入极少量熔料填满微沟槽。'
})

// Playback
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
  const next = progress.value + dt * 10.5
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

function togglePinhole() {
  showPinhole.value = !showPinhole.value
  if (showPinhole.value && progress.value < 54) {
    stopLoop()
    progress.value = 92
  }
}

onBeforeUnmount(() => {
  stopLoop()
})
</script>

<style scoped>
.iron-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 10px;
  margin: 0;
  background: linear-gradient(90deg, var(--color-subtle) 0 45%, var(--color-warning-bg) 45% 100%);
  border: var(--border);
  border-radius: 0;
  cursor: pointer;
}

.iron-range:focus-visible {
  outline: var(--focus-width) solid var(--color-focus);
  outline-offset: var(--focus-offset);
}

.iron-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 24px;
  background: var(--color-ink);
  border: var(--border);
  border-radius: 0;
  cursor: grab;
}

.iron-range::-webkit-slider-thumb:hover {
  background: var(--color-accent);
}

.iron-range::-moz-range-thumb {
  width: 18px;
  height: 24px;
  background: var(--color-ink);
  border: var(--border);
  border-radius: 0;
  cursor: grab;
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
  fill: var(--color-text);
}

.svg-dim-warn {
  font-size: 10px;
  font-weight: 700;
  fill: var(--color-warning-text);
}

.svg-dim-warn-sub {
  font-size: 9.5px;
  font-weight: 700;
  fill: var(--color-warning-text);
}

.svg-scale {
  font-size: 10.5px;
  font-weight: 700;
  fill: var(--color-text-muted);
}
</style>
