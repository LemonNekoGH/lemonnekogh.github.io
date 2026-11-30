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

做 DeskFleet 移动端的时候，我在 120Hz ProMotion 的 iPhone 上总觉得动效比原生 App 差一口气——一直以为是自己的弹簧或 Vue 渲染性能没写好，直到才知道是 WebKit 默认把 `requestAnimationFrame` 锁在了 60 FPS。这篇文章记录从发现真相、实机对照实验，到用标准 Web Animations API 与原生 `scroll-snap` 把全站弹簧动画和移动端横滑全部带上 120Hz 的完整过程。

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

如果你现在正用 120Hz 的 iPhone 看这篇文章，可以直接在下面的交互组件里亲自对比（无需关闭任何 Safari 开关）：

<ios120fps-demo></ios120fps-demo>

实机测试下来结果非常明确：

1. 顶部 `rAF` 读数稳定锁在 **60 fps**；
2. **Tab 1 竞速条里，绿（WAAPI）、黄（CSS Transition）、紫（CSS `@keyframes`）三条的竖条纹边缘明显比红条（`rAF`）锐利顺滑**——说明即便在默认 60fps 开关的 Capacitor `WKWebView` 里，只要动画交给底层 Core Animation（`CAAnimation`）跑纯 `transform` / `opacity`，依然可以吃到高刷；
3. **Tab 2 的原生 `scroll-snap` 横滑**跟手度和边缘清晰度也明显优于 `Pointer + rAF`。

---

### 真正干净的架构：两条标准路径覆盖全部场景

既然 Core Animation 合成器通道本来就是通的，就完全不需要任何费电又脆弱的 hack，只需要把动效按交互形态分成两类：

| 交互形态 | 之前的方式 | 升级后的 120fps 方案 |
| --- | --- | --- |
| 离散过渡 & 松手回弹（总览缩放、路由切入、弹窗、遮罩、开关、抽屉回弹） | `requestAnimationFrame` 每帧改 `style` | **WAAPI `element.animate()` 预采样关键帧（`CAKeyframeAnimation`）** |
| 全屏手指跟手拖拽（移动端窗口左右切页） | `pointermove` + `rAF` + 非 passive `touchmove` | **原生 `overflow-x: auto` + `scroll-snap`** |

#### 为什么选 WAAPI 预采样关键帧，而不是只用 CSS `linear()`？

用物理弹簧模型动态预采样出一组合成器关键帧（步长 `1/60s`，上限 120 帧），再以 `{ duration, easing: 'linear', fill: 'forwards' }` 交给 `element.animate()`，有三个比纯 `linear()` 更实际的好处：

1. **兼容 iOS 16+**：CSS `linear()` 需要 Safari 17.2+，而多关键帧 WAAPI `CAKeyframeAnimation` 从很早的 iOS 版本就支持；
2. **多轴独立初速度**：总览卡片同时动 `x`、`y`、`scale` 三个轴，中途打断反转时三轴的当前位置和速度各不相同，单条标量 `linear()` 无法表达，而把三轴联合采样进同一个 `transform: translate3d(x, y, 0) scale(s)` 关键帧序列里就完全精确；
3. **零回流的精确打断**：打断运行中的 WAAPI 动画时，直接读 `animation.currentTime`（单位 ms），把内存里的弹簧状态 `advance(currentTime / 1000)` 推到当前瞬间，立刻拿到精确的 `(position, velocity)`，再起下一段 WAAPI 动画——全程不需要调 `getComputedStyle()` 强迫布局。

---

### 把弹簧动画搬进 WAAPI：顺手踩掉的几个坑

把底座抽象成通用的 `createCompositorSpring` 之后，DeskFleet 里从 3×2 总览缩放，到路由切入、弹窗遮罩、开关、抽屉回弹这些纯合成器动效，就都可以共用同一套 120fps 执行器了。不过真落到业务代码里，还是踩了不少细节坑：

1. **动画期间千万别顺手改非合成器属性**：以前总览卡片表面每帧都在算 `borderRadius: 12 / scale`，标题栏每帧都在改 `width: sourceWidth * scale`。改成按目标态直接定值，动画期间只让表面和标题共用同一组弹簧同步跑纯 `transform`，立刻消除逐帧重绘和布局回流。
2. **收尾时清理 `fill: 'forwards'`**：WAAPI 用 `fill: 'forwards'` 可以避免动画结束与 `onfinish` 回调之间闪一帧，但在 `onfinish` 里把最终样式写回内联 `style` 后，必须马上 `animation.cancel()`，否则残留的 `forwards` 动画层会盖住后续拖拽写入的内联样式。
3. **吞掉取消动画时的 `AbortError`**：调用 `animation.cancel()` 会让规范里的 `animation.finished` Promise reject 一个 `AbortError`。在 `element.animate()` 返回后补一句 `animation.finished?.catch(() => {})` 就清净了。
4. **首帧 `< 8ms` 保护**：如果动画刚启动还没画出 120Hz 的第一帧（约 8ms）就被连续状态更新打断，直接把小于 8ms 的 `currentTime` 视为 `0`，避免画面明明还在起点、弹簧内部却提前往前跳了一步。
5. **用 `Animation.prototype.commitStyles` 做能力检测**：在真实浏览器里（iOS Safari 14.5+ / Chrome 84+ / Firefox 80+）走 Core Animation WAAPI，在不支持完整 WAAPI 的无头或 `happy-dom` 环境里自动退回 `rAF`，同一套物理曲线两边行为完全一致：

