---
title: 一直以为是自己写卡了，原来是 iOS Safari / WKWebView 默认锁了 60 FPS
createTime: 1795969200000
tags:
  - iOS
  - Safari
  - WKWebView
  - Web Animations API
  - DeskFleet
category: DevLog
---

做 DeskFleet 移动端的时候，我在 120Hz ProMotion 的 iPhone 上总觉得动效比原生 App 差一口气——一直以为是自己的弹簧或 Vue 渲染性能没写好，直到才知道是 WebKit 默认把 `requestAnimationFrame` 锁在了 60 FPS。这篇文章记录从发现真相、实机对照实验，到用 `animejs` 的 `waapi.animate()` 与原生 `scroll-snap` 把移动端横向切页、3×2 总览缩放和底部抽屉全部带上 120Hz，并在 iPhone（iOS 18.7）真机上抓出几个隐蔽大坑的完整过程。

<!--more-->

### 起因：我一直以为是自己的性能问题

[DeskFleet](https://www.deskfleet.org/zh/) 的移动端只有网页版和 Capacitor 打包的 iOS App，没有原生 SwiftUI / UIKit 客户端。为了让它在 iPhone 上拥有接近原生的手感，我们专门写了一套物理弹簧引擎（连积分步进都按 `1 / 120` 秒做了细分），给卡片容器配齐了 `contain: layout paint`、`will-change: transform` 和 `backface-visibility: hidden`。

结果在 120Hz 的 iPhone 上反复试总览缩放、页面横滑和抽屉回弹，怎么看都有一股说不出来的“粘滞感”。

直到看到 Rida F'kih 的文章 *《Bypassing iOS Safari's 60 FPS Limit to Build Web Applications That Feel Native》*，才意识到问题根本不在自己的代码——**iOS Safari 和 `WKWebView` 默认开启了一个叫 `Prefer Page Rendering Updates near 60fps` 的功能标志**，把整页的 `requestAnimationFrame` 锁死在 60Hz。

半信半疑地在 iPhone 的 `设置 → App → Safari 浏览器 → 高级 → 功能标志` 里把这个开关关掉，刷新再试：

**瞬间丝滑。**

那一刻真的很难绷：优化了半天，原来代码早就够快了，全是 WebKit 限频背的锅。

---

### 为什么不能直接照搬原文的黑科技

对于普通 Safari 用户，不可能指望大家自己钻进高级功能标志里关开关；对于 Capacitor App 里的 `WKWebView` 更惨：

- Apple 至今没有给 `WKWebView` 暴露关闭 `PreferPageRenderingUpdatesNear60FPSEnabled` 的公开 API；
- `Info.plist` 里的 `CADisableMinimumFrameDurationOnPhone` 只对原生 Core Animation / `CADisplayLink` 生效，解不开 `WKWebView` 的 `rAF`；
- 碰 WebKit 私有接口又会直接过不了 App Store 审核。

Rida 原文给出的绕过思路包含三件事：

1. **原生滚动容器（`overflow: scroll` + `scroll-snap`）**：交给 iOS `UIScrollView` 合成器，天然 120Hz；
2. **DPR 放大隐藏滚动层 + `MessageChannel` 高频轮询**：绕开 `scrollTop` 取整和 `scroll` 事件降频；
3. **`OffscreenCanvas`（Worker 绘制）**：把复杂图形绘制搬离主线程。

但把这套思路套到 DeskFleet 这种 Vue DOM 应用上，会立刻撞墙：

- 就算用 `MessageChannel` 轮询得再快，**JS 去改 DOM 样式仍然受限于 WebKit 60Hz 的页面渲染周期**，白白烧 CPU 和电量；
- 总览界面里缩放位移的是 6 个活生生的 Vue 页面子树（对话、Diff、终端、远程桌面、网页预览），**浏览器不可能把活 DOM 塞进 `OffscreenCanvas`**。

---

### 实机验证：默认 60fps 开关下，Core Animation 到底给不给 120fps？

网上关于“默认开启 60fps 限制时，CSS / WAAPI 的 `transform` 动画到底跑 60fps 还是 120fps”说法互相打架。与其猜文档，不如直接写个同屏对照页，放进 Capacitor App 的 `WKWebView` 里肉眼实测。

如果你现在正用 **120Hz ProMotion 的 iPhone / iPad** 看这篇文章，可以直接在下面的交互组件里亲自对比（无需关闭任何 Safari 开关）。如果是桌面端或 Android 的高刷屏，浏览器本来就没把 `rAF` 锁在 60fps，四条跑起来都会一样丝滑；60Hz 屏幕则受限于显示器本身刷新率——所以这个对比基本只有 120Hz 的 iOS 设备能一眼看出差别：

<ios120fps-demo></ios120fps-demo>

实机测试下来结果非常明确：

1. 顶部 `rAF` 读数稳定锁在 **60 fps**；
2. **Tab 1 竞速条里，绿（WAAPI）、黄（CSS Transition）、紫（CSS `@keyframes`）三条的竖条纹边缘明显比红条（`rAF`）锐利顺滑**——说明即便在默认 60fps 开关的 Capacitor `WKWebView` 里，只要动画交给底层 Core Animation（`CAAnimation`）跑纯 `transform` / `opacity`，依然可以吃到高刷；
3. **Tab 2 的原生 `scroll-snap` 横滑**跟手度和边缘清晰度也明显优于 `Pointer + rAF`。

---

### 最终方案：不造轮子，只改移动端最关键的三个交互

验证完 Core Animation 通道确实是通的之后，其实走了点弯路：一开始让 AI 兴冲冲地手搓了一套 `spring-waapi.ts` 预采样关键帧执行器，还顺带把桌面端的弹窗、遮罩、路由指令也全站一起迁了一遍。

直到看到 AI 一下子改出上千行 diff，才猛地冷静下来一想——等等，真的有必要搞这么重吗？

- 桌面端浏览器本来就没有 iOS 那个 60fps 锁，铺太大只是徒增维护成本；
- 翻了下项目依赖，发现 `@deskfleet/components` 本身就已经装了 **`animejs@^4.5.0`**——它自带 `waapi.animate()` 和 `spring({ duration: 500, bounce: 0.16 })`，底层正是按 Apple SwiftUI 的解析弹簧模型自动生成 100 个采样点的 CSS `linear(...)` 曲线！

于是果断删掉手搓底座和无关的桌面端改动，只留下**移动端体感最明显的三个交互**（一共只改了 10 个既有文件，一个新文件都没加）：

| 移动端核心交互 | 之前的方式 | 最终的 120Hz 方案 |
| --- | --- | --- |
| 窗口左右横滑（`MobileWindowManager`） | `usePointerSwipe` + `rAF` + 非 passive `touchmove` | **原生 `overflow-x: auto` + `scroll-snap-type: x mandatory`** |
| 3×2 总览缩放（`MobileViewFrame`） | `rAF` 弹簧每帧写内联 `style` | **`animejs` `waapi.animate()` + `spring()` 驱动复合 `transform`** |
| 底部抽屉（`BottomSheetPanel`） | 全程 JS `rAF` 弹簧 + 手势拖拽 | **外层 WAAPI 弹簧弹性开场 + 内层原生 `scroll-snap` 120Hz 跟手拖拽** |

---

### `animejs` WAAPI 的头号避坑：千万别写 `x` / `y` / `scale` 简写

用 `animejs` 的 `waapi.animate()` 改造 3×2 总览缩放（`MobileViewFrame.vue`）时，第一个坑就非常致命：

**绝对不能图省事写 `x`、`y`、`scale` 简写。**

Anime.js 的独立变换简写底层会通过 `CSS.registerProperty` 去动画化 `--translateX` 这类 CSS 自定义属性，而在 Safari 上自定义属性动画会**直接退回主线程 60fps**，前功尽弃。必须老老实实把起止状态拼成完整的复合 `transform` 关键帧，Safari 才会稳稳交给 Core Animation 跑满 120fps：

```ts
const motionEase = spring({ duration: 500, bounce: 0.16 })

// 必须传复合 transform（不能用 x / y / scale 简写），Safari 才会走 Core Animation 120fps
surfaceAnim = waapi.animate(surface, {
  transform: [
    `translate3d(${from.x}px, ${from.y}px, 0) scale(${from.scale})`,
    `translate3d(${target.x}px, ${target.y}px, 0) scale(${target.scale})`,
  ],
  ease: motionEase,
  onComplete: () => {
    surfaceAnim = null
    surface.style.transform = toSurface
    setMoving(false)
  },
})
// 取消运行中的 WAAPI 动画时 finished Promise 会 reject AbortError，顺手吞掉
surfaceAnim.animations.forEach(a => a.finished?.catch(() => {}))
```

顺手再记两个细节：

- **中途打断无缝接力**：动画还没播完就被再次点击时，直接通过 `new DOMMatrixReadOnly(getComputedStyle(el).transform)` 读出当前视觉上的 `(m41, m42, a)`，叠加坐标系偏移后再起下一段 `waapi.animate()`；
- **动画期间别每帧改非合成器属性**：以前卡片表面每帧都在重算 `borderRadius: 12 / scale`，标题栏每帧都在改 `width: sourceWidth * scale`，改成按目标态直接定值，动画期间只让表面和标题栏同步跑纯 `transform`，彻底告别逐帧重绘与回流。

---

### 横向切页：交回原生 `scroll-snap` 并甩掉历史包袱

WAAPI 搞定了点击触发的总览缩放，但手指粘着屏幕左右切页时，只要还是 `pointermove` + `rAF` 逐帧改 `transform`，拖动过程就永远卡在 60Hz。

把 `MobileWindowManager.vue` 和 `useMobileViewportSwipe.ts` 切回原生横向 `scroll-snap` 之后，代码反而清爽了一大截：

- **拿掉 JS 拖拽拦截**：删掉 `usePointerSwipe`、非 passive 的 `touchmove` 监听和 JS 弹簧横滑，只留 `{ passive: true }` 的 `scroll` 和 `scrollend`——手指刚滑过 4px 就懒预热相邻视图（依然不会提前拉起终端、远程桌面或网页预览连接），停稳后由 `scrollend`（辅以 120ms 防抖兼容旧内核）同步选中页，代码切页直接调原生 `scrollTo({ left, behavior: 'smooth' })`。
- **原生分页与 3×2 总览的双轴坐标衔接**：正常切页态启用 `overflow-x: auto; scroll-snap-type: x mandatory;` 并铺一层等宽吸附槽，横滑全程交给 `UIScrollView` 跑满 120Hz；但此时舞台正停在 `scrollLeft = activeIndex * viewportWidth`，如果切进总览直接把 `scrollLeft` 归零，卡片会先瞬移一截再缩放。给 `MobileViewFrame` 补上横向 `scrollOriginX`（与原来的纵向 `scrollOrigin` 组成双轴 rebase）：进总览前把当前 `scrollLeft` 扣进 `scrollOriginX`，无跳变换算到新坐标系再直接起飞 120fps 缩放；退出总览则等 6 张卡片落定后再切回原生分页并精准对齐 `scrollLeft`。
- **一刀删光全局 `touch-action` 白名单**：以前为了不让浏览器抢走横向手势，不得不在 `styles.css` 里给移动端视口全局锁 `touch-action: pan-y`，再写一长串白名单给代码块、表格、Diff、数学公式开绿灯。换成原生 `scroll-snap` 后，内外层横向滚动链全交回浏览器原生仲裁，那段脆弱的白名单整段删掉，只留 Mermaid、图片/3D、Office 画布区域的 `touch-action: none`。

---

### 底部抽屉：WAAPI + 原生 `scroll-snap` 混合架构，以及真机踩出的三个坑

整个改造里最有意思、也最费劲的其实是底部抽屉（`BottomSheet.vue` / `BottomSheetPanel.vue`）。

为什么不能只用一种方案？因为两个需求撞车了：

- **纯原生 `scroll-snap`**：手指下拉跟手丝滑 120Hz，但程序调用 `scrollTo({ behavior: 'smooth' })` 打开时只能走系统平滑滚动，**没有弹簧的过冲回弹感**；
- **纯 JS 拖拽 + WAAPI**：打开有弹性，但手指往下拉的那段过程在 iOS 上会掉回 **60Hz**。

所以最终做成了一套**混合架构**：

- **外层 `.bottom-sheet-stage`** 用 `waapi.animate()` + `spring({ duration: 500, bounce: 0.16 })` 跑 120fps 弹性开场（并在底部多挂一条 `top-full h-12` 的补底条，防止弹簧向上过冲时底边露白）；
- **内层 `.bottom-sheet-scroller`** 放原生 `overflow-y: auto; scroll-snap-type: y mandatory`（上方一个 `100dvh` 的透明关闭槽 + 下方 `88dvh` 的抽屉本体），开场落位后自然交接给 `UIScrollView` 做 120Hz 跟手下拉与吸附关闭。

想法很美好，结果放到 iPhone（iOS 18.7, 120Hz ProMotion）真机上一顿猛测，连续踩出来三个非常经典的坑：

#### 坑 1：不能在滚动容器内部做 `transform: translate3d`

一开始把 WAAPI 的 `translate3d` 直接加在了 `.bottom-sheet-scroller` 里面的抽屉节点上，结果开场动画直接抽风——因为内部子元素的 `translate3d` 会动态撑大滚动容器的 `scrollHeight`，`scroll-snap-align: end` 又会实时追着滚动把位移抵消掉。把 WAAPI 动画拎到外层 `.bottom-sheet-stage`，内外层彻底解耦，问题立刻消失。

#### 坑 2：蒙层 `CABackdropLayer` 关闭末尾闪烁

背景蒙层以前挂了 `will-change: opacity`，结果抽屉关到最后几帧时，iOS 的 `CABackdropLayer` 模糊层会突然闪一下。去掉 `will-change: opacity`，改为跟着进度同步显式插值 `opacity` 和 `backdrop-filter: blur(0~3px)`（进度 `<= 0.005` 时直接设成 `none`），关到底的时候就彻底干净了。

#### 坑 3：最隐蔽的 `UIScrollView` 吸附时序坑（靠真机埋点才抓到）

前两个坑修完后，真机试玩时偶尔还是会复现一个特别玄学的现象：**刚打开抽屉马上往下拉，松手后抽屉居然稳稳悬停在画面正中间，或者干等 2 秒才慢吞吞收回去**；但只要打开后停一两秒再拉，就百分之百正常。

把现象丢给 AI 修了几轮，结果因为 AI 没法自己上手触发这个卡在 iOS 触摸时序里的 bug，只能对着代码盲猜，改来改去越补越乱、完全不知道怎么回事。我突然想到：既然我这边一拉就能触发，干脆让它在本地预览服里挂个同源虚拟模块做埋点（顺手绕开 `script-src 'self'` 的 CSP 限制），把真机 iPhone 上每一帧的 `touchstart`、`scroll`、`touchend` 和 `scrollTop` 全打成日志回传给它。日志一出来，真相瞬间明了：

- `spring({ duration: 500, bounce: 0.16 })` 虽然大概 **365ms** 肉眼就已经完全停稳了，但物理意义上的 `settlingDuration` 长达 **940ms**——后半段全是不超过 `2px` 的细微过冲拖尾；
- 真机上我在打开后第 **766ms** 伸手下拉，眼睛看抽屉早就停好了，但代码里 `openAnim` 还没彻底结束。原先的中途接管逻辑看到 `openAnim` 还在，就把 `scroll-snap-type` 临时设成 `none`，打算等到 `touchend` 再恢复；
- 问题在于：**iOS 的 `UIScrollView` 在手指离开屏幕的那一瞬间（JS 的 `touchend` 回调还没跑之前）就已经算好本次滑动的吸附目标了！** 于是 `UIScrollView` 看到 `scroll-snap-type: none`，把整次下拉当成了普通无吸附滚动，自由滑行了足足 **2.1 秒**，最后停在 `scrollTop: 138` 的半空里。

定位到根因之后，修法干净得离谱（删掉之前盲猜的防御代码后反而净减了 1 行）：

1. **拖尾期直接放行**：如果 `touchstart` 时弹簧离终点已经不到 `2px`（`currentY <= 2`，处于过冲/拖尾期），`scrollTop` 本来就已经在 `max`，直接取消动画完事，**完全不碰 `scroll-snap-type` 和 `scrollTop`**；
2. **真·半空拦截提前恢复 snap**：只有真的在半空抓住了抽屉（`currentY > 2`），才在 `touchstart` 瞬间临时挂起 snap 换算 `scrollTop`；一旦手指拖出 `4px` 以上，就在 `scroll` 里**赶在 `touchend` 之前**立刻恢复 `scroll-snap-type: y mandatory`，让 `UIScrollView` 松手时照常原生吸附；如果只是半空轻点一下没拖动就松手，就在 `touchend` 当帧立刻 `scrollTo` 归位。

```ts
function handleTouchStart(): void {
  if (!openAnim || !props.open) return
  const el = scrollerRef.value
  const max = maxScrollTop()
  const currentY = readStageY()
  stopOpenAnim()
  if (stageRef.value) stageRef.value.style.transform = ''
  if (!el || max <= 0) return
  // 弹簧已进入 <= 2px 的过冲/拖尾期，scrollTop 本就在 max，绝不碰 scroll-snap-type
  if (currentY <= 2) {
    applyBackdrop(1)
    return
  }
  snapSuspended = true
  handoffTop = Math.max(0, Math.min(max, max - currentY))
  el.style.scrollSnapType = 'none'
  el.scrollTop = handoffTop
  applyBackdrop(handoffTop / max)
}

function handleScroll(): void {
  if (openAnim || !present.value || !scrollerRef.value) return
  const max = maxScrollTop()
  if (max <= 0) return
  const top = scrollerRef.value.scrollTop
  applyBackdrop(top / max)
  // 真·半空拦截拖动超过 4px 后，赶在 touchend 之前恢复原生 mandatory snap
  if (snapSuspended && Math.abs(top - handoffTop) >= 4) restoreSnap()
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settleScroll, SETTLE_MS)
}
```

修完之后回到真机 iPhone（iOS 18.7, 120Hz ProMotion）上各种刁钻时机狂拉猛拽——刚点开半空截胡、拖尾期秒拉、快滑甩手关闭、蒙层渐隐——全都是稳稳当当的 120Hz 原生手感，再也没悬停过。

---

### 写在最后

现在不需要关 Safari 里的任何隐藏开关，也不用碰任何私有 API，在 120Hz 的 iPhone 上打开 DeskFleet，横向切页、3×2 总览缩放和底部抽屉这三个最高频的移动端交互，终于都稳稳跑在了 120Hz 上。

折腾一圈下来最深的感受其实有两条：第一，最稳的高刷方案往往不是奇技淫巧，而是弄明白浏览器渲染管线的真实边界后顺着标准规范走——**该归合成器的交给 WAAPI（别忘了传复合 `transform`），该归原生滚动的交给 `scroll-snap`**；第二，遇到真机上玄学的交互时序 bug，与其对着代码盲猜加补丁，不如直接上帧级埋点，往往一眼就能看到真相。

顺便一提，这篇博客的整理和润色是交给 Gemini 4 Neon 帮忙写的——不得不说它说话真的太人类了，只是简单翻了一下我以前的文章，写出来的语气就能这么像我 ww

顺手把参考资料留在这里，方便以后翻看：

- [DeskFleet 官网](https://www.deskfleet.org/zh/)
- 原文启发：[Bypassing iOS Safari's 60 FPS Limit to Build Web Applications That Feel Native](https://rida.dev/blog/bypassing-ios-safari-60-fps-limit)
- [Anime.js v4 - Web Animation API (`waapi`)](https://animejs.com/documentation/web-animation-api)
- [MDN - Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
- [MDN - CSS Scroll Snap](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap)
