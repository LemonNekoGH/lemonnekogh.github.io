# 柠喵的布洛阁

## 快速上手

```bash
pnpm install
pnpm dev      # 启动开发服务器，http://127.0.0.1:5773
pnpm build    # 生成静态站点到 .output/public
pnpm preview  # 本地预览构建结果
```

## 启动 Storybook

组件工作台使用 [Histoire](https://histoire.dev/)，故事位于 `app/stories`。

设计规范与 token 说明见 [docs/design-system.md](docs/design-system.md)。

```bash
pnpm story:dev      # 启动组件工作台，localhost:6006
pnpm story:build    # 构建静态故事站到 .histoire/dist
pnpm story:preview  # 预览构建后的故事站
```

## 调试

强制每次刷新都播放 Preloader 动画：

```text
http://127.0.0.1:5773/?always_show_preloader_animation=1
```