```ts
function supportsCompositorWaapi(element: HTMLElement): boolean {
  if (typeof element.animate !== 'function') return false
  if (Object.prototype.hasOwnProperty.call(element, 'animate')) return true
  return typeof Animation !== 'undefined' && typeof Animation.prototype.commitStyles === 'function'
}
```

底座顺了以后，推广到全站其实非常轻松：

- **指令层自动分流**：像 `v-spring` 这种通用指令，直接按属性名做一层白名单判断——命中 `opacity`、`transform`、`translate`、`scale`、`rotate`（比如开关、悬停位移、路由切入、浮层弹出）就自动走 120fps WAAPI，其余属性照旧走 `rAF`，业务调用方一行代码都不用改；
- **多元素共享同一根弹簧**：弹窗、遮罩、底部抽屉这些组件，让背景遮罩的 `opacity` 和面板本体的 `scale` / `translateY` 绑定到同一个弹簧实例上同步起飞；抽屉下拉跟手时直接写内联样式并记录速度，松手那一刻把释放初速度无缝交给 WAAPI，回弹和关闭终于不会掉回 60fps 了。

---

### 把全屏横滑交回原生 `scroll-snap`

WAAPI 搞定了所有“点击触发”和“松手回弹”的动效，但移动端还有一个最显眼的场景：**全屏手指跟手左右切页**。只要还是靠 `pointermove` + `rAF` 逐帧改 `transform`，在 iOS 默认 60fps 开关下，手指拖着页面走的那段过程就永远只有 60Hz。

于是把移动端的窗口横滑彻底切回了原生横向 `scroll-snap`：

- **拿掉 JS 拖拽拦截**：删掉 `usePointerSwipe`、非 passive 的 `touchmove` 和 JS 弹簧横滑，只保留 `{ passive: true }` 的 `scroll` 和 `scrollend` 监听——手指刚滑过 4px 就懒预热相邻页面（同时依然避免提前拉起终端、远程桌面或网页预览连接），停稳后通过 `scrollend`（辅以 120ms 防抖兼容旧内核）同步当前选中页；代码切页则直接走原生 `scrollTo({ left, behavior: 'smooth' })`。
- **原生分页与 3×2 总览的无缝衔接**：这是整段改造里最容易跳帧的接缝。正常切页时容器启用 `overflow-x: auto; scroll-snap-type: x mandatory;` 并铺一层等宽吸附槽，全程交给 iOS 原生 `UIScrollView` 合成器跑满 120Hz；而当前页面可能停在 `scrollLeft = activeIndex * viewportWidth`，如果切进总览网格直接把 `scrollLeft` 归零，卡片会先瞬移一截再缩放。解法是给卡片补上横向 `scrollOriginX`（与原有的纵向 `scrollOrigin` 组成双轴坐标原点 rebase）：进总览前先把当时的 `scrollLeft` 扣进 `scrollOriginX`，让弹簧无跳变地换算到新坐标系再直接起飞 120fps 的 3×2 缩放；退出总览则等 6 张卡片的 WAAPI 缩放落定，再切回原生分页并精准对齐 `scrollLeft`。
- **顺手甩掉一堆历史包袱**：以前为了不让浏览器抢走横向手势，不得不在 CSS 里给移动端视口全局锁死 `touch-action: pan-y`，再写一长串白名单给代码块、表格、Diff 和横向滚动区开绿灯。换成原生 `scroll-snap` 后，嵌套横向滚动链直接交给浏览器原生仲裁，整段脆弱的白名单一刀删光，只留下 Mermaid、图片/3D、Office 画布区域的 `touch-action: none`。

---

### 写在最后

现在不需要关 Safari 里的任何隐藏开关，也不用碰任何私有 API，在 120Hz 的 iPhone 上打开 DeskFleet，全屏左右横滑、3×2 总览缩放，以及全站的路由切入、弹窗和抽屉回弹终于都统一到了顺滑的高刷手感。

回过头看，折腾一圈下来最深的感受反而是：最稳的高刷方案往往不是各种奇技淫巧，而是先搞清楚浏览器渲染管线的真实边界，再顺着标准规范走——**该归合成器的交给 WAAPI，该归原生滚动的交给 `scroll-snap`**。

顺便一提，这篇博客的整理和润色是交给 Gemini 4 Neon 帮忙写的——不得不说它说话真的太人类了，只是简单翻了一下我以前的文章，写出来的语气就能这么像我 ww

顺手把参考资料留在这里，方便以后翻看：

- [DeskFleet 官网](https://www.deskfleet.org/zh/)
- 原文启发：[Bypassing iOS Safari's 60 FPS Limit to Build Web Applications That Feel Native](https://rida.dev/blog/bypassing-ios-safari-60-fps-limit)
- [MDN - Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
- [MDN - CSS Scroll Snap](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap)
